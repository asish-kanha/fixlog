const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const User = require('../src/models/User');
const ErrorEntry = require('../src/models/ErrorEntry');
const Solution = require('../src/models/Solution');

let mongoServer;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Solution.deleteMany({});
  await ErrorEntry.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

async function registerAndGetToken(email, name = 'Dev User') {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'password123',
  });
  return res.body.data.token;
}

describe('Solutions, Voting, Search & Top Errors API', () => {
  it('adds solutions, ranks them by (worked - didntWork), and allows changing a vote', async () => {
    const tokenA = await registerAndGetToken('a@example.com', 'User A');
    const tokenB = await registerAndGetToken('b@example.com', 'User B');

    const errRes = await request(app)
      .post('/api/errors')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'JWT secret missing',
        rawText: 'Error: secretOrPrivateKey must have a value',
        tags: ['jwt', 'env'],
      });
    const errorId = errRes.body.data.errorEntry._id;

    const sol1Res = await request(app)
      .post(`/api/errors/${errorId}/solutions`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        cause: 'Forgot to copy .env',
        steps: 'Copy .env.example to .env and set JWT_SECRET',
      });
    const sol1Id = sol1Res.body.data.solution._id;

    const sol2Res = await request(app)
      .post(`/api/errors/${errorId}/solutions`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({
        cause: 'dotenv not loaded first',
        steps: 'Import dotenv/config at the top of server.js',
      });
    const sol2Id = sol2Res.body.data.solution._id;

    // User A votes "didn't work" on sol1, User B votes "worked" on sol2
    await request(app)
      .put(`/api/solutions/${sol1Id}/vote`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ worked: false });

    await request(app)
      .put(`/api/solutions/${sol2Id}/vote`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ worked: true });

    // User B changes their vote on sol2? Let's have User A also vote "worked" on sol2 => score 2
    await request(app)
      .put(`/api/solutions/${sol2Id}/vote`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ worked: true });

    // User A changes vote on sol1 from false to true => score 1
    const changedVote = await request(app)
      .put(`/api/solutions/${sol1Id}/vote`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ worked: true });
    expect(changedVote.body.data.solution.score).toBe(1);
    expect(changedVote.body.data.solution.workedCount).toBe(1);
    expect(changedVote.body.data.solution.didntWorkCount).toBe(0);

    const detailRes = await request(app)
      .get(`/api/errors/${errorId}`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.solutions).toHaveLength(2);
    expect(detailRes.body.data.solutions[0]._id).toBe(sol2Id);
    expect(detailRes.body.data.solutions[0].score).toBe(2);
    expect(detailRes.body.data.solutions[1].score).toBe(1);
  });

  it('enforces author-only edit/delete on solutions', async () => {
    const authorToken = await registerAndGetToken('sol-author@example.com');
    const otherToken = await registerAndGetToken('sol-other@example.com');

    const errRes = await request(app)
      .post('/api/errors')
      .set('Authorization', `Bearer ${authorToken}`)
      .send({
        title: 'Port already in use',
        rawText: 'Error: listen EADDRINUSE: address already in use :::5000',
        tags: ['node'],
      });
    const errorId = errRes.body.data.errorEntry._id;

    const solRes = await request(app)
      .post(`/api/errors/${errorId}/solutions`)
      .set('Authorization', `Bearer ${authorToken}`)
      .send({
        cause: 'Old server process still running',
        steps: 'Kill the process on port 5000 and restart',
      });
    const solId = solRes.body.data.solution._id;

    const forbiddenEdit = await request(app)
      .patch(`/api/solutions/${solId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ cause: 'Tampered' });
    expect(forbiddenEdit.status).toBe(403);

    const okEdit = await request(app)
      .patch(`/api/solutions/${solId}`)
      .set('Authorization', `Bearer ${authorToken}`)
      .send({ cause: 'Another dev server is using port 5000' });
    expect(okEdit.status).toBe(200);

    const forbiddenDelete = await request(app)
      .delete(`/api/solutions/${solId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(forbiddenDelete.status).toBe(403);

    const okDelete = await request(app)
      .delete(`/api/solutions/${solId}`)
      .set('Authorization', `Bearer ${authorToken}`);
    expect(okDelete.status).toBe(200);
  });

  it('searches by keyword, filters by tag, paginates, and returns top repeated errors', async () => {
    const token = await registerAndGetToken('search@example.com');

    const e1 = await request(app)
      .post('/api/errors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'CORS policy error',
        rawText: 'Blocked by CORS policy on /api/login',
        tags: ['cors', 'express'],
      });

    await request(app)
      .post('/api/errors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'MongoDB timeout',
        rawText: 'MongooseServerSelectionError: Server selection timed out',
        tags: ['mongodb'],
      });

    // Bump seenCount on e1 twice via lookup
    await request(app)
      .post('/api/errors/lookup')
      .set('Authorization', `Bearer ${token}`)
      .send({ rawText: 'Blocked by CORS policy on /api/login' });

    const searchRes = await request(app)
      .get('/api/errors?q=cors&tag=express&page=1&limit=5')
      .set('Authorization', `Bearer ${token}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data).toHaveLength(1);
    expect(searchRes.body.meta.total).toBe(1);

    const topRes = await request(app)
      .get('/api/errors/top?limit=5')
      .set('Authorization', `Bearer ${token}`);
    expect(topRes.status).toBe(200);
    expect(topRes.body.data[0]._id).toBe(e1.body.data.errorEntry._id);
    expect(topRes.body.data[0].seenCount).toBe(2);

    // Search with regex special characters should be safely escaped, not crash.
    const specialSearch = await request(app)
      .get('/api/errors?q=app.js(10)')
      .set('Authorization', `Bearer ${token}`);
    expect(specialSearch.status).toBe(200);
    expect(specialSearch.body.data).toHaveLength(0);
  });

  it('keeps one vote per user per solution and deletes solutions when parent error is deleted', async () => {
    const token = await registerAndGetToken('cascade@example.com');

    const errRes = await request(app)
      .post('/api/errors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Cascade test error',
        rawText: 'ReferenceError: foo is not defined',
      });
    const errorId = errRes.body.data.errorEntry._id;

    const solRes = await request(app)
      .post(`/api/errors/${errorId}/solutions`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        cause: 'Variable not declared',
        steps: 'Declare const foo before using it',
      });
    const solId = solRes.body.data.solution._id;

    await request(app)
      .put(`/api/solutions/${solId}/vote`)
      .set('Authorization', `Bearer ${token}`)
      .send({ worked: true });

    const secondVote = await request(app)
      .put(`/api/solutions/${solId}/vote`)
      .set('Authorization', `Bearer ${token}`)
      .send({ worked: false });

    expect(secondVote.body.data.solution.workedCount).toBe(0);
    expect(secondVote.body.data.solution.didntWorkCount).toBe(1);

    await request(app)
      .delete(`/api/errors/${errorId}`)
      .set('Authorization', `Bearer ${token}`);

    const remaining = await Solution.find({ errorId });
    expect(remaining).toHaveLength(0);
  });
});
