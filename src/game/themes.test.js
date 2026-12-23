import { expect, test } from "vitest"
import { ROUNDS } from "../config"
import { createQuestionQueue } from "./questions"
import { THEMES } from "./themes"

const songs = Array.from({ length: 60 }, (_, id) => ({
  id,
  title: `Song ${id}`,
  trackNumber: (id % 12) + 1,
  isFromVault: id >= 45,
}))

// The fewest that there can be: as many as albums, or more
test.each(THEMES)("$name has options of the same kind, none asked before", async ({ isIncluded }) => {
  const included = [...songs, { id: 60, title: "Song 60", trackNumber: 5 }]
    .concat([61, 62].map((id) => ({ id, title: `Song ${id}`, trackNumber: 5 })))
    .filter(isIncluded)
  const queue = createQuestionQueue(
    async () => [...included],
    async ({ title }) => title,
    { hasStandIns: true }
  )
  const asked = []
  for (let round = 0; round < ROUNDS; round++) {
    const { answer, options } = await queue.next()
    expect(new Set(options).size).toBe(3)
    for (const title of options) {
      expect(included.some((song) => song.title === title)).toBe(true)
      expect(asked).not.toContain(title)
    }
    asked.push(answer)
  }
})
