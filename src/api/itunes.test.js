import { expect, test, vi } from "vitest"
import { cleanTitle, fetchSongs } from "./itunes"

test.each([
  ["Love Story (Taylor’s Version)", "Love Story"],
  ["Breathe (Taylor's Version) [feat. Colbie Caillat]", "Breathe"],
  ["Run (Taylor's Version) [From The Vault] [feat. Ed Sheeran]", "Run"],
  ["Forever & Always (Piano Version) [Taylor’s Version]", "Forever & Always"],
  ["Teardrops On My Guitar (Radio Single Remix)", "Teardrops On My Guitar"],
  ["ME! (feat. Brendon Urie of Panic! At The Disco)", "ME!"],
  ["Mary's Song (Oh My My My)", "Mary's Song (Oh My My My)"],
  ["I Can Fix Him (No Really I Can)", "I Can Fix Him (No Really I Can)"],
])("cleanTitle(%j) is %j", (title, expected) => {
  expect(cleanTitle(title)).toBe(expected)
})

test("a song that is in several albums is kept once", async () => {
  const titles = [
    "You're Not Sorry",
    "Out of the Woods",
    "You’re Not Sorry (Taylor’s Version)",
    "Out Of The Woods (Taylor's Version)",
    "22",
  ]
  const results = titles.map((trackName, trackId) => ({
    kind: "song",
    trackId,
    trackName,
  }))
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ results })))
  const songs = await fetchSongs([1, 2])
  vi.unstubAllGlobals()
  expect(songs.map(({ title }) => title)).toEqual([
    "You're Not Sorry",
    "Out of the Woods",
    "22",
  ])
})
