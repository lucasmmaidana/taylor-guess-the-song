import {
  ALBUMS,
  ALL_ALBUMS_NAME,
  ARTIST,
  MAX_POINTS,
  MIN_POINTS,
  MODES,
  ROUNDS,
} from "../config.js"
import { createAllAlbums } from "./allAlbums.js"
import { getModeLabel, toMarks } from "./daily.js"
import { randomInt } from "./random.js"
import { formatPoints, summarize } from "./score.js"

const PATH = "/duel/"

/* Songs, options and lyrics are chosen from it: see createQuestionQueue */
export const createSeed = () => randomInt(36 ** 6).toString(36)

/* There is no server: the link has everything that is needed to play the same
   songs and compare the points, as
   "<mode>.<album>.<seed>.<song>-<points>.<song>-<points>..." */
export function getDuelCode({ mode, albumId, seed, rival }) {
  const songs = rival.map(({ id, points }) => `${id}-${points}`)
  return [mode, albumId, seed, ...songs].join(".")
}

const getDuelUrl = ({ origin, mode, album, seed, answers }) =>
  origin + PATH + getDuelCode({ mode, albumId: album.id, seed, rival: answers })

function parseAnswer(text) {
  const [, id, points] = text.match(/^(\d{1,15})-(\d{1,3})$/)?.map(Number) ?? []
  const isPossible =
    points === 0 || (points >= MIN_POINTS && points <= MAX_POINTS)
  return isPossible ? { id, points, isCorrect: points > 0 } : null
}

/* The duel of a link, or null if there isn't any that makes sense: anybody can
   write there. `rival` has the answers of who sent it */
export function parseDuel({ pathname, search }) {
  const text = pathname.startsWith(PATH)
    ? pathname.slice(PATH.length)
    : // The first links had it here
      (new URLSearchParams(search).get("duel") ?? "")
  const [mode, albumId, seed, ...songs] = text.split(".")
  const rival = songs.map(parseAnswer)
  const isValid =
    MODES.some(({ id }) => id === mode) &&
    (albumId === "all" || ALBUMS.some(({ id }) => String(id) === albumId)) &&
    /^[a-z0-9]{1,10}$/.test(seed) &&
    rival.length === ROUNDS &&
    rival.every(Boolean) &&
    new Set(rival.map(({ id }) => id)).size === ROUNDS
  return isValid ? { mode, albumId, seed, rival } : null
}

/* The covers may still be loading */
export function getDuelAlbum({ albumId }, albums) {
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

export function getChallengeText({ origin, mode, album, seed, answers }) {
  const { correctCount, score } = summarize(answers)
  return [
    `I guessed ${correctCount}/${ROUNDS} ${ARTIST} songs and got ${formatPoints(score)} pts. Can you beat me?`,
    `${album.name} · ${getModeLabel(mode)}`,
    getDuelUrl({ origin, mode, album, seed, answers }),
  ].join("\n")
}

/* More than 0 if the player won, less if the rival did */
export const compareDuel = (answers, rival) =>
  summarize(answers).score - summarize(rival).score

export function getDuelResultText({ origin, mode, album, answers, rival }) {
  const difference = compareDuel(answers, rival)
  const title =
    difference === 0
      ? "Our duel is a tie!"
      : `${difference > 0 ? "I" : "You"} won our duel!`
  const line = (name, list) =>
    `${name}: ${toMarks(list)} ${formatPoints(summarize(list).score)} pts`
  return [
    `Guess the song: ${title}`,
    `${album.name} · ${getModeLabel(mode)}`,
    line("Me", answers),
    line("You", rival),
    origin,
  ].join("\n")
}
