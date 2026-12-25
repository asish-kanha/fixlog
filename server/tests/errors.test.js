const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const User = require('../src/models/User');
const ErrorEntry = require('../src/models/ErrorEntry');

let mongoServer;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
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

describe('Errors & Lookup API', () => {
  it('creates an error, rejects duplicate fingerprint with 409, and increments seenCount on lookup', async () => {
    const token = await registerAndGetToken('dev1@example.com');

    const createRes = await request(app)
      .post('/api/errors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Mongo connection refused',
        rawText: '2026-12-25T09:00:00Z MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017 at /app/db.js:12:3',
        tags: ['mongodb', 'connection'],
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.errorEntry.seenCount).toBe(1);

    const dupRes = await request(app)
      .post('/api/errors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Same mongo error later',
        rawText: '2026-12-26T14:30:00Z MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017 at /srv/api/db.js:88:9',
        tags: ['mongodb'],
      });

    expect(dupRes.status).toBe(409);

    const lookupRes = await request(app)
      .post('/api/errors/lookup')
      .set('Authorization', `Bearer ${token}`)
      .send({
        rawText: '2026-12-27T01:00:00Z MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017 at /var/db.js:5:1',
      });

    expect(lookupRes.status).toBe(200);
    expect(lookupRes.body.data.exactMatch).toBeTruthy();
    expect(lookupRes.body.data.exactMatch.seenCount).toBe(2);
  });

  it('finds similar errors when there is no exact fingerprint match', async () => {
    const token = await registerAndGetToken('dev2@example.com');

    await request(app)
      .post('/api/errors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'JWT token expired error',
        rawText: 'TokenExpiredError: jwt expired at /app/auth.js:20:5',
        tags: ['jwt', 'auth'],
      });

    const lookupRes = await request(app)
      .post('/api/errors/lookup')
      .set('Authorization', `Bearer ${token}`)
      .send({
        rawText: 'JsonWebTokenError: jwt malformed at /app/auth.js:35:2',
      });

    expect(lookupRes.status).toBe(200);
    expect(lookupRes.body.data.exactMatch).toBeNull();
    expect(lookupRes.body.data.similarMatches.length).toBeGreaterThan(0);
  });

  it('allows only the author to edit or delete an error entry', async () => {
    const authorToken = await registerAndGetToken('author@example.com', 'Author');
    const otherToken = await registerAndGetToken('other@example.com', 'Other');

    const createRes = await request(app)
      .post('/api/errors')
      .set('Authorization', `Bearer ${authorToken}`)
      .send({
        title: 'CORS blocked request',
        rawText: 'Access to fetch at http://localhost:5000 has been blocked by CORS policy',
        tags: ['cors'],
      });

    const errorId = createRes.body.data.errorEntry._id;

    const forbiddenEdit = await request(app)
      .patch(`/api/errors/${errorId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ title: 'Hijacked title' });
    expect(forbiddenEdit.status).toBe(403);

    const authorEdit = await request(app)
      .patch(`/api/errors/${errorId}`)
      .set('Authorization', `Bearer ${authorToken}`)
      .send({ title: 'CORS policy blocked frontend' });
    expect(authorEdit.status).toBe(200);
    expect(authorEdit.body.data.errorEntry.title).toBe('CORS policy blocked frontend');

    const forbiddenDelete = await request(app)
      .delete(`/api/errors/${errorId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(forbiddenDelete.status).toBe(403);

    const authorDelete = await request(app)
      .delete(`/api/errors/${errorId}`)
      .set('Authorization', `Bearer ${authorToken}`);
    expect(authorDelete.status).toBe(200);
  });

  it('returns 400 for invalid ObjectId, 404 for missing error, and 400 for oversized rawText', async () => {
    const token = await registerAndGetToken('edge@example.com');

    const badIdRes = await request(app)
      .get('/api/errors/not-a-valid-id')
      .set('Authorization', `Bearer ${token}`);
    expect(badIdRes.status).toBe(400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app)
      .get(`/api/errors/${missingId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(notFoundRes.status).toBe(404);

    const oversizedRes = await request(app)
      .post('/api/errors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Too big',
        rawText: 'x'.repeat(20001),
      });
    expect(oversizedRes.status).toBe(400);
  });
});
