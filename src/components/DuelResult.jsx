import { compareDuel, getRivalTotals } from "../game/duel"
import { formatPoints, summarize } from "../game/score"
import { getBaseCount, withoutSurprises } from "../game/surprises"
import Marks from "./Marks"

/* Too many for a row of marks in the Eras Tour */
function getDetail({ albumId, answers, isSurvival, totals }) {
  if (isSurvival) return `${formatPoints(totals.score)} pts`
  if (albumId !== "eras") return <Marks answers={withoutSurprises(answers)} />
  return `${totals.correctCount} / ${getBaseCount(albumId)} eras`
}

function Player({ name, albumId, answers, isSurvival, isWinner, totals }) {
  const { correctCount, score } = totals
  const surprises = answers?.filter(({ isSurprise }) => isSurprise) ?? []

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
        {getDetail({ albumId, answers, isSurvival, totals })}
      </p>
      {surprises.length > 0 && (
        <p className="detail">
          Surprise <Marks answers={surprises} />
        </p>
      )}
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
        albumId={duel.albumId}
        answers={answers}
        isSurvival={isSurvival}
        isWinner={difference > 0}
        totals={summarize(answers)}
      />
      <Player
        name="Friend"
        albumId={duel.albumId}
        answers={duel.rival}
        isSurvival={isSurvival}
        isWinner={difference < 0}
        totals={getRivalTotals(duel)}
      />
    </div>
  )
}

export default DuelResult
