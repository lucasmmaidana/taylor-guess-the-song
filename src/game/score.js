import { MAX_MULTIPLIER, POINTS } from "../config"

/* Each correct song in a row is worth more than the one before */
export const getPoints = (streak) => POINTS * Math.min(streak, MAX_MULTIPLIER)

/* The totals of a list of answers in a row, from no streak */
export function summarize(answers) {
  let correctCount = 0
  let score = 0
  let streak = 0
  for (const { isCorrect } of answers) {
    streak = isCorrect ? streak + 1 : 0
    if (isCorrect) {
      correctCount += 1
      score += getPoints(streak)
    }
  }
  return { correctCount, score, streak }
}

export const recordKey = (mode, album) => `${mode}:${album.id}`

/* The same thousands separator everywhere, as the game is in English */
export const formatPoints = (points) => points.toLocaleString("en-US")
