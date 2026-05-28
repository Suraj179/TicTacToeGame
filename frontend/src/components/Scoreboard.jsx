/**
 * components/Scoreboard.jsx
 * ---------------------------------------------------------------------
 * Shows the current player's name and their win / loss / draw / score
 * tallies. Receives a `user` object from the Game page.
 */
function Scoreboard({ user }) {
  if (!user) return null;

  // Small helper to render each stat tile.
  const stats = [
    { label: 'Wins', value: user.wins, cls: 'stat-win' },
    { label: 'Losses', value: user.losses, cls: 'stat-loss' },
    { label: 'Draws', value: user.draws, cls: 'stat-draw' },
    { label: 'Score', value: user.total_score, cls: 'stat-score' },
  ];

  return (
    <div className="scoreboard">
      <div className="scoreboard-name">
        <span className="player-dot" />
        {user.username}
      </div>
      <div className="stat-grid">
        {stats.map((s) => (
          <div key={s.label} className={`stat ${s.cls}`}>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Scoreboard;
