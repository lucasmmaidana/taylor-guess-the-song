import { MODES, ROUNDS } from "../config"
import { createSurvivalAlbum } from "./allAlbums"
import { compareDuel } from "./duel"
import { countGuessedEras, ERAS } from "./eras"
import { recordKey } from "./score"
import { load, save } from "./storage"

const SURVIVAL_SONGS = 10
const ALBUMS_COMPLETED = 5
const DAYS = 7

const isPerfect = (kind, id) => (state) =>
  state.kind === kind &&
  state.correctCount === state.rounds &&
  (!id || state.album.id === id)

/* What was guessed in survival, now or in the record */
const getLongestSurvival = ({ correctCount, kind, records }) =>
  Math.max(
    kind === "survival" ? correctCount : 0,
    ...MODES.map(
      ({ id }) => records.scores[recordKey(id, createSurvivalAlbum([]))] ?? 0
    )
  )

/* The friendship bracelets: one for each feat. `isEarned` gets the state of the
   game when it ends, and also when the page is opened: some feats can be told by
   what was saved before there were bracelets */
export const BRACELETS = [
  {
    id: "first",
    text: "Enchanted",
    goal: "Finish your first game",
    colors: ["#b794f4", "#fbb6ce"],
    isEarned: ({ records, screen }) =>
      screen === "over" || Object.keys(records.scores).length > 0,
  },
  {
    id: "perfect",
    text: "Mastermind",
    goal: `Guess the ${ROUNDS} songs of a quick game`,
    colors: ["#434190", "#a3bffa"],
    isEarned: isPerfect("album"),
  },
  {
    id: "whole",
    text: "Lover",
    goal: "Complete a whole album",
    colors: ["#f687b3", "#90cdf4"],
    isEarned: ({ collection }) => collection.length > 0,
  },
  {
    id: "albums",
    text: "Bejeweled",
    goal: `Complete ${ALBUMS_COMPLETED} whole albums`,
    colors: ["#4c51bf", "#f6e05e"],
    isEarned: ({ collection }) => collection.length >= ALBUMS_COMPLETED,
  },
  {
    id: "eras",
    text: "Eras Tour",
    goal: "Guess the song of every era in Eras Tour",
    colors: ["#ed64a6", "#f6ad55"],
    isEarned: ({ answers, kind }) =>
      kind === "eras" && countGuessedEras(answers) === ERAS.length,
  },
  {
    id: "survival",
    text: "Long Live",
    goal: `Guess ${SURVIVAL_SONGS} songs in a row in Survival`,
    colors: ["#9f7aea", "#d6bcfa"],
    isEarned: (state) => getLongestSurvival(state) >= SURVIVAL_SONGS,
  },
  {
    id: "extreme",
    text: "Ready For It",
    goal: "Guess every song in Extreme",
    colors: ["#2d3748", "#a0aec0"],
    isEarned: isPerfect("extreme"),
  },
  {
    id: "days",
    text: "Daylight",
    goal: `Play the daily challenge ${DAYS} days in a row`,
    colors: ["#f6e05e", "#fbb6ce"],
    isEarned: ({ days }) => days.best >= DAYS,
  },
  {
    id: "duel",
    text: "Bad Blood",
    goal: "Win a duel",
    colors: ["#c53030", "#feb2b2"],
    isEarned: ({ answers, duel, screen }) =>
      Boolean(duel) && screen === "over" && compareDuel(answers, duel) > 0,
  },
  {
    id: "covers",
    text: "Style",
    goal: "Guess every album in Guess the album",
    colors: ["#63b3ed", "#fbd38d"],
    isEarned: isPerfect("covers"),
  },
  {
    id: "verses",
    text: "Dear Reader",
    goal: "Get every line in Finish the lyric",
    colors: ["#2b6cb0", "#bee3f8"],
    isEarned: isPerfect("verses"),
  },
  {
    id: "track5",
    text: "All Too Well",
    goal: "Guess every song in Track 5",
    colors: ["#9b2c2c", "#ed8936"],
    isEarned: isPerfect("theme", "track5"),
  },
  {
    id: "vault",
    text: "Timeless",
    goal: "Guess every song in From the Vault",
    colors: ["#2c7a7b", "#81e6d9"],
    isEarned: isPerfect("theme", "vault"),
  },
]

/* Two colored beads at each end, the letters, and a heart between words */
export function getBeads({ text, colors: [first, second] }) {
  return [
    { color: first },
    { color: second },
    ...[...text.toUpperCase()].map((letter) =>
      letter === " " ? { isHeart: true, color: first } : { letter }
    ),
    { color: second },
    { color: first },
  ]
}

export const getBracelets = (ids) =>
  ids.map((id) => BRACELETS.find((bracelet) => bracelet.id === id))

/* The ids of the ones that are earned and weren't yet */
export const getNewBracelets = (state) =>
  BRACELETS.filter(
    ({ id, isEarned }) => !state.bracelets.includes(id) && isEarned(state)
  ).map(({ id }) => id)

export function loadBracelets() {
  const saved = load("bracelets")
  if (!Array.isArray(saved)) return []
  return [...new Set(saved)].filter((id) =>
    BRACELETS.some((bracelet) => bracelet.id === id)
  )
}

export const saveBracelets = (ids) => save("bracelets", ids)
