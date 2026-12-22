import { expect, test } from "vitest"
import { parseLyrics } from "./lyrics"

test("drops blank lines, section labels and the final credits", () => {
  const text =
    "[Verse:]\r\nfirst line\n\n(second line)\n\nWritten by Someone\nDrums by Someone Else"
  expect(parseLyrics(text)).toEqual(["first line", "(second line)"])
})
