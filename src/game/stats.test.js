import { afterEach, expect, test } from "vitest"
import {
  addAnswer,
  addGame,
  isCounted,
  loadStats,
  saveStats,
  summarizeStats,
} from "./stats"

const KEY = "audio:7"
const answer = (id, isCorrect, seconds) => (stats) =>
  addAnswer(stats, KEY, { id, title: `Song ${id}`, isCorrect, seconds })
const play = (...steps) => steps.reduce((stats, step) => step(stats), {})
const finish = (stats) => addGame(stats, KEY)

afterEach(() => localStorage.clear())

test("sums up what was played with an album", () => {
  const stats = play(
    answer(1, true, 2),
    answer(2, false, 4),
    // Somebody left the game open
    answer(3, false, 5000),
    finish,
    answer(3, true, 4),
    answer(1, true, 0)
  )
  expect(summarizeStats(stats[KEY])).toEqual({
    games: 1,
    accuracy: 3 / 5,
    seconds: 40 / 5,
    guessed: 2,
    hardest: "Song 2",
  })
})

test("there is nothing to tell about an album that wasn't played", () => {
  expect(summarizeStats(undefined)).toEqual({
    games: 0,
    accuracy: null,
    seconds: null,
    guessed: 0,
    hardest: null,
  })
  expect(summarizeStats(play(answer(1, true, 1))[KEY]).hardest).toBeNull()
})

test("counts only the games of one album", () => {
  expect(isCounted({ album: { id: 7 }, kind: "album" })).toBe(true)
  expect(isCounted({ album: { id: 7 }, kind: "whole" })).toBe(true)
  expect(isCounted({ album: { id: "all" }, kind: "album" })).toBe(false)
  expect(isCounted({ album: { id: "survival" }, kind: "survival" })).toBe(false)
})

test("are saved, without what isn't valid", () => {
  const stats = play(answer(1, true, 2), finish)
  saveStats({ ...stats, "audio:8": { games: "x" }, "audio:9": { games: 1, songs: { 1: {} } } })
  expect(loadStats()).toEqual(stats)
})
