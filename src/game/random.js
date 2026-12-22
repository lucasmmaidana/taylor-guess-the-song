export const randomInt = (max) => Math.floor(Math.random() * max)

/* Fisher-Yates, on a copy */
export function shuffle(list) {
  const result = [...list]
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
