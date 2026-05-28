/**
 * pages/Register.jsx
 * ---------------------------------------------------------------------
 * The entry screen. The player types a username and hits Play.
 *   - Calls POST /api/register (which creates OR fetches the player).
 *   - Persists the player to localStorage for session persistence so
 *     refreshing the page keeps them logged in.
 *   - Navigates to /game on success.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUser } from '../services/api';
import Toast from '../components/Toast';
import '../styles/register.css';

function Register() {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  // If a player is already stored, skip straight to the game.
  useEffect(() => {
    const saved = localStorage.getItem('ttt_user');
    if (saved) navigate('/game');
  }, [navigate]);

  // Basic client-side mirror of the server's username rule.
  const isValid = /^[A-Za-z0-9_-]{3,20}$/.test(username.trim());

  async function handleSubmit() {
    if (!isValid) {
      setToast({ message: '3–20 chars: letters, numbers, _ or - only.', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const data = await registerUser(username.trim());
      // Save the player object so other pages can read it.
      localStorage.setItem('ttt_user', JSON.stringify(data.user));
      setToast({
        message: data.isNew ? `Welcome, ${data.user.username}!` : `Welcome back, ${data.user.username}!`,
        type: 'success',
      });
      // Small pause so the toast is visible before we navigate.
      setTimeout(() => navigate('/game'), 600);
    } catch (err) {
      const msg = err.response?.data?.error || 'Could not reach the server.';
      setToast({ message: msg, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="register-screen">
      {/* Decorative animated background grid lives in CSS. */}
      <div className="register-card">
        <h1 className="logo">
          TIC<span className="logo-x">×</span>TAC<span className="logo-o">○</span>TOE
        </h1>
        <p className="tagline">Outsmart the machine.</p>

        <label className="field-label" htmlFor="username">Choose your callsign</label>
        <input
          id="username"
          className="username-input"
          type="text"
          value={username}
          placeholder="e.g. neo_92"
          maxLength={20}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          autoFocus
        />

        <button
          className="play-btn"
          onClick={handleSubmit}
          disabled={loading || !isValid}
        >
          {loading ? <span className="spinner" /> : 'Enter the Arena'}
        </button>

        <button className="link-btn" onClick={() => navigate('/leaderboard')}>
          View Leaderboard →
        </button>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default Register;
