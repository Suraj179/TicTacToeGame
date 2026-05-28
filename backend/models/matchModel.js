/**
 * models/matchModel.js
 * ---------------------------------------------------------------------
 * The MODEL layer for the `matches` table. Stores one row per finished
 * game and exposes a per-player history query.
 */
const db = require('../config/db');

const MatchModel = {
  /**
   * Record a finished game.
   * @param {number} userId
   * @param {'easy'|'intermediate'|'expert'} difficulty
   * @param {'win'|'loss'|'draw'} result
   */
  async create(userId, difficulty, result) {
    const [res] = await db.query(
      'INSERT INTO matches (user_id, difficulty, result) VALUES (?, ?, ?)',
      [userId, difficulty, result]
    );
    return res.insertId;
  },

  /**
   * Get the most recent matches for a given user id (newest first).
   */
  async findByUserId(userId, limit = 20) {
    const [rows] = await db.query(
      `SELECT id, difficulty, result, played_at
         FROM matches
        WHERE user_id = ?
        ORDER BY played_at DESC
        LIMIT ?`,
      [userId, limit]
    );
    return rows;
  },
};

module.exports = MatchModel;
