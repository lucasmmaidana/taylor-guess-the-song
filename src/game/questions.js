import { OPTIONS_PER_ROUND, ROUNDS } from "../config"
import { shuffle } from "./random"

const MAX_FAILURES = 3

function createQuestion(song, songs, clue) {
  const others = shuffle(songs.filter(({ id }) => id !== song.id))
  return {
    answer: song.title,
    options: shuffle([song, ...others.slice(0, OPTIONS_PER_ROUND - 1)]).map(
      ({ title }) => title
    ),
    clue,
  }
}

/* Serves the questions of one game, never asking for the same song twice.
   While a round is being played the next one is already loading.
   `loadSongs` decides which songs take part, e.g. those of an album, and
   `getClue` what is shown of each one. */
export function createQuestionQueue(loadSongs, getClue) {
  let songs = null
  let pending = []
  let upcoming = null
  let served = 0

  async function build() {
    if (!songs) {
      songs = await loadSongs()
      if (songs.length < OPTIONS_PER_ROUND) {
        songs = null
        throw new Error("There aren't enough songs to choose from")
      }
      pending = shuffle(songs)
    }
    let failures = 0
    while (pending.length > 0) {
      const song = pending.pop()
      try {
        const clue = await getClue(song)
        if (clue) return createQuestion(song, songs, clue)
      } catch (error) {
        pending.unshift(song)
        failures += 1
        if (failures === MAX_FAILURES) throw error
      }
    }
    throw new Error("There are no songs left to ask about")
  }

  return {
    async next() {
      const current = upcoming ?? build()
      upcoming = null
      const question = await current
      served += 1
      if (served < ROUNDS) {
        upcoming = build()
        // A failure here is reported when the round is actually requested
        upcoming.catch(() => {})
      }
      return question
    },
  }
}
