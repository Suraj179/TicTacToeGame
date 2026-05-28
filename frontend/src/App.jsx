/**
 * App.jsx
 * ---------------------------------------------------------------------
 * Top-level component. Sets up client-side routing with React Router:
 *     /            → Register (entry screen)
 *     /game        → Game
 *     /leaderboard → Leaderboard
 * Any unknown path redirects home.
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Register from './pages/Register';
import Game from './pages/Game';
import Leaderboard from './pages/Leaderboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/game" element={<Game />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        {/* Fallback: send unknown routes back to the start. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
