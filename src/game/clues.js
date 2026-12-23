import { ARTIST } from "../config"
import { fetchLyrics } from "../api/lyrics"
import { createSeededRandom } from "./random"

/* Lowercase words only, so "Don’t Blame Me" and "don't blame me," match.
   The numbers are for "22" and "the 1" */
const normalize = (text) =>
  text
    .toLowerCase()
    .replaceAll("$", "s")
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\btwenty two\b/g, "22")
    .replace(/\bthe one\b/g, "the 1")
    .trim()

/* Pairs of consecutive lines that don't give the title away, not even when it
   is split between both. "(Oh My My My)" isn't considered part of the title */
export function getLinePairs(lines, title) {
  const spoiler = ` ${normalize(title.replace(/\(.*\)/, ""))} `
  return lines
    .slice(1)
    .map((line, i) => [lines[i], line])
    .filter((pair) => !` ${normalize(pair.join(" "))} `.includes(spoiler))
}

/* Words that a transcription may have and another one not */
const FILLERS = /\b(?:and|but|so|cause|because|that|oh|ooh|ah|mm+|hey|yeah)\b/g
const GROUP_SIZE = 2

/* Every group of words in a row, without what changes between transcriptions:
   "And dancin'" and "Dancing" are the same */
function getWordGroups(text) {
  const words = normalize(text)
    .replace(FILLERS, " ")
    .replace(/ing\b/g, "in")
    .split(" ")
    .filter(Boolean)
  const count = Math.max(words.length - GROUP_SIZE + 1, 1)
  return Array.from({ length: count }, (_, i) =>
    words.slice(i, i + GROUP_SIZE).join(" ")
  )
}

/* The service doesn't always send the same transcription of a song, and each
   one splits the lines at other points. So a group of words is drawn from all
   the lyrics, and the pair that has it is chosen: whoever has those words too
   gets the same lines, or almost */
export function pickPair(pairs, random) {
  const salt = random()
  const getRank = (pair) =>
    Math.min(
      ...getWordGroups(pair.join(" ")).map((group) =>
        createSeededRandom(`${salt}:${group}`)()
      )
    )
  return pairs
    .map((pair) => ({ pair, rank: getRank(pair) }))
    .reduce((first, next) => (next.rank < first.rank ? next : first)).pair
}

/* What the player gets to guess each song, by game mode.
   A song without a clue (null) is skipped */
export const getClue = {
  async lyrics({ title }, random) {
    const pairs = getLinePairs(await fetchLyrics(ARTIST, title), title)
    return pairs.length > 0 ? pickPair(pairs, random) : null
  },
  async audio({ previewUrl }) {
    return previewUrl ?? null
  },
}
