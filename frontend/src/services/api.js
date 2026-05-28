/**
 * services/api.js
 * ---------------------------------------------------------------------
 * A single Axios instance plus thin wrapper functions for every backend
 * endpoint. Components import these instead of calling Axios directly,
 * so the base URL and error handling live in ONE place.
 *
 * The base URL comes from a Vite env var (VITE_API_URL) so it can
 * differ between development and production without code changes.
 */
import axios from 'axios';

// Vite exposes env vars prefixed with VITE_ on import.meta.env.
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 8000,
});

/* ------------------------------- Users ------------------------------- */

/** Register a new player or fetch the existing one. */
export const registerUser = (username) =>
  api.post('/register', { username }).then((r) => r.data);

/** Get one player's current stats. */
export const getPlayer = (username) =>
  api.get(`/player/${encodeURIComponent(username)}`).then((r) => r.data);

/** Reset one player's stats to zero. */
export const resetPlayerStats = (username) =>
  api.post(`/player/${encodeURIComponent(username)}/reset`).then((r) => r.data);

/* ------------------------------- Games ------------------------------- */

/** Record a finished game and get the player's updated stats back. */
export const submitResult = (username, difficulty, result) =>
  api.post('/game/result', { username, difficulty, result }).then((r) => r.data);

/** Fetch the leaderboard. */
export const getLeaderboard = (limit = 10) =>
  api.get(`/leaderboard?limit=${limit}`).then((r) => r.data);

/** Fetch one player's recent match history. */
export const getMatchHistory = (username) =>
  api.get(`/matches/${encodeURIComponent(username)}`).then((r) => r.data);

export default api;
