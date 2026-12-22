import { ARTIST, OPTIONS_PER_ROUND, ROUNDS } from "../config"
import { fetchLyrics } from "../api/lyrics"
import { randomInt, shuffle } from "./random"

const MAX_FAILURES = 3

export function createQuestion(song, songs, lyrics) {
  const others = shuffle(songs.filter(({ id }) => id !== song.id))
  const start = randomInt(lyrics.length - 1)
  return {
    answer: song.title,
    options: shuffle([song, ...others.slice(0, OPTIONS_PER_ROUND - 1)]).map(
      ({ title }) => title
    ),
    lines: lyrics.slice(start, start + 2),
  }
}

/* Serves the questions of one game, never asking for the same song twice.
   While a round is being played the next one is already loading.
   `loadSongs` decides which songs take part, e.g. those of an album. */
export function createQuestionQueue(loadSongs) {
  let songs = null
  let pending = []
  let upcoming = null
  let served = 0

  async function build() {
    if (!songs) {
      songs = await loadSongs()
      pending = shuffle(songs)
    }
    let failures = 0
    while (pending.length > 0) {
      const song = pending.pop()
      try {
        const lyrics = await fetchLyrics(ARTIST, song.title)
        if (lyrics.length >= 2) return createQuestion(song, songs, lyrics)
      } catch (error) {
        pending.unshift(song)
        failures += 1
        if (failures === MAX_FAILURES) throw error
      }
    }
    throw new Error("There are no songs left with lyrics")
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
