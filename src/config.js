export const ARTIST = "Taylor Swift"
export const ROUNDS = 5
export const OPTIONS_PER_ROUND = 3
/* How much of each song is played in audio mode, in seconds (30 at most) */
export const CLIP_SECONDS = 10
/* The options are blocked until the song sounds, but no longer than this */
export const MAX_LOADING_SECONDS = 10
/* How long the answer is shown before the next song starts on its own */
export const NEXT_SONG_SECONDS = 4

/* A correct song gives MAX_POINTS if it's answered at once. They go down to
   MIN_POINTS in SLOWEST_SECONDS, and are multiplied by the current streak, up
   to MAX_MULTIPLIER */
export const MAX_POINTS = 200
export const MIN_POINTS = 20
export const SLOWEST_SECONDS = 10
export const MAX_MULTIPLIER = 5

/* What a surprise song gives apart from its points */
export const SURPRISE_BONUS = 500

/* Extreme starts with the first seconds of a song, and more can be unlocked a
   few times. The most a song gives goes down by UNLOCK_COST each time */
export const EXTREME_SECONDS = 1
export const UNLOCK_SECONDS = 2
export const MAX_UNLOCKS = 4
export const UNLOCK_COST = 40

/* How long Fill the title lasts, and what a wrong answer takes, in seconds */
export const TITLES_SECONDS = 45
export const TITLES_PENALTY = 3

/* The first one is selected at the start */
export const MODES = [
  { id: "audio", label: "Audio" },
  { id: "lyrics", label: "Lyrics" },
]

/* A missed song has to be guessed this many times to stop practicing it */
export const HITS_TO_LEARN = 2

/* The date of the first daily challenge */
export const DAILY_START = "2026-12-22"

/* The card that mixes the songs of every album */
export const ALL_ALBUMS_NAME = "All albums"

/* iTunes collection ids. One edition per album, in release order */
export const ALBUMS = [
  { id: 1860454442, name: "Taylor Swift" },
  { id: 1440924803, name: "Fearless" },
  { id: 1440920310, name: "Speak Now" },
  { id: 1440935340, name: "Red" },
  { id: 1440935467, name: "1989" },
  { id: 1440933849, name: "reputation" },
  { id: 1468058165, name: "Lover" },
  { id: 1524801260, name: "folklore" },
  { id: 1544268281, name: "evermore" },
  { id: 1552791073, name: "Fearless (Taylor's Version)" },
  { id: 1589139584, name: "Red (Taylor's Version)" },
  { id: 1645937456, name: "Midnights" },
  { id: 1690873457, name: "Speak Now (Taylor's Version)" },
  { id: 1708308989, name: "1989 (Taylor's Version)" },
  { id: 1736268193, name: "THE TORTURED POETS DEPARTMENT" },
  { id: 1838810949, name: "The Life of a Showgirl" },
]
