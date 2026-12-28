import { useEffect, useReducer, useRef } from "react"
import { ALBUMS, ROUNDS } from "../config"
import { fetchSongs } from "../api/itunes"
import { loadBracelets, saveBracelets } from "../game/bracelets"
import { chooseWords } from "../game/blanks"
import { chooseVerses, getClue } from "../game/clues"
import {
  createCoversAlbum,
  createDailyAlbum,
  createErasAlbum,
  createExtremeAlbum,
  createPracticeAlbum,
  createSurvivalAlbum,
  createTitlesAlbum,
  createVersesAlbum,
} from "../game/allAlbums"
import { loadCollection, saveCollection } from "../game/collection"
import {
  getDailyAnswers,
  getToday,
  loadDaily,
  saveDaily,
} from "../game/daily"
import { loadDays, saveDays } from "../game/days"
import { createSeed, parseDuel } from "../game/duel"
import { chooseAlbums, ERA_STAGES } from "../game/eras"
import {
  createMissFilter,
  getMisses,
  loadMisses,
  saveMisses,
} from "../game/misses"
import { getProgressKey, loadProgress, saveProgress } from "../game/progress"
import { createThemeAlbum } from "../game/themes"
import {
  addSurprises,
  getSeededSurprises,
} from "../game/surprises"
import { createQuestionQueue } from "../game/questions"
import { loadRecords, saveRecords } from "../game/records"
import { createInitialState, gameReducer, isLastRound } from "../game/reducer"
import { loadStats, saveStats } from "../game/stats"
import { leaveDuel } from "./useBack"

