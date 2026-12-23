import { afterEach, expect, test } from "vitest"
import { ROUNDS } from "../config"
import { saveDaily } from "./daily"
import { addDay, getDayStreak, loadDays, saveDays } from "./days"

const none = { count: 0, best: 0, last: null }
const play = (...dates) => dates.reduce(addDay, none)

afterEach(() => localStorage.clear())

test("counts the days in a row, once each", () => {
  expect(play("2026-12-30", "2026-12-31", "2026-12-31", "2027-01-01")).toEqual({
    count: 3,
    best: 3,
    last: "2027-01-01",
  })
})

test("missing a day starts over, but keeps the best", () => {
  const days = play("2026-12-22", "2026-12-23", "2026-12-25")
  expect(days).toEqual({ count: 1, best: 2, last: "2026-12-25" })
})

test("the clocks changing doesn't end the streak", () => {
  expect(play("2027-03-27", "2027-03-28", "2027-03-29").count).toBe(3)
})

test("going back a day doesn't count twice", () => {
  const days = play("2026-12-22", "2026-12-23")
  expect(addDay(days, "2026-12-22")).toBe(days)
  expect(getDayStreak(days, "2026-12-22")).toBe(2)
})

test("the streak lasts until a whole day goes by", () => {
  const days = play("2026-12-22", "2026-12-23")
  expect(getDayStreak(days, "2026-12-23")).toBe(2)
  expect(getDayStreak(days, "2026-12-24")).toBe(2)
  expect(getDayStreak(days, "2026-12-25")).toBe(0)
  expect(getDayStreak(none, "2026-12-25")).toBe(0)
})

test("saves and loads", () => {
  expect(loadDays()).toEqual(none)
  const days = play("2026-12-22", "2026-12-23")
  saveDays(days)
  expect(loadDays()).toEqual(days)
})

test.each(["{", "[]", '{"count":"3","best":3,"last":"2026-12-22"}', '{"count":3,"best":3,"last":"x"}'])(
  "ignores broken data: %s",
  (data) => {
    localStorage.setItem("guess-the-song:days", data)
    expect(loadDays()).toEqual(none)
  }
)

test("starts from the challenges that were already finished", () => {
  const answers = Array(ROUNDS).fill({ title: "One", isCorrect: true })
  saveDaily({
    lyrics: { date: "2026-12-23", answers },
    audio: { date: "2026-12-22", answers },
  })
  expect(loadDays()).toEqual({ count: 2, best: 2, last: "2026-12-23" })
  saveDaily({ lyrics: { date: "2026-12-23", answers: answers.slice(1) } })
  expect(loadDays()).toEqual(none)
})
