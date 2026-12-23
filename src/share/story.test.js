import { expect, test } from "vitest"
import { getDailyStory, getGameStory } from "./story"

const answer = (isCorrect, points = 0) => ({ isCorrect, points })
const answers = [answer(true, 200), answer(false)]
const game = { album: { name: "Lover" }, answers, mode: "audio" }

test("the days in a row are told from the second one", () => {
  const daily = { date: "2026-12-23", mode: "audio", answers }
  expect(getDailyStory({ ...daily, dayStreak: 1 }).pill).toBeNull()
  expect(getDailyStory({ ...daily, dayStreak: 2 }).pill).toMatch("2 days")
})

test("an album tells the songs guessed and the record", () => {
  expect(getGameStory({ ...game, kind: "album", isNewRecord: true })).toEqual({
    name: "album",
    label: "Lover · Audio",
    total: "1 / 5",
    marks: [true, false],
    points: "200 pts",
    pill: "New record! 🎉",
  })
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
