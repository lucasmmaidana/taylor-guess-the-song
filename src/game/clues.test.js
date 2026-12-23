import { expect, test } from "vitest"
import { getLinePairs, pickPair, pickVerse } from "./clues"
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
    ["Mmm, I knew you", "Hand under my sweatshirt"],
  ]
  const other = [
    ["Vintage tee, brand-new phone, high heels", "On cobblestones"],
    ["And dancing in your Levi’s, drunk", "Under a streetlight"],
    ["I knew you, hand", "Under my sweatshirt"],
  ]
  const chosen = new Set()
  for (let seed = 0; seed < 50; seed++) {
    const pick = (pairs) =>
      pairs.indexOf(pickPair(pairs, createSeededRandom(`${seed}`)))
    const position = pick(one)
    // In any order
    expect(2 - pick(other.toReversed())).toBe(position)
    chosen.add(position)
  }
  // Every line has its chance
  expect(chosen.size).toBe(one.length)
})

test("the other lines never follow the one that is asked", () => {
  const lines = [
    "this is the chorus line",
    "and here it goes on",
    "another verse of the song",
    "this is the chorus line",
    "but now it ends another way",
    "a line that nobody would sing",
    "oh oh",
    "one more line to choose",
  ]
  const chosen = new Set()
  for (let seed = 0; seed < 100; seed++) {
    const { line, answer, wrong } = pickVerse(lines, createSeededRandom(`${seed}`))
    const following = lines.filter((_, i) => lines[i - 1] === line)
    expect(following).toContain(answer)
    expect(new Set([line, answer, ...wrong]).size).toBe(4)
    expect(wrong.some((other) => following.includes(other))).toBe(false)
    // Too short to be recognized
    expect([line, answer, ...wrong]).not.toContain("oh oh")
    chosen.add(line)
  }
  expect(chosen.size).toBeGreaterThan(2)
  expect(pickVerse(lines.slice(0, 2), Math.random)).toBeNull()
})
