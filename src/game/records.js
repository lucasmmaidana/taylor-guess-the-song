import { load, save } from "./storage"

const isCount = (value) => Number.isInteger(value) && value >= 0

/* `scores` has the best score of each album and mode (see recordKey) */
export function loadRecords() {
  const saved = load("records")
  return {
    bestStreak: isCount(saved?.bestStreak) ? saved.bestStreak : 0,
    scores: Object.fromEntries(
      Object.entries(saved?.scores ?? {}).filter(([, score]) => isCount(score))
    ),
  }
}

export const saveRecords = (records) => save("records", records)
