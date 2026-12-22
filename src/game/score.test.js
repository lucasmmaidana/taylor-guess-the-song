import { expect, test } from "vitest"
import { MAX_POINTS, MIN_POINTS, SLOWEST_SECONDS } from "../config"
import { getSpeedPoints, summarize } from "./score"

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
