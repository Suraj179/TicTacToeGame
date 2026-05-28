/**
 * components/Cell.jsx
 * ---------------------------------------------------------------------
 * A single square on the board. Purely presentational — it just shows
 * its value and reports clicks upward. All game logic lives in the
 * parent (Game page).
 *
 * Props:
 *   value      'X' | 'O' | null
 *   onClick    called when the cell is clicked
 *   isWinning  true if this cell is part of the winning line (glows)
 *   disabled   true when clicks should be ignored
 *   index      cell index 0–8 (used for staggered entry animation)
 */
function Cell({ value, onClick, isWinning, disabled, index }) {
  // Build the className list conditionally for clean styling hooks.
  const classes = ['cell'];
  if (value) classes.push('filled', value === 'X' ? 'cell-x' : 'cell-o');
  if (isWinning) classes.push('winning');
  if (disabled) classes.push('disabled');

  return (
    <button
      className={classes.join(' ')}
      onClick={onClick}
      disabled={disabled || Boolean(value)}
      // tiny per-cell delay creates a staggered "deal-in" effect
      style={{ animationDelay: `${index * 40}ms` }}
      aria-label={value ? `Cell ${index + 1}, ${value}` : `Empty cell ${index + 1}`}
    >
      {/* The symbol gets its own span so we can animate it independently. */}
      {value && <span className="symbol">{value}</span>}
    </button>
  );
}

export default Cell;
