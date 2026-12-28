import { MAX_UNLOCKS, ROUNDS } from "../config"
import { getNewBracelets } from "./bracelets"
import { addToCollection } from "./collection"
import { getDailyAnswers } from "./daily"
import { addDay } from "./days"
import { updateMisses } from "./misses"
import { getProgressKey, removeProgress } from "./progress"
import {
  getExtremePoints,
  getPoints,
  getSpeedPoints,
  recordKey,
  summarize,
} from "./score"
import { isSurprise } from "./surprises"
import { addAnswer, addGame, isCounted } from "./stats"

const newGame = {
  screen: "home", // home | invite | quiz | over
  status: "loading", // loading | ready | error (of the current question)
  mode: null, // one of MODES
  kind: "album", // album | survival (until the first miss) | extreme |
  // practice | whole (every song of an album) | eras (a song of each one) |
  // covers (guess the album) | verses (guess the next line) |
  // theme (songs with something in common) | titles (against the clock)
  rounds: ROUNDS, // Infinity in survival and titles, and until they are known in whole
  album: null,
  date: null, // of the daily challenge, if this is one
  isPast: false, // if that date was over when it was started
  isReview: false, // if it was opened to see its answers, without playing
  duel: null, // if this is one (see parseDuel)
  seed: null,
  surprises: [], // which of the rounds are a surprise song, from 0
  answers: [],
  question: null,
  selected: null,
  unlocks: 0, // how many times more audio was asked for, in extreme
  points: 0, // given by the last answer
  round: 1,
  correctCount: 0,
  score: 0,
  isNewRecord: false,
  newBracelets: [], // the ids of those that were earned with it
}

const addBracelets = (state) => ({
  ...state,
  bracelets: [...state.bracelets, ...getNewBracelets(state)],
})

/* The streak, the records and the daily challenges outlive each game */
export const createInitialState = ({
  records,
  daily,
  days,
  misses,
  collection,
  stats,
  progress,
  bracelets = [],
  duel = null,
}) =>
  addBracelets({
    ...newGame,
    // The link of a duel was opened
    ...(duel && { screen: "invite", duel }),
    streak: 0,
    // The streak to go back to after a game that has its own (see hasOwnStreak)
    heldStreak: 0,
    records,
    daily,
    days,
    misses,
    collection,
    stats,
    progress,
    bracelets,
  })

/* In the challenges everybody can get the same points, and the songs to practice
   are too easy to go on with the streak */
const hasOwnStreak = ({ date, duel, kind }) =>
  Boolean(date || duel || kind !== "album")

const getMainStreak = (state) =>
  hasOwnStreak(state) ? state.heldStreak : state.streak

/* In the others the title isn't what was missed */
const isAboutTitle = ({ kind }) => !["covers", "verses", "titles"].includes(kind)

/* A whole album can be left and gone on with later */
const saveProgress = (state) =>
  state.kind === "whole"
    ? {
        ...state.progress,
        [getProgressKey(state.mode, state.album)]: {
          answers: state.answers,
          rounds: state.rounds,
        },
      }
    : state.progress

/* Whether there are no more songs after this one */
export const isLastRound = ({ kind, question, round, rounds, selected }) =>
  round === rounds || (kind === "survival" && selected !== question?.answer)

/* Starts the challenge, goes on from the last answer or shows the result */
function startDaily(state, { album, mode, date, isPast = false }) {
  const answers = getDailyAnswers(state.daily, mode, date)
  const isReview = answers.length === ROUNDS
  return {
    ...state,
    ...newGame,
    ...summarize(answers),
    screen: isReview ? "over" : "quiz",
    isReview,
    round: Math.min(answers.length + 1, ROUNDS),
    mode,
    album,
    date,
    isPast,
    heldStreak: getMainStreak(state),
  }
}

/* The day counts from the last answer, whatever the result is. Those that are
   played later don't */
function saveDailyAnswer(state, isCorrect, points) {
  const { daily, date, days, isPast, mode, question } = state
  if (!date) return state
  const answers = [
    ...getDailyAnswers(daily, mode, date),
    { title: question.answer, url: question.url, isCorrect, points },
  ]
  return {
    ...state,
    daily: { ...daily, [mode]: { ...daily[mode], [date]: answers } },
    days: answers.length === ROUNDS && !isPast ? addDay(days, date) : days,
  }
}

const getStatsKey = ({ album, mode }) => recordKey(mode, album)

/* Their record is how many songs were guessed, instead of the points */
const isCountRecord = ({ kind }) =>
  ["survival", "whole", "titles"].includes(kind)

