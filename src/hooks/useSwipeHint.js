import { useEffect } from "react"
import { load, save } from "../game/storage"

const DELAY = 700
const DURATION = 1200
/* How far it goes, in pixels: enough for the covers to turn */
const DISTANCE = 80

// Slow at both ends, there and back
const getPosition = (progress) => DISTANCE * Math.sin(progress * Math.PI) ** 2

// The browser may not have it, as in the tests
const matches = (query) => Boolean(window.matchMedia?.(query).matches)

/* Moves the list a little to the side and back when it comes into view, to show
   that it can be swiped. Only on touch screens, and until somebody does it */
export function useSwipeHint(listRef, isReady) {
  useEffect(() => {
    const list = listRef.current
    const isNeeded =
      isReady &&
      !load("swiped") &&
      matches("(pointer: coarse) and (prefers-reduced-motion: no-preference)")
    if (!isNeeded) return

    const origin = list.scrollLeft
    let timer
    let frame

    function stop() {
      observer.disconnect()
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      // It goes on to the nearest cover
      list.style.scrollSnapType = ""
    }

    function start() {
      // It would keep the list where it is
      list.style.scrollSnapType = "none"
      let startTime
      const step = (time) => {
        startTime ??= time
        const progress = Math.min((time - startTime) / DURATION, 1)
        list.scrollLeft = origin + getPosition(progress)
        if (progress < 1) frame = requestAnimationFrame(step)
        else stop()
      }
      frame = requestAnimationFrame(step)
    }

    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        clearTimeout(timer)
        if (isIntersecting) timer = setTimeout(start, DELAY)
      },
      { threshold: 0.4 }
    )
    observer.observe(list)

    // Whoever touches it is in charge
    list.addEventListener("pointerdown", stop)
    const learn = () => {
      if (Math.abs(list.scrollLeft - origin) <= DISTANCE + 1) return
      save("swiped", true)
      stop()
    }
    list.addEventListener("scroll", learn, { passive: true })
    return () => {
      stop()
      list.removeEventListener("pointerdown", stop)
      list.removeEventListener("scroll", learn)
    }
  }, [listRef, isReady])
}
