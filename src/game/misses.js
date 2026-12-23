import { HITS_TO_LEARN, MODES } from "../config"
import { titleKey } from "../api/itunes"
import { load, save } from "./storage"

/* The songs to practice: those that were missed in any game, until they are
   guessed HITS_TO_LEARN times. Each mode has its own, as knowing how a song
   sounds is not knowing its lyrics: { audio: [{ title, hits }] } */
export const getMisses = (misses, mode) => misses[mode] ?? []

/* By title: the id of a song isn't the same in the original album, in the one
   recorded again and in the mix of all of them */
const isSame = (a, b) => titleKey(a) === titleKey(b)

export function updateMisses(misses, mode, title, isCorrect) {
  const list = getMisses(misses, mode)
  const miss = list.find((other) => isSame(other.title, title))
  if (isCorrect && !miss) return misses
  const others = list.filter((other) => other !== miss)
  const hits = isCorrect ? miss.hits + 1 : 0
  return {
    ...misses,
    [mode]: hits < HITS_TO_LEARN ? [...others, { title, hits }] : others,
  }
}

/* Tells whether a song is one of those to practice */
export function createMissFilter(misses, mode) {
  const keys = new Set(getMisses(misses, mode).map(({ title }) => titleKey(title)))
  return ({ title }) => keys.has(titleKey(title))
}

const isMiss = (miss) =>
  typeof miss?.title === "string" &&
  Number.isInteger(miss.hits) &&
  miss.hits >= 0 &&
  miss.hits < HITS_TO_LEARN

export function loadMisses() {
  const saved = load("misses")
  return Object.fromEntries(
    MODES.map(({ id }) => [id, saved?.[id]]).filter(
      ([, list]) => Array.isArray(list) && list.every(isMiss)
    )
  )
}

export const saveMisses = (misses) => save("misses", misses)
