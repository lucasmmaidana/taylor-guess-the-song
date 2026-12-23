import { ROUNDS } from "../config.js"
import { createSeededRandom, shuffle } from "./random.js"

/* As in the acoustic set of the Eras Tour: a song with the guitar and another
   with the piano */
const INSTRUMENTS = ["guitar", "piano"]

/* Which places of a list have a surprise: none, one or two, and never the first */
export function chooseSurprises(length, random = Math.random) {
  const count = Math.floor(random() * (INSTRUMENTS.length + 1))
  return shuffle(
    Array.from({ length: length - 1 }, (_, i) => i + 1),
    random
  )
    .slice(0, count)
    .sort((a, b) => a - b)
}

/* In "All albums" they are some of the songs. They come from the seed, so that
   both players of a duel have the same */
export const getSeededSurprises = (albumId, seed) =>
  albumId === "all"
    ? chooseSurprises(ROUNDS, createSeededRandom(`${seed}:surprises`))
    : []

/* In the Eras Tour they are songs of any era, added before some of the others.
   Returns the filters of all the songs, and which of them are a surprise */
export function addSurprises(stages, random) {
  const places = chooseSurprises(stages.length, random)
  return {
    stages: stages.flatMap((stage, i) =>
      places.includes(i) ? [() => true, stage] : [stage]
    ),
    surprises: places.map((place, i) => place + i),
  }
}

export const isSurprise = ({ round, surprises }) =>
  surprises.includes(round - 1)

export const getInstrument = ({ round, surprises }) =>
  INSTRUMENTS[surprises.indexOf(round - 1)]
