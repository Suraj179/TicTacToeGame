/**
 * pages/Game.jsx
 * ---------------------------------------------------------------------
 * The heart of the app. Manages all live game state and orchestrates:
 *   - turn handling (human 'X' always moves first)
 *   - placing moves and detecting win / draw
 *   - the bot's move (with a short "thinking" delay for feel)
 *   - submitting the finished result to the backend
 *   - restart, reset-board, and reset-stats actions
 *
 * STATE MODEL
 *   board       : 9-cell array
 *   turn        : 'human' | 'bot'  (whose move it is)
 *   phase       : 'playing' | 'finished'
 *   outcome     : { winner, line, isDraw } once finished
 *   botThinking : true while the bot "thinks" (drives the animation)
 *
 * Turn flow is driven by a useEffect that watches `turn`: whenever it
 * becomes the bot's turn during play, the effect schedules the bot move.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import Board from '../components/Board';
import Scoreboard from '../components/Scoreboard';
import DifficultySelector from '../components/DifficultySelector';
import Toast from '../components/Toast';

import { emptyBoard, evaluateBoard, HUMAN, BOT } from '../utils/gameLogic';
import { getBotMove } from '../utils/ai';
import { submitResult, resetPlayerStats } from '../services/api';

import '../styles/game.css';

function Game() {
  const navigate = useNavigate();

  // --- Player (loaded from localStorage; redirect out if missing) ------
  const [user, setUser] = useState(null);

  // --- Live game state -------------------------------------------------
  const [board, setBoard] = useState(emptyBoard());
  const [turn, setTurn] = useState('human');     // human moves first
  const [phase, setPhase] = useState('playing');
  const [outcome, setOutcome] = useState({ winner: null, line: null, isDraw: false });
  const [botThinking, setBotThinking] = useState(false);
  const [difficulty, setDifficulty] = useState('expert');
  const [toast, setToast] = useState(null);

  // Guard so we only submit a finished game's result once.
  const submitted = useRef(false);

  // On first render, load the saved player or bounce to /register.
  useEffect(() => {
    const saved = localStorage.getItem('ttt_user');
    if (!saved) {
      navigate('/');
      return;
    }
    setUser(JSON.parse(saved));
  }, [navigate]);

  // ---------------------------------------------------------------------
  //  Finish the game: record outcome, highlight, and submit to backend.
  // ---------------------------------------------------------------------
  const finishGame = useCallback(
    async (evalResult) => {
      setOutcome(evalResult);
      setPhase('finished');

      if (submitted.current || !user) return;
      submitted.current = true;

      // Translate the board result into the player's perspective.
      const result =
        evalResult.winner === HUMAN ? 'win'
        : evalResult.winner === BOT ? 'loss'
        : 'draw';

      try {
        const data = await submitResult(user.username, difficulty, result);
        // Persist the freshly updated stats everywhere.
        setUser(data.user);
        localStorage.setItem('ttt_user', JSON.stringify(data.user));
      } catch (err) {
        // The game still "happened" locally even if saving failed.
        setToast({ message: 'Could not save result to server.', type: 'error' });
      }
    },
    [user, difficulty]
  );

  // ---------------------------------------------------------------------
  //  Human click handler.
  // ---------------------------------------------------------------------
  function handleCellClick(index) {
    // Ignore clicks when it isn't the human's turn, the game is over,
    // or the cell is already taken.
    if (phase !== 'playing' || turn !== 'human' || board[index]) return;

    const next = [...board];
    next[index] = HUMAN;
    setBoard(next);

    const evalResult = evaluateBoard(next);
    if (evalResult.winner || evalResult.isDraw) {
      finishGame(evalResult);
    } else {
      setTurn('bot'); // hand over to the bot
    }
  }

  // ---------------------------------------------------------------------
  //  Bot move: triggered whenever it becomes the bot's turn.
  // ---------------------------------------------------------------------
  useEffect(() => {
    if (phase !== 'playing' || turn !== 'bot') return;

    setBotThinking(true);
    // A short, slightly random delay makes the bot feel like it's
    // "thinking" rather than snapping instantly.
    const delay = 500 + Math.random() * 500;
    const timer = setTimeout(() => {
      setBoard((current) => {
        const move = getBotMove(current, difficulty);
        const next = [...current];
        next[move] = BOT;

        const evalResult = evaluateBoard(next);
        if (evalResult.winner || evalResult.isDraw) {
          finishGame(evalResult);
        } else {
          setTurn('human');
        }
        return next;
      });
      setBotThinking(false);
    }, delay);

    // Cancel the pending move if the game resets mid-think.
    return () => clearTimeout(timer);
  }, [turn, phase, difficulty, finishGame]);

  // ---------------------------------------------------------------------
  //  Controls.
  // ---------------------------------------------------------------------
  function restart() {
    setBoard(emptyBoard());
    setTurn('human');
    setPhase('playing');
    setOutcome({ winner: null, line: null, isDraw: false });
    setBotThinking(false);
    submitted.current = false;
  }

  // Changing difficulty also restarts the board for a clean game.
  function changeDifficulty(level) {
    setDifficulty(level);
    restart();
  }

  async function handleResetStats() {
    if (!user) return;
    try {
      const data = await resetPlayerStats(user.username);
      setUser(data.user);
      localStorage.setItem('ttt_user', JSON.stringify(data.user));
      setToast({ message: 'Stats reset.', type: 'success' });
    } catch {
      setToast({ message: 'Could not reset stats.', type: 'error' });
    }
  }

  function logout() {
    localStorage.removeItem('ttt_user');
    navigate('/');
  }

  // ---------------------------------------------------------------------
  //  Derived status text shown above the board.
  // ---------------------------------------------------------------------
  function statusText() {
    if (phase === 'finished') {
      if (outcome.winner === HUMAN) return 'You Win! 🎉';
      if (outcome.winner === BOT) return 'Bot Wins';
      return "It's a Draw";
    }
    if (botThinking) return 'Bot Thinking…';
    return 'Your Turn';
  }

  // Status colour class for theming the banner.
  const statusClass =
    phase === 'finished'
      ? outcome.winner === HUMAN ? 'status-win'
      : outcome.winner === BOT ? 'status-loss'
      : 'status-draw'
      : botThinking ? 'status-thinking' : 'status-turn';

  if (!user) return null; // brief blank while redirecting

  return (
    <div className="game-screen">
      <header className="game-header">
        <h1 className="game-logo" onClick={() => navigate('/')}>
          TIC<span className="logo-x">×</span>TAC<span className="logo-o">○</span>TOE
        </h1>
        <nav className="game-nav">
          <button className="nav-link" onClick={() => navigate('/leaderboard')}>Leaderboard</button>
          <button className="nav-link" onClick={logout}>Switch Player</button>
        </nav>
      </header>

      <main className="game-main">
        {/* Left / top: scoreboard + difficulty + controls */}
        <aside className="game-sidebar">
          <Scoreboard user={user} />
          <DifficultySelector
            value={difficulty}
            onChange={changeDifficulty}
            disabled={false}
          />
          <div className="controls">
            <button className="ctrl-btn primary" onClick={restart}>↻ Restart Game</button>
            <button className="ctrl-btn" onClick={handleResetStats}>Reset Stats</button>
          </div>
        </aside>

        {/* Right / center: status + board */}
        <section className="game-arena">
          <div className={`status-banner ${statusClass}`}>
            {botThinking && <span className="think-dots"><i /><i /><i /></span>}
            {statusText()}
          </div>

          <Board
            board={board}
            onCellClick={handleCellClick}
            winningLine={outcome.line}
            // Block clicks while the bot moves or after the game ends.
            disabled={turn !== 'human' || phase !== 'playing'}
          />

          {phase === 'finished' && (
            <button className="ctrl-btn primary play-again" onClick={restart}>
              Play Again
            </button>
          )}
        </section>
      </main>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default Game;
