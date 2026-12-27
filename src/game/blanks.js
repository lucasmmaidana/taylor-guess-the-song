import { OPTIONS_PER_ROUND } from "../config"
import { titleKey } from "../api/itunes"
import { randomInt, shuffle } from "./random"

const WORD = /[\p{L}\p{N}$'’]+/gu

/* Words that say nothing about the title they are in */
const COMMON = new Set(
  `a an the of to in on at by for with as and or so but that this it its is was
  were are be do did had has can i my me we you your his her im its youre dont
  cant thats whos`.split(/\s+/)
)

const wordKey = (word) => word.toLowerCase().replace(/['’]/g, "")

/* The words that could be left out of a title: there has to be something else, and
   only one of them. `place` is where it is */
function getBlanks(title) {
  const words = [...title.matchAll(WORD)]
  if (words.length < 2) return []
  const keys = words.map(([word]) => wordKey(word))
  return words.flatMap(({ 0: word, index }, i) => {
    const isRepeated = keys.indexOf(keys[i]) !== keys.lastIndexOf(keys[i])
    if (isRepeated || COMMON.has(keys[i])) return []
    return [
      {
        word,
        before: title.slice(0, index),
        after: title.slice(index + word.length),
        place: i === 0 ? "first" : i === words.length - 1 ? "last" : "middle",
      },
    ]
  })
}

/* Null if the title is only one word */
export function pickBlank(title, random) {
  const blanks = getBlanks(title)
  return blanks.length > 0 ? blanks[randomInt(blanks.length, random)] : null
}

/* Some albums have every title in lowercase, that would tell which one it is */
const matchCase = (word, answer) =>
  answer === answer.toLowerCase()
    ? word.toLowerCase()
    : word[0].toUpperCase() + word.slice(1)

/* The missing word and others of the same place in other titles. None of them makes
   another title of hers: "Dear Reader" would be right for "Dear John" too */
export function chooseWords(song, { word, before, after, place }, random, songs) {
  const titles = new Set(songs.map(({ title }) => titleKey(title)))
  const ownWords = new Set([...song.title.matchAll(WORD)].map(([own]) => wordKey(own)))
  const others = new Map()
  const blanks = shuffle(
    songs.flatMap(({ title }) => getBlanks(title)),
    random
  )
  // Only if there are few songs they are from other places
  for (const blank of [
    ...blanks.filter((other) => other.place === place),
    ...blanks,
  ]) {
    if (others.size === OPTIONS_PER_ROUND - 1) break
    const key = wordKey(blank.word)
    if (ownWords.has(key)) continue
    if (titles.has(titleKey(before + blank.word + after))) continue
    if (!others.has(key)) others.set(key, matchCase(blank.word, word))
  }
  return {
    title: song.title,
    clue: { before, after },
    answer: word,
    options: shuffle([word, ...others.values()], random),
  }
}
