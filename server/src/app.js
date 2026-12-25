const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const env = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const errorRoutes = require('./routes/errorRoutes');
const solutionRoutes = require('./routes/solutionRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');
const { sendSuccess } = require('./utils/response');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: '50kb' }));

app.get('/api/health', (req, res) => {
  sendSuccess(res, { status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/errors', errorRoutes);
app.use('/api/solutions', solutionRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
