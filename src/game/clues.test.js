import { expect, test } from "vitest"
import { getLinePairs } from "./clues"

test.each([
  ["Don’t Blame Me", ["a", "b", "Don't blame me, love", "c", "d"]],
  ["Mary's Song (Oh My My My)", ["a", "b", "this is mary's song", "c", "d"]],
  ["Wi$h Li$t", ["a", "b", "my wish list", "c", "d"]],
  ["22", ["a", "b", "Twenty-two", "c", "d"]],
  ["the 1", ["a", "b", "would've been the one", "c", "d"]],
])("lines with the title %j are left out", (title, lines) => {
  expect(getLinePairs(lines, title)).toEqual([
    ["a", "b"],
    ["c", "d"],
  ])
})

test("a title split between two lines is left out", () => {
  const lines = ["all you had to", "do was stay", "a"]
  expect(getLinePairs(lines, "All You Had To Do Was Stay")).toEqual([
    ["do was stay", "a"],
  ])
})

test("only whole words count as the title", () => {
  expect(getLinePairs(["I got tired", "scared"], "Red")).toHaveLength(1)
})
