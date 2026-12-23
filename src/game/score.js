import {
  MAX_MULTIPLIER,
  MAX_POINTS,
  MIN_POINTS,
  SLOWEST_SECONDS,
  SURPRISE_BONUS,
  UNLOCK_COST,
} from "../config.js"

/* What every song was worth before the speed counted */
const OLD_POINTS = 100

/* From 0 to 1 */
const getSlowness = (seconds) => Math.min(seconds / SLOWEST_SECONDS, 1)

/* The faster the answer, the more points */
export function getSpeedPoints(seconds) {
  const slowness = getSlowness(seconds)
  return Math.round(MAX_POINTS - (MAX_POINTS - MIN_POINTS) * slowness)
}

/* The most that a song of extreme gives, from the audio that was unlocked */
export const getExtremeMaximum = (unlocks) => MAX_POINTS - UNLOCK_COST * unlocks

/* Down to a half with the time, so that unlocking always costs something */
export const getExtremePoints = (seconds, unlocks) =>
  Math.round(getExtremeMaximum(unlocks) * (1 - getSlowness(seconds) / 2))

/* Each correct song in a row is worth more than the one before. The extra points
   of a surprise song are always the same */
export const getPoints = (speedPoints, streak, isSurprise = false) =>
  speedPoints * Math.min(streak, MAX_MULTIPLIER) +
  (isSurprise ? SURPRISE_BONUS : 0)

/* The totals of a list of answers in a row, from no streak. The surprise songs only
   count for the score and the streak */
export function summarize(answers) {
  let correctCount = 0
  let score = 0
  let streak = 0
  for (const { isCorrect, isSurprise, points = OLD_POINTS } of answers) {
    streak = isCorrect ? streak + 1 : 0
    if (isCorrect) {
      if (!isSurprise) correctCount += 1
      score += getPoints(points, streak, isSurprise)
    }
  }
  return { correctCount, score, streak }
}

/* A whole album has its own record, apart from the usual game with it */
export const recordKey = (mode, album, kind) =>
  `${mode}:${album.id}${kind === "whole" ? ":whole" : ""}`

/* The same thousands separator everywhere, as the game is in English */
export const formatPoints = (points) => points.toLocaleString("en-US")
