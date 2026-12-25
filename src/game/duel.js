import {
  ALBUMS,
  ALL_ALBUMS_NAME,
  ARTIST,
  MAX_MULTIPLIER,
  MAX_POINTS,
  MIN_POINTS,
  MODES,
} from "../config.js"
import {
  createAllAlbums,
  createErasAlbum,
  createExtremeAlbum,
  createSurvivalAlbum,
} from "./allAlbums.js"
import { getModeLabel, toMarks } from "./daily.js"
import { expand, shorten } from "./duelCode.js"
import { randomInt } from "./random.js"
import { formatPoints, summarize } from "./score.js"
import { getBaseCount, getSeededSurprises } from "./surprises.js"

const PATH = "/duel/"

/* Songs, options and lyrics are chosen from it: see createQuestionQueue */
export const createSeed = () => randomInt(36 ** 6).toString(36)

/* There is no server: the link has everything that is needed to play the same
   songs and compare the points, as
   "<mode>.<album>.<seed>.<song>-<points>.<song>-<points>..."
   In survival the songs come from the seed, until the first miss:
   "<mode>.survival.<seed>.<songs guessed>-<score>"
   The one of the Eras Tour has the song of each era, and the surprise ones.
   All but the one of survival are written in a shorter way */
export function getDuelCode({ mode, albumId, seed, rival, survival }) {
  if (survival) {
    const { correctCount, score } = survival
    return `${mode}.survival.${seed}.${correctCount}-${score}`
  }
  const songs = rival.map(({ id, points }) => `${id}-${points}`)
  return shorten([mode, albumId, seed, ...songs].join("."))
}

/* The songs guessed and the score of who sent the duel */
export const getRivalTotals = ({ rival, survival }) =>
  survival ?? summarize(rival)

function parseSurvival(texts) {
  const [, correctCount, score] =
    texts.join(".").match(/^(\d{1,3})-(\d{1,6})$/)?.map(Number) ?? []
  const isPossible =
    correctCount > 0 &&
    score >= correctCount * MIN_POINTS &&
    score <= correctCount * MAX_POINTS * MAX_MULTIPLIER
  return isPossible ? { correctCount, score } : null
}

function parseAnswer(text) {
  const [, id, points] = text.match(/^(\d{1,15})-(\d{1,3})$/)?.map(Number) ?? []
  const isPossible =
    points === 0 || (points >= MIN_POINTS && points <= MAX_POINTS)
  return isPossible ? { id, points, isCorrect: points > 0 } : null
}

/* The duel of a link, or null if there isn't any that makes sense: anybody can
   write there. `rival` has the answers of who sent it, or `survival` the totals
   if it's one of those */
export function parseDuel({ pathname, search }) {
  const text = pathname.startsWith(PATH)
    ? pathname.slice(PATH.length)
    : // The first links had it here
      (new URLSearchParams(search).get("duel") ?? "")
  const [mode, albumId, seed, ...songs] = expand(text).split(".")
  const isValidStart =
    MODES.some(({ id }) => id === mode) && /^[a-z0-9]{1,10}$/.test(seed)
  if (!isValidStart) return null
  if (albumId === "survival") {
    const survival = parseSurvival(songs)
    return survival && { mode, albumId, seed, survival }
  }
  const rival = songs.map(parseAnswer)
  const isExtreme = albumId === "extreme" && mode === "audio"
  // The link doesn't say which songs are a surprise, but the seed does. The first
  // links didn't have any
  const count = getBaseCount(albumId)
  const surprises =
    songs.length > count ? getSeededSurprises(albumId, seed) : []
  const isValid =
    (["all", "eras"].includes(albumId) ||
      isExtreme ||
      ALBUMS.some(({ id }) => String(id) === albumId)) &&
    rival.length === count + surprises.length &&
    rival.every(Boolean) &&
    new Set(rival.map(({ id }) => id)).size === rival.length
  if (!isValid) return null
  for (const i of surprises) rival[i].isSurprise = true
  return { mode, albumId, seed, rival }
}

/* The covers may still be loading */
export function getDuelAlbum({ albumId }, albums) {
  if (albumId === "survival") return createSurvivalAlbum(albums)
  if (albumId === "extreme") return createExtremeAlbum(albums)
  if (albumId === "eras") return createErasAlbum(albums)
  if (albumId === "all") {
    return {
      ...(albums.length > 0 && createAllAlbums(albums)),
      id: "all",
      albumIds: ALBUMS.map(({ id }) => id),
      name: ALL_ALBUMS_NAME,
    }
  }
  const isAlbum = ({ id }) => String(id) === albumId
  return albums.find(isAlbum) ?? ALBUMS.find(isAlbum)
}

/* What everybody has to guess: "5 Taylor Swift songs" */
export const getDuelSize = (albumId) =>
  `${getBaseCount(albumId)} ${ARTIST} ${albumId === "eras" ? "eras" : "songs"}`

export function getChallengeText({ origin, mode, album, seed, answers }) {
  const { correctCount, score } = summarize(answers)
  const isSurvival = album.id === "survival"
  const code = getDuelCode({
    mode,
    albumId: album.id,
    seed,
    ...(isSurvival ? { survival: { correctCount, score } } : { rival: answers }),
  })
  const points = `${formatPoints(score)} pts`
  return [
    isSurvival
      ? `I got a streak of ${correctCount} ${ARTIST} ${correctCount === 1 ? "song" : "songs"} and ${points}. Can you last longer?`
      : `I guessed ${correctCount}/${getDuelSize(album.id)} and got ${points}. Can you beat me?`,
    `${album.name} · ${getModeLabel(mode)}`,
    origin + PATH + code,
  ].join("\n")
}

/* More than 0 if the player won, less if the rival did. In survival the points
   only count if both guessed the same songs */
export function compareDuel(answers, duel) {
  const mine = summarize(answers)
  const theirs = getRivalTotals(duel)
  const difference = duel.survival ? mine.correctCount - theirs.correctCount : 0
  return difference || mine.score - theirs.score
}

/* "By 1,250 points", or by songs if they decided it */
export function getDuelMargin(answers, duel) {
  const mine = summarize(answers)
  const theirs = getRivalTotals(duel)
  const songs = Math.abs(mine.correctCount - theirs.correctCount)
  if (duel.survival && songs > 0) {
    return `By ${songs} ${songs === 1 ? "song" : "songs"}`
  }
  const points = Math.abs(mine.score - theirs.score)
  if (points === 0) return "You got the same score"
  return `By ${formatPoints(points)} ${points === 1 ? "point" : "points"}`
}

export function getDuelResultText({ origin, album, answers, duel }) {
  const difference = compareDuel(answers, duel)
  const title =
    difference === 0
      ? "Our duel is a tie!"
      : `${difference > 0 ? "I" : "You"} won our duel!`
  const line = (name, list, { correctCount, score }) => {
    const songs = duel.survival ? `streak of ${correctCount} ·` : toMarks(list)
    return `${name}: ${songs} ${formatPoints(score)} pts`
  }
  return [
    `Guess the song: ${title}`,
    `${album.name} · ${getModeLabel(duel.mode)}`,
    line("Me", answers, summarize(answers)),
    line("You", duel.rival, getRivalTotals(duel)),
    origin,
  ].join("\n")
}
