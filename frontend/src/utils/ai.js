/**
 * utils/ai.js
 * ---------------------------------------------------------------------
 * The AI opponent. Runs entirely on the client so the bot responds
 * instantly (the search space for 3x3 Tic Tac Toe is tiny).
 *
 * THREE DIFFICULTY LEVELS
 *   easy         → always a random legal move (beatable, good for kids)
 *   intermediate → first move random, then perfect minimax thereafter
 *   expert       → perfect minimax every move (literally cannot lose)
 *
 * --------------------------------------------------------------------
 *  HOW MINIMAX WORKS (the important part)
 * --------------------------------------------------------------------
 *  Minimax explores the full game tree of all possible future moves.
 *  Two players alternate:
 *    - The BOT is the "maximizer": it wants the HIGHEST score.
 *    - The HUMAN is the "minimizer": we assume they play perfectly and
 *      pick the move that gives the bot the LOWEST score.
 *
 *  Each finished board is scored from the BOT's point of view:
 *      bot wins   → +10
 *      human wins → -10
 *      draw       →   0
 *
 *  We subtract the recursion `depth` from a win and add it to a loss.
 *  This makes the bot prefer winning SOONER and losing LATER — i.e.
 *  it grabs the quickest win and drags out an unavoidable loss,
 *  which also naturally produces "block the human's win" behaviour.
 */

import { HUMAN, BOT, availableMoves, evaluateBoard } from './gameLogic';

/** Pick a uniformly random element from an array. */
function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * The recursive minimax search.
 * @param {Array} board       current board state
 * @param {number} depth      how deep we are (0 at the top call)
 * @param {boolean} isMax     true when it's the BOT's (maximizer's) turn
 * @returns {number} the best achievable score for the BOT from here
 */
function minimax(board, depth, isMax) {
  // --- Base cases: stop recursing when the game is over. ---
  const { winner, isDraw } = evaluateBoard(board);
  if (winner === BOT) return 10 - depth;   // sooner win = higher score
  if (winner === HUMAN) return depth - 10; // later loss = less bad
  if (isDraw) return 0;

  const moves = availableMoves(board);

  if (isMax) {
    // BOT's turn: try every move, keep the BEST (max) resulting score.
    let best = -Infinity;
    for (const move of moves) {
      board[move] = BOT;                       // try the move
      const score = minimax(board, depth + 1, false);
      board[move] = null;                      // undo (backtrack)
      best = Math.max(best, score);
    }
    return best;
  } else {
    // HUMAN's turn: assume they minimise the bot's score.
    let best = Infinity;
    for (const move of moves) {
      board[move] = HUMAN;
      const score = minimax(board, depth + 1, true);
      board[move] = null;
      best = Math.min(best, score);
    }
    return best;
  }
}

/**
 * Find the single best move for the BOT using minimax.
 * Among equally-optimal moves we pick randomly so the expert bot
 * isn't 100% predictable while still never losing.
 * @returns {number} the chosen cell index
 */
function bestMove(board) {
  let bestScore = -Infinity;
  let bestMoves = [];

  for (const move of availableMoves(board)) {
    board[move] = BOT;
    const score = minimax(board, 0, false);
    board[move] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];            // new best — start a fresh list
    } else if (score === bestScore) {
      bestMoves.push(move);          // tie — keep it as an option
    }
  }
  return randomChoice(bestMoves);
}

/** Easy: any random empty cell. */
function easyMove(board) {
  return randomChoice(availableMoves(board));
}

/**
 * Intermediate: random on the very first bot move, perfect afterwards.
 * "First move" = the board has 8 or 9 empty cells (human has played 0
 * or 1 times). After that we switch to optimal play.
 */
function intermediateMove(board) {
  const emptyCount = availableMoves(board).length;
  if (emptyCount >= 8) {
    return easyMove(board); // opening move: random for some variety
  }
  return bestMove(board);
}

/**
 * PUBLIC API: pick the bot's move for a given difficulty.
 * @param {Array} board           the live board (not mutated here)
 * @param {'easy'|'intermediate'|'expert'} difficulty
 * @returns {number} chosen cell index
 */
export function getBotMove(board, difficulty) {
  // Work on a copy so we never mutate the caller's board during search.
  const copy = [...board];
  switch (difficulty) {
    case 'easy':
      return easyMove(copy);
    case 'intermediate':
      return intermediateMove(copy);
    case 'expert':
    default:
      return bestMove(copy);
  }
}
