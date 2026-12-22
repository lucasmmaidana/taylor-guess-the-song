import { expect, test } from "vitest"
import { cleanTitle } from "./itunes"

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
