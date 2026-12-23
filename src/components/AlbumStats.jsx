import { MODES } from "../config"
import { formatPoints } from "../game/score"
import { summarizeStats } from "../game/stats"

const UNKNOWN = "–"

const formatSongs = (count) =>
  count ? `${count} ${count === 1 ? "song" : "songs"}` : UNKNOWN

function AlbumStats({ mode, record, stats, wholeRecord }) {
  const { accuracy, games, guessed, hardest, seconds } = summarizeStats(stats)
  // There are records from before the games were counted
  const known = Math.max(games, (record ? 1 : 0) + (wholeRecord ? 1 : 0))
  const highlights = [
    ["Games", formatPoints(known)],
    ["Right", accuracy === null ? UNKNOWN : `${Math.round(accuracy * 100)}%`],
    ["Avg. time", seconds === null ? UNKNOWN : `${seconds.toFixed(1)}s`],
  ]
  const details = [
    ["Quick game record", record ? formatPoints(record) : UNKNOWN],
    ["Whole album record", formatSongs(wholeRecord)],
    ["Guessed at least once", formatSongs(guessed)],
    ["Your hardest song", hardest ?? UNKNOWN],
  ]

  return (
    <section className="album-stats" data-fades>
      <div className="challenges-title">
        <h3>Your stats</h3>
        <span className="day-streak">
          {MODES.find(({ id }) => id === mode).label}
        </span>
      </div>
      <dl className="highlights">
        {highlights.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <dl className="results">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default AlbumStats
