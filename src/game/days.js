import { ROUNDS } from "../config"
import { getDailyNumber, loadDaily } from "./daily"
import { load, save } from "./storage"

/* The days in a row with a finished daily challenge, in any mode:
   { count, best, last } where `last` is the date of the last one */
const noDays = { count: 0, best: 0, last: null }

const daysBetween = (from, to) => getDailyNumber(to) - getDailyNumber(from)

export function addDay(days, date) {
  const gap = days.last === null ? Infinity : daysBetween(days.last, date)
  // It was already counted. It's negative if the clock went back
  if (gap <= 0) return days
  const count = gap === 1 ? days.count + 1 : 1
  return { count, best: Math.max(count, days.best), last: date }
}

/* It isn't lost until a whole day goes by without playing */
export const getDayStreak = ({ count, last }, today) =>
  last !== null && daysBetween(last, today) <= 1 ? count : 0

const isCount = (value) => Number.isInteger(value) && value > 0

const isSaved = (days) =>
  isCount(days?.count) &&
  isCount(days.best) &&
  !Number.isNaN(Date.parse(days.last))

export function loadDays() {
  const saved = load("days")
  if (isSaved(saved)) return saved
  // Whoever played before the days were counted keeps the ones that are known
  return Object.values(loadDaily())
    .flatMap(Object.entries)
    .filter(([, answers]) => answers.length === ROUNDS)
    .map(([date]) => date)
    .sort()
    .reduce(addDay, noDays)
}

export function saveDays(days) {
  if (days.last !== null) save("days", days)
}
