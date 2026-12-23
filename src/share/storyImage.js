import { ARTIST, ROUNDS } from "../config"
import cat from "./cat.png"
import { CROSS, TICK } from "../components/icons"
import { getDailyNumber, getModeLabel } from "../game/daily"
import { formatPoints, summarize } from "../game/score"

/* The size of a story. Apps cover the first 250 px and the last 340 px or so
   with their own buttons, so everything is drawn between them */
const WIDTH = 1080
const HEIGHT = 1920
const CENTER = WIDTH / 2
const CARD = { x: 110, y: 510, width: 860, height: 790 }
const TILE = 128
const TILE_GAP = 22

const SERIF = (weight, size) => `${weight} ${size}px Merriweather, serif`
const SANS = (size) => `600 ${size}px Poppins, sans-serif`

const color = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim()

function fillRounded(ctx, { x, y, width, height, radius, fill }) {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.fill()
}

function write(ctx, text, y, { font, fill, maxWidth = CARD.width }) {
  ctx.font = font
  ctx.fillStyle = fill
  ctx.fillText(text, CENTER, y, maxWidth)
}

async function loadCat() {
  const image = new Image()
  image.src = cat
  await image.decode()
  return image
}

function drawCard(ctx) {
  // A second one behind, slightly turned
  ctx.save()
  ctx.translate(CENTER, CARD.y + CARD.height / 2)
  ctx.rotate(-0.05)
  fillRounded(ctx, {
    ...CARD,
    x: -CARD.width / 2,
    y: -CARD.height / 2,
    radius: 60,
    fill: color("purple-100"),
  })
  ctx.restore()

  ctx.save()
  ctx.shadowColor = color("purple-200")
  ctx.shadowBlur = 60
  ctx.shadowOffsetY = 20
  fillRounded(ctx, { ...CARD, radius: 60, fill: "#ffffff" })
  ctx.restore()
}

/* One tile for each answer, with the same icons as the options */
function drawAnswers(ctx, answers, y) {
  const width = answers.length * (TILE + TILE_GAP) - TILE_GAP
  answers.forEach(({ isCorrect }, i) => {
    const x = CENTER - width / 2 + i * (TILE + TILE_GAP)
    fillRounded(ctx, {
      x,
      y,
      width: TILE,
      height: TILE,
      radius: 30,
      fill: color(isCorrect ? "green-shadow" : "red-shadow"),
    })
    ctx.save()
    ctx.translate(x + TILE * 0.18, y + TILE * 0.18)
    // The icons are drawn on a 20 x 20 square
    ctx.scale((TILE * 0.64) / 20, (TILE * 0.64) / 20)
    ctx.fillStyle = color(isCorrect ? "green" : "red")
    ctx.fill(new Path2D(isCorrect ? TICK : CROSS), "evenodd")
    ctx.restore()
  })
}

function drawPill(ctx, text, y, { fill, textFill }) {
  ctx.font = SANS(40)
  const width = Math.min(ctx.measureText(text).width + 96, WIDTH - 80)
  fillRounded(ctx, {
    x: CENTER - width / 2,
    y,
    width,
    height: 100,
    radius: 50,
    fill,
  })
  write(ctx, text, y + 64, {
    font: SANS(40),
    fill: textFill,
    maxWidth: width - 64,
  })
}

/* The result of a daily challenge as a picture for a story. It doesn't give the
   songs away */
export async function createStoryImage({
  date,
  mode,
  answers,
  dayStreak,
  url,
}) {
  // A canvas doesn't wait for the fonts on its own
  await Promise.all(
    [SERIF(700, 80), SERIF(900, 80), SANS(40)].map((font) =>
      document.fonts.load(font)
    )
  )
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext("2d")
  const { correctCount, score } = summarize(answers)

  ctx.fillStyle = color("purple-50")
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  // At the left, next to the cat
  ctx.font = SERIF(700, 84)
  ctx.fillStyle = color("purple-700")
  ctx.fillText("Guess the song", CARD.x, 340)
  ctx.font = SERIF(900, 84)
  ctx.fillStyle = color("purple-500")
  ctx.fillText(ARTIST, CARD.x, 440)

  drawCard(ctx)
  // Sitting on the card. The picture is fine without it
  const image = await loadCat().catch(() => null)
  if (image) ctx.drawImage(image, 780, CARD.y + 24 - image.height)

  ctx.textAlign = "center"
  write(ctx, `Daily #${getDailyNumber(date)} · ${getModeLabel(mode)}`, 606, {
    font: SANS(46),
    fill: color("purple-500"),
  })
  write(ctx, `${correctCount} / ${ROUNDS}`, 866, {
    font: SERIF(900, 220),
    fill: color("purple-700"),
  })
  drawAnswers(ctx, answers, 954)
  write(ctx, `${formatPoints(score)} pts`, 1186, {
    font: SANS(56),
    fill: color("purple-800"),
  })

  // On the edge of the card
  if (dayStreak > 1) {
    drawPill(ctx, `🔥 ${dayStreak} days in a row`, CARD.y + CARD.height - 50, {
      fill: color("purple-100"),
      textFill: color("purple-700"),
    })
  }

  write(ctx, "Can you beat me?", 1432, {
    font: SANS(52),
    fill: color("purple-800"),
  })
  drawPill(ctx, new URL(url).host, 1475, {
    fill: color("purple-500"),
    textFill: "#ffffff",
  })

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"))
  if (!blob) throw new Error("The image couldn't be created")
  return new File([blob], `guess-the-song-daily-${getDailyNumber(date)}.png`, {
    type: "image/png",
  })
}
