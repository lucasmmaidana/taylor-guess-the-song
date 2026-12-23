import {
  MAX_MULTIPLIER,
  MAX_POINTS,
  MIN_POINTS,
  SLOWEST_SECONDS,
} from "../config.js"

/* What every song was worth before the speed counted */
const OLD_POINTS = 100

/* The faster the answer, the more points */
export function getSpeedPoints(seconds) {
  const slowness = Math.min(seconds / SLOWEST_SECONDS, 1)
  return Math.round(MAX_POINTS - (MAX_POINTS - MIN_POINTS) * slowness)
}

/* Each correct song in a row is worth more than the one before */
export const getPoints = (speedPoints, streak) =>
  speedPoints * Math.min(streak, MAX_MULTIPLIER)

/* The totals of a list of answers in a row, from no streak */
export function summarize(answers) {
  let correctCount = 0
  let score = 0
  let streak = 0
  for (const { isCorrect, points = OLD_POINTS } of answers) {
    streak = isCorrect ? streak + 1 : 0
    if (isCorrect) {
      correctCount += 1
      score += getPoints(points, streak)
    }
  }
  return { correctCount, score, streak }
}

export const recordKey = (mode, album) => `${mode}:${album.id}`

/* The same thousands separator everywhere, as the game is in English */
export const formatPoints = (points) => points.toLocaleString("en-US")
