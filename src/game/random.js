export const randomInt = (max, random = Math.random) =>
  Math.floor(random() * max)

/* Fisher-Yates, on a copy */
export function shuffle(list, random) {
  const result = [...list]
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1, random)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/* A replacement for Math.random that always gives the same numbers for the
   same text (FNV-1a to turn it into a number, then mulberry32) */
export function createSeededRandom(text) {
  let state = 0x811c9dc5
  for (const char of text) {
    state = Math.imul(state ^ char.codePointAt(0), 0x01000193)
  }
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}
