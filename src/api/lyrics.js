const LYRICS_URL = "https://api.lyrics.ovh/v1"

/* Some lyrics end with the album credits, starting at one of these lines */
const CREDITS = /^(written|produced|recorded) by |©|\bpublishing, administered\b/i
/* "[Chorus:]", "[Verse 2]" */
const SECTION_LABEL = /^\[.*\]$/

export function parseLyrics(text) {
  const lines = text.split("\n").map((line) => line.trim())
  const creditsStart = lines.findIndex((line) => CREDITS.test(line))
  return lines
    .slice(0, creditsStart === -1 ? undefined : creditsStart)
    .filter((line) => line && !SECTION_LABEL.test(line))
}

/* Resolves to the lines of the song, or an empty list if it has no lyrics */
export async function fetchLyrics(artist, title) {
  const path = [artist, title].map(encodeURIComponent).join("/")
  const res = await fetch(`${LYRICS_URL}/${path}`)
  if (res.status === 404) return []
  if (!res.ok) throw new Error(`lyrics.ovh answered ${res.status}`)
  const { lyrics } = await res.json()
  return parseLyrics(lyrics ?? "")
}
