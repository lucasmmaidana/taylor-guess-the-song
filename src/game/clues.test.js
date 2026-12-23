import { expect, test } from "vitest"
import { getLinePairs, pickPair } from "./clues"
import { createSeededRandom } from "./random"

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

test("chooses the same lines in different transcriptions", () => {
  const one = [
    ["Vintage tee, brand new phone", "High heels on cobblestones"],
    ["Dancin' in your Levi's", "Drunk under a streetlight, I"],
    ["I knew you", "Hand under my sweatshirt"],
  ]
  const other = [
    ["A line that only one of them has", "Vintage tee, brand new phone"],
    ["Vintage tee, brand-new phone, high", "Heels on cobblestones"],
    ["Dancing in your Levi’s, drunk", "Under a streetlight"],
    ["I knew you, hand", "Under my sweatshirt"],
  ]
  const chosen = new Set()
  for (let seed = 0; seed < 50; seed++) {
    const pick = (pairs) => pairs.indexOf(pickPair(pairs, createSeededRandom(`${seed}`)))
    const position = pick(other)
    // 0 is the one that can't match
    if (position > 0) expect(pick(one)).toBe(position - 1)
    chosen.add(position)
  }
  // Every line has its chance
  expect(chosen.size).toBe(other.length)
})
