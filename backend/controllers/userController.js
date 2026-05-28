/**
 * controllers/userController.js
 * ---------------------------------------------------------------------
 * The CONTROLLER layer handles HTTP: it reads the request, calls the
 * model to do the data work, and shapes the JSON response. It contains
 * no SQL itself (that lives in the models).
 */
const UserModel = require('../models/userModel');

const UserController = {
  /**
   * POST /api/register
   * Body: { username }
   *
   * "Register or login" in one call:
   *   - If the username already exists, return that existing player
   *     (so we never create duplicates — matching the requirement).
   *   - Otherwise create a fresh player with zeroed stats.
   */
  async register(req, res, next) {
    try {
      const { username } = req.body; // already validated & trimmed by middleware

      let user = await UserModel.findByUsername(username);
      if (user) {
        // Existing player → return their saved progress.
        return res.status(200).json({ user, isNew: false });
      }

      // New player → create the row.
      user = await UserModel.create(username);
      return res.status(201).json({ user, isNew: true });
    } catch (err) {
      next(err); // hand off to the central error handler
    }
  },

  /**
   * GET /api/player/:username
   * Returns the current stats for one player.
   */
  async getPlayer(req, res, next) {
    try {
      const user = await UserModel.findByUsername(req.params.username);
      if (!user) {
        return res.status(404).json({ error: 'Player not found.' });
      }
      res.json({ user });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/player/:username/reset
   * Zero out a player's stats ("Reset stats" button on the frontend).
   */
  async resetStats(req, res, next) {
    try {
      const user = await UserModel.findByUsername(req.params.username);
      if (!user) {
        return res.status(404).json({ error: 'Player not found.' });
      }
      const updated = await UserModel.resetStats(user.id);
      res.json({ user: updated });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = UserController;
