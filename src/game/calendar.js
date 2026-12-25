import { DAILY_START, ROUNDS } from "../config"
import { getDailyAnswers, getDailyNumber } from "./daily"

const DAY = 86_400_000
const toDate = (time) => new Date(time).toISOString().slice(0, 10)

const format = (date, options) =>
  new Date(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" })

/* "2026-12" is "December 2026" */
export const getMonthName = (month) =>
  format(month, { month: "long", year: "numeric" })

export const getDayName = (date) =>
  format(date, { month: "long", day: "numeric" })

export const getMonth = (date) => date.slice(0, 7)

function addMonth(month, count) {
  const [year, number] = month.split("-").map(Number)
  return getMonth(toDate(Date.UTC(year, number - 1 + count)))
}

/* The month before or after, or null if it has no challenges */
export function moveMonth(month, count, today) {
  const other = addMonth(month, count)
  return other < getMonth(DAILY_START) || other > getMonth(today) ? null : other
}

/* Its dates, and how many days of the first week belong to the month before.
   The weeks start on Sunday */
export function getMonthDays(month) {
  const start = Date.parse(month)
  const count = (Date.parse(addMonth(month, 1)) - start) / DAY
  return {
    offset: new Date(start).getUTCDay(),
    dates: Array.from({ length: count }, (_, i) => toDate(start + i * DAY)),
  }
}

export const hasChallenge = (date, today) =>
  date >= DAILY_START && date <= today

/* Only the last answers were saved before there was a calendar, but the days in a
   row tell of some more */
const isInStreak = ({ count, last }, date) => {
  if (last === null) return false
  const daysAgo = getDailyNumber(last) - getDailyNumber(date)
  return daysAgo >= 0 && daysAgo < count
}

/* new | started | finished | played (nobody knows how it went) */
export function getDayStatus({ daily, days, mode, date }) {
  const { length } = getDailyAnswers(daily, mode, date)
  if (length === ROUNDS) return "finished"
  if (length > 0) return "started"
  const isKnown = Object.values(daily).some((dates) => dates[date])
  return !isKnown && isInStreak(days, date) ? "played" : "new"
}

/* How it went in that mode */
export function getDailyTotals(daily, mode) {
  const finished = Object.values(daily[mode] ?? {}).filter(
    ({ length }) => length === ROUNDS
  )
  return {
    finished: finished.length,
    perfect: finished.filter((answers) =>
      answers.every(({ isCorrect }) => isCorrect)
    ).length,
  }
}
