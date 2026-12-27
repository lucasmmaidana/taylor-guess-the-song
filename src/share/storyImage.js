import { ARTIST } from "../config"
import cat from "./cat.png"
import { CROSS, TICK } from "../components/icons"

/* The size of a story. Apps cover the first 250 px and the last 340 px or so
   with their own buttons, so everything is drawn between them */
const WIDTH = 1080
const HEIGHT = 1920
const CENTER = WIDTH / 2
const IMAGE_TIMEOUT = 5000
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

/* The picture is fine without any of its images, so one that fails or takes too
   long is left out */
async function loadImage(src) {
  const image = new Image()
  // Without it the canvas can't be read after drawing an image of another site
  image.crossOrigin = "anonymous"
  image.src = src
  const timeout = new Promise((resolve) => setTimeout(resolve, IMAGE_TIMEOUT))
  try {
    return await Promise.race([image.decode().then(() => image), timeout])
  } catch {
    return null
  }
}

/* In as few lines as possible, up to two */
function splitName(ctx, name, maxWidth) {
  const getWidth = (text) => ctx.measureText(text).width
  if (getWidth(name) <= maxWidth) return [name]
  // "(Taylor's Version)" stays together
  const note = name.indexOf(" (")
  if (note > 0) return [name.slice(0, note), name.slice(note + 1)]
  const words = name.split(" ")
  const options = words
    .slice(1)
    .map((_, i) => [
      words.slice(0, i + 1).join(" "),
      words.slice(i + 1).join(" "),
    ])
  const getLongest = (lines) => Math.max(...lines.map(getWidth))
  options.sort((one, other) => getLongest(one) - getLongest(other))
  return options[0] ?? [name]
}

