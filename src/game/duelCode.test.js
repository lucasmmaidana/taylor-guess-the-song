import { expect, test } from "vitest"
import { ALBUMS } from "../config"
import { getDuelCode, parseDuel } from "./duel"
import { ALBUM_IDS, expand, shorten } from "./duelCode"

/* One that was shared before they were short */
const ERAS =
  "audio.eras.odz0sb.1860454461-172.1440925035-174.1440920499-145.1440935346-170.1708309206-160.1440934252-137.1524802480-156.1468058699-149.1524801591-151.1544268336-130.1645937892-167.1736268386-128.1838810959-160"

const parse = (code) => parseDuel({ pathname: `/duel/${code}`, search: "" })

test("the short link has the same duel", () => {
  const code = shorten(ERAS)
  expect(code).toMatch(/^[0-9A-Za-z]{1,65}$/)
  expect(expand(code)).toBe(ERAS)
  expect(parse(code)).toEqual(parse(ERAS))
  expect(parse(code).rival).toHaveLength(13)
  expect(getDuelCode(parse(ERAS))).toBe(code)
})

/* The links that were shared can't stop working */
test("a short link means always the same", () => {
  expect(shorten("lyrics.1838810949.0.1838810951-0.1838810964-200")).toBe("6NFx8X5lQS0Be1f")
})

test.each([
  ["another album", "audio.1.k3j9.1440925035-20"],
  ["a song that is far from every album", "audio.all.k3j9.1-20.2147483999-0"],
  ["points that don't exist", "audio.all.k3j9.1440925035-201"],
  ["a seed that doesn't come back", "audio.all.00k3.1440925035-20"],
  ["survival", "audio.survival.k3j9.12-9000"],
])("keeps the long one for %s", (_, code) => {
  expect(shorten(code)).toBe(code)
  expect(expand(code)).toBe(code)
})

test("knows every album", () => {
  ALBUMS.forEach(({ id }) => expect(ALBUM_IDS).toContain(id))
})

test("a broken short link isn't a duel", () => {
  const code = shorten(ERAS)
  for (const text of ["0", "1", "A", code.slice(1), code.slice(0, -1), code + "Z", "z".repeat(200), "z".repeat(5000)]) {
    expect(parse(text)).toBeNull()
  }
})
