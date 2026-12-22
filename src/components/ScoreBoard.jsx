import { formatPoints } from "../game/score"

function ScoreBoard({ score, streak }) {
  return (
    <div className="score-board">
      {streak > 1 && (
        <span className="streak">
          <span aria-hidden="true">🔥</span> {streak} in a row
        </span>
      )}
      <span className="points">
        <strong>{formatPoints(score)}</strong> pts
      </span>
    </div>
  )
}

export default ScoreBoard
