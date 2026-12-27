import { useEffect } from "react"
import { HITS_TO_LEARN, TITLES_SECONDS } from "../config"
import AlbumChip from "../components/AlbumChip"
import Bracelet from "../components/Bracelet"
import Confetti from "../components/Confetti"
import DuelResult from "../components/DuelResult"
import EraRow from "../components/EraRow"
import ExitButton from "../components/ExitButton"
import Marks from "../components/Marks"
import ShareImageButton from "../components/ShareImageButton"
import ShareResult from "../components/ShareResult"
import ShareTextButton from "../components/ShareTextButton"
import SongList from "../components/SongList"
import { getDailyAnswers } from "../game/daily"
import { getDayStreak } from "../game/days"
import {
  compareDuel,
  getChallengeText,
  getDuelMargin,
  getDuelResultText,
} from "../game/duel"
import { getMisses } from "../game/misses"
import { THEMES } from "../game/themes"
import { getBracelets } from "../game/bracelets"
import { getProgressKey } from "../game/progress"
import { formatPoints, recordKey } from "../game/score"
import { getSongCount } from "../game/surprises"
import { getGameStory } from "../share/story"

function formatDays(days, date) {
  const count = getDayStreak(days, date)
  return days.best > count ? `${count} (best ${days.best})` : count
}

/* Only if there was any */
function getSurpriseResults(answers) {
  const surprises = answers.filter(({ isSurprise }) => isSurprise)
  if (surprises.length === 0) return []
  return [["Surprise songs", <Marks key="surprises" answers={surprises} />]]
}

const countTitles = (count) => `${count} ${count === 1 ? "title" : "titles"}`

function getResults(game) {
  const { album, daily, date, days, isNewRecord, mode, records, score } = game
  const record = records.scores[recordKey(mode, album, game.kind)] ?? 0
  if (date) {
    return [
      ["Score", formatPoints(score)],
      ["Your answers", <Marks key="marks" answers={getDailyAnswers(daily, mode, date)} />],
      ...(game.isPast
        ? []
        : [
            ["Days in a row", formatDays(days, date)],
            ["Next challenge", "Tomorrow"],
          ]),
    ]
  }
  if (game.kind === "practice") {
    return [
      ["Score", formatPoints(score)],
      ["Left to practice", getMisses(game.misses, mode).length],
    ]
  }
  if (game.kind === "survival") {
    return [
      ["Score", formatPoints(score)],
      [isNewRecord ? "New record! 🎉" : "Your record", `${record} in a row`],
    ]
  }
  if (game.kind === "titles") {
    return [
      [isNewRecord ? "New record! 🎉" : "Your record", countTitles(record)],
      ["Mistakes", game.answers.length - game.correctCount],
    ]
  }
  if (game.kind === "whole") {
    return [
      ["Score", formatPoints(score)],
      [
        isNewRecord ? "New record! 🎉" : "Your record",
        `${record} / ${game.rounds}`,
      ],
    ]
  }
  const recordLabel = game.kind === "album" ? "Album record" : "Your record"
  return [
    ["Score", formatPoints(score)],
    ...getSurpriseResults(game.answers),
    [
      isNewRecord ? "New record! 🎉" : recordLabel,
      formatPoints(record),
    ],
    ["Best streak", records.bestStreak],
  ]
}

const isCompleted = ({ correctCount, kind, rounds }) =>
  kind === "whole" && correctCount === rounds

function getTitle(game) {
  const { answers, correctCount, date, duel, kind } = game
  const count = getSongCount(game)
  if (duel) {
    const difference = compareDuel(answers, duel)
    if (difference === 0) return "It's a tie!"
    return difference > 0 ? "You won! 🏆" : "Your friend won!"
  }
  if (kind === "practice" && getMisses(game.misses, game.mode).length === 0) {
    return "No misses left! 🎉"
  }
  if (kind === "survival") {
    if (correctCount === answers.length) return "You know them all! 🏆"
    return game.isNewRecord ? "You did great!" : "Maybe try again?"
  }
  if (kind === "titles") return "Time's up! ⏰"
  if (isCompleted(game)) return "Album completed! 🏆"
  if (kind === "eras" && correctCount === count) return "You know every era! 🏆"
  if (correctCount > count / 2) return "You did great!"
  if (game.isPast) return "Maybe the next one?"
  return date ? "Maybe tomorrow?" : "Maybe try again?"
}

/* What was guessed */
const THINGS = { eras: "eras", covers: "albums", verses: "lyrics" }

function getSubtitle(game) {
  const { answers, correctCount, duel, kind } = game
  if (duel) return getDuelMargin(answers, duel)
  if (kind === "survival") {
    return (
      <>
        You guessed <mark>{correctCount}</mark>{" "}
        {correctCount === 1 ? "song" : "songs"} in a row.
      </>
    )
  }
  if (kind === "titles") {
    return (
      <>
        You completed <mark>{countTitles(correctCount)}</mark> in{" "}
        {TITLES_SECONDS} seconds.
      </>
    )
  }
  return (
    <>
      You guessed{" "}
      <mark>
        {correctCount} / {getSongCount(game)}
      </mark>{" "}
      {THINGS[kind] ?? "songs"}.
    </>
  )
}

