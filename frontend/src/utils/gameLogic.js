/**
 * utils/gameLogic.js
 * ---------------------------------------------------------------------
 * Pure, framework-agnostic helpers for the rules of Tic Tac Toe.
 * "Pure" means: same input → same output, no side effects. That makes
 * them trivial to reason about and reuse (the AI uses them too).
 *
 * The board is a flat array of 9 cells, indexed like this:
 *     0 | 1 | 2
 *    ---+---+---
 *     3 | 4 | 5
 *    ---+---+---
 *     6 | 7 | 8
 * Each cell is 'X', 'O', or null (empty).
 *
 * Convention used across the app:
 *     HUMAN = 'X'   (the player)
 *     BOT   = 'O'   (the AI)
 */

export const HUMAN = 'X';
export const BOT = 'O';

// All 8 ways to win: 3 rows, 3 columns, 2 diagonals.
export const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
];

/** A fresh empty board. */
export const emptyBoard = () => Array(9).fill(null);

/** Indices of all currently empty cells. */
export function availableMoves(board) {
  const moves = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

/**
 * Inspect the board for a finished game.
 * @returns {{ winner: 'X'|'O'|null, line: number[]|null, isDraw: boolean }}
 *   - winner: the symbol that won, or null if nobody has yet
 *   - line:   the three indices that form the win (for highlighting)
 *   - isDraw: true if the board is full with no winner
 */
export function evaluateBoard(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    // Three matching non-empty cells in a line = a win.
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line, isDraw: false };
    }
  }
  // No winner: it's a draw only if there are no empty cells left.
  const isDraw = board.every((cell) => cell !== null);
  return { winner: null, line: null, isDraw };
}
