import { ARTIST, DAILY_START, MODES, ROUNDS } from "../config.js"
import { isStoreUrl } from "./appleMusic.js"
import { formatPoints, summarize } from "./score.js"
import { load, save } from "./storage.js"
import { withoutSurprises } from "./surprises.js"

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

/* What was answered in the challenge of that date and mode, if it was started.
   `daily` keeps them all: { lyrics: { "2026-12-31": answers } } */
export const getDailyAnswers = (daily, mode, date) => daily[mode]?.[date] ?? []

const isAnswer = (answer) =>
  typeof answer?.title === "string" &&
  typeof answer.isCorrect === "boolean" &&
  // The first ones didn't have them
  (answer.points === undefined || Number.isInteger(answer.points)) &&
  (answer.url === undefined || isStoreUrl(answer.url))

const isGame = ([date, answers]) =>
  /^\d{4}-\d\d-\d\d$/.test(date) &&
  !Number.isNaN(Date.parse(date)) &&
  Array.isArray(answers) &&
  answers.length <= ROUNDS &&
  answers.every(isAnswer)

/* Before there was a calendar only the last one of each mode was kept:
   { lyrics: { date, answers } } */
const loadLast = () =>
  Object.fromEntries(
    Object.entries(load("daily") ?? {}).map(([mode, game]) => [
      mode,
      { [game?.date]: game?.answers },
    ])
  )

export function loadDaily() {
  const saved = load("dailies") ?? loadLast()
  return Object.fromEntries(
    MODES.map(({ id }) => [
      id,
      Object.fromEntries(Object.entries(saved[id] ?? {}).filter(isGame)),
    ]).filter(([, dates]) => Object.keys(dates).length > 0)
  )
}

export const saveDaily = (daily) => save("dailies", daily)

export const getModeLabel = (mode) => MODES.find(({ id }) => id === mode).label

export const toMarks = (answers) =>
  withoutSurprises(answers)
    .map(({ isCorrect }) => (isCorrect ? "✅" : "❌"))
    .join("")

export function getShareText({ date, mode, answers, url }) {
  const { correctCount, score } = summarize(answers)
  return [
    `Guess the song: ${ARTIST}`,
    `Daily #${getDailyNumber(date)} · ${getModeLabel(mode)} · ${correctCount}/${ROUNDS} · ${formatPoints(score)} pts`,
    toMarks(answers),
    url,
  ].join("\n")
}
