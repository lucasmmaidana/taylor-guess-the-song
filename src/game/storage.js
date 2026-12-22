const PREFIX = "guess-the-song:"

/* The saved value, or undefined if there isn't any that can be read */
export function load(name) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + name)) ?? undefined
  } catch {
    // Storage is blocked, or somebody else wrote there
  }
}

export function save(name, value) {
  try {
    localStorage.setItem(PREFIX + name, JSON.stringify(value))
  } catch {
    // Storage is blocked or full: it lasts until the page is closed
  }
}
