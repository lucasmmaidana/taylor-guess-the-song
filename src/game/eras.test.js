import { expect, test } from "vitest"
import { ALBUMS } from "../config"
import {
  chooseAlbums,
  ERA_COLORS,
  ERA_STAGES,
  ERAS,
  getCurrentEra,
  getEraResults,
} from "./eras"
import { createQuestionQueue } from "./questions"
import { createSeededRandom } from "./random"

const getId = (album) => ALBUMS.find(({ name }) => name === album).id

test("an album recorded again belongs to the era of the first one", () => {
  expect(ERAS).toHaveLength(12)
  expect(new Set(ERA_COLORS).size).toBe(ERAS.length)
  const red = ERAS.find(({ name }) => name === "Red")
  expect(getCurrentEra({ albumId: getId("Red (Taylor's Version)") }, [])).toBe(red)
  const results = getEraResults([
    { albumId: getId("Red (Taylor's Version)"), isCorrect: true },
  ])
  expect(results.map(({ isCorrect }) => isCorrect).filter(Boolean)).toHaveLength(1)
  expect(results[ERAS.indexOf(red)].isCorrect).toBe(true)
})

test("while a song loads, the era is already the next one", () => {
  expect(getCurrentEra(null, [])).toBe(ERAS[0])
  expect(getCurrentEra(null, [{ albumId: ERAS[0].id }])).toBe(ERAS[1])
})

test("asks about a song of each era in order, with options of the same one", async () => {
  const songs = ALBUMS.flatMap(({ id }) =>
    [1, 2, 3].map((n) => ({ id: id * 10 + n, albumId: id, title: `${id}-${n}` }))
  )
  const queue = createQuestionQueue(
    async () => songs,
    // Some have no clue, and another one of their era takes their place
    async ({ title }) => (title.endsWith("1") ? null : title),
    { stages: ERA_STAGES, rounds: ERAS.length }
  )
  for (const era of ERAS) {
    const { albumId, options } = await queue.next()
    expect(getCurrentEra({ albumId }, [])).toBe(era)
    for (const title of options) {
      const id = Number(title.split("-")[0])
      expect(getCurrentEra({ albumId: id }, [])).toBe(era)
    }
  }
  expect(await queue.next()).toBeNull()
})

test("the two editions of an album are never options at once", () => {
  for (let seed = 0; seed < 100; seed++) {
    const album = ALBUMS[seed % ALBUMS.length]
    const { answer, options } = chooseAlbums(
      { albumId: album.id, title: "Song" },
      "clue",
      createSeededRandom(`${seed}`)
    )
    expect(answer).toBe(album.name)
    expect(options).toContain(answer)
    const eras = options.map((name) => getCurrentEra({ albumId: getId(name) }, []))
    expect(new Set(eras).size).toBe(3)
  }
})
