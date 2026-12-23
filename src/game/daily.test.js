import { afterEach, expect, test } from "vitest"
import { DAILY_START } from "../config"
import { getDailyNumber, getShareText, getToday, loadDaily, saveDaily } from "./daily"

afterEach(() => localStorage.clear())

test("the day changes at the player's midnight", () => {
  expect(getToday(new Date(2027, 0, 5, 0, 0))).toBe("2027-01-05")
  expect(getToday(new Date(2027, 0, 5, 23, 59))).toBe("2027-01-05")
})

test("numbers the days from the first challenge", () => {
  expect(getDailyNumber(DAILY_START)).toBe(1)
  expect(getDailyNumber("2027-12-22")).toBe(366)
})

const answers = [true, true, false, true, true].map((isCorrect, i) => ({
  title: `Song ${i}`,
  isCorrect,
  points: isCorrect ? 100 : 0,
}))

test("the shared result doesn't give the songs away", () => {
  const url = "https://example.com"
  expect(getShareText({ date: DAILY_START, mode: "audio", answers, url })).toBe(
    "Guess the song: Taylor Swift\n" +
      "Daily #1 · Audio · 4/5 · 600 pts\n" +
      "✅✅❌✅✅\n" +
      url
  )
})

test("saves and loads, ignoring broken data", () => {
  expect(loadDaily()).toEqual({})
  const daily = { lyrics: { date: DAILY_START, answers } }
  saveDaily(daily)
  expect(loadDaily()).toEqual(daily)
  saveDaily({ ...daily, audio: { date: DAILY_START, answers: [{ ...answers[0], points: "1" }] }, other: 1 })
  expect(loadDaily()).toEqual(daily)
  const url = "javascript:alert(1)"
  saveDaily({ ...daily, audio: { date: DAILY_START, answers: [{ ...answers[0], url }] } })
  expect(loadDaily()).toEqual(daily)
})
