/**
 * server.js  ·  Application entry point
 * ---------------------------------------------------------------------
 * Wires everything together:
 *   - loads environment variables
 *   - sets up Express with JSON parsing and CORS
 *   - mounts the user & game routes under /api
 *   - registers 404 + error-handling middleware (must be LAST)
 *   - starts listening
 *
 * Run in dev with:  npm run dev   (nodemon, auto-restarts)
 * Run in prod with: npm start
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Importing the db here triggers the connection-test log on startup.
require('./config/db');

const userRoutes = require('./routes/userRoutes');
const gameRoutes = require('./routes/gameRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Global middleware -------------------------------------------------
app.use(cors());            // allow the React dev server to call us
app.use(express.json());    // parse JSON request bodies into req.body

// --- Health check ------------------------------------------------------
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'tic-tac-toe-api' });
});

// --- API routes --------------------------------------------------------
// Both routers live under the /api prefix.
app.use('/api', userRoutes);
app.use('/api', gameRoutes);

// --- Error handling (keep these two LAST) ------------------------------
app.use(notFound);
app.use(errorHandler);

// --- Start the server --------------------------------------------------
app.listen(PORT, () => {
  console.log(`🚀  Tic Tac Toe API running at http://localhost:${PORT}`);
});
