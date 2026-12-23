import { useEffect, useRef } from "react"
import { ERA_COLORS } from "../game/eras"

const PIECES = 144
/* Once the beads of the bracelet are in their place */
const DELAY = 800
const DURATION = 3200
const FADE = 700
/* In pixels and seconds */
const GRAVITY = 1000
/* How much of the speed is left after a second in the air */
const DRAG = 0.16

const between = (min, max) => min + Math.random() * (max - min)

/* Half from each side, up and to the middle. Taller screens need more speed */
function createPiece(_, i) {
  const isLeft = i % 2 === 0
  const angle = between(50, 82) * (Math.PI / 180)
  const speed = between(0.9, 2.1) * Math.min(innerHeight, 900)
  return {
    x: isLeft ? -10 : innerWidth + 10,
    y: innerHeight * 0.72,
    vx: Math.cos(angle) * speed * (isLeft ? 1 : -1) * Math.min(innerWidth / 500, 1.8),
    vy: -Math.sin(angle) * speed,
    size: between(6, 11),
    isRound: i % 5 === 0,
    color: ERA_COLORS[i % ERA_COLORS.length],
    turn: between(0, Math.PI * 2),
    spin: between(-7, 7),
    flip: between(0, Math.PI * 2),
    flipSpeed: between(5, 12),
  }
}

function move(piece, seconds) {
  const left = DRAG ** seconds
  piece.vx *= left
  piece.vy = piece.vy * left + GRAVITY * seconds
  piece.x += piece.vx * seconds
  piece.y += piece.vy * seconds
  piece.turn += piece.spin * seconds
  piece.flip += piece.flipSpeed * seconds
}

function draw(ctx, { x, y, size, isRound, color, turn, flip }) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(turn)
  // As if it turned over in the air
  ctx.scale(1, Math.cos(flip))
  ctx.fillStyle = color
  if (isRound) {
    ctx.beginPath()
    ctx.arc(0, 0, size / 2, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.fillRect(-size / 2, -size * 0.3, size, size * 0.6)
  }
  ctx.restore()
}

/* Thrown once, with the colors of the eras, over the page. Nothing for those who
   prefer less motion */
function Confetti() {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    let frame

    function start() {
      const scale = Math.min(devicePixelRatio, 2)
      canvas.width = innerWidth * scale
      canvas.height = innerHeight * scale
      const pieces = Array.from({ length: PIECES }, createPiece)
      let elapsed = 0
      let last = performance.now()

      function step(now) {
        // It stops while the page is hidden
        const time = Math.min(Math.max(now - last, 0), 50)
        last = now
        elapsed += time
        ctx.setTransform(scale, 0, 0, scale, 0, 0)
        ctx.clearRect(0, 0, innerWidth, innerHeight)
        if (elapsed >= DURATION) {
          // Its memory isn't needed anymore
          canvas.width = 0
          return
        }
        ctx.globalAlpha = Math.min((DURATION - elapsed) / FADE, 1)
        for (const piece of pieces) {
          move(piece, time / 1000)
          draw(ctx, piece)
        }
        frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }

    const timer = setTimeout(start, DELAY)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }, [])

  return <canvas ref={canvasRef} className="confetti" aria-hidden="true" />
}

export default Confetti
