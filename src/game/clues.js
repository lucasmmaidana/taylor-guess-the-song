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

/* The service doesn't always send the same transcription of a song, so the pair
   is chosen by how its first line starts and not by its position: whoever has
   that line too gets the same one. The rest of the line is left out because they
   are split at other points, and "Dancin'" and "Dancing" are the same */
export function pickPair(pairs, random) {
  const salt = random()
  const getRank = ([line]) => {
    const words = normalize(line).replace(/ing\b/g, "in").split(" ")
    return createSeededRandom(`${salt}:${words.slice(0, 3).join(" ")}`)()
  }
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
