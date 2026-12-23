import { ARTIST } from "../src/config.js"
import { CROSS, TICK } from "../src/components/icons.js"
import { getModeLabel } from "../src/game/daily.js"
import { getDuelAlbum, getRivalTotals } from "../src/game/duel.js"
import { formatPoints } from "../src/game/score.js"
import { withoutSurprises } from "../src/game/surprises.js"

const TILE = 84
const TILE_GAP = 16
const LEFT = 90
/* The ones that fit before the cat */
const MAX_TILES = 7.9

// The same colors as in App.scss
const COLORS = {
  background: "#faf5ff",
  title: "#553c9a",
  accent: "#805ad5",
  text: "#44337a",
  right: ["#b2f5ea", "#2c7a7b", TICK],
  wrong: ["#fed7d7", "#c53030", CROSS],
}

/* The twelve of the Eras Tour are smaller, to be in one line */
function drawAnswer({ isCorrect }, i, { length }) {
  const [background, color, icon] = isCorrect ? COLORS.right : COLORS.wrong
  const scale = Math.min(1, MAX_TILES / length)
  const x = LEFT + i * (TILE + TILE_GAP) * scale
  const y = 398 + (TILE * (1 - scale)) / 2
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <rect width="${TILE}" height="${TILE}" rx="20" fill="${background}"/>
    <path transform="translate(15 15) scale(2.7)" fill="${color}" fill-rule="evenodd" d="${icon}"/>
  </g>`
}

/* The picture for the link of a duel, as an SVG of 1200 x 630. `cat` is the
   address of the drawing */
export function drawDuel(duel, cat) {
  const { correctCount, score } = getRivalTotals(duel)
  const points = `${formatPoints(score)} points`
  const { name } = getDuelAlbum(duel, [])
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${COLORS.background}"/>
  <text x="${LEFT}" y="128" font-family="Poppins SemiBold" font-size="34" fill="${COLORS.accent}">Guess the song: ${ARTIST}</text>
  <text x="${LEFT}" y="228" font-family="Merriweather" font-weight="700" font-size="72" fill="${COLORS.title}">Can you beat my</text>
  <text x="${LEFT}" y="334" font-family="Merriweather Black" font-weight="900" font-size="96" fill="${COLORS.accent}">${duel.survival ? `streak of ${correctCount}` : points}?</text>
  ${
    duel.survival
      ? `<text x="${LEFT}" y="456" font-family="Poppins SemiBold" font-size="48" fill="${COLORS.title}">${points}</text>`
      : withoutSurprises(duel.rival).map(drawAnswer).join("\n  ")
  }
  <text x="${LEFT}" y="552" font-family="Poppins SemiBold" font-size="34" fill="${COLORS.text}">${name} · ${getModeLabel(duel.mode)}</text>
  <image x="910" y="165" width="168" height="300" href="${cat}"/>
</svg>`
}
