/* Apple lets the game use its previews and covers if they are next to a link to
   the music and a credit: see "Legal" in the documentation of the API. The links
   of songs and albums come from there */
const STORE_URL = "https://music.apple.com/"

export const ARTIST_URL = `${STORE_URL}us/artist/taylor-swift/159260351`

/* What was saved in the browser may have been changed */
export const isStoreUrl = (url) =>
  typeof url === "string" && url.startsWith(STORE_URL)
