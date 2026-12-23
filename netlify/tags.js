import { ARTIST } from "../src/config.js"
import { getModeLabel } from "../src/game/daily.js"
import { getDuelAlbum, getDuelCode, getDuelSize, getRivalTotals, parseDuel } from "../src/game/duel.js"
import { formatPoints } from "../src/game/score.js"

const escape = (text) =>
  text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")

/* The page with what is shown when the link of a duel is shared. It's the same
   one if the link makes no sense */
export function addDuelTags(html, url) {
  const { origin, pathname } = new URL(url)
  const duel = parseDuel({ pathname, search: "" })
  if (!duel) return html
  const { correctCount, score } = getRivalTotals(duel)
  const { name } = getDuelAlbum(duel, [])
  const code = getDuelCode(duel)
  const title = duel.survival
    ? `Can you beat my streak of ${correctCount}?`
    : `Can you beat my ${formatPoints(score)} points?`
  const songs = duel.survival
    ? `the same ${ARTIST} songs as me, until you miss one`
    : `the same ${getDuelSize(duel.albumId)} as me`
  const tags = {
    "og:url": `${origin}/duel/${code}`,
    "og:title": title,
    "og:description": `Guess ${songs}. ${name}, by ${getModeLabel(duel.mode).toLowerCase()}.`,
    "og:image": `${origin}/duel-image/${code}.png`,
    "og:image:height": "630",
    "og:image:alt": title,
  }
  return Object.entries(tags).reduce(
    (page, [property, content]) =>
      page.replace(
        new RegExp(`(<meta\\s+property="${property}"\\s+content=")[^"]*`),
        (_, start) => start + escape(content)
      ),
    html
  )
}
