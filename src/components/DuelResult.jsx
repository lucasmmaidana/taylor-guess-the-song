import { compareDuel, getRivalTotals } from "../game/duel"
import { formatPoints, summarize } from "../game/score"
import Marks from "./Marks"

function Player({ name, answers, isSurvival, isWinner, totals }) {
  const { correctCount, score } = totals
  const points = `${formatPoints(score)} pts`

  return (
    <div className={`player ${isWinner ? "winner" : ""}`}>
      <h3>
        {name}
        {isWinner && (
          <span role="img" aria-label="Winner">
            {" "}
            🏆
          </span>
        )}
      </h3>
      {/* What decides who wins goes first */}
      <p className="total">{isSurvival ? correctCount : formatPoints(score)}</p>
      <p>{isSurvival ? "in a row" : "points"}</p>
      <p className="detail">
        {isSurvival ? points : <Marks answers={answers} />}
      </p>
    </div>
  )
}

/* Both results side by side, with the winner highlighted */
function DuelResult({ answers, duel }) {
  const difference = compareDuel(answers, duel)
  const isSurvival = Boolean(duel.survival)

  return (
    <div className="duel-result">
      <Player
        name="You"
        answers={answers}
        isSurvival={isSurvival}
        isWinner={difference > 0}
        totals={summarize(answers)}
      />
      <Player
        name="Friend"
        answers={duel.rival}
        isSurvival={isSurvival}
        isWinner={difference < 0}
        totals={getRivalTotals(duel)}
      />
    </div>
  )
}

export default DuelResult