/* The biggest size, up to the given one, that fits in the width */
function fitSize(ctx, getFont, size, texts, maxWidth) {
  ctx.font = getFont(size)
  const widths = texts.map((text) => ctx.measureText(text).width)
  return Math.min(size, (size * maxWidth) / Math.max(...widths))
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

function drawTotal(ctx, { label, total }) {
  write(ctx, label, 606, { font: SANS(46), fill: color("purple-500") })
  write(ctx, total, 866, {
    font: SERIF(900, 220),
    fill: color("purple-700"),
  })
}

function drawDetails(ctx, { unit, marks, points }) {
  if (marks) drawMarks(ctx, marks, 954, { size: 128 })
  if (unit) {
    write(ctx, unit, 1020, { font: SANS(72), fill: color("purple-500") })
  }
  if (points) {
    write(ctx, points, 1186, { font: SANS(56), fill: color("purple-800") })
  }
}

/* The cover, with the name and the songs guessed next to it */
function drawAlbum(ctx, { name, mode, total, cover }) {
  const box = { x: 170, y: 570, width: 340, height: 340 }
  ctx.save()
  ctx.shadowColor = color("purple-200")
  ctx.shadowBlur = 50
  ctx.shadowOffsetY = 16
  fillRounded(ctx, { ...box, radius: 16, fill: color("purple-100") })
  ctx.restore()
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(box.x, box.y, box.width, box.height, 16)
  ctx.clip()
  ctx.drawImage(cover, box.x, box.y, box.width, box.height)
  ctx.restore()

  const maxWidth = 370
  const x = 730
  ctx.font = SANS(46)
  const lines = splitName(ctx, name, maxWidth)
  const nameSize = fitSize(ctx, SANS, 46, lines, maxWidth)
  const boldSerif = (size) => SERIF(900, size)
  const totalSize = fitSize(ctx, boldSerif, 150, [total], maxWidth)
  // Everything in the middle of the cover's height
  const top = lines.length > 1 ? 622 : 648
  lines.forEach((line, i) =>
    write(ctx, line, top + i * 54, {
      x,
      maxWidth,
      font: SANS(nameSize),
      fill: color("purple-700"),
    })
  )
  const last = top + (lines.length - 1) * 54
  write(ctx, mode, last + 54, {
    x,
    maxWidth,
    font: SANS(40),
    fill: color("purple-500"),
  })
  write(ctx, total, last + 212, {
    x,
    maxWidth,
    font: boldSerif(totalSize),
    fill: color("purple-700"),
  })
}

/* Every era in two rows. The ones that were missed fade away */
function drawEras(ctx, { label, total, points, eras }, covers) {
  write(ctx, label, 606, { font: SANS(46), fill: color("purple-500") })
  write(ctx, total, 726, { font: SERIF(900, 100), fill: color("purple-700") })
  const columns = eras.length / 2
  const size = 114
  const gap = 16
  const left = CENTER - (columns * (size + gap) - gap) / 2
  eras.forEach(({ isCorrect }, i) => {
    const x = left + (i % columns) * (size + gap)
    const y = 800 + Math.floor(i / columns) * (size + 34)
    ctx.save()
    if (!isCorrect) ctx.globalAlpha = 0.25
    const box = { x, y, width: size, height: size }
    fillRounded(ctx, { ...box, radius: 10, fill: color("purple-200") })
    if (covers[i]) {
      ctx.beginPath()
      ctx.roundRect(x, y, size, size, 10)
      ctx.clip()
      ctx.drawImage(covers[i], x, y, size, size)
    }
    ctx.restore()
    drawMarks(ctx, [isCorrect], y + size - 24, { x: x + size / 2, size: 44 })
  })
  write(ctx, points, 1186, { font: SANS(56), fill: color("purple-800") })
}

const HEART = "M10 18C4 13 0 10 0 5.500A5.500 5.500 0 0 1 10 2.500 5.500 5.500 0 0 1 20 5.500C20 10 16 13 10 18Z"

function drawBead(ctx, { letter, isHeart, color: fill }, x, y, size) {
  ctx.save()
  ctx.translate(x, y)
  if (isHeart) {
    ctx.scale(size / 22, size / 22)
    ctx.translate(-10, -9)
    ctx.fillStyle = fill
    ctx.fill(new Path2D(HEART))
  } else {
    const box = { x: -size / 2, y: -size / 2, width: size - 2, height: size - 2 }
    if (letter) {
      fillRounded(ctx, { ...box, radius: size * 0.28, fill: color("purple-200") })
      fillRounded(ctx, {
        x: box.x + 2,
        y: box.y + 2,
        width: size - 6,
        height: size - 6,
        radius: size * 0.24,
        fill: "#ffffff",
      })
      write(ctx, letter, size * 0.23, {
        x: -1,
        font: SANS(size * 0.62),
        fill: color("purple-800"),
      })
    } else {
      fillRounded(ctx, { ...box, radius: size / 2, fill })
      // The light on it
      ctx.fillStyle = "rgb(255 255 255 / 0.45)"
      ctx.beginPath()
      ctx.arc(-size * 0.17, -size * 0.19, size * 0.12, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()
}

/* One below another, bigger if there are few */
function drawBracelets(ctx, { label, total, bracelets }) {
  write(ctx, label, 600, { font: SANS(46), fill: color("purple-500") })
  write(ctx, total, 706, { font: SERIF(900, 92), fill: color("purple-700") })
  const area = { y: 752, height: 510 }
  const step = Math.min(area.height / bracelets.length, 130)
  const longest = Math.max(...bracelets.map((beads) => beads.length))
  const size = Math.min(step * 0.86, (CARD.width - 100) / (longest + 2))
  const top = area.y + (area.height - step * bracelets.length) / 2
  bracelets.forEach((beads, i) => {
    const y = top + step * (i + 0.5)
    const left = CENTER - (beads.length * size) / 2
    ctx.fillStyle = color("purple-300")
    ctx.fillRect(left - size, y - 1.5, (beads.length + 2) * size, 3)
    beads.forEach((bead, j) => drawBead(ctx, bead, left + (j + 0.5) * size, y, size))
  })
}

/* Both players side by side, with the winner highlighted */
function drawDuel(ctx, { label, title, margin, players }) {
  write(ctx, label, 606, { font: SANS(46), fill: color("purple-500") })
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
export async function createStoryImage({ name, album, pill, url, ...result }) {
  const [catImage, cover, eraCovers] = await Promise.all([
    loadImage(cat),
    album && loadImage(album.coverUrl),
    Promise.all(
      (result.eras ?? []).map(({ coverUrl }) => coverUrl && loadImage(coverUrl))
    ),
    // A canvas doesn't wait for the fonts on its own
    ...[SERIF(700, 80), SERIF(900, 80), SANS(40)].map((font) =>
      document.fonts.load(font)
    ),
  ])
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
  // Sitting on the card
  if (catImage) ctx.drawImage(catImage, 780, CARD.y + 24 - catImage.height)

  ctx.textAlign = "center"
  if (result.players) {
    drawDuel(ctx, result)
  } else if (result.bracelets) {
    drawBracelets(ctx, result)
  } else if (result.eras) {
    drawEras(ctx, result, eraCovers)
  } else {
    if (cover) drawAlbum(ctx, { ...album, cover, total: result.total })
    else drawTotal(ctx, result)
    drawDetails(ctx, result)
  }

  // On the edge of the card
  if (pill) {
    drawPill(ctx, pill, CARD.y + CARD.height - 50, {
      fill: color("purple-100"),
      textFill: color("purple-700"),
    })
  }

  write(ctx, result.question ?? "Can you beat me?", 1432, {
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
