import { ARTIST, OPTIONS_PER_ROUND } from "../config"
import { fetchLyrics } from "../api/lyrics"
import { pickBlank } from "./blanks"
import { createSeededRandom, randomInt, shuffle } from "./random"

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

const MIN_WORDS = 4
/* Longer ones don't fit in an option */
const MAX_LENGTH = 60

const isVerse = (line) =>
  line.length <= MAX_LENGTH && normalize(line).split(" ").length >= MIN_WORDS

/* A line, the one that comes after it and others of the same song that never do,
   not even when the line is repeated. Null if there aren't enough */
export function pickVerse(lines, random) {
  const texts = lines.map(normalize)
  const candidates = lines.flatMap((line, i) => {
    const answer = lines[i + 1]
    if (!answer || !isVerse(line) || !isVerse(answer)) return []
    const next = new Set(texts.filter((_, j) => texts[j - 1] === texts[i]))
    // "And I love you" isn't wrong enough if it goes on with "I love you"
    const isWrong = (text) =>
      text !== texts[i] &&
      [...next].every((right) => !right.includes(text) && !text.includes(right))
    const wrong = lines.filter(
      (other, j) =>
        isVerse(other) && isWrong(texts[j]) && texts.indexOf(texts[j]) === j
    )
    return wrong.length >= OPTIONS_PER_ROUND - 1 ? [{ line, answer, wrong }] : []
  })
  if (candidates.length === 0) return null
  const { line, answer, wrong } =
    candidates[randomInt(candidates.length, random)]
  return {
    line,
    answer,
    wrong: shuffle(wrong, random).slice(0, OPTIONS_PER_ROUND - 1),
  }
}

/* The lines to go on with, instead of titles */
export const chooseVerses = (song, { line, answer, wrong }, random) => ({
  title: song.title,
  clue: [`${line}…`],
  answer,
  options: shuffle([answer, ...wrong], random),
})

/* What the player gets to guess each song, by game mode, or to
   finish a verse or a title.
   A song without a clue (null) is skipped */
export const getClue = {
  async lyrics({ title }, random) {
    const pairs = getLinePairs(await fetchLyrics(ARTIST, title), title)
    return pairs.length > 0 ? pickPair(pairs, random) : null
  },
  async verse({ title }, random) {
    return pickVerse(await fetchLyrics(ARTIST, title), random)
  },
  async title({ title }, random) {
    return pickBlank(title, random)
  },
  async audio({ previewUrl }) {
    return previewUrl ?? null
  },
}
