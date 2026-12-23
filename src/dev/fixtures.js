/* Worst-case answers from iTunes and lyrics.ovh, to see how the UI copes.
   The titles are real, or as long as real ones get. Lyrics are made up */
const cover = (background) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1" fill="${background}"/></svg>`
  )}`

const ALBUMS = [
  [
    "folklore: the long pond studio sessions (from the Disney+ special) [deluxe edition]",
    cover("#8a8a8a"),
  ],
  ["22", cover("#c53030")],
  ["Donaudampfschifffahrtsgesellschaft", cover("#2c7a7b")],
  ["Cover that fails to load", "https://example.invalid/100x100bb.jpg"],
  ["Without artwork", undefined],
  ["The Life of a Showgirl + “A Look Behind the Curtain”", cover("#dd6b20")],
]

const TITLES = [
  "We Are Never Ever Getting Back Together",
  "I Can Do It With a Broken Heart",
  "Miss Americana & The Heartbreak Prince",
  "Donaudampfschifffahrtsgesellschaftskapitän",
  "ME!",
  "22",
]

const LYRICS = [
  [
    "We filled the whole house with people that nobody remembered to invite and danced until the neighbours called",
    "And every single photograph that you were ever in is still hanging on the wall of the hallway by the kitchen",
  ],
  ["Oh", "Ah"],
  ["Ooh-ooh-ooh-ooh-ooh-ooh-ooh-ooh-ooh-ooh-ooh-ooh-ooh-ooh", "(Hey!)"],
  ["Laaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "la"],
]

export const DATASETS = {
  worst: { label: "Worst case", albums: ALBUMS, titles: TITLES },
  one: { label: "One", albums: ALBUMS.slice(0, 1), titles: TITLES.slice(0, 1) },
  empty: { label: "Empty", albums: [], titles: [] },
}

const json = (body) => new Response(JSON.stringify(body))

export function createFakeFetch({ albums, titles }, realFetch) {
  return async (input, options) => {
    const url = new URL(input, location.href)
    if (url.hostname === "api.lyrics.ovh") {
      const title = decodeURIComponent(url.pathname.split("/").at(-1))
      const lines = LYRICS[titles.indexOf(title) % LYRICS.length]
      return json({ lyrics: lines.join("\n") })
    }
    if (url.hostname !== "itunes.apple.com") return realFetch(input, options)
    const ids = url.searchParams.get("id").split(",").map(Number)
    if (url.searchParams.has("entity")) {
      return json({
        results: titles.map((trackName, trackId) => ({
          kind: "song",
          // Half of them in the first album and half in the last one
          collectionId: ids.at(-(trackId % 2)),
          trackId,
          trackName,
          previewUrl: "https://example.invalid/preview.m4a",
        })),
      })
    }
    return json({
      results: albums.map(([collectionName, artworkUrl100], i) => ({
        collectionId: ids[i],
        collectionName,
        artworkUrl100,
      })),
    })
  }
}
