import { expect, test } from "vitest"
import { createQuestionQueue } from "./questions"

const SONGS = Array.from({ length: 30 }, (_, id) => ({ id, title: `Song ${id}` }))
const getClue = async ({ title }, random) => `${title} ${random()}`

async function take(count, { songs = SONGS, clue = getClue, ...options } = {}) {
  const queue = createQuestionQueue(async () => [...songs], clue, options)
  const questions = []
  for (let i = 0; i < count; i++) questions.push(await queue.next())
  return questions
}

test("the same seed always gives the same questions", async () => {
  const questions = await take(5, { seed: "a" })
  expect(new Set(questions.map(({ answer }) => answer)).size).toBe(5)
  // Whatever the order the songs arrive in
  expect(await take(5, { seed: "a", songs: SONGS.toReversed() })).toEqual(questions)
  expect(await take(5, { seed: "b" })).not.toEqual(questions)
})

test("goes on from the questions that were already answered", async () => {
  const questions = await take(5, { seed: "a" })
  const asked = questions.slice(0, 2).map(({ answer }) => answer)
  expect(await take(3, { seed: "a", asked })).toEqual(questions.slice(2))
})

test("a failure doesn't change the questions of a seed", async () => {
  const questions = await take(5, { seed: "a" })
  let calls = 0
  const flaky = async (...args) => {
    calls += 1
    if (calls % 2) throw new Error("Failed")
    return getClue(...args)
  }
  expect(await take(5, { seed: "a", isFixed: true, clue: flaky })).toEqual(questions)
})

test("asks only about the chosen songs, with the same options and clues", async () => {
  const questions = await take(5, { seed: "a" })
  const songIds = questions.map(({ id }) => id)
  const options = { seed: "a", isFixed: true, songIds }
  expect(await take(5, { ...options, songs: SONGS.toReversed() })).toEqual(questions)
  await expect(take(5, { ...options, songIds: [...songIds, 99] })).rejects.toThrow()
  // None is skipped
  await expect(take(1, { ...options, clue: async () => null })).rejects.toThrow()
})

test("limits the songs, but not the other options, until there are none left", async () => {
  const isIncluded = ({ id }) => id < 2
  const [first, second, third] = await take(3, { isIncluded })
  expect([first.id, second.id].sort()).toEqual([0, 1])
  expect(first.options).toHaveLength(3)
  expect(third).toBeNull()
})

test("goes on for as long as there are songs", async () => {
  const questions = await take(31, { seed: "a", rounds: Infinity })
  expect(new Set(questions.slice(0, 30).map(({ id }) => id)).size).toBe(30)
  expect(questions[30]).toBeNull()
})
