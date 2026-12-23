import { ROUNDS } from "../config"
import AlbumChip from "../components/AlbumChip"
import ExitButton from "../components/ExitButton"
import ShareResult from "../components/ShareResult"
import { getDailyAnswers, toMarks } from "../game/daily"
import { getDayStreak } from "../game/days"
import { formatPoints, recordKey } from "../game/score"

function formatDays(days, date) {
  const count = getDayStreak(days, date)
  return days.best > count ? `${count} (best ${days.best})` : count
}

function getResults({ album, daily, date, days, isNewRecord, mode, records, score }) {
  if (date) {
    return [
      ["Score", formatPoints(score)],
      ["Your answers", toMarks(getDailyAnswers(daily, mode, date))],
      ["Days in a row", formatDays(days, date)],
      ["Next challenge", "Tomorrow"],
    ]
  }
  return [
    ["Score", formatPoints(score)],
    [
      isNewRecord ? "New record! 🎉" : "Album record",
      formatPoints(records.scores[recordKey(mode, album)] ?? 0),
    ],
    ["Best streak", records.bestStreak],
  ]
}

function getTitle({ correctCount, date }) {
  if (correctCount > ROUNDS / 2) return "You did great!"
  return date ? "Maybe tomorrow?" : "Maybe try again?"
}

function Over({ game }) {
  const { album, correctCount, daily, date, days, exit, mode } = game

  return (
    <div className="over main-container">
      <div>
        <ExitButton onClick={exit} />
        <header>
          <AlbumChip album={album} />
        </header>
        <h1>{getTitle(game)}</h1>
        <h2>
          You guessed{" "}
          <mark>
            {correctCount} / {ROUNDS}
          </mark>{" "}
          songs.
        </h2>
        <dl className="results">
          {getResults(game).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {date ? (
        <ShareResult
          date={date}
          mode={mode}
          answers={getDailyAnswers(daily, mode, date)}
          dayStreak={getDayStreak(days, date)}
        />
      ) : (
        <button className="button-primary" onClick={exit}>
          Start again
        </button>
      )}
    </div>
  )
}

export default Over
