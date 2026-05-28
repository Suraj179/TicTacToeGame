/**
 * controllers/gameController.js
 * ---------------------------------------------------------------------
 * Handles everything about finished games: recording a result (which
 * both logs a match AND updates the player's aggregate stats), the
 * leaderboard, and a player's match history.
 */
const UserModel = require('../models/userModel');
const MatchModel = require('../models/matchModel');

const GameController = {
  /**
   * POST /api/game/result
   * Body: { username, difficulty, result }
   *
   * Two things happen atomically-ish:
   *   1. We append a row to `matches` (the history log).
   *   2. We bump the player's win/loss/draw counters + total_score.
   */
  async recordResult(req, res, next) {
    try {
      const { username, difficulty, result } = req.body; // validated by middleware

      const user = await UserModel.findByUsername(username);
      if (!user) {
        return res.status(404).json({ error: 'Player not found. Register first.' });
      }

      // 1) Log the match.
      await MatchModel.create(user.id, difficulty, result);

      // 2) Update aggregate stats and get the fresh row back.
      const updated = await UserModel.updateStats(user.id, result);

      res.status(201).json({ user: updated });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/leaderboard
   * Top players by total_score (then wins).
   */
  async leaderboard(req, res, next) {
    try {
      const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
      const players = await UserModel.leaderboard(limit);
      res.json({ players });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/matches/:username
   * Recent match history for one player.
   */
  async matchHistory(req, res, next) {
    try {
      const user = await UserModel.findByUsername(req.params.username);
      if (!user) {
        return res.status(404).json({ error: 'Player not found.' });
      }
      const matches = await MatchModel.findByUserId(user.id);
      res.json({ matches });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = GameController;
