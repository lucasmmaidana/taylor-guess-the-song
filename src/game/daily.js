import { ALBUMS, ARTIST, DAILY_START, MODES, ROUNDS } from "../config.js"
import { createAllAlbums } from "./allAlbums.js"
import { isStoreUrl } from "./appleMusic.js"
import { formatPoints, summarize } from "./score.js"
import { load, save } from "./storage.js"

/* The player's own date, as "2026-12-31": the challenge changes at midnight */
export function getToday(now = new Date()) {
  const pad = (number) => String(number).padStart(2, "0")
  return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join(
    "-"
  )
}

/* The first challenge is #1 */
export const getDailyNumber = (date) =>
  Math.round((Date.parse(date) - Date.parse(DAILY_START)) / 86_400_000) + 1

/* What the quiz needs, as if it were an album. The covers may still be loading */
export const createDailyAlbum = (albums) => ({
  id: "daily",
  albumIds: ALBUMS.map(({ id }) => id),
  name: "Daily challenge",
  thumbUrl: albums.length > 0 ? createAllAlbums(albums).thumbUrl : undefined,
})

/* What was answered in the challenge of that date and mode, if it was started.
   `daily` only keeps the last one of each mode: { lyrics: { date, answers } } */
export const getDailyAnswers = (daily, mode, date) =>
  daily[mode]?.date === date ? daily[mode].answers : []

const isAnswer = (answer) =>
  typeof answer?.title === "string" &&
  typeof answer.isCorrect === "boolean" &&
  // The first ones didn't have them
  (answer.points === undefined || Number.isInteger(answer.points)) &&
  (answer.url === undefined || isStoreUrl(answer.url))

export function loadDaily() {
  const saved = load("daily")
  return Object.fromEntries(
    MODES.map(({ id }) => [id, saved?.[id]]).filter(
      ([, game]) =>
        typeof game?.date === "string" &&
        Array.isArray(game.answers) &&
        game.answers.length <= ROUNDS &&
        game.answers.every(isAnswer)
    )
  )
}

export const saveDaily = (daily) => save("daily", daily)

export const getModeLabel = (mode) => MODES.find(({ id }) => id === mode).label

export const toMarks = (answers) =>
  answers.map(({ isCorrect }) => (isCorrect ? "✅" : "❌")).join("")

export function getShareText({ date, mode, answers, url }) {
  const { correctCount, score } = summarize(answers)
  return [
    `Guess the song: ${ARTIST}`,
    `Daily #${getDailyNumber(date)} · ${getModeLabel(mode)} · ${correctCount}/${ROUNDS} · ${formatPoints(score)} pts`,
    toMarks(answers),
    url,
  ].join("\n")
}
