import { ARTIST } from "../config"
import cat from "./cat.png"
import { CROSS, TICK } from "../components/icons"

/* The size of a story. Apps cover the first 250 px and the last 340 px or so
   with their own buttons, so everything is drawn between them */
const WIDTH = 1080
const HEIGHT = 1920
const CENTER = WIDTH / 2
const CARD = { x: 110, y: 510, width: 860, height: 790 }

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

function write(
  ctx,
  text,
  y,
  { font, fill, x = CENTER, maxWidth = CARD.width - 80 }
) {
  ctx.font = font
  ctx.fillStyle = fill
  ctx.fillText(text, x, y, maxWidth)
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

/* A circle for each answer, like the ones in the results */
function drawMarks(ctx, marks, y, { x = CENTER, size }) {
  const gap = size * 0.17
  const left = x - (marks.length * (size + gap) - gap) / 2
  marks.forEach((isCorrect, i) => {
    ctx.save()
    ctx.translate(left + i * (size + gap), y)
    fillRounded(ctx, {
      x: 0,
      y: 0,
      width: size,
      height: size,
      radius: size / 2,
      fill: color(isCorrect ? "green-shadow" : "red-shadow"),
    })
    ctx.translate(size * 0.18, size * 0.18)
    // The icons are drawn on a 20 x 20 square
    ctx.scale((size * 0.64) / 20, (size * 0.64) / 20)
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

function drawTotal(ctx, { total, unit, marks, points }) {
  write(ctx, total, 866, {
    font: SERIF(900, 220),
    fill: color("purple-700"),
  })
  if (marks) drawMarks(ctx, marks, 954, { size: 128 })
  if (unit) {
    write(ctx, unit, 1020, { font: SANS(72), fill: color("purple-500") })
  }
  write(ctx, points, 1186, { font: SANS(56), fill: color("purple-800") })
}

/* Both players side by side, with the winner highlighted */
function drawDuel(ctx, { title, margin, players }) {
  write(ctx, title, margin ? 730 : 760, {
    font: SERIF(900, 96),
    fill: color("purple-700"),
  })
  if (margin) {
    write(ctx, margin, 806, { font: SANS(46), fill: color("purple-500") })
  }
  players.forEach(({ name, isWinner, total, unit, marks, points }, i) => {
    const panel = { x: 150 + i * 400, y: 860, width: 380, height: 390 }
    const x = panel.x + panel.width / 2
    const maxWidth = panel.width - 50
    const fill = isWinner ? "#ffffff" : color("purple-800")
    fillRounded(ctx, {
      ...panel,
      radius: 44,
      fill: color(isWinner ? "purple-500" : "purple-50"),
    })
    write(ctx, name, 930, { x, maxWidth, fill, font: SANS(46) })
    write(ctx, total, 1052, { x, maxWidth, fill, font: SANS(108) })
    write(ctx, unit, 1112, { x, maxWidth, fill, font: SANS(42) })
    if (marks) drawMarks(ctx, marks, 1158, { x, size: 54 })
    if (points) write(ctx, points, 1200, { x, maxWidth, fill, font: SANS(42) })
  })
}

/* A result as a picture for a story, with what `story.js` says */
export async function createStoryImage({ name, label, pill, url, ...result }) {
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
  write(ctx, label, 606, { font: SANS(46), fill: color("purple-500") })
  if (result.players) drawDuel(ctx, result)
  else drawTotal(ctx, result)

  // On the edge of the card
  if (pill) {
    drawPill(ctx, pill, CARD.y + CARD.height - 50, {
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
  return new File([blob], `guess-the-song-${name}.png`, { type: "image/png" })
}
