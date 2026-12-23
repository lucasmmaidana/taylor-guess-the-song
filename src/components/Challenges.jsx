import { ROUNDS } from "../config"
import { createExtremeAlbum, createSurvivalAlbum } from "../game/allAlbums"
import { getDailyAnswers, getDailyNumber, getToday } from "../game/daily"
import { getMisses } from "../game/misses"
import { formatPoints, recordKey, summarize } from "../game/score"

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

/* In public/, as the page is also rendered when it's built */
function Icon({ name }) {
  return <img src={`/icons/${name}.webp`} alt="" width="96" height="96" />
}

/* The games that aren't about one album. They are small, so that the albums are
   in view too */
function Challenges({
  daily,
  misses,
  mode,
  records,
  onDaily,
  onSurvival,
  onExtreme,
  onPractice,
}) {
  // The page is also rendered when it's built, days before it's opened
  const today = typeof window === "undefined" ? null : getToday()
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
