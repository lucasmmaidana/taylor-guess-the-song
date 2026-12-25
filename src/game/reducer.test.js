import { expect, test } from "vitest"
import { MAX_UNLOCKS, ROUNDS, UNLOCK_COST, MAX_POINTS } from "../config"
import { createInitialState, gameReducer } from "./reducer"

const nothingSaved = {
  records: { bestStreak: 0, scores: {} },
  daily: {},
  days: { count: 0, best: 0, last: null },
  misses: {},
  collection: [],
  stats: {},
  progress: {},
}
const run = (state, ...actions) => actions.reduce(gameReducer, state)
const start = (id = 1, mode = "lyrics") => ({
  type: "started",
  album: { id },
  mode,
})
const load = { type: "questionLoaded", question: { answer: "yes" } }
// Worth 100 points
const SECONDS = 50 / 9
const answer = (option, seconds = SECONDS) => ({
  type: "answered",
  option,
  seconds,
})
const next = { type: "roundFinished" }
const round = (option) => [load, answer(option), next]
const game = (...options) => options.flatMap(round)
const perfect = game(...Array(ROUNDS).fill("yes"))

test("each correct song in a row is worth more, up to a limit", () => {
  const first = run(createInitialState(nothingSaved), start(), ...perfect)
  expect(first.score).toBe(100 + 200 + 300 + 400 + 500)
  // The streak goes on in the next game
  const second = run(first, { type: "exited" }, start(), load, answer("yes"))
  expect(second).toMatchObject({ streak: 6, score: 500 })
  expect(second.records.bestStreak).toBe(6)
})

test("a wrong answer ends the streak, but keeps the points and the record", () => {
  const state = run(
    createInitialState(nothingSaved),
    start(),
    ...game("yes", "yes", "no"),
    load,
    answer("yes")
  )
  expect(state).toMatchObject({ streak: 1, score: 400 })
  expect(state.records.bestStreak).toBe(2)
})

test("answering twice counts once", () => {
  const state = run(
    createInitialState(nothingSaved),
    start(),
    load,
    answer("yes"),
    answer("yes")
  )
  expect(state).toMatchObject({ streak: 1, score: 100, correctCount: 1 })
})

test("leaving a question unanswered ends the streak", () => {
  const playing = run(createInitialState(nothingSaved), start(), ...round("yes"))
  expect(run(playing, load, { type: "exited" }).streak).toBe(0)
  // There was nothing to answer yet
  expect(run(playing, { type: "exited" }).streak).toBe(1)
  expect(run(playing, load, answer("yes"), { type: "exited" }).streak).toBe(2)
})

test("keeps the best score of each album and mode", () => {
  const first = run(createInitialState(nothingSaved), start(), ...perfect)
  expect(first).toMatchObject({ screen: "over", isNewRecord: true })
  const misses = game(...Array(ROUNDS).fill("no"))
  const worse = run(first, start(), ...misses)
  expect(worse.isNewRecord).toBe(false)
  const other = run(worse, start(1, "audio"), ...misses)
  // Zero points is not a record
  expect(other.isNewRecord).toBe(false)
  expect(other.records.scores).toEqual({ "lyrics:1": 1500 })
})

test("a game that isn't finished has no record", () => {
  const state = run(
    createInitialState(nothingSaved),
    start(),
    load,
    answer("yes"),
    { type: "exited" }
  )
  expect(state.records.scores).toEqual({})
})

const daily = (date = "2026-12-22") => ({
  type: "dailyStarted",
  album: { id: "daily" },
  mode: "lyrics",
  date,
})

