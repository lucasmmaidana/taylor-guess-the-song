import { OPTIONS_PER_ROUND, ROUNDS } from "../config"
import { createSeededRandom, shuffle } from "./random"

const MAX_FAILURES = 3

/* Serves the questions of one game, never asking for the same song twice.
   While a round is being played the next one is already loading.
   `loadSongs` decides which songs take part, e.g. those of an album, and
   `getClue` what is shown of each one.
   With a `seed` each song always has the same options and clue, and they come in
   the same order. A song that can't be loaded is left for later, unless it's a
   challenge where everybody has to get the same (`isFixed`).
   `asked` has the titles of those that were already answered, and `songIds`
   the only ones to ask about, if they were chosen before. `isIncluded` limits
   them too, but the other options can still be any song.
   With `hasStandIns` those options are songs that take part too, but once one was
   asked another that doesn't takes its place. Otherwise the last answers could be
   found by ruling out the ones that were already right. `answeredIds` has the
   songs of a game like that which was left halfway.
   `stages` are filters: there is one question about a song of each, in order, and
   the other options pass it too. A song may be in several, but it's asked once.
   `choose` returns the answer and the options, if they aren't titles, and the
   `title` of the song then. It may change the clue.
   `rounds` is how many questions there will be, to load the next one only if it's
   needed. If there are no songs left the question is null */
export function createQuestionQueue(
  loadSongs,
  getClue,
  {
    seed,
    isFixed = false,
    asked = [],
    songIds,
    isIncluded = () => true,
    hasStandIns = false,
    answeredIds = [],
    stages,
    choose,
    rounds = ROUNDS,
  } = {}
) {
  let songs = null
  // The songs that are left: a list for each stage, or only one
  let pending = []
  let standIns = []
  const used = new Set(answeredIds)
  let upcoming = null
  let served = asked.length
  // The songs that take part, without those that have no clue
  let count = 0

  // Each song has its own, so the clue of one doesn't depend on the others
  const randomFor = (name) =>
    seed ? createSeededRandom(`${seed}:${name}`) : Math.random

  function sortSongs() {
    // iTunes may send them in another order
    if (seed) songs.sort((a, b) => (a.title < b.title ? -1 : 1))
    if (songIds) {
      const chosen = songIds.map((id) => songs.find((song) => song.id === id))
      if (!chosen.every(Boolean)) throw new Error("A song isn't there anymore")
      return chosen.reverse()
    }
    const shuffled = shuffle(songs.filter(isIncluded), randomFor("order"))
    // They are taken from the end
    const last = shuffled.findIndex(({ title }) => title === asked.at(-1))
    return last === -1 ? shuffled : shuffled.slice(0, last)
  }

  function pickOthers(song, random, stage) {
    const count = OPTIONS_PER_ROUND - 1
    const others = songs.filter(
      (other) => other.id !== song.id && (!stage || stage(other))
    )
    if (!hasStandIns) return shuffle(others, random).slice(0, count)

    const unused = others.filter((other) => isIncluded(other) && !used.has(other.id))
    const pool = [...unused, ...standIns.slice(0, used.size)]
    const picked = shuffle(pool, random).slice(0, count)
    used.add(song.id)
    // Seeing one again would tell that it isn't the answer
    standIns = standIns.filter((standIn) => !picked.includes(standIn))
    return picked
  }

  function chooseTitles(song, clue, random, stage) {
    const songs = shuffle([song, ...pickOthers(song, random, stage)], random)
    return { answer: song.title, options: songs.map(({ title }) => title) }
  }

  const createQuestion = (song, clue, random, stage) => ({
    id: song.id,
    albumId: song.albumId,
    url: song.url,
    clue,
    ...(choose
      ? choose(song, clue, random, songs)
      : chooseTitles(song, clue, random, stage)),
  })

  async function build() {
    if (!songs) {
      songs = await loadSongs()
      if (songs.length < OPTIONS_PER_ROUND) {
        songs = null
        throw new Error("There aren't enough songs to choose from")
      }
      const sorted = sortSongs()
      pending = stages
        ? stages.map((isInStage, i) =>
            // Those that were chosen before are in order already, from the end
            songIds ? [sorted.at(-1 - i)] : sorted.filter(isInStage)
          )
        : [sorted.filter(({ id }) => !used.has(id))]
      count = answeredIds.length + pending[0].length
      standIns = shuffle(
        songs.filter((song) => !isIncluded(song)),
        randomFor("standIns")
      )
    }
    let failures = 0
    while (pending.length > 0) {
      const left = pending[0]
      if (left.length === 0) {
        pending.shift()
        continue
      }
      const song = left.pop()
      if (stages && used.has(song.id)) continue
      const random = randomFor(song.title)
      try {
        const clue = await getClue(song, random)
        if (clue) {
          const stage = stages?.at(-pending.length)
          if (stages) {
            pending.shift()
            used.add(song.id)
          }
          return createQuestion(song, clue, random, stage)
        }
        // It had one when it was chosen
        if (songIds) throw new Error(`There is no clue for ${song.title}`)
        count -= 1
      } catch (error) {
        if (isFixed) left.push(song)
        else left.unshift(song)
        failures += 1
        if (failures === MAX_FAILURES) throw error
      }
    }
    return null
  }

  return {
    /* Known from the first question on, but it may go down later */
    getCount: () => count,
    async next() {
      const current = upcoming ?? build()
      upcoming = null
      const question = await current
      served += 1
      if (question && served < rounds) {
        upcoming = build()
        // A failure here is reported when the round is actually requested
        upcoming.catch(() => {})
      }
      return question
    },
  }
}
