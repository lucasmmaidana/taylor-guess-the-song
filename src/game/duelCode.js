import { MAX_POINTS, MIN_POINTS, MODES } from "../config.js"

/* Makes the code of a duel short: everything it says is packed in one number,
   written with digits and letters. The links that were shared have to work
   forever, so what is here can't change, only grow */

/* The songs of an album have the ids that follow the one of the album, so it's
   enough to say which one and how far. New albums go at the end */
export const ALBUM_IDS = [
  1860454442, 1440924803, 1440920310, 1440935340, 1440935467, 1440933849,
  1468058165, 1524801260, 1544268281, 1552791073, 1589139584, 1645937456,
  1690873457, 1708308989, 1736268193, 1838810949,
]
const MIXES = ["all", "eras", "extreme"]
/* The albums go after the mixes, with room for more of them */
const FIRST_ALBUM = 8

/* How many values each part can have */
const SIZES = {
  mode: 2,
  album: 64,
  seed: 36 ** 6,
  songAlbum: 32,
  distance: 2048,
  points: MAX_POINTS - MIN_POINTS + 2,
}
const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
const BASE = BigInt(DIGITS.length)
/* More than the longest one, to not work on whatever is written there */
const MAX_LENGTH = 200

function toText(number) {
  let text = ""
  for (let rest = number; rest > 0n; rest /= BASE) {
    text = DIGITS[Number(rest % BASE)] + text
  }
  return text
}

const toNumber = (text) =>
  [...text].reduce(
    (number, digit) => number * BASE + BigInt(DIGITS.indexOf(digit)),
    0n
  )

/* [part, value] pairs, or null if it isn't a song that can be told like this */
function getSongParts(text) {
  const [id, points] = text.split("-").map(Number)
  const albumId = Math.max(...ALBUM_IDS.filter((albumId) => albumId <= id))
  const distance = id - albumId
  if (!(distance < SIZES.distance)) return null
  return [
    ["songAlbum", ALBUM_IDS.indexOf(albumId)],
    ["distance", distance],
    ["points", points === 0 ? 0 : points - MIN_POINTS + 1],
  ]
}

function getAlbumValue(albumId) {
  if (MIXES.includes(albumId)) return MIXES.indexOf(albumId)
  const index = ALBUM_IDS.indexOf(Number(albumId))
  return index === -1 ? -1 : FIRST_ALBUM + index
}

/* The short code for "<mode>.<album>.<seed>.<song>-<points>...", or the same one
   if there is something in it that doesn't fit */
export function shorten(code) {
  const [mode, albumId, seed, ...songs] = code.split(".")
  const seedValue = parseInt(seed, 36)
  const songParts = songs.map(getSongParts)
  const parts = [
    ["mode", MODES.findIndex(({ id }) => id === mode)],
    ["album", getAlbumValue(albumId)],
    ["seed", seedValue.toString(36) === seed ? seedValue : -1],
    ...songParts.flat(),
  ]
  const fits =
    songParts.every(Boolean) &&
    parts.every(([part, value]) => value >= 0 && value < SIZES[part])
  if (!fits) return code
  // From the last one, so that they are read from the first. The 1 marks the end
  const number = parts.reduceRight(
    (number, [part, value]) => number * BigInt(SIZES[part]) + BigInt(value),
    1n
  )
  return toText(number)
}

/* The other way around. What isn't a short code stays the same: the first links
   didn't have them */
export function expand(text) {
  if (!/^[0-9A-Za-z]+$/.test(text) || text.length > MAX_LENGTH) return text
  let number = toNumber(text)
  const read = (part) => {
    const size = BigInt(SIZES[part])
    const value = Number(number % size)
    number /= size
    return value
  }
  const mode = MODES[read("mode")].id
  const album = read("album")
  const albumId = MIXES[album] ?? ALBUM_IDS[album - FIRST_ALBUM]
  const seed = read("seed").toString(36)
  const songs = []
  while (number > 1n) {
    const id = ALBUM_IDS[read("songAlbum")] + read("distance")
    const points = read("points")
    songs.push(`${id}-${points === 0 ? 0 : points + MIN_POINTS - 1}`)
  }
  return [mode, albumId, seed, ...songs].join(".")
}
