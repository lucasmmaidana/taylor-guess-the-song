import { ROUNDS } from "../config"
import { getDailyAnswers } from "./daily"
import { addDay } from "./days"
import { getPoints, getSpeedPoints, recordKey, summarize } from "./score"

const newGame = {
  screen: "home", // home | invite | quiz | over
  status: "loading", // loading | ready | error (of the current question)
  mode: null, // one of MODES
  album: null,
  date: null, // of the daily challenge, if this is one
  duel: null, // if this is one (see parseDuel)
  seed: null,
  answers: [],
  question: null,
  selected: null,
  points: 0, // given by the last answer
  round: 1,
  correctCount: 0,
  score: 0,
  isNewRecord: false,
}

/* The streak, the records and the daily challenges outlive each game */
export const createInitialState = ({ records, daily, days, duel = null }) => ({
  ...newGame,
  // The link of a duel was opened
  ...(duel && { screen: "invite", duel }),
  streak: 0,
  // The streak to go back to after a daily challenge or a duel, which have their
  // own so that everybody can get the same points
  heldStreak: 0,
  records,
  daily,
  days,
})

/* Starts the challenge, goes on from the last answer or shows the result */
function startDaily(state, { album, mode, date }) {
  const answers = getDailyAnswers(state.daily, mode, date)
  return {
    ...state,
    ...newGame,
    ...summarize(answers),
    screen: answers.length === ROUNDS ? "over" : "quiz",
    round: Math.min(answers.length + 1, ROUNDS),
    mode,
    album,
    date,
    heldStreak: state.streak,
  }
}

/* The day counts from the last answer, whatever the result is */
function saveDailyAnswer(state, isCorrect, points) {
  const { daily, date, days, mode, question } = state
  if (!date) return state
  const answers = [
    ...getDailyAnswers(daily, mode, date),
    { title: question.answer, url: question.url, isCorrect, points },
  ]
  return {
    ...state,
    daily: { ...daily, [mode]: { date, answers } },
    days: answers.length === ROUNDS ? addDay(days, date) : days,
  }
}

function finishGame(state) {
  if (state.date || state.duel) return { ...state, screen: "over" }
  const { album, mode, records, score } = state
  const key = recordKey(mode, album)
  const isNewRecord = score > (records.scores[key] ?? 0)
  return {
    ...state,
    screen: "over",
    isNewRecord,
    records: isNewRecord
      ? { ...records, scores: { ...records.scores, [key]: score } }
      : records,
  }
}

export function gameReducer(state, action) {
  switch (action.type) {
    case "started":
      return {
        ...state,
        ...newGame,
        screen: "quiz",
        mode: action.mode,
        album: action.album,
        seed: action.seed,
      }
    case "duelStarted":
      return {
        ...state,
        ...newGame,
        screen: "quiz",
        mode: state.duel.mode,
        album: action.album,
        duel: state.duel,
        streak: 0,
        heldStreak: state.streak,
      }
    case "dailyStarted":
      return startDaily(state, action)
    case "questionRequested":
      return { ...state, status: "loading" }
    case "questionLoaded":
      return { ...state, status: "ready", question: action.question }
    case "questionFailed":
      return { ...state, status: "error" }
    case "answered": {
      if (state.selected !== null) return state
      const isCorrect = action.option === state.question.answer
      const speedPoints = isCorrect ? getSpeedPoints(action.seconds) : 0
      const saved = {
        ...saveDailyAnswer(state, isCorrect, speedPoints),
        answers: [
          ...state.answers,
          {
            id: state.question.id,
            title: state.question.answer,
            url: state.question.url,
            isCorrect,
            points: speedPoints,
          },
        ],
      }
      if (!isCorrect) {
        return { ...saved, selected: action.option, streak: 0 }
      }
      const streak = state.streak + 1
      const points = getPoints(speedPoints, streak)
      const { records } = state
      return {
        ...saved,
        selected: action.option,
        correctCount: state.correctCount + 1,
        points,
        score: state.score + points,
        streak,
        records:
          streak > records.bestStreak
            ? { ...records, bestStreak: streak }
            : records,
      }
    }
    case "roundFinished":
      return state.round === ROUNDS
        ? finishGame(state)
        : {
            ...state,
            status: "loading",
            question: null,
            selected: null,
            round: state.round + 1,
          }
    case "exited": {
      if (state.date || state.duel) {
        return { ...state, ...newGame, streak: state.heldStreak }
      }
      // Leaving is not a way to save the streak from a difficult song
      const isGivingUp = state.status === "ready" && state.selected === null
      return { ...state, ...newGame, streak: isGivingUp ? 0 : state.streak }
    }
    default:
      throw new Error(`Unknown action: ${action.type}`)
  }
}
