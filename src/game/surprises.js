import { ROUNDS } from "../config.js"
import { ERAS } from "./eras.js"
import { createSeededRandom, shuffle } from "./random.js"

/* As in the acoustic set of the Eras Tour: a song with the guitar and another
   with the piano */
const INSTRUMENTS = ["guitar", "piano"]

/* Before which songs there is a surprise: none, one or two of them, and never the
   first */
export function chooseSurprises(length, random = Math.random) {
  const count = Math.floor(random() * (INSTRUMENTS.length + 1))
  return shuffle(
    Array.from({ length: length - 1 }, (_, i) => i + 1),
    random
  )
    .slice(0, count)
    .sort((a, b) => a - b)
}

/* Which of all the songs they are, as they are added to the others */
const toRounds = (places) => places.map((place, i) => place + i)

/* How many songs a game has without them */
export const getBaseCount = (albumId) =>
  albumId === "eras" ? ERAS.length : ROUNDS

/* They come from the seed, so that both players of a duel have the same */
export const getSeededSurprises = (albumId, seed) =>
  ["all", "eras"].includes(albumId)
    ? toRounds(
        chooseSurprises(
          getBaseCount(albumId),
          createSeededRandom(`${seed}:surprises`)
        )
      )
    : []

/* The filters of all the songs, where the surprise ones are of any era */
export function addSurprises(stages, surprises) {
  const left = [...stages]
  return Array.from({ length: stages.length + surprises.length }, (_, i) =>
    surprises.includes(i) ? () => true : left.shift()
  )
}

export const isSurprise = ({ round, surprises }) =>
  surprises.includes(round - 1)

export const getInstrument = ({ round, surprises }) =>
  INSTRUMENTS[surprises.indexOf(round - 1)]

/* The surprise songs are extra: they aren't counted with the others */
export const withoutSurprises = (answers) =>
  answers.filter(({ isSurprise }) => !isSurprise)

/* How many songs there are without them */
export const getSongCount = ({ rounds, surprises }) => rounds - surprises.length
