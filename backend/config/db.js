/**
 * config/db.js
 * ---------------------------------------------------------------------
 * Creates a single shared MySQL connection POOL for the whole app.
 *
 * Why a pool (and not a single connection)?
 *   - A pool keeps a set of reusable connections open. Each incoming
 *     request borrows one, runs its query, and returns it. This is far
 *     more efficient and robust than opening/closing a connection per
 *     request, and it survives idle timeouts gracefully.
 *
 * We use the PROMISE flavour of mysql2 so we can use async/await
 * everywhere instead of nested callbacks.
 *
 * All connection details come from environment variables (see .env),
 * never hard-coded — that keeps credentials out of source control.
 */
const mysql = require('mysql2');
require('dotenv').config();

// Build the pool from environment variables, with sensible fallbacks.
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Sghy@7449',
  database: process.env.DB_NAME || 'tictactoe',
  waitForConnections: true, // queue queries instead of throwing when busy
  connectionLimit: 10,      // max simultaneous connections
  queueLimit: 0,            // unlimited queued requests
});

// Export the promise-based interface so controllers can `await pool.query(...)`.
const db = pool.promise();

// Optional: log a friendly message on first successful connection.
db.getConnection()
  .then((conn) => {
    console.log('✅  Connected to MySQL database:', process.env.DB_NAME || 'tictactoe');
    conn.release();
  })
  .catch((err) => {
    console.error('❌  MySQL connection failed:', err.message);
    console.error('    Check your .env credentials and that MySQL is running.');
  });

module.exports = db;
