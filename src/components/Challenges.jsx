import { ROUNDS } from "../config"
import { createExtremeAlbum, createSurvivalAlbum } from "../game/allAlbums"
import { getDailyAnswers, getDailyNumber } from "../game/daily"
import { getMisses } from "../game/misses"
import { formatPoints, recordKey, summarize } from "../game/score"
import useToday from "../hooks/useToday"
import Icon from "./Icon"

const SURVIVAL = createSurvivalAlbum([])
const EXTREME = createExtremeAlbum([])

function getDailyStatus(answers) {
  if (answers.length === 0) return "Play"
  if (answers.length < ROUNDS) return `Round ${answers.length + 1}/${ROUNDS}`
  return `${formatPoints(summarize(answers).score)} pts`
}

function getPracticeStatus(count) {
  if (count === 0) return "No misses"
  return `${count} ${count === 1 ? "miss" : "misses"}`
}

/* The games that aren't about one album. They are small, so that the albums are
   in view too */
function Challenges({
  daily,
  days,
  misses,
  mode,
  records,
  onDaily,
  onSurvival,
  onExtreme,
  onPractice,
}) {
  const today = useToday()
  // Until the one of today is finished, in any mode
  const isDailyWaiting = today !== null && days.last !== today
  const best = records.scores[recordKey(mode, SURVIVAL)]
  // Always by audio
  const extreme = records.scores[recordKey("audio", EXTREME)]
  const missCount = getMisses(misses, mode).length

  return (
    <div className="challenges">
      <button onClick={onDaily}>
        <Icon name="daily" />
        <span>Daily{today && ` #${getDailyNumber(today)}`}</span>
        <span className="status">
          {getDailyStatus(getDailyAnswers(daily, mode, today))}
        </span>
        {isDailyWaiting && <span className="new-dot" aria-hidden="true"></span>}
      </button>
      <button onClick={onSurvival}>
        <Icon name="survival" />
        <span>Survival</span>
        <span className="status">{best ? `Best: ${best}` : "Play"}</span>
      </button>
      <button onClick={onExtreme}>
        <Icon name="extreme" />
        <span>Extreme</span>
        <span className="status">
          {extreme ? `${formatPoints(extreme)} pts` : "1 second"}
        </span>
      </button>
      <button onClick={onPractice} disabled={missCount === 0}>
        <Icon name="practice" />
        <span>Practice</span>
        <span className="status">{getPracticeStatus(missCount)}</span>
      </button>
    </div>
  )
}

export default Challenges
