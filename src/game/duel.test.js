import { expect, test } from "vitest"
import { ALBUMS } from "../config"
import {
  createSeed,
  getChallengeText,
  getDuelMargin,
  getDuelAlbum,
  getDuelResultText,
  getDuelCode,
  parseDuel,
} from "./duel"

const origin = "https://example.com"
const [album] = ALBUMS
const toAnswers = (...points) =>
  points.map((value, i) => ({ id: i + 1, points: value, isCorrect: value > 0 }))
const answers = toAnswers(200, 0, 20, 110, 0)
const duel = { origin, mode: "audio", album, seed: "k3j9", answers }
const code = getDuelCode({ ...duel, albumId: album.id, rival: answers })
const link = `${origin}/duel/${code}`

test("the link has everything the duel needs", () => {
  expect(parseDuel(new URL(link))).toEqual({
    mode: "audio",
    albumId: String(album.id),
    seed: "k3j9",
    rival: answers,
  })
  const all = getDuelCode({ mode: "lyrics", albumId: "all", seed: createSeed(), rival: answers })
  expect(parseDuel({ pathname: `/duel/${all}` }).albumId).toBe("all")
  // The first links
  expect(parseDuel({ pathname: "/", search: `?duel=${code}` }).rival).toEqual(answers)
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
  const pathname = from ? `/duel/${code.replace(from, to)}` : "/"
  expect(parseDuel({ pathname, search: "" })).toBeNull()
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
    getDuelResultText({
      ...duel,
      answers: toAnswers(...points),
      duel: { mode: "audio", rival: answers },
    })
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

test("a duel of survival has the streak of the friend", () => {
  const survivalAlbum = getDuelAlbum({ albumId: "survival" }, [])
  expect(survivalAlbum.albumIds).toHaveLength(ALBUMS.length)
  const mine = toAnswers(200, 200, 0)
  const text = getChallengeText({ ...duel, album: survivalAlbum, answers: mine })
  expect(text).toBe(
    "I got a streak of 2 Taylor Swift songs and 600 pts. Can you last longer?\n" +
      `Survival · Audio\n${origin}/duel/audio.survival.k3j9.2-600`
  )
  const parsed = parseDuel(new URL(text.split("\n").at(-1)))
  expect(parsed).toEqual({
    mode: "audio",
    albumId: "survival",
    seed: "k3j9",
    survival: { correctCount: 2, score: 600 },
  })
  const result = (...points) =>
    getDuelResultText({
      origin,
      album: survivalAlbum,
      answers: toAnswers(...points),
      duel: parsed,
    })
  // More songs win, whatever the points are
  expect(result(20, 20, 20, 0)).toContain(
    "I won our duel!\nSurvival · Audio\nMe: streak of 3 · 120 pts\nYou: streak of 2 · 600 pts"
  )
  expect(result(200, 0)).toContain("You won")
  expect(result(20, 20, 0)).toContain("You won")
  expect(result(200, 200, 0)).toContain("a tie!")
})

test.each(["", "0-0", "2-10", "2-9999", "2-600.1-200", "x-600", "2"])(
  "ignores a broken link of survival: %s",
  (end) => {
    const pathname = `/duel/audio.survival.k3j9.${end}`
    expect(parseDuel({ pathname, search: "" })).toBeNull()
  }
)

test("tells how much the winner won by", () => {
  const margin = (rival, ...points) => getDuelMargin(toAnswers(...points), rival)
  expect(margin({ rival: toAnswers(200) }, 20)).toBe("By 180 points")
  expect(margin({ rival: toAnswers(20) }, 20)).toBe("You got the same score")
  const survival = { correctCount: 2, score: 600 }
  expect(margin({ survival }, 200, 0)).toBe("By 1 song")
  expect(margin({ survival }, 200, 100, 0)).toBe("By 200 points")
})

test("a duel of extreme is always by audio", () => {
  const extreme = getDuelAlbum({ albumId: "extreme" }, [])
  expect(extreme.albumIds).toHaveLength(ALBUMS.length)
  const getPath = (mode) =>
    `/duel/${getDuelCode({ mode, albumId: "extreme", seed: "k3j9", rival: answers })}`
  expect(parseDuel({ pathname: getPath("audio") })).toMatchObject({
    albumId: "extreme",
    rival: answers,
  })
  expect(parseDuel({ pathname: getPath("lyrics"), search: "" })).toBeNull()
})
