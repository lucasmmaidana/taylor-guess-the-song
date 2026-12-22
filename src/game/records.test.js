import { afterEach, expect, test, vi } from "vitest"
import { loadRecords, saveRecords } from "./records"

const empty = { bestStreak: 0, scores: {} }

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

test("saves and loads", () => {
  expect(loadRecords()).toEqual(empty)
  const records = { bestStreak: 7, scores: { "audio:1": 900 } }
  saveRecords(records)
  expect(loadRecords()).toEqual(records)
})

test.each(["{", "null", "[]", '"x"', '{"bestStreak":"9","scores":{"a":"b"}}'])(
  "ignores broken data: %s",
  (data) => {
    localStorage.setItem("guess-the-song:records", data)
    expect(loadRecords()).toEqual(empty)
  }
)

test("works without storage", () => {
  const blocked = () => {
    throw new DOMException("Blocked", "SecurityError")
  }
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked)
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked)
  expect(loadRecords()).toEqual(empty)
  expect(() => saveRecords(empty)).not.toThrow()
})
