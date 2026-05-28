/**
 * components/Board.jsx
 * ---------------------------------------------------------------------
 * Renders the 3x3 grid of Cells. Like Cell, this is presentational:
 * it receives the board array and a click handler from the Game page.
 *
 * Props:
 *   board        array of 9 values
 *   onCellClick  (index) => void
 *   winningLine  array of 3 indices to highlight, or null
 *   disabled     true to block all clicks (bot's turn / game over)
 */
import Cell from './Cell';

function Board({ board, onCellClick, winningLine, disabled }) {
  return (
    <div className="board">
      {board.map((value, i) => (
        <Cell
          key={i}
          index={i}
          value={value}
          isWinning={Boolean(winningLine && winningLine.includes(i))}
          disabled={disabled}
          onClick={() => onCellClick(i)}
        />
      ))}
    </div>
  );
}

export default Board;
