# FixLog

FixLog is a shared memory of solved errors for developer teams. A developer pastes an error message or stack trace, sees whether it was solved before (exact match or similar errors), and adds or rates solutions.

---

## Features

- **Authentication**: Register, log in, log out with JWT and `bcryptjs` password hashing.
- **Error Fingerprinting & Lookup**: Normalizes runtime noise (timestamps, UUIDs, MongoDB ObjectIds, memory addresses, file paths, line/column numbers, long numbers) while keeping HTTP status codes and error names, then SHA-256 hashes the result for exact matching and increments `seenCount`. Also returns similar errors via MongoDB text search.
- **Error Management**: Save new errors with title, raw text, and tags; author-only edit and delete.
- **Solutions & Voting**: Add root cause and fix steps; vote "Worked" or "Didn't work" (one vote per user, changeable). Solutions are ranked by `workedCount - didntWorkCount`.
- **Browse & Top Errors**: Search by keyword, filter by tag, paginate results, and view the most repeated errors.

---

## Tech Stack

- **Backend**: Node.js, Express, MongoDB, Mongoose, Zod, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`
- **Frontend**: React, Vite, React Router, Plain CSS
- **Testing**: Jest, Supertest, `mongodb-memory-server`

---

## Architecture

```text
fixlog/
├── server/
│   ├── .env.example
│   ├── jest.config.js
│   ├── package.json
│   └── src/
│       ├── config/          # env.js, db.js
│       ├── models/          # User.js, ErrorEntry.js, Solution.js
│       ├── routes/          # authRoutes.js, errorRoutes.js, solutionRoutes.js
│       ├── controllers/     # Thin HTTP handlers
│       ├── services/        # Business logic and Mongoose queries
│       ├── middleware/      # authMiddleware, errorMiddleware, validateMiddleware, rateLimitMiddleware
│       ├── validators/      # Zod request schemas
│       ├── utils/           # fingerprint.js, appError.js, escapeRegex.js, response.js
│       ├── scripts/         # seed.js
│       ├── app.js
│       └── server.js
│   └── tests/               # fingerprint.test.js, auth.test.js, errors.test.js, solutions.test.js
└── client/
    ├── .env.example
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/             # fetch wrapper + auth/error/solution API calls
        ├── components/      # Navbar, ProtectedRoute, ErrorCard, SolutionCard, StatusState
        ├── context/         # AuthContext
        ├── hooks/           # useAuth
        ├── pages/           # Login, Register, Lookup, NewError, ErrorDetail, ErrorsList, TopErrors
        └── utils/           # formatDate.js
```

---

## Setup & How to Run Locally

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally (or a MongoDB Atlas connection string)

### 1. Server Setup
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` if needed (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL=http://localhost:5173`).

Seed demo data (optional):
```bash
npm run seed
```
Demo login created by seed: `demo@fixlog.dev` / `demo1234`

Start the API server:
```bash
npm run dev
```
Server runs on `http://localhost:5000`.

### 2. Client Setup
```bash
cd client
npm install
cp .env.example .env
```
Start the Vite dev server:
```bash
npm run dev
```
Client runs on `http://localhost:5173`.

---

## Running Tests

The backend test suite uses `mongodb-memory-server` (no external MongoDB needed):

```bash
cd server
npm test
```

Production frontend build check:
```bash
cd client
npm run build
```

---

## Deployment Steps

1. **Database (MongoDB Atlas)**:
   - Create a free MongoDB Atlas cluster, create a database user, and allow network access.
   - Copy the connection string for `MONGODB_URI`.
2. **Backend (`server/`) on Render or Railway**:
   - Set Root Directory to `server`.
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variables:
     - `NODE_ENV=production`
     - `MONGODB_URI=<your-atlas-uri>`
     - `JWT_SECRET=<long-random-secret>`
     - `JWT_EXPIRES_IN=7d`
     - `CLIENT_URL=<your-deployed-frontend-url>`
3. **Frontend (`client/`) on Vercel or Netlify**:
   - Set Root Directory to `client`.
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Environment Variable:
     - `VITE_API_URL=<your-deployed-backend-url>/api`
   - Add a SPA rewrite rule so all routes fall back to `index.html` (e.g. `/* -> /index.html`).

---

## Screenshots

- ![Lookup page](./docs/screenshots/lookup.png)
- ![Error detail page](./docs/screenshots/error-detail.jpeg)
- ![Browse errors page](./docs/screenshots/browse.png)
- ![Top repeated errors page](./docs/screenshots/top-errors.png)

---

## Known Limitations

- Single shared workspace (all logged-in users see all errors).
- Votes are stored as an embedded array on each `Solution` document (works well for small/medium teams; very high vote counts would require a separate `Vote` collection).
- JWT is stored in `localStorage` for simplicity rather than `httpOnly` cookies.
- Keyword search uses escaped case-insensitive regex rather than a full search engine (such as Elasticsearch).

---

## AI Tools Used

- **Code0 (CodeZero AI IDE)**:
 ## AI Tools Used

- **Code0 (CodeZero AI IDE)**:
  1. **Fingerprinting Review**: Traced `normalizeErrorText` in `server/src/utils/fingerprint.js` to verify regex order and ensure runtime noise is stripped while keeping HTTP status codes.
  2. **End-to-End Request Flow**: Mapped the full lookup flow from `client/src/pages/LookupPage.jsx` through Express routes, `server/src/services/errorService.js`, and MongoDB.
  3. **Security & Error Handling Audit**: Reviewed `helmet`, `cors`, rate limiting, payload size limits, JWT verification, and `server/src/middleware/errorMiddleware.js`.
  4. **Test Coverage Review**: Summarized what `auth.test.js`, `errors.test.js`, `solutions.test.js`, and `fingerprint.test.js` verify using `mongodb-memory-server`.
  5. **UI & Mobile Check**: Reviewed loading, empty, and error states in `client/src/pages/ErrorDetailPage.jsx`, `StatusState.jsx`, and responsive rules in `client/src/index.css`.

