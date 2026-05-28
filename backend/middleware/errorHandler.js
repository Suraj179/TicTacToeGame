/**
 * middleware/errorHandler.js
 * ---------------------------------------------------------------------
 * A single, central place to turn thrown errors into clean JSON
 * responses. Controllers wrap their logic in try/catch and call
 * next(err); Express routes the error here.
 *
 * This keeps every controller from repeating the same error-shaping
 * boilerplate.
 */

/** 404 handler — runs when no route matched. */
function notFound(req, res, next) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

/** Generic error handler — must have FOUR args for Express to recognise it. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('🔥  Error:', err.message);

  // MySQL duplicate-key error → 409 Conflict (e.g. username race).
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'That record already exists.' });
  }

  res.status(err.status || 500).json({
    error: err.message || 'Internal server error.',
  });
}

module.exports = { notFound, errorHandler };
