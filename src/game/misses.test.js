import { afterEach, expect, test } from "vitest"
import { createMissFilter, loadMisses, saveMisses, updateMisses } from "./misses"

afterEach(() => localStorage.clear())

test("a song leaves after two hits, and a miss starts over", () => {
  const update = (misses, ...results) =>
    results.reduce((all, hit) => updateMisses(all, "audio", "Mine", hit), misses)
  expect(update({}, true)).toEqual({})
  expect(update({}, false, true)).toEqual({ audio: [{ title: "Mine", hits: 1 }] })
  expect(update({}, false, true, false)).toEqual({
    audio: [{ title: "Mine", hits: 0 }],
  })
  expect(update({}, false, true, true)).toEqual({ audio: [] })
})

test("finds the song in another album, and each mode has its own", () => {
  const misses = updateMisses({}, "audio", "Don’t Blame Me", false)
  expect(createMissFilter(misses, "audio")({ title: "Don't blame me" })).toBe(true)
  expect(createMissFilter(misses, "audio")({ title: "Mine" })).toBe(false)
  expect(createMissFilter(misses, "lyrics")({ title: "Don't blame me" })).toBe(false)
  expect(updateMisses(misses, "audio", "Don't blame me", true).audio).toHaveLength(1)
})

test("saves and loads, ignoring broken data", () => {
  const misses = { audio: [{ title: "Mine", hits: 1 }] }
  saveMisses(misses)
  expect(loadMisses()).toEqual(misses)
  for (const lyrics of ["x", [null], [{ title: 1, hits: 0 }], [{ title: "x", hits: 2 }]]) {
    saveMisses({ ...misses, lyrics, other: [] })
    expect(loadMisses()).toEqual(misses)
  }
})
