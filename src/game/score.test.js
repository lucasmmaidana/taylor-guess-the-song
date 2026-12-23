import { expect, test } from "vitest"
import {
  MAX_POINTS,
  MAX_UNLOCKS,
  MIN_POINTS,
  SLOWEST_SECONDS,
  UNLOCK_COST,
} from "../config"
import { getExtremePoints, getSpeedPoints, summarize } from "./score"

test("in extreme unlocking always costs points, also after a while", () => {
  expect(getExtremePoints(0, 0)).toBe(MAX_POINTS)
  expect(getExtremePoints(0, 1)).toBe(MAX_POINTS - UNLOCK_COST)
  for (const seconds of [0, SLOWEST_SECONDS / 2, SLOWEST_SECONDS * 9]) {
    for (let unlocks = 0; unlocks < MAX_UNLOCKS; unlocks++) {
      expect(getExtremePoints(seconds, unlocks + 1)).toBeLessThan(
        getExtremePoints(seconds, unlocks)
      )
    }
  }
  // The links of the duels take no less than this
  expect(getExtremePoints(SLOWEST_SECONDS, MAX_UNLOCKS)).toBeGreaterThanOrEqual(
    MIN_POINTS
  )
})

test("the points go down with the time, up to a limit", () => {
  expect(getSpeedPoints(0)).toBe(MAX_POINTS)
  expect(getSpeedPoints(SLOWEST_SECONDS / 2)).toBe((MAX_POINTS + MIN_POINTS) / 2)
  expect(getSpeedPoints(SLOWEST_SECONDS)).toBe(MIN_POINTS)
  expect(getSpeedPoints(SLOWEST_SECONDS * 9)).toBe(MIN_POINTS)
  expect(getSpeedPoints(1.2345)).toBe(178)
})

test("adds up the points of each answer times its streak", () => {
  const right = (points) => ({ isCorrect: true, points })
  const wrong = { isCorrect: false, points: 0 }
  expect(summarize([right(200), right(50), wrong, right(20)])).toEqual({
    correctCount: 3,
    score: 200 + 50 * 2 + 20,
    streak: 1,
  })
})

test("the answers saved before the speed counted are worth 100", () => {
  expect(summarize([{ isCorrect: true }, { isCorrect: true }]).score).toBe(300)
})
