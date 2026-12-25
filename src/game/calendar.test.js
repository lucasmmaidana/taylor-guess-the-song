import { expect, test } from "vitest"
import { ROUNDS } from "../config"
import {
  getDailyTotals,
  getDayStatus,
  getMonthDays,
  getMonthName,
  hasChallenge,
  moveMonth,
} from "./calendar"

const TODAY = "2027-02-10"

test("lays out each month from its first weekday", () => {
  // A Tuesday
  const december = getMonthDays("2026-12")
  expect(december.offset).toBe(2)
  expect(december.dates).toHaveLength(31)
  expect(december.dates.at(-1)).toBe("2026-12-31")
  expect(getMonthDays("2028-02").dates).toHaveLength(29)
  expect(getMonthName("2027-01")).toBe("January 2027")
})

test("goes from the first challenge to the one of today", () => {
  expect(moveMonth("2027-01", -1, TODAY)).toBe("2026-12")
  expect(moveMonth("2026-12", -1, TODAY)).toBeNull()
  expect(moveMonth("2026-12", 1, TODAY)).toBe("2027-01")
  expect(moveMonth("2027-02", 1, TODAY)).toBeNull()
  expect(hasChallenge("2026-12-21", TODAY)).toBe(false)
  expect(hasChallenge("2026-12-22", TODAY)).toBe(true)
  expect(hasChallenge(TODAY, TODAY)).toBe(true)
  expect(hasChallenge("2027-02-11", TODAY)).toBe(false)
})

const play = (count, isCorrect = true) => Array(count).fill({ isCorrect })
const daily = {
  audio: {
    "2027-02-07": play(ROUNDS),
    "2027-02-08": play(ROUNDS, false),
    "2027-02-09": play(2),
  },
}
const days = { count: 4, best: 4, last: "2027-02-09" }

test("tells how each day went", () => {
  const getStatus = (date, mode = "audio") =>
    getDayStatus({ daily, days, mode, date })
  expect(getStatus("2027-02-07")).toBe("finished")
  expect(getStatus("2027-02-09")).toBe("started")
  expect(getStatus(TODAY)).toBe("new")
  // Its answers weren't saved, but it's one of the days in a row
  expect(getStatus("2027-02-06")).toBe("played")
  expect(getStatus("2027-02-05")).toBe("new")
  // It was in the other mode
  expect(getStatus("2027-02-07", "lyrics")).toBe("new")
  expect(getDailyTotals(daily, "audio")).toEqual({ finished: 2, perfect: 1 })
  expect(getDailyTotals(daily, "lyrics")).toEqual({ finished: 0, perfect: 0 })
})
