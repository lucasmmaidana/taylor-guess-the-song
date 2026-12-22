import { ROUNDS } from "../config"

export const initialState = {
  screen: "home", // home | quiz | over
  status: "loading", // loading | ready | error (of the current question)
  mode: null, // one of MODES
  album: null,
  question: null,
  selected: null,
  round: 1,
  correctCount: 0,
}

export function gameReducer(state, action) {
  switch (action.type) {
    case "started":
      return {
        ...initialState,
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
      return {
        ...state,
        selected: action.option,
        correctCount: state.correctCount + (isCorrect ? 1 : 0),
      }
    }
    case "roundFinished":
      return state.round === ROUNDS
        ? { ...state, screen: "over" }
        : {
            ...state,
            status: "loading",
            question: null,
            selected: null,
            round: state.round + 1,
          }
    case "exited":
      return initialState
    default:
      throw new Error(`Unknown action: ${action.type}`)
  }
}