test("the daily challenge goes on where it was left, and is played once", () => {
  const left = run(
    createInitialState(nothingSaved),
    daily(),
    ...game("yes", "yes"),
    load,
    { type: "exited" }
  )
  const resumed = run(left, daily())
  expect(resumed).toMatchObject({
    screen: "quiz",
    round: 3,
    streak: 2,
    score: 300,
  })
  const finished = run(resumed, ...game("no", "yes", "yes"))
  expect(finished).toMatchObject({ screen: "over", score: 600, correctCount: 4 })
  // It isn't an album: there is no record to beat
  expect(finished.records.scores).toEqual({})
  const again = run(finished, { type: "exited" }, daily())
  expect(again).toMatchObject({ screen: "over", score: 600, correctCount: 4 })
  expect(run(again, { type: "exited" }, daily("2026-12-23"))).toMatchObject({
    screen: "quiz",
    round: 1,
    score: 0,
  })
})

test("a day that is played later keeps its answers, but isn't one more in a row", () => {
  const today = run(
    createInitialState(nothingSaved),
    daily("2026-12-24"),
    ...perfect,
    { type: "exited" }
  )
  const { days } = today
  expect(days.count).toBe(1)
  const before = run(today, { ...daily("2026-12-23"), isPast: true }, ...perfect)
  expect(before.days).toEqual(days)
  expect(Object.keys(before.daily.lyrics)).toEqual(["2026-12-24", "2026-12-23"])
  // Neither if it's after the last one that was played
  const after = run(
    before,
    { type: "exited" },
    { ...daily("2026-12-25"), isPast: true },
    ...perfect
  )
  expect(after.days).toEqual(days)
})

test("the daily challenge doesn't touch the streak of the other games", () => {
  const playing = run(
    createInitialState(nothingSaved),
    start(),
    ...game("yes", "yes", "yes"),
    { type: "exited" }
  )
  const challenge = run(playing, daily(), load, answer("yes"))
  expect(challenge).toMatchObject({ streak: 1, score: 100 })
  expect(run(challenge, next, load, answer("no"), { type: "exited" }).streak).toBe(3)
})

test("a faster answer gives more points, also in the daily challenge", () => {
  const state = createInitialState(nothingSaved)
  const fast = run(state, daily(), load, answer("yes", 0), next)
  const slow = run(fast, load, answer("yes", 60))
  expect(slow).toMatchObject({ points: 20 * 2, score: 200 + 40 })
  // The same after coming back
  expect(run(slow, { type: "exited" }, daily()).score).toBe(240)
})

test("a day counts once its challenge is finished, right or wrong", () => {
  const four = run(
    createInitialState(nothingSaved),
    daily(),
    ...game("no", "no", "no", "no")
  )
  expect(four.days.count).toBe(0)
  const last = run(four, load, answer("no"))
  expect(last.days).toEqual({ count: 1, best: 1, last: "2026-12-22" })
  const other = { ...daily(), mode: "audio" }
  const both = run(last, next, { type: "exited" }, other, ...perfect)
  expect(both.days.count).toBe(1)
  const tomorrow = [{ type: "exited" }, daily("2026-12-23"), ...perfect]
  expect(run(both, ...tomorrow).days.count).toBe(2)
  // The other games don't count
  expect(run(createInitialState(nothingSaved), start(), ...perfect).days.count).toBe(0)
})

const survival = {
  type: "started",
  kind: "survival",
  rounds: Infinity,
  album: { id: "survival" },
  mode: "audio",
}

test("survival goes on until the first miss, and its record is the streak", () => {
  const playing = run(
    createInitialState(nothingSaved),
    start(),
    ...game("yes", "yes"),
    { type: "exited" },
    survival,
    ...game(...Array(7).fill("yes"))
  )
  expect(playing).toMatchObject({ screen: "quiz", round: 8, streak: 7 })
  const over = run(playing, ...round("no"))
  expect(over).toMatchObject({ screen: "over", isNewRecord: true })
  expect(over.records.scores).toEqual({ "audio:survival": 7 })
  // The other games keep their streak, also after several in a row
  const again = run(over, survival, ...round("no"))
  expect(again).toMatchObject({ screen: "over", isNewRecord: false })
  expect(run(again, { type: "exited" }).streak).toBe(2)
})

