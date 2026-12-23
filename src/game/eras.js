import { ALBUMS, OPTIONS_PER_ROUND } from "../config"
import { randomInt, shuffle } from "./random"

const RECORDED_AGAIN = " (Taylor's Version)"

const getEraName = ({ name }) => name.replace(RECORDED_AGAIN, "")

/* The albums that were new when they came out. Those recorded again belong to the
   era of the first one */
export const ERAS = ALBUMS.filter((album) => getEraName(album) === album.name)

/* The color fans know each era by, in the same order */
export const ERA_COLORS = [
  "#6cc4a1", // Taylor Swift
  "#e8b93f", // Fearless
  "#9457c4", // Speak Now
  "#c0273f", // Red
  "#7cc8ee", // 1989
  "#2b2b2e", // reputation
  "#f590bb", // Lover
  "#a3a7a9", // folklore
  "#b5713d", // evermore
  "#2f3f7f", // Midnights
  "#d9c9ad", // THE TORTURED POETS DEPARTMENT
  "#f4752c", // The Life of a Showgirl
]

const getEditions = (era) =>
  ALBUMS.filter((album) => getEraName(album) === era.name)

export const isFromEra = (era, albumId) =>
  getEditions(era).some(({ id }) => id === albumId)

/* One filter for each era, to ask about a song of each one in order */
export const ERA_STAGES = ERAS.map(
  (era) => (song) => isFromEra(era, song.albumId)
)

/* Every era with whether its song was guessed, undefined if it wasn't asked */
export const getEraResults = (answers) =>
  ERAS.map((era) => ({
    ...era,
    isCorrect: answers.find(
      ({ albumId, isSurprise }) => !isSurprise && isFromEra(era, albumId)
    )?.isCorrect,
  }))

/* The surprise songs aren't of any era in particular */
export const countGuessedEras = (answers) =>
  getEraResults(answers).filter(({ isCorrect }) => isCorrect).length

/* The era of the question, or the one that comes next while it loads */
export function getCurrentEra(question, answers) {
  const albumId =
    question?.albumId ??
    answers.findLast(({ isSurprise }) => !isSurprise)?.albumId
  const i = ERAS.findIndex((era) => isFromEra(era, albumId))
  return ERAS[question ? i : Math.min(i + 1, ERAS.length - 1)]
}

/* Albums instead of titles. Never both editions of one, as the song may be in
   the two of them */
export function chooseAlbums(song, clue, random) {
  const album = ALBUMS.find(({ id }) => id === song.albumId)
  const others = shuffle(
    ERAS.filter((era) => !isFromEra(era, album.id)),
    random
  )
    .slice(0, OPTIONS_PER_ROUND - 1)
    .map((era) => {
      const editions = getEditions(era)
      return editions[randomInt(editions.length, random)]
    })
  return {
    title: song.title,
    answer: album.name,
    options: shuffle([album, ...others], random).map(({ name }) => name),
  }
}