function finishGame(unfinished) {
  const state = {
    ...unfinished,
    ...(isCounted(unfinished) && {
      stats: addGame(unfinished.stats, getStatsKey(unfinished)),
    }),
    ...(unfinished.kind === "whole" && {
      progress: removeProgress(
        unfinished.progress,
        getProgressKey(unfinished.mode, unfinished.album)
      ),
    }),
  }
  const { album, correctCount, date, duel, kind, mode, records } = state
  if (date || duel || kind === "practice") return { ...state, screen: "over" }
  const score = isCountRecord(state) ? correctCount : state.score
  const key = recordKey(mode, album, kind)
  const isCompleted = kind === "whole" && correctCount === state.rounds
  const isNewRecord = score > (records.scores[key] ?? 0)
  return {
    ...state,
    screen: "over",
    isNewRecord,
    collection: isCompleted
      ? addToCollection(state.collection, album)
      : state.collection,
    records: isNewRecord
      ? { ...records, scores: { ...records.scores, [key]: score } }
      : records,
  }
}

function reduceGame(state, action) {
  switch (action.type) {
    case "started": {
      const { album, answers = [], duel = null, kind = "album", mode } = action
      const streak = getMainStreak(state)
      // Those of a game that was left halfway
      const { streak: ownStreak, ...totals } = summarize(answers)
      const game = {
        ...newGame,
        screen: "quiz",
        mode,
        kind,
        rounds: action.rounds ?? ROUNDS,
        album,
        duel,
        seed: action.seed,
        surprises: action.surprises ?? [],
        answers,
        ...totals,
        round: answers.length + 1,
      }
      return {
        ...state,
        ...game,
        streak: hasOwnStreak(game) ? ownStreak : streak,
        heldStreak: streak,
      }
    }
    case "dailyStarted":
      return startDaily(state, action)
    case "questionRequested":
      return { ...state, status: "loading" }
    case "questionLoaded":
      return {
        ...state,
        status: "ready",
        question: action.question,
        rounds: state.kind === "whole" ? action.count : state.rounds,
      }
    case "questionFailed":
      return { ...state, status: "error" }
    case "songsFinished":
      // Every song was guessed, or one to practice isn't there anymore
      return !["survival", "practice", "whole", "eras", "titles"].includes(state.kind) ||
        state.answers.length === 0
        ? { ...state, status: "error" }
        : finishGame({ ...state, rounds: state.answers.length })
    case "unlocked":
      return state.selected === null && state.unlocks < MAX_UNLOCKS
        ? { ...state, unlocks: state.unlocks + 1 }
        : state
    case "answered": {
      if (state.selected !== null) return state
      const isCorrect = action.option === state.question.answer
      const title = state.question.title ?? state.question.answer
      const possiblePoints =
        state.kind === "extreme"
          ? getExtremePoints(action.seconds, state.unlocks)
          : getSpeedPoints(action.seconds)
      const speedPoints = isCorrect ? possiblePoints : 0
      const saved = {
        ...saveDailyAnswer(state, isCorrect, speedPoints),
        misses: isAboutTitle(state)
          ? updateMisses(state.misses, state.mode, title, isCorrect)
          : state.misses,
        stats: isCounted(state)
          ? addAnswer(state.stats, getStatsKey(state), {
              id: state.question.id,
              title,
              isCorrect,
              seconds: action.seconds,
            })
          : state.stats,
        answers: [
          ...state.answers,
          {
            id: state.question.id,
            albumId: state.question.albumId,
            title,
            url: state.question.url,
            isCorrect,
            points: speedPoints,
            ...(isSurprise(state) && { isSurprise: true }),
          },
        ],
      }
      saved.progress = saveProgress(saved)
      if (!isCorrect) {
        return { ...saved, selected: action.option, streak: 0 }
      }
      const streak = state.streak + 1
      const points = getPoints(speedPoints, streak, isSurprise(state))
      const { records } = state
      return {
        ...saved,
        selected: action.option,
        // The surprise songs are extra
        correctCount: state.correctCount + (isSurprise(state) ? 0 : 1),
        points,
        score: state.score + points,
        streak,
        records:
          // Those of titles are too quick to compare them
          streak > records.bestStreak && state.kind !== "titles"
            ? { ...records, bestStreak: streak }
            : records,
      }
    }
    case "roundFinished":
      return isLastRound(state)
        ? finishGame(state)
        : {
            ...state,
            status: "loading",
            question: null,
            selected: null,
            unlocks: 0,
            round: state.round + 1,
          }
    case "timeUp":
      return finishGame(state)
    case "exited": {
      if (hasOwnStreak(state)) {
        // The songs guessed until now are a record already
        const { records } =
          ["survival", "titles"].includes(state.kind) ? finishGame(state) : state
        return { ...state, ...newGame, records, streak: state.heldStreak }
      }
      // Leaving is not a way to save the streak from a difficult song
      const isGivingUp = state.status === "ready" && state.selected === null
      return { ...state, ...newGame, streak: isGivingUp ? 0 : state.streak }
    }
    default:
      throw new Error(`Unknown action: ${action.type}`)
  }
}

/* The bracelets are given when a game ends, or is left */
export function gameReducer(state, action) {
  const next = reduceGame(state, action)
  if (next.screen === state.screen || next.screen === "quiz") return next
  const newBracelets = getNewBracelets(next)
  return { ...addBracelets(next), newBracelets }
}