test("the songs guessed in survival count when leaving, but not in a duel", () => {
  const playing = [...game("yes", "yes"), load, { type: "exited" }]
  const state = createInitialState(nothingSaved)
  expect(run(state, survival, ...playing).records.scores).toEqual({
    "audio:survival": 2,
  })
  const duel = { ...survival, duel: { survival: { correctCount: 1, score: 200 } } }
  expect(run(state, duel, ...playing).records.scores).toEqual({})
})

test("survival ends when every song was guessed", () => {
  const over = run(
    createInitialState(nothingSaved),
    survival,
    ...game("yes", "yes"),
    { type: "songsFinished" }
  )
  expect(over).toMatchObject({ screen: "over", correctCount: 2 })
  expect(over.records.scores).toEqual({ "audio:survival": 2 })
})

test("a missed song is practiced until it's guessed twice", () => {
  const missed = run(createInitialState(nothingSaved), start(), ...round("no"))
  expect(missed.misses).toEqual({ lyrics: [{ title: "yes", hits: 0 }] })
  const practice = {
    type: "started",
    kind: "practice",
    rounds: 1,
    album: { id: "practice" },
    mode: "lyrics",
  }
  const once = run(missed, practice, ...round("yes"))
  expect(once.screen).toBe("over")
  expect(once.misses.lyrics).toEqual([{ title: "yes", hits: 1 }])
  const twice = run(once, practice, ...round("yes"))
  expect(twice.misses.lyrics).toEqual([])
  // It gives no record
  expect(twice.records.scores).toEqual({})
})

test("the audio unlocked in extreme lasts one song, and can't be asked for later", () => {
  const unlock = { type: "unlocked" }
  const extreme = {
    type: "started",
    kind: "extreme",
    album: { id: "extreme" },
    mode: "audio",
  }
  const first = run(createInitialState(nothingSaved), extreme, load, unlock)
  expect(first.unlocks).toBe(1)
  const all = run(first, ...Array(MAX_UNLOCKS + 1).fill(unlock))
  expect(all.unlocks).toBe(MAX_UNLOCKS)

  const answered = run(first, answer("yes", 0))
  expect(answered.score).toBe(MAX_POINTS - UNLOCK_COST)
  expect(run(answered, unlock).unlocks).toBe(1)
  const second = run(answered, next, load)
  expect(second.unlocks).toBe(0)
  const over = run(second, answer("no"), next, ...game("no", "no", "no"))
  expect(over.records.scores).toEqual({ "audio:extreme": MAX_POINTS - UNLOCK_COST })
})

test("an album guessed whole goes to the shelf once, with its own record", () => {
  const whole = {
    type: "started",
    kind: "whole",
    rounds: Infinity,
    album: { id: 7 },
    mode: "audio",
  }
  const play = (...options) =>
    options.flatMap((option) => [{ ...load, count: 3 }, answer(option), next])
  const missed = run(
    createInitialState(nothingSaved),
    whole,
    ...play("yes", "no", "yes")
  )
  expect(missed).toMatchObject({ screen: "over", rounds: 3, collection: [] })
  expect(missed.records.scores).toEqual({ "audio:7:whole": 2 })
  const done = run(missed, whole, ...play("yes", "yes", "yes"))
  expect(done.collection).toEqual([7])
  expect(run(done, whole, ...play("yes", "yes", "yes")).collection).toEqual([7])
  // The last song had no clue after all
  const early = run(missed, whole, ...play("yes", "yes"), { type: "songsFinished" })
  expect(early).toMatchObject({ screen: "over", rounds: 2, collection: [7] })
  // Leaving halfway doesn't count
  expect(run(missed, whole, ...play("yes"), { type: "exited" }).collection).toEqual([])
})

test("keeps the stats of an album, not those of the rest", () => {
  const start = (id) => ({ type: "started", album: { id }, mode: "audio", rounds: 1 })
  const state = run(createInitialState(nothingSaved), start(7), load, answer("yes"), next)
  expect(state.stats["audio:7"].games).toBe(1)
  expect(Object.values(state.stats["audio:7"].songs)).toHaveLength(1)
  const other = run(state, start("all"), load, answer("no"), next)
  expect(other.stats).toBe(state.stats)
})
