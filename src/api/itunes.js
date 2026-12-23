/* iTunes Search API: public, no API key needed */
const LOOKUP_URL = "https://itunes.apple.com/lookup"

async function lookup(params) {
  const query = new URLSearchParams({ country: "us", ...params })
  const res = await fetch(`${LOOKUP_URL}?${query}`)
  if (!res.ok) throw new Error(`iTunes answered ${res.status}`)
  const { results } = await res.json()
  return results
}

/* "…/100x100bb.jpg" is a template: any size and format can be requested */
const artwork = (url, size) =>
  url?.replace(/\/\d+x\d+bb\.\w+$/, `/${size}x${size}bb.webp`)

/* Everything iTunes appends to a title that isn't part of the song's name:
   "(feat. …)", "[Taylor's Version]", "(From The Vault)", "(Piano Version)" */
const TITLE_EXTRAS =
  /\s*[([](?:feat\. [^)\]]*|from the vault|[^()[\]]*(?:version|remix))[)\]]/gi

export const cleanTitle = (title) => title.replace(TITLE_EXTRAS, "").trim()

export async function fetchAlbums(ids) {
  const results = await lookup({ id: ids.join(",") })
  if (results.length === 0) throw new Error("iTunes returned no albums")
  const albums = results.map((album) => ({
    id: album.collectionId,
    name: album.collectionName,
    url: album.collectionViewUrl,
    thumbUrl: artwork(album.artworkUrl100, 100),
    coverUrl: artwork(album.artworkUrl100, 300),
    bigCoverUrl: artwork(album.artworkUrl100, 800),
  }))
  return ids.map((id) => albums.find((album) => album.id === id)).filter(Boolean)
}

/* The same title is written with other apostrophes and capitals across albums */
export const titleKey = (title) => title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")

/* Alternate takes share their lyrics with the original, so only one is kept,
   also when they are in different albums */
export async function fetchSongs(albumIds) {
  const results = await lookup({ id: albumIds.join(","), entity: "song" })
  // Always the same one, so that everybody gets the same songs
  results.sort(
    (a, b) =>
      albumIds.indexOf(a.collectionId) - albumIds.indexOf(b.collectionId)
  )
  const songs = new Map()
  for (const song of results) {
    const { kind, collectionId, trackId, trackName, trackNumber } = song
    if (kind !== "song") continue
    const title = cleanTitle(trackName)
    const key = titleKey(title)
    if (songs.has(key)) continue
    songs.set(key, {
      id: trackId,
      albumId: collectionId,
      title,
      trackNumber,
      isFromVault: /from the vault/i.test(trackName),
      previewUrl: song.previewUrl,
      url: song.trackViewUrl,
    })
  }
  return [...songs.values()]
}