function Actions({ game, albums }) {
  const { album, answers, daily, date, days, duel, exit, kind, mode, seed } =
    game
  const { origin } = window.location

  if (date) {
    return (
      <ShareResult
        date={date}
        mode={mode}
        answers={getDailyAnswers(daily, mode, date)}
        dayStreak={game.isPast ? 0 : getDayStreak(days, date)}
      />
    )
  }
  if (duel) {
    return (
      <div className="share-result">
        <ShareTextButton
          className="button-primary"
          text={getDuelResultText({ origin, album, answers, duel })}
        >
          Send the result
        </ShareTextButton>
        <ShareImageButton className="button-text" story={getGameStory(game)}>
          Share as a story
        </ShareImageButton>
        <button className="button-text" onClick={exit}>
          Play something else
        </button>
      </div>
    )
  }
  if (kind === "practice") {
    const hasMisses = getMisses(game.misses, mode).length > 0
    return (
      <div className="share-result">
        {hasMisses && (
          <button
            className="button-primary"
            onClick={() => game.startPractice(albums, mode)}
          >
            Keep practicing
          </button>
        )}
        <button
          className={hasMisses ? "button-text" : "button-primary"}
          onClick={exit}
        >
          Play something else
        </button>
      </div>
    )
  }
  if (kind === "whole") {
    const isDone = isCompleted(game)
    return (
      <div className="share-result">
        <button
          className="button-primary"
          onClick={isDone ? exit : () => game.startWhole(album, mode)}
        >
          {isDone ? "Play something else" : "Try again"}
        </button>
        <ShareImageButton className="button-text" story={getGameStory(game)}>
          Share as a story
        </ShareImageButton>
      </div>
    )
  }
  // They don't have a number of songs
  const isEndless = ["survival", "titles"].includes(kind)
  // All the albums at once would never end
  const hasWhole = kind === "album" && album.id !== "all"
  const isHalfway = Boolean(game.progress[getProgressKey(mode, album)])
  // The link of a duel only has songs to guess by their title
  const canChallenge = !["covers", "verses", "titles", "theme"].includes(kind)
  const startAgain = {
    survival: () => game.startSurvival(albums, mode),
    extreme: () => game.startExtreme(albums),
    eras: () => game.startEras(albums, mode),
    covers: () => game.startCovers(albums),
    verses: () => game.startVerses(albums),
    titles: () => game.startTitles(albums),
    theme: () =>
      game.startTheme(
        THEMES.find(({ id }) => id === album.id),
        albums,
        mode
      ),
  }
  return (
    <div className="share-result">
      {hasWhole && (
        <button
          className="button-primary"
          onClick={() => game.startWhole(album, mode)}
        >
          {isHalfway ? "Continue the whole album" : "Play the whole album"}
        </button>
      )}
      <button
        className={hasWhole ? "button-text" : "button-primary"}
        onClick={startAgain[kind] ?? exit}
      >
        Start again
      </button>
      {/* There is nothing to beat if none was guessed */}
      {(!isEndless || game.correctCount > 0) && (
        <>
          {canChallenge && (
            <ShareTextButton
              className="button-text"
              text={getChallengeText({ origin, mode, album, seed, answers })}
            >
              Challenge a friend
            </ShareTextButton>
          )}
          <ShareImageButton
            className="button-text"
            story={getGameStory(game, albums)}
          >
            Share as a story
          </ShareImageButton>
        </>
      )}
    </div>
  )
}

function NewBracelets({ ids }) {
  if (ids.length === 0) return null
  return (
    <div className="new-bracelets">
      {/* Once the beads are in their place */}
      <Confetti delay={800} />
      <h3>{ids.length === 1 ? "New bracelet!" : "New bracelets!"}</h3>
      <ul>
        {getBracelets(ids).map((bracelet) => (
          <li key={bracelet.id}>
            <Bracelet className="threading" bracelet={bracelet} />
            <span className="visually-hidden">{bracelet.text}:</span>
            <span className="goal">{bracelet.goal}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* `isBack` if it was opened from another screen, instead of ending a game that
   started at the home page */
function Over({ game, albums, isBack }) {
  // The last question may have been scrolled down
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])

  const { album, answers, daily, date, duel, exit, kind, mode } = game

  return (
    <div className="over main-container">
      <div className="screen">
        <div>
          <ExitButton isBack={isBack} onClick={exit} />
          <header>
            <AlbumChip album={album} />
          </header>
          <h1>{getTitle(game)}</h1>
          <h2>{getSubtitle(game)}</h2>
          {kind === "practice" && (
            <p className="hint">
              A song leaves the list once you get it right {HITS_TO_LEARN}{" "}
              times.
            </p>
          )}
          {kind === "eras" && (
            <EraRow className="big" albums={albums} answers={answers} />
          )}
          {isCompleted(game) && (
            <p className="hint">Its cover is on your shelf now.</p>
          )}
          {duel ? (
            <DuelResult answers={answers} duel={duel} />
          ) : (
            <dl className="results">
              {getResults(game).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <NewBracelets ids={game.newBracelets} />
        </div>
        <Actions game={game} albums={albums} />
      </div>
      <SongList
        album={album}
        answers={date ? getDailyAnswers(daily, mode, date) : answers}
      />
    </div>
  )
}

export default Over
