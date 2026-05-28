/**
 * middleware/validate.js
 * ---------------------------------------------------------------------
 * Tiny, dependency-free validation helpers used as Express middleware.
 * Each one checks the request and either calls next() to continue or
 * responds with HTTP 400 and a clear message.
 *
 * Keeping validation in middleware means controllers can assume the
 * data they receive is already well-formed (separation of concerns).
 */

// Allow letters, numbers, underscore and hyphen, length 3–20.
const USERNAME_RE = /^[A-Za-z0-9_-]{3,20}$/;

/** Validate the body of POST /api/register. */
function validateRegister(req, res, next) {
  const { username } = req.body;
  if (!username || typeof username !== 'string') {
    return res.status(400).json({ error: 'Username is required.' });
  }
  if (!USERNAME_RE.test(username.trim())) {
    return res.status(400).json({
      error: 'Username must be 3–20 characters: letters, numbers, _ or - only.',
    });
  }
  // Normalise so "Alice " and "Alice" are the same player.
  req.body.username = username.trim();
  next();
}

/** Validate the body of POST /api/game/result. */
function validateGameResult(req, res, next) {
  const { username, difficulty, result } = req.body;
  const difficulties = ['easy', 'intermediate', 'expert'];
  const results = ['win', 'loss', 'draw'];

  if (!username || typeof username !== 'string') {
    return res.status(400).json({ error: 'username is required.' });
  }
  if (!difficulties.includes(difficulty)) {
    return res.status(400).json({ error: `difficulty must be one of: ${difficulties.join(', ')}.` });
  }
  if (!results.includes(result)) {
    return res.status(400).json({ error: `result must be one of: ${results.join(', ')}.` });
  }
  req.body.username = username.trim();
  next();
}

module.exports = { validateRegister, validateGameResult };
