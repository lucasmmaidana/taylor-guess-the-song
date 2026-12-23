import { ROUNDS } from "../config"
import { createSurvivalAlbum } from "../game/allAlbums"
import { getDailyAnswers, getDailyNumber, getToday } from "../game/daily"
import { getMisses } from "../game/misses"
import { formatPoints, recordKey, summarize } from "../game/score"
import { CALENDAR, HEART, REPEAT } from "./icons"

const SURVIVAL = createSurvivalAlbum([])

function getDailyStatus(answers) {
  if (answers.length === 0) return "Play"
  if (answers.length < ROUNDS) return `Round ${answers.length + 1}/${ROUNDS}`
  return `${formatPoints(summarize(answers).score)} pts`
}

function getPracticeStatus(count) {
  if (count === 0) return "No misses"
  return `${count} ${count === 1 ? "miss" : "misses"}`
}

function Icon({ path }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d={path} clipRule="evenodd" />
    </svg>
  )
}

/* The games that aren't about one album. In a single row, so that the albums
   are in view too */
function Challenges({
  daily,
  misses,
  mode,
  records,
  onDaily,
  onSurvival,
  onPractice,
}) {
  // The page is also rendered when it's built, days before it's opened
  const today = typeof window === "undefined" ? null : getToday()
  const best = records.scores[recordKey(mode, SURVIVAL)]
  const missCount = getMisses(misses, mode).length

  return (
    <div className="challenges">
      <button onClick={onDaily}>
        <Icon path={CALENDAR} />
        <span>Daily{today && ` #${getDailyNumber(today)}`}</span>
        <span className="status">
          {getDailyStatus(getDailyAnswers(daily, mode, today))}
        </span>
      </button>
      <button onClick={onSurvival}>
        <Icon path={HEART} />
        <span>Survival</span>
        <span className="status">{best ? `Best: ${best}` : "Play"}</span>
      </button>
      <button onClick={onPractice} disabled={missCount === 0}>
        <Icon path={REPEAT} />
        <span>Practice</span>
        <span className="status">{getPracticeStatus(missCount)}</span>
      </button>
    </div>
  )
}

export default Challenges
