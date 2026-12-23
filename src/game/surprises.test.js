import { expect, test } from "vitest"
import { ROUNDS } from "../config"
import { getChallengeText, getDuelCode, parseDuel } from "./duel"
import { ERA_STAGES, ERAS } from "./eras"
import { createQuestionQueue } from "./questions"
import { createSeededRandom } from "./random"
import { summarize } from "./score"
import { addSurprises, chooseSurprises, getSeededSurprises } from "./surprises"

const SEEDS = Array.from({ length: 200 }, (_, i) => `seed${i}`)
const SEED = SEEDS.find((seed) => getSeededSurprises("all", seed).length === 2)

test("there are none, one or two, and never the first song", () => {
  const all = SEEDS.map((seed) => chooseSurprises(ROUNDS, createSeededRandom(seed)))
  expect(new Set(all.map(({ length }) => length))).toEqual(new Set([0, 1, 2]))
  expect(new Set(all.flat())).toEqual(new Set([1, 2, 3, 4]))
  for (const places of all) expect(new Set(places).size).toBe(places.length)
})

test("they come from the seed, between two of the songs", () => {
  expect(getSeededSurprises(1468058165, SEED)).toEqual([])
  for (const seed of SEEDS) {
    const surprises = getSeededSurprises("all", seed)
    expect(surprises).not.toContain(0)
    expect(surprises).not.toContain(ROUNDS + surprises.length - 1)
    const inEras = getSeededSurprises("eras", seed)
    expect(inEras).not.toContain(0)
    expect(inEras).not.toContain(ERAS.length + inEras.length - 1)
  }
})

test("they give extra points, only when they are guessed", () => {
  const answer = { isCorrect: true, points: 200 }
  const surprise = { ...answer, isSurprise: true }
  // The streak doesn't multiply them
  expect(summarize([answer, surprise]).score).toBe(200 + 400 + 500)
  expect(summarize([answer, { ...surprise, isCorrect: false }]).score).toBe(200)
})

test("they aren't counted with the other songs", () => {
  const answers = [{ isCorrect: true }, { isCorrect: true, isSurprise: true }]
  expect(summarize(answers).correctCount).toBe(1)
})

test("the link of a duel has them too", () => {
  const open = (count, seed = SEED) => {
    const rival = Array.from({ length: count }, (_, i) => ({ id: i + 1, points: 200 }))
    const code = getDuelCode({ mode: "audio", albumId: "all", seed, rival })
    return parseDuel({ pathname: `/duel/${code}`, search: "" })
  }
  const { rival } = open(ROUNDS + 2)
  expect(rival.flatMap(({ isSurprise }, i) => (isSurprise ? [i] : []))).toEqual(
    getSeededSurprises("all", SEED)
  )
  expect(summarize(rival).correctCount).toBe(ROUNDS)
  // The ones sent before there were surprises
  expect(summarize(open(ROUNDS).rival).score).toBe(3000)
  expect(open(ROUNDS + 1)).toBeNull()
})

test("in the Eras Tour they are extra songs, and nothing is asked twice", async () => {
  // So few songs that a surprise may take one of the next era
  const songs = ERAS.flatMap(({ id }, i) =>
    [0, 1, 2].map((n) => ({ id: i * 3 + n, albumId: id, title: `${i}-${n}` }))
  )
  for (const seed of SEEDS.slice(0, 40)) {
    const surprises = getSeededSurprises("eras", seed)
    const stages = addSurprises(ERA_STAGES, surprises)
    expect(stages).toHaveLength(ERAS.length + surprises.length)
    const queue = createQuestionQueue(async () => songs, () => "clue", {
      stages,
      rounds: stages.length,
    })
    const asked = []
    for (let i = 0; i < stages.length; i++) asked.push(await queue.next())
    expect(new Set(asked.map(({ id }) => id)).size).toBe(stages.length)
    const eras = asked.filter((_, i) => !surprises.includes(i))
    expect(eras.map(({ albumId }) => albumId)).toEqual(ERAS.map(({ id }) => id))
    const answers = asked.map(({ albumId }, i) => ({
      albumId,
      isCorrect: !surprises.includes(i),
      ...(surprises.includes(i) && { isSurprise: true }),
    }))
    expect(summarize(answers).correctCount).toBe(ERAS.length)
  }
})

test("a duel of the Eras Tour asks the same, with the same options", async () => {
  const songs = ERAS.flatMap(({ id }, i) =>
    Array.from({ length: 6 }, (_, n) => ({
      id: i * 6 + n + 1,
      albumId: id,
      title: `${i}-${n}`,
    }))
  )
  for (const seed of SEEDS.slice(0, 40)) {
    const surprises = getSeededSurprises("eras", seed)
    const play = async (options) => {
      const stages = addSurprises(ERA_STAGES, surprises)
      const queue = createQuestionQueue(async () => [...songs], () => "clue", {
        seed,
        stages,
        rounds: stages.length,
        ...options,
      })
      const list = []
      while (list.length < stages.length) list.push(await queue.next())
      return list
    }
    const asked = await play()
    const text = getChallengeText({
      origin: "",
      mode: "audio",
      album: { id: "eras", name: "Eras Tour" },
      seed,
      answers: asked.map(({ id }, i) => ({
        id,
        points: 200,
        isCorrect: true,
        isSurprise: surprises.includes(i),
      })),
    })
    expect(text).toContain("I guessed 12/12 Taylor Swift eras")
    const { rival } = parseDuel({ pathname: text.split("\n").at(-1), search: "" })
    expect(rival.map(({ isSurprise }) => Boolean(isSurprise))).toEqual(
      asked.map((_, i) => surprises.includes(i))
    )
    const songIds = rival.map(({ id }) => id)
    expect(await play({ isFixed: true, songIds })).toEqual(asked)
  }
})
