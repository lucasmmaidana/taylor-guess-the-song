import { load, save } from "./storage"

/* What was played with each album, in quick games, whole and in duels. Each mode
   has its own (see recordKey): { games, songs: { [id]: { title, right, total,
   seconds } } }. The games are the finished ones */
const noStats = { games: 0, songs: {} }
const noAnswers = { right: 0, total: 0, seconds: 0 }

/* Whoever leaves the game open doesn't spoil the average */
const MAX_SECONDS = 30

export const isCounted = ({ album, kind }) =>
  Number.isInteger(album?.id) && ["album", "whole"].includes(kind)

export function addAnswer(stats, key, { id, title, isCorrect, seconds }) {
  const { games, songs } = stats[key] ?? noStats
  const song = songs[id] ?? noAnswers
  const counted = {
    title,
    right: song.right + (isCorrect ? 1 : 0),
    total: song.total + 1,
    seconds: song.seconds + Math.min(seconds, MAX_SECONDS),
  }
  return { ...stats, [key]: { games, songs: { ...songs, [id]: counted } } }
}

export function addGame(stats, key) {
  const { games, songs } = stats[key] ?? noStats
  return { ...stats, [key]: { games: games + 1, songs } }
}

const getMissRate = ({ right, total }) => 1 - right / total

/* Null for what isn't known yet */
export function summarizeStats({ games, songs } = noStats) {
  const list = Object.values(songs)
  const sum = (key) => list.reduce((total, song) => total + song[key], 0)
  const total = sum("total")
  const hardest = list
    .filter(({ right, total }) => right < total)
    .sort((a, b) => getMissRate(b) - getMissRate(a) || b.total - a.total)[0]
  return {
    games,
    accuracy: total > 0 ? sum("right") / total : null,
    seconds: total > 0 ? sum("seconds") / total : null,
    guessed: list.filter(({ right }) => right > 0).length,
    hardest: hardest?.title ?? null,
  }
}

const isSong = (song) =>
  typeof song?.title === "string" &&
  Number.isInteger(song.right) &&
  Number.isInteger(song.total) &&
  song.right >= 0 &&
  song.total > 0 &&
  song.right <= song.total &&
  song.seconds >= 0

const isSaved = (album) =>
  Number.isInteger(album?.games) &&
  album.games >= 0 &&
  Object.values(album.songs ?? {}).every(isSong)

export const loadStats = () =>
  Object.fromEntries(
    Object.entries(load("stats") ?? {})
      .filter(([, album]) => isSaved(album))
      .map(([key, { games, songs }]) => [key, { games, songs: songs ?? {} }])
  )

export const saveStats = (stats) => save("stats", stats)
