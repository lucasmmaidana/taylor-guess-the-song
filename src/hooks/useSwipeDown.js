import { useEffect, useEffectEvent } from "react"

/* Pixels before it's clear where the finger goes */
const SLOP = 8
/* What closes it: part of the height of the screen, or pixels per millisecond */
const FAR = 0.2
const FAST = 0.4
/* The speed is the one of the last moments only */
const SPEED_WINDOW = 80
const RETURN = { duration: 280, easing: "cubic-bezier(0.32, 0.72, 0, 1)" }

const getPoint = ({ touches: [{ clientX, clientY }], timeStamp }) => ({
  x: clientX,
  y: clientY,
  time: timeStamp,
})

/* Takes the cover with the finger, while the rest of the dialog fades with the
   distance. `onDismiss` gets the speed at which it was let go. The elements are
   changed directly: a render for each move would be late */
export function useSwipeDown(dialogRef, coverRef, onDismiss) {
  const dismiss = useEffectEvent(onDismiss)

  useEffect(() => {
    const dialog = dialogRef.current
    const cover = coverRef.current
    // The home page shows through the curtain once the rest is gone
    const curtain = dialog.querySelector(".curtain")
    const rest = dialog.querySelectorAll("[data-fades]")
    let start = null // Where the finger was, and then where the drag began
    let base = null // Where the cover was: it may have been moving
    let points = []

    function setOpacity(ofCurtain, ofRest = ofCurtain) {
      curtain.style.opacity = ofCurtain
      rest.forEach((element) => {
        element.style.opacity = ofRest
      })
    }

    function begin(point) {
      const { e, f, a } = new DOMMatrix(getComputedStyle(cover).transform)
      base = { x: e, y: f, scale: a }
      start = point
      dialog.getAnimations({ subtree: true }).forEach((one) => one.finish())
      dialog.dataset.dragging = ""
    }

    function move(point) {
      const y = point.y - start.y
      const progress = Math.min(Math.max(y / (innerHeight / 2), 0), 1)
      // There is nothing above, so it resists
      const top = base.y + (y > 0 ? y : y * 0.2)
      const scale = base.scale * (1 - progress * 0.3)
      cover.style.transform = `translate(${base.x + point.x - start.x}px, ${top}px) scale(${scale})`
      setOpacity(1 - progress, Math.max(1 - progress * 3, 0))
    }

    function end({ type, timeStamp }) {
      const last = points.at(-1)
      const first = points.find(({ time }) => last.time - time <= SPEED_WINDOW)
      // None if it stopped before letting go
      const speed =
        timeStamp - last.time > SPEED_WINDOW
          ? 0
          : (last.y - first.y) / Math.max(last.time - first.time, 1)
      const isFar = last.y - start.y > innerHeight * FAR && speed > -0.1
      delete dialog.dataset.dragging
      if (type !== "touchcancel" && (isFar || speed > FAST)) {
        setOpacity(0)
        dismiss(speed)
        return
      }
      const { transform } = cover.style
      cover.style.transform = ""
      setOpacity("")
      cover.animate({ transform: [transform, "none"] }, RETURN)
    }

    function onStart(event) {
      // A second finger doesn't take part
      if (event.touches.length > 1) return
      start = getPoint(event)
      base = null
      points = []
    }

    function onMove(event) {
      if (!start) return
      const point = getPoint(event)
      if (!base) {
        const x = Math.abs(point.x - start.x)
        const y = point.y - start.y
        if (Math.max(x, Math.abs(y)) < SLOP) return
        // To the side, or it's scrolling what doesn't fit
        if (y <= x || dialog.scrollTop > 0 || event.touches.length > 1) {
          start = null
          return
        }
        begin(point)
      }
      // Neither a scroll nor a click on the button below
      event.preventDefault()
      points.push(point)
      move(point)
    }

    function onEnd(event) {
      if (event.touches.length > 0) return
      if (start && base) end(event)
      start = null
    }

    dialog.addEventListener("touchstart", onStart, { passive: true })
    dialog.addEventListener("touchmove", onMove, { passive: false })
    dialog.addEventListener("touchend", onEnd)
    dialog.addEventListener("touchcancel", onEnd)
    return () => {
      dialog.removeEventListener("touchstart", onStart)
      dialog.removeEventListener("touchmove", onMove)
      dialog.removeEventListener("touchend", onEnd)
      dialog.removeEventListener("touchcancel", onEnd)
    }
  }, [dialogRef, coverRef])
}
