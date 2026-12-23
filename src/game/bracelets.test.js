import { beforeEach, expect, test } from "vitest"
import { BRACELETS, getBeads, getNewBracelets, loadBracelets, saveBracelets } from "./bracelets"
import { ERAS } from "./eras"
import { createInitialState } from "./reducer"

const saved = {
  records: { bestStreak: 0, scores: {} },
  daily: {},
  days: { count: 0, best: 0, last: null },
  misses: {},
  collection: [],
  stats: {},
  progress: {},
}
const over = {
  ...createInitialState(saved),
  screen: "over",
  album: { id: 7 },
  mode: "audio",
  bracelets: ["first"],
}
const everyEra = ERAS.map(({ id }) => ({ albumId: id, isCorrect: true }))
const won = { rival: [{ points: 0, isCorrect: false }] }

beforeEach(() => localStorage.clear())

test("nothing is earned without playing", () => {
  expect(createInitialState(saved).bracelets).toEqual([])
})

test("what was done before there were bracelets counts", () => {
  const { bracelets, newBracelets } = createInitialState({
    ...saved,
    records: { bestStreak: 12, scores: { "lyrics:survival": 12 } },
    days: { count: 1, best: 7, last: null },
    collection: [1, 2, 3, 4, 5],
  })
  expect(bracelets.toSorted()).toEqual(
    ["first", "whole", "albums", "survival", "days"].toSorted()
  )
  // It isn't news in any game
  expect(newBracelets).toEqual([])
})

test.each([
  ["perfect", { kind: "album", correctCount: 5 }],
  ["eras", { kind: "eras", answers: everyEra }],
  ["survival", { kind: "survival", rounds: Infinity, correctCount: 10 }],
  ["extreme", { kind: "extreme", correctCount: 5 }],
  ["covers", { kind: "covers", correctCount: 5 }],
  ["verses", { kind: "verses", correctCount: 5 }],
  ["track5", { kind: "theme", album: { id: "track5" }, correctCount: 5 }],
  ["vault", { kind: "theme", album: { id: "vault" }, correctCount: 5 }],
  ["duel", { duel: won, answers: [{ points: 100, isCorrect: true }] }],
])("%s is earned with its feat, and only once", (id, game) => {
  expect(getNewBracelets({ ...over, ...game })).toEqual([id])
  expect(getNewBracelets({ ...over, ...game, bracelets: ["first", id] })).toEqual([])
  const worse = { ...over, ...game, correctCount: 4, answers: [{ points: 0 }] }
  expect(getNewBracelets(worse)).toEqual([])
})

test("no bracelet is longer than what the page has room for", () => {
  for (const bracelet of BRACELETS) {
    expect(getBeads(bracelet).length).toBeLessThanOrEqual(16)
  }
})

test("remembers the ones that exist", () => {
  saveBracelets(["eras", "eras", "other"])
  expect(loadBracelets()).toEqual(["eras"])
  saveBracelets({})
  expect(loadBracelets()).toEqual([])
})
