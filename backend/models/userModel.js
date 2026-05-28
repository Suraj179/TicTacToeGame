/**
 * models/userModel.js
 * ---------------------------------------------------------------------
 * The MODEL layer is the ONLY place that talks to the `users` table.
 * Controllers call these functions; they never write raw SQL themselves.
 * This separation keeps SQL in one place and makes the code testable.
 *
 * Every query uses parameterised placeholders ( ? ) — mysql2 escapes the
 * values for us, which prevents SQL injection.
 */
const db = require('../config/db');

const UserModel = {
  /**
   * Find a single user by their username.
   * @returns the user row, or null if not found.
   */
  async findByUsername(username) {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE username = ? LIMIT 1',
      [username]
    );
    return rows[0] || null;
  },

  /**
   * Find a single user by primary key id.
   */
  async findById(id) {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  },

  /**
   * Create a brand-new user with zeroed stats.
   * @returns the newly created user row.
   */
  async create(username) {
    const [result] = await db.query(
      'INSERT INTO users (username) VALUES (?)',
      [username]
    );
    // result.insertId is the auto-increment id MySQL just generated.
    return this.findById(result.insertId);
  },

  /**
   * Increment a player's stats after a finished game and recompute
   * their total_score. Scoring rule (kept simple & transparent):
   *     win  = +3
   *     draw = +1
   *     loss =  0
   * @param {number} id      user id
   * @param {'win'|'loss'|'draw'} result
   * @returns the updated user row.
   */
  async updateStats(id, result) {
    // Decide which column to bump and how many points to award.
    const column = result === 'win' ? 'wins'
                 : result === 'loss' ? 'losses'
                 : 'draws';
    const points = result === 'win' ? 3
                 : result === 'draw' ? 1
                 : 0;

    // A single UPDATE keeps the row consistent (no read-modify-write race).
    await db.query(
      `UPDATE users
         SET ${column} = ${column} + 1,
             total_score = total_score + ?
       WHERE id = ?`,
      [points, id]
    );
    return this.findById(id);
  },

  /**
   * Reset a player's stats back to zero (used by the "Reset stats" button).
   */
  async resetStats(id) {
    await db.query(
      'UPDATE users SET wins = 0, losses = 0, draws = 0, total_score = 0 WHERE id = ?',
      [id]
    );
    return this.findById(id);
  },

  /**
   * Top players for the leaderboard, ordered by score then wins.
   */
  async leaderboard(limit = 10) {
    const [rows] = await db.query(
      `SELECT id, username, wins, losses, draws, total_score
         FROM users
        ORDER BY total_score DESC, wins DESC
        LIMIT ?`,
      [limit]
    );
    return rows;
  },
};

module.exports = UserModel;
