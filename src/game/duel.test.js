import { expect, test } from "vitest"
import { ALBUMS } from "../config"
import {
  createSeed,
  getChallengeText,
  getDuelAlbum,
  getDuelResultText,
  getDuelUrl,
  parseDuel,
} from "./duel"

const origin = "https://example.com"
const [album] = ALBUMS
const toAnswers = (...points) =>
  points.map((value, i) => ({ id: i + 1, points: value, isCorrect: value > 0 }))
const answers = toAnswers(200, 0, 20, 110, 0)
const duel = { origin, mode: "audio", album, seed: "k3j9", answers }
const link = getDuelUrl(duel)

test("the link has everything the duel needs", () => {
  expect(parseDuel(new URL(link).search)).toEqual({
    mode: "audio",
    albumId: String(album.id),
    seed: "k3j9",
    rival: answers,
  })
  const all = getDuelUrl({ ...duel, album: { id: "all" }, seed: createSeed() })
  expect(parseDuel(new URL(all).search).albumId).toBe("all")
})

test.each([
  ["", ""],
  ["audio", "video"],
  [String(album.id), "1"],
  ["k3j9", ""],
  ["k3j9", "<b>"],
  [".1-200", ""],
  ["1-200", "1-201"],
  ["1-200", "1-5"],
  ["1-200", "2-200"],
  ["1-200", "x-200"],
])("ignores a broken link: %s -> %s", (from, to) => {
  const search = from ? new URL(link).search.replace(from, to) : ""
  expect(parseDuel(search)).toBeNull()
})

test("the album is known before the covers are loaded", () => {
  expect(getDuelAlbum({ albumId: String(album.id) }, [])).toEqual(album)
  const loaded = { ...album, thumbUrl: "x" }
  expect(getDuelAlbum({ albumId: String(album.id) }, [loaded])).toBe(loaded)
  expect(getDuelAlbum({ albumId: "all" }, []).albumIds).toHaveLength(ALBUMS.length)
})

test("the texts tell the points of both, without a previous streak", () => {
  expect(getChallengeText(duel)).toBe(
    "I guessed 3/5 Taylor Swift songs and got 440 pts. Can you beat me?\n" +
      `Taylor Swift · Audio\n${link}`
  )
  const result = (...points) =>
    getDuelResultText({ ...duel, answers: toAnswers(...points), rival: answers })
  expect(result(200, 200, 0, 0, 0)).toBe(
    "Guess the song: I won our duel!\n" +
      "Taylor Swift · Audio\n" +
      "Me: ✅✅❌❌❌ 600 pts\n" +
      "You: ✅❌✅✅❌ 440 pts\n" +
      origin
  )
  expect(result(0, 0, 0, 0, 20)).toContain("You won our duel!")
  expect(result(200, 0, 20, 110, 0)).toContain("a tie!")
})
