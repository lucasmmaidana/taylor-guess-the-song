import { expect, test } from "vitest"
import { chooseWords, pickBlank } from "./blanks"
import { createSeededRandom } from "./random"

const toSongs = (titles) => titles.map((title, id) => ({ id, title }))
const fill = (title, titles, seed = "a") => {
  const random = createSeededRandom(seed)
  const blank = pickBlank(title, random)
  return chooseWords({ title }, blank, random, toSongs([title, ...titles]))
}

test("leaves out a word that matters", () => {
  const words = (title) =>
    new Set(
      Array.from({ length: 30 }, (_, i) =>
        pickBlank(title, createSeededRandom(`${i}`))?.word
      )
    )
  expect(words("The Story of Us")).toEqual(new Set(["Story", "Us"]))
  expect(words("Stay Stay Stay")).toEqual(new Set([undefined]))
  expect(words("Fearless")).toEqual(new Set([undefined]))
  expect(words("Bye Bye Baby")).toEqual(new Set(["Baby"]))
  expect(pickBlank("...Ready For It?", () => 0)).toMatchObject({
    before: "...",
    word: "Ready",
    after: " For It?",
  })
})

test("no option makes another title", () => {
  const others = ["Dear Reader", "Cruel Summer", "Love Story"]
  for (let i = 0; i < 30; i++) {
    const { answer, options } = fill("Dear John", others, `${i}`)
    expect(options).toHaveLength(3)
    expect(options).toContain(answer)
    if (answer === "John") expect(options).not.toContain("Reader")
  }
})

test("the options are written like the answer", () => {
  const { options } = fill("gold rush", ["Cruel Summer", "Love Story"])
  expect(options.join(" ")).toBe(options.join(" ").toLowerCase())
})
