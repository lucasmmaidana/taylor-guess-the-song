import { ROUNDS } from "../config"
import { getDailyAnswers, getDailyNumber, getToday } from "../game/daily"
import { formatPoints, summarize } from "../game/score"

function getStatus(answers) {
  if (answers.length === 0) return "Play"
  if (answers.length < ROUNDS) return `Continue ${answers.length}/${ROUNDS}`
  const { correctCount, score } = summarize(answers)
  return `${correctCount}/${ROUNDS} · ${formatPoints(score)} pts`
}

function DailyButton({ daily, mode, onClick }) {
  // The page is also rendered when it's built, days before it's opened
  if (typeof window === "undefined") {
    return <button className="daily-button">Daily</button>
  }
  const today = getToday()

  return (
    <button className="daily-button" onClick={onClick}>
      <span>Daily #{getDailyNumber(today)}</span>
      <span className="status">
        {getStatus(getDailyAnswers(daily, mode, today))}
      </span>
    </button>
  )
}

export default DailyButton
