import { ALBUMS, ALL_ALBUMS_NAME } from "../config.js"

const TILES = 4

/* Four covers from the first album to the last. They repeat if there are fewer */
const pickTiles = (albums, key) =>
  Array.from(
    { length: TILES },
    (_, i) => albums[Math.floor((i * albums.length) / TILES)][key]
  )

/* Every album together, to be played as if it were one more */
export const createAllAlbums = (albums) => ({
  id: "all",
  albumIds: albums.map(({ id }) => id),
  name: ALL_ALBUMS_NAME,
  thumbUrl: pickTiles(albums, "thumbUrl"),
  coverUrl: pickTiles(albums, "coverUrl"),
})

/* What the quiz needs to play a game with songs of every album, as if they were
   one more. The covers may still be loading */
export const createMix = (id, name, albums) => ({
  id,
  albumIds: ALBUMS.map((album) => album.id),
  name,
  thumbUrl: albums.length > 0 ? pickTiles(albums, "thumbUrl") : undefined,
})

export const createDailyAlbum = (albums) =>
  createMix("daily", "Daily challenge", albums)

export const createSurvivalAlbum = (albums) =>
  createMix("survival", "Survival", albums)

export const createExtremeAlbum = (albums) =>
  createMix("extreme", "Extreme", albums)

export const createErasAlbum = (albums) => createMix("eras", "Eras Tour", albums)

export const createCoversAlbum = (albums) =>
  createMix("covers", "Guess the album", albums)

export const createVersesAlbum = (albums) =>
  createMix("verses", "Finish the lyric", albums)

export const createTitlesAlbum = (albums) =>
  createMix("titles", "Fill the title", albums)

export const createPracticeAlbum = (albums) =>
  createMix("practice", "Practice", albums)
