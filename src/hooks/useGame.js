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
import { createSeed, parseDuel } from "../game/duel"
import { createQuestionQueue } from "../game/questions"
import { loadRecords, saveRecords } from "../game/records"
import { createInitialState, gameReducer } from "../game/reducer"

export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, null, () =>
    createInitialState({
      records: loadRecords(),
      daily: loadDaily(),
      days: loadDays(),
      // The page is also rendered when it's built
      duel: typeof window === "undefined" ? null : parseDuel(location.search),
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
    // To be able to send the same questions to somebody else
    const seed = createSeed()
    queueRef.current = createQuestionQueue(
      () => fetchSongs(album.albumIds ?? [album.id]),
      getClue[mode],
      { seed }
    )
    dispatch({ type: "started", album, mode, seed })
    loadQuestion()
  }

  function startDuel(album) {
    const { mode, seed, rival } = state.duel
    queueRef.current = createQuestionQueue(
      () => fetchSongs(album.albumIds ?? [album.id]),
      getClue[mode],
      { seed, isFixed: true, songIds: rival.map(({ id }) => id) }
    )
    dispatch({ type: "duelStarted", album })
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
      {
        seed: `${date}:${mode}`,
        isFixed: true,
        asked: answers.map(({ title }) => title),
      }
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
    // Reloading the page doesn't go back to the duel
    if (state.duel) history.replaceState(null, "", location.pathname)
    dispatch({ type: "exited" })
  }

  return {
    ...state,
    start,
    startDaily,
    startDuel,
    retry,
    nextRound,
    answer,
    exit,
  }
}