export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, null, () =>
    createInitialState({
      records: loadRecords(),
      daily: loadDaily(),
      days: loadDays(),
      misses: loadMisses(),
      collection: loadCollection(),
      stats: loadStats(),
      progress: loadProgress(),
      bracelets: loadBracelets(),
      // The page is also rendered when it's built
      duel: typeof window === "undefined" ? null : parseDuel(location),
    })
  )
  const queueRef = useRef(null)

  useEffect(() => saveRecords(state.records), [state.records])
  useEffect(() => saveDaily(state.daily), [state.daily])
  useEffect(() => saveDays(state.days), [state.days])
  useEffect(() => saveMisses(state.misses), [state.misses])
  useEffect(() => saveCollection(state.collection), [state.collection])
  useEffect(() => saveStats(state.stats), [state.stats])
  useEffect(() => saveProgress(state.progress), [state.progress])
  useEffect(() => saveBracelets(state.bracelets), [state.bracelets])

  async function loadQuestion() {
    const queue = queueRef.current
    // The player may leave, or start another game, before the answer arrives
    const dispatchIfCurrent = (action) => {
      if (queueRef.current === queue) dispatch(action)
    }
    try {
      const question = await queue.next()
      dispatchIfCurrent(
        question
          ? { type: "questionLoaded", question, count: queue.getCount() }
          : { type: "songsFinished" }
      )
    } catch (error) {
      console.error(error)
      dispatchIfCurrent({ type: "questionFailed" })
    }
  }

  /* `takesPart` leaves songs out of the game, as an answer and as an option */
  function play(
    game,
    { clue = game.mode, takesPart = () => true, ...options } = {}
  ) {
    const { album, rounds } = game
    queueRef.current = createQuestionQueue(
      async () =>
        (await fetchSongs(album.albumIds ?? [album.id])).filter(takesPart),
      getClue[clue],
      { seed: game.seed, rounds, ...options }
    )
    dispatch({ type: "started", ...game })
    loadQuestion()
  }

  function start(album, mode) {
    // To be able to send the same questions to somebody else
    const seed = createSeed()
    const surprises = getSeededSurprises(album.id, seed)
    play({ album, mode, seed, rounds: ROUNDS + surprises.length, surprises })
  }

  /* From where it was left, unless it's to start over */
  function startWhole(album, mode, isNew = false) {
    const saved = isNew
      ? undefined
      : state.progress[getProgressKey(mode, album)]
    const { answers = [], rounds = Infinity } = saved ?? {}
    // Its own go first, because a song that is in two albums is kept only once
    const albumIds = [...new Set([album.id, ...ALBUMS.map(({ id }) => id)])]
    play(
      { album: { ...album, albumIds }, mode, kind: "whole", rounds, answers },
      {
        isIncluded: (song) => song.albumId === album.id,
        hasStandIns: true,
        answeredIds: answers.map(({ id }) => id),
        // Until there are none left
        rounds: Infinity,
      }
    )
  }

  function startSurvival(albums, mode) {
    play({
      album: createSurvivalAlbum(albums),
      mode,
      kind: "survival",
      rounds: Infinity,
      seed: createSeed(),
    })
  }

  /* It's about what is heard, whatever mode is chosen */
  function startExtreme(albums) {
    play({
      album: createExtremeAlbum(albums),
      mode: "audio",
      kind: "extreme",
      seed: createSeed(),
    })
  }

  function startEras(albums, mode) {
    const album = createErasAlbum(albums)
    const seed = createSeed()
    const surprises = getSeededSurprises(album.id, seed)
    const stages = addSurprises(ERA_STAGES, surprises)
    play(
      { album, mode, kind: "eras", rounds: stages.length, seed, surprises },
      { stages }
    )
  }

  function startCovers(albums) {
    play(
      { album: createCoversAlbum(albums), mode: "audio", kind: "covers" },
      { choose: chooseAlbums }
    )
  }

  function startVerses(albums) {
    play(
      { album: createVersesAlbum(albums), mode: "lyrics", kind: "verses" },
      { clue: "verse", choose: chooseVerses }
    )
  }

  function startTitles(albums) {
    play(
      {
        album: createTitlesAlbum(albums),
        mode: "lyrics",
        kind: "titles",
        rounds: Infinity,
      },
      { clue: "title", choose: chooseWords }
    )
  }

  function startTheme(theme, albums, mode) {
    play(
      { album: createThemeAlbum(theme, albums), mode, kind: "theme" },
      { takesPart: theme.isIncluded, hasStandIns: true }
    )
  }

  function startPractice(albums, mode) {
    const count = getMisses(state.misses, mode).length
    play(
      {
        album: createPracticeAlbum(albums),
        mode,
        kind: "practice",
        rounds: Math.min(count, ROUNDS),
      },
      { isIncluded: createMissFilter(state.misses, mode) }
    )
  }

  function startDuel(album) {
    const { duel } = state
    const { mode, rival, seed } = duel
    if (duel.survival) {
      play({ album, mode, kind: "survival", rounds: Infinity, seed, duel })
    } else {
      const songIds = rival.map(({ id }) => id)
      const kind = ["extreme", "eras"].includes(album.id) ? album.id : "album"
      const surprises = rival.flatMap(({ isSurprise }, i) =>
        isSurprise ? [i] : []
      )
      play(
        { album, mode, kind, rounds: rival.length, seed, duel, surprises },
        {
          isFixed: true,
          songIds,
          ...(kind === "eras" && {
            stages: addSurprises(ERA_STAGES, surprises),
          }),
        }
      )
    }
  }

  function startDaily(albums, mode, date = getToday()) {
    const album = createDailyAlbum(albums)
    const answers = getDailyAnswers(state.daily, mode, date)
    dispatch({
      type: "dailyStarted",
      album,
      mode,
      date,
      isPast: date !== getToday(),
    })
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
    if (!isLastRound(state)) loadQuestion()
  }

  function answer(option, seconds) {
    dispatch({ type: "answered", option, seconds })
  }

  /* The time is up, wherever the game is */
  function finish() {
    queueRef.current = null
    dispatch({ type: "timeUp" })
  }

  function unlock() {
    dispatch({ type: "unlocked" })
  }

  function exit() {
    queueRef.current = null
    if (state.duel) leaveDuel()
    dispatch({ type: "exited" })
  }

  return {
    ...state,
    start,
    startDaily,
    startDuel,
    startWhole,
    startSurvival,
    startExtreme,
    startPractice,
    startEras,
    startCovers,
    startVerses,
    startTheme,
    startTitles,
    finish,
    unlock,
    retry,
    nextRound,
    answer,
    exit,
  }
}
