import { ROUNDS } from "../config"
import { getDailyAnswers } from "./daily"
import { getPoints, getSpeedPoints, recordKey, summarize } from "./score"

const newGame = {
  screen: "home", // home | quiz | over
  status: "loading", // loading | ready | error (of the current question)
  mode: null, // one of MODES
  album: null,
  date: null, // of the daily challenge, if this is one
  question: null,
  selected: null,
  points: 0, // given by the last answer
  round: 1,
  correctCount: 0,
  score: 0,
  isNewRecord: false,
}

/* The streak, the records and the daily challenges outlive each game */
export const createInitialState = ({ records, daily }) => ({
  ...newGame,
  streak: 0,
  // The streak to go back to after a daily challenge, which has its own so that
  // everybody can get the same points
  heldStreak: 0,
  records,
  daily,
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

function saveDailyAnswer(state, isCorrect, points) {
  const { daily, date, mode, question } = state
  if (!date) return daily
  const answers = [
    ...getDailyAnswers(daily, mode, date),
    { title: question.answer, isCorrect, points },
  ]
  return { ...daily, [mode]: { date, answers } }
}

function finishGame(state) {
  if (state.date) return { ...state, screen: "over" }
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
      const daily = saveDailyAnswer(state, isCorrect, speedPoints)
      if (!isCorrect) {
        return { ...state, selected: action.option, streak: 0, daily }
      }
      const streak = state.streak + 1
      const points = getPoints(speedPoints, streak)
      const { records } = state
      return {
        ...state,
        selected: action.option,
        correctCount: state.correctCount + 1,
        points,
        score: state.score + points,
        streak,
        daily,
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
      if (state.date) {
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
