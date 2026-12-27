import { expect, test } from "vitest"
import { getDailyStory, getGameStory } from "./story"

const answer = (isCorrect, points = 0) => ({ isCorrect, points })
const answers = [answer(true, 200), answer(false)]
const five = [...answers, ...Array(3).fill(answer(false))]
const game = { album: { name: "Lover" }, answers, mode: "audio" }

test("the days in a row are told from the second one", () => {
  const daily = { date: "2026-12-23", mode: "audio", answers }
  expect(getDailyStory({ ...daily, dayStreak: 1 }).pill).toBeNull()
  expect(getDailyStory({ ...daily, dayStreak: 2 }).pill).toMatch("2 days")
})

test("an album tells the songs guessed and the record", () => {
  expect(getGameStory({ ...game, answers: five, kind: "album", isNewRecord: true })).toEqual({
    name: "album",
    label: "Lover · Audio",
    total: "1 / 5",
    marks: [true, false, false, false, false],
    points: "200 pts",
    pill: "New record! 🎉",
  })
})

test("the story of one album has its cover", () => {
  const play = (album) => getGameStory({ ...game, album, kind: "album" }).album
  expect(play({ name: "Lover", bigCoverUrl: "lover.webp" })).toEqual({
    name: "Lover",
    mode: "Audio",
    coverUrl: "lover.webp",
  })
  expect(play({ name: "All albums", coverUrl: ["1.webp"] })).toBeUndefined()
})

test("a whole album tells if it was completed, without a mark for each song", () => {
  const play = (list) => getGameStory({ ...game, answers: list, kind: "whole" })
  expect(play(answers)).toMatchObject({ total: "1 / 2", pill: null })
  const story = play([answer(true), answer(true)])
  expect(story).toMatchObject({ total: "2 / 2", unit: "the whole album" })
  expect(story.pill).toMatch("completed")
  expect(story.marks).toBeUndefined()
})

test("survival tells the songs in a row", () => {
  const story = getGameStory({ ...game, kind: "survival" })
  expect(story).toMatchObject({ total: "1", unit: "in a row", pill: null })
  expect(story.marks).toBeUndefined()
})

test("a duel tells who won, and by how much", () => {
  const duel = { mode: "audio", rival: [answer(true, 150), answer(false)] }
  const play = (list) => getGameStory({ ...game, answers: list, duel })
  expect(play(answers)).toMatchObject({
    title: "I won! 🏆",
    margin: "By 50 points",
    players: [
      { name: "Me", total: "200", isWinner: true, marks: [true, false] },
      { name: "Friend", total: "150", isWinner: false },
    ],
  })
  expect(play([answer(false)]).title).toBe("My friend won!")
  expect(play([answer(true, 150)])).toMatchObject({
    title: "It's a tie!",
    margin: null,
  })
})

test("the story of the titles is about how many, not about points", () => {
  const story = getGameStory({
    album: { id: "titles", name: "Fill the title" },
    answers: [answer(true, 200), answer(false), answer(true, 200)],
    kind: "titles",
    mode: "lyrics",
  })
  expect(story).toMatchObject({
    label: "Fill the title",
    total: "2",
    unit: "titles in 45 seconds",
  })
  expect(story.points).toBeUndefined()
  expect(story.marks).toBeUndefined()
})
