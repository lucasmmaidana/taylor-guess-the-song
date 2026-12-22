import { useEffect, useReducer, useRef } from "react"
import { ROUNDS } from "../config"
import { fetchSongs } from "../api/itunes"
import { getClue } from "../game/clues"
import { createQuestionQueue } from "../game/questions"
import { loadRecords, saveRecords } from "../game/records"
import { createInitialState, gameReducer } from "../game/reducer"

export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, null, () =>
    createInitialState(loadRecords())
  )
  const queueRef = useRef(null)

  useEffect(() => saveRecords(state.records), [state.records])

  async function loadQuestion() {
    const queue = queueRef.current
    // The player may leave, or start another game, before the answer arrives
    const dispatchIfCurrent = (action) => {
      if (queueRef.current === queue) dispatch(action)
    }
    try {
      const question = await queue.next()
      dispatchIfCurrent({ type: "questionLoaded", question })
    } catch (error) {
      console.error(error)
      dispatchIfCurrent({ type: "questionFailed" })
    }
  }

  function start(album, mode) {
    queueRef.current = createQuestionQueue(
      () => fetchSongs(album.albumIds ?? [album.id]),
      getClue[mode]
    )
    dispatch({ type: "started", album, mode })
    loadQuestion()
  }

  function retry() {
    dispatch({ type: "questionRequested" })
    loadQuestion()
  }

  function nextRound() {
    dispatch({ type: "roundFinished" })
    if (state.round < ROUNDS) loadQuestion()
  }

  function answer(option) {
    dispatch({ type: "answered", option })
  }

  function exit() {
    queueRef.current = null
    dispatch({ type: "exited" })
  }

  return { ...state, start, retry, nextRound, answer, exit }
}
