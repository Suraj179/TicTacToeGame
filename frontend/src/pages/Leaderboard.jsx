/**
 * pages/Leaderboard.jsx
 * ---------------------------------------------------------------------
 * Two things on one screen:
 *   1. The global leaderboard (top players by score).
 *   2. The current player's recent match history (if logged in).
 * Both are fetched from the backend on mount.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLeaderboard, getMatchHistory } from '../services/api';
import '../styles/leaderboard.css';

function Leaderboard() {
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Read the logged-in player (if any) for the history panel.
  const saved = localStorage.getItem('ttt_user');
  const currentUser = saved ? JSON.parse(saved) : null;

  useEffect(() => {
    let active = true; // guard against setting state after unmount

    async function load() {
      try {
        const lb = await getLeaderboard(10);
        if (active) setPlayers(lb.players);

        if (currentUser) {
          const mh = await getMatchHistory(currentUser.username);
          if (active) setMatches(mh.matches);
        }
      } catch {
        if (active) setError('Could not load leaderboard. Is the server running?');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Format an ISO timestamp into something short and readable.
  const fmt = (ts) => new Date(ts).toLocaleString(undefined, {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  return (
    <div className="leaderboard-screen">
      <header className="lb-header">
        <h1 className="lb-logo" onClick={() => navigate('/')}>
          TIC<span className="logo-x">×</span>TAC<span className="logo-o">○</span>TOE
        </h1>
        <button className="nav-link" onClick={() => navigate(currentUser ? '/game' : '/')}>
          ← Back to {currentUser ? 'Game' : 'Start'}
        </button>
      </header>

      {loading && <div className="lb-loading"><span className="spinner" /> Loading…</div>}
      {error && <div className="lb-error">{error}</div>}

      {!loading && !error && (
        <div className="lb-grid">
          {/* ---- Leaderboard ---- */}
          <section className="lb-panel">
            <h2 className="panel-title">🏆 Top Players</h2>
            {players.length === 0 ? (
              <p className="empty">No players yet. Be the first!</p>
            ) : (
              <table className="lb-table">
                <thead>
                  <tr>
                    <th>#</th><th>Player</th><th>W</th><th>L</th><th>D</th><th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {players.map((p, i) => (
                    <tr
                      key={p.id}
                      className={currentUser && p.username === currentUser.username ? 'me' : ''}
                    >
                      <td className={`rank rank-${i + 1}`}>{i + 1}</td>
                      <td className="name">{p.username}</td>
                      <td>{p.wins}</td>
                      <td>{p.losses}</td>
                      <td>{p.draws}</td>
                      <td className="score">{p.total_score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          {/* ---- Match history (only when logged in) ---- */}
          {currentUser && (
            <section className="lb-panel">
              <h2 className="panel-title">📜 Your Recent Matches</h2>
              {matches.length === 0 ? (
                <p className="empty">No matches played yet.</p>
              ) : (
                <ul className="match-list">
                  {matches.map((m) => (
                    <li key={m.id} className={`match-item match-${m.result}`}>
                      <span className={`result-badge badge-${m.result}`}>{m.result}</span>
                      <span className="match-diff">{m.difficulty}</span>
                      <span className="match-time">{fmt(m.played_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default Leaderboard;
