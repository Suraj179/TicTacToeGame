/**
 * components/DifficultySelector.jsx
 * ---------------------------------------------------------------------
 * Three-way toggle for the bot difficulty. Controlled component:
 * the selected value and the change handler come from the parent.
 *
 * Props:
 *   value     'easy' | 'intermediate' | 'expert'
 *   onChange  (level) => void
 *   disabled  true to lock the selector mid-game
 */
const LEVELS = [
  { id: 'easy', label: 'Easy', hint: 'Random moves' },
  { id: 'intermediate', label: 'Intermediate', hint: 'Half-smart' },
  { id: 'expert', label: 'Expert', hint: 'Unbeatable' },
];

function DifficultySelector({ value, onChange, disabled }) {
  return (
    <div className="difficulty">
      <span className="difficulty-title">Difficulty</span>
      <div className="difficulty-options">
        {LEVELS.map((lvl) => (
          <button
            key={lvl.id}
            className={`diff-btn ${value === lvl.id ? 'active' : ''}`}
            onClick={() => onChange(lvl.id)}
            disabled={disabled}
            title={lvl.hint}
          >
            <span className="diff-label">{lvl.label}</span>
            <span className="diff-hint">{lvl.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default DifficultySelector;
