import { useEffect } from "react"
import { ROUNDS } from "../config"
import AlbumChip from "../components/AlbumChip"
import ExitButton from "../components/ExitButton"
import ShareResult from "../components/ShareResult"
import ShareTextButton from "../components/ShareTextButton"
import SongList from "../components/SongList"
import { getDailyAnswers, toMarks } from "../game/daily"
import { getDayStreak } from "../game/days"
import {
  compareDuel,
  getChallengeText,
  getDuelResultText,
} from "../game/duel"
import { formatPoints, recordKey, summarize } from "../game/score"

function formatDays(days, date) {
  const count = getDayStreak(days, date)
  return days.best > count ? `${count} (best ${days.best})` : count
}

function getResults(game) {
  const { album, daily, date, days, duel, isNewRecord, mode, records, score } =
    game
  if (duel) {
    return [
      ["Your score", formatPoints(score)],
      ["Your answers", toMarks(game.answers)],
      ["Friend's score", formatPoints(summarize(duel.rival).score)],
      ["Friend's answers", toMarks(duel.rival)],
    ]
  }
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

function getTitle({ answers, correctCount, date, duel }) {
  if (duel) {
    const difference = compareDuel(answers, duel.rival)
    if (difference === 0) return "It's a tie!"
    return difference > 0 ? "You won! 🏆" : "Your friend won!"
  }
  if (correctCount > ROUNDS / 2) return "You did great!"
  return date ? "Maybe tomorrow?" : "Maybe try again?"
}

function Actions({ game }) {
  const { album, answers, daily, date, days, duel, exit, mode, seed } = game
  const { origin } = window.location

  if (date) {
    return (
      <ShareResult
        date={date}
        mode={mode}
        answers={getDailyAnswers(daily, mode, date)}
        dayStreak={getDayStreak(days, date)}
      />
    )
  }
  if (duel) {
    const { rival } = duel
    return (
      <div className="share-result">
        <ShareTextButton
          className="button-primary"
          text={getDuelResultText({ origin, mode, album, answers, rival })}
        >
          Send the result
        </ShareTextButton>
        <button className="button-text" onClick={exit}>
          Play something else
        </button>
      </div>
    )
  }
  return (
    <div className="share-result">
      <button className="button-primary" onClick={exit}>
        Start again
      </button>
      <ShareTextButton
        className="button-text"
        text={getChallengeText({ origin, mode, album, seed, answers })}
      >
        Challenge a friend
      </ShareTextButton>
    </div>
  )
}

function Over({ game }) {
  // The last question may have been scrolled down
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])

  const { album, answers, correctCount, daily, date, exit, mode } = game

  return (
    <div className="over main-container">
      <div className="screen">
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
        <Actions game={game} />
      </div>
      <SongList
        album={album}
        answers={date ? getDailyAnswers(daily, mode, date) : answers}
      />
    </div>
  )
}

export default Over
