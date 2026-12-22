import { useEffect, useReducer, useRef } from "react"
import { ROUNDS } from "../config"
import { fetchSongs } from "../api/itunes"
import { getClue } from "../game/clues"
import {
  createDailyAlbum,
  getDailyAnswers,
  getToday,
  loadDaily,
  saveDaily,
} from "../game/daily"
import { loadDays, saveDays } from "../game/days"
import { createQuestionQueue } from "../game/questions"
import { loadRecords, saveRecords } from "../game/records"
import { createInitialState, gameReducer } from "../game/reducer"

export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, null, () =>
    createInitialState({
      records: loadRecords(),
      daily: loadDaily(),
      days: loadDays(),
    })
  )
  const queueRef = useRef(null)

  useEffect(() => saveRecords(state.records), [state.records])
  useEffect(() => saveDaily(state.daily), [state.daily])
  useEffect(() => saveDays(state.days), [state.days])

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

  function startDaily(albums, mode) {
    const album = createDailyAlbum(albums)
    const date = getToday()
    const answers = getDailyAnswers(state.daily, mode, date)
    dispatch({ type: "dailyStarted", album, mode, date })
    if (answers.length === ROUNDS) return
    queueRef.current = createQuestionQueue(
      () => fetchSongs(album.albumIds),
      getClue[mode],
      { seed: `${date}:${mode}`, asked: answers.map(({ title }) => title) }
    )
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

  function answer(option, seconds) {
    dispatch({ type: "answered", option, seconds })
  }

  function exit() {
    queueRef.current = null
    dispatch({ type: "exited" })
  }

  return { ...state, start, startDaily, retry, nextRound, answer, exit }
}
