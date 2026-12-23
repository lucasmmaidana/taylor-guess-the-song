import { beforeEach, expect, test } from "vitest"
import { ALBUMS } from "../config"
import { getProgressKey, loadProgress, removeProgress, saveProgress } from "./progress"

const key = getProgressKey("audio", ALBUMS[0])
const game = {
  answers: [{ id: 1, title: "One", isCorrect: true, points: 200 }],
  rounds: 3,
}

beforeEach(() => localStorage.clear())

test("remembers the albums that were left halfway", () => {
  saveProgress({ [key]: game })
  expect(loadProgress()).toEqual({ [key]: game })
  expect(removeProgress({ [key]: game }, key)).toEqual({})
})

test("ignores what doesn't make sense", () => {
  const [answer] = game.answers
  for (const wrong of [
    null,
    { ...game, answers: [] },
    { ...game, rounds: null },
    { ...game, rounds: 0 },
    { ...game, answers: [{ ...answer, title: 1 }] },
    { ...game, answers: [{ ...answer, url: "javascript:alert(1)" }] },
  ]) {
    saveProgress({ [key]: wrong })
    expect(loadProgress()).toEqual({})
  }
  saveProgress({ unknown: game })
  expect(loadProgress()).toEqual({})
})
