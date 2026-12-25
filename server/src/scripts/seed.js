const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const env = require('../config/env');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const ErrorEntry = require('../models/ErrorEntry');
const Solution = require('../models/Solution');
const { createFingerprint } = require('../utils/fingerprint');

const SAMPLE_ERRORS = [
  {
    title: 'MongoDB connection refused on 127.0.0.1:27017',
    rawText:
      '2026-12-20T10:15:00Z MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017 at /app/src/config/db.js:4:15',
    tags: ['mongodb', 'mongoose', 'connection'],
    seenCount: 7,
    solutions: [
      {
        cause: 'Local MongoDB service is not running.',
        steps: 'Start MongoDB (e.g. "net start MongoDB" on Windows or "brew services start mongodb-community" on Mac) and restart the server.',
        worked: true,
      },
      {
        cause: 'Wrong MONGODB_URI port or IPv6 localhost mismatch.',
        steps: 'Use 127.0.0.1 instead of localhost in server/.env MONGODB_URI.',
        worked: false,
      },
    ],
  },
  {
    title: 'CORS policy blocked API request from Vite frontend',
    rawText:
      'Access to fetch at http://localhost:5000/api/auth/login from origin http://localhost:5173 has been blocked by CORS policy',
    tags: ['cors', 'express', 'vite'],
    seenCount: 5,
    solutions: [
      {
        cause: 'CLIENT_URL in server/.env does not match the Vite dev server origin.',
        steps: 'Set CLIENT_URL=http://localhost:5173 in server/.env and restart the Express server.',
        worked: true,
      },
    ],
  },
  {
    title: 'JsonWebTokenError: jwt malformed',
    rawText:
      'JsonWebTokenError: jwt malformed at Object.verify (/app/node_modules/jsonwebtoken/verify.js:63:17)',
    tags: ['jwt', 'auth'],
    seenCount: 4,
    solutions: [
      {
        cause: 'Authorization header was sent as "Bearer undefined" or without the Bearer prefix.',
        steps: 'Check localStorage for a valid token before attaching the Authorization header.',
        worked: true,
      },
    ],
  },
  {
    title: "TypeError: Cannot read properties of undefined (reading 'map')",
    rawText:
      "TypeError: Cannot read properties of undefined (reading 'map') at ErrorsListPage (C:\\app\\client\\src\\pages\\ErrorsListPage.jsx:58:19)",
    tags: ['react', 'javascript'],
    seenCount: 3,
    solutions: [
      {
        cause: 'Component tried to render an array state before the API response arrived.',
        steps: 'Initialize state with [] (e.g. useState([])) and render a loading state while fetching.',
        worked: true,
      },
    ],
  },
  {
    title: 'Port 5000 already in use (EADDRINUSE)',
    rawText: 'Error: listen EADDRINUSE: address already in use :::5000',
    tags: ['node', 'express'],
    seenCount: 2,
    solutions: [
      {
        cause: 'Another Node process is still listening on port 5000.',
        steps: 'Find and stop the old Node process, or change PORT in server/.env.',
        worked: true,
      },
    ],
  },
];

async function findOrCreateUser(name, email, password) {
  let user = await User.findOne({ email });
  if (!user) {
    const passwordHash = await bcrypt.hash(password, 10);
    user = await User.create({ name, email, passwordHash });
  }
  return user;
}

async function seed() {
  await connectDB(env.mongodbUri);
  console.log('Connected to MongoDB for seeding...');

  const demoUser = await findOrCreateUser('Demo Developer', 'demo@fixlog.dev', 'demo1234');
  const teammate = await findOrCreateUser('Alex Rivera', 'alex@fixlog.dev', 'demo1234');

  for (const item of SAMPLE_ERRORS) {
    const { normalizedText, fingerprint } = createFingerprint(item.rawText);
    let entry = await ErrorEntry.findOne({ fingerprint });

    if (!entry) {
      entry = await ErrorEntry.create({
        title: item.title,
        rawText: item.rawText,
        normalizedText,
        fingerprint,
        tags: item.tags,
        seenCount: item.seenCount,
        createdBy: demoUser._id,
      });

      for (const sol of item.solutions) {
        await Solution.create({
          errorId: entry._id,
          cause: sol.cause,
          steps: sol.steps,
          votes: [{ userId: teammate._id, worked: sol.worked }],
          createdBy: teammate._id,
        });
      }
    }
  }

  console.log('Seed complete! Demo login: demo@fixlog.dev / demo1234');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
