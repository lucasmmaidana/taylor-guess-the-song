const KEY = "guess-the-song:records"

const isCount = (value) => Number.isInteger(value) && value >= 0

/* `scores` has the best score of each album and mode (see recordKey) */
export function loadRecords() {
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(KEY))
  } catch {
    // Storage is blocked, or somebody else wrote there: start from scratch
  }
  return {
    bestStreak: isCount(saved?.bestStreak) ? saved.bestStreak : 0,
    scores: Object.fromEntries(
      Object.entries(saved?.scores ?? {}).filter(([, score]) => isCount(score))
    ),
  }
}

export function saveRecords(records) {
  try {
    localStorage.setItem(KEY, JSON.stringify(records))
  } catch {
    // Storage is blocked or full: the records last until the page is closed
  }
}
