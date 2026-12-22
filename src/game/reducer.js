import { ROUNDS } from "../config"
import { getPoints, recordKey } from "./score"

const newGame = {
  screen: "home", // home | quiz | over
  status: "loading", // loading | ready | error (of the current question)
  mode: null, // one of MODES
  album: null,
  question: null,
  selected: null,
  round: 1,
  correctCount: 0,
  score: 0,
  isNewRecord: false,
}

/* The streak and the records outlive each game */
export const createInitialState = (records) => ({
  ...newGame,
  streak: 0,
  records,
})

function finishGame(state) {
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
    case "questionRequested":
      return { ...state, status: "loading" }
    case "questionLoaded":
      return { ...state, status: "ready", question: action.question }
    case "questionFailed":
      return { ...state, status: "error" }
    case "answered": {
      if (state.selected !== null) return state
      const isCorrect = action.option === state.question.answer
      if (!isCorrect) return { ...state, selected: action.option, streak: 0 }
      const streak = state.streak + 1
      const { records } = state
      return {
        ...state,
        selected: action.option,
        correctCount: state.correctCount + 1,
        score: state.score + getPoints(streak),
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
      // Leaving is not a way to save the streak from a difficult song
      const isGivingUp = state.status === "ready" && state.selected === null
      return { ...state, ...newGame, streak: isGivingUp ? 0 : state.streak }
    }
    default:
      throw new Error(`Unknown action: ${action.type}`)
  }
}
