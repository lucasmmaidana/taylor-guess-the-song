import { Children, useCallback, useLayoutEffect, useRef } from "react"
import { useSwipeHint } from "../hooks/useSwipeHint"

/* How many times the albums fit in the list. It starts in the middle, so nobody
   gets to the end */
const LOOPS = 21
const START_LOOP = (LOOPS - 1) / 2

// To come back to the same album after a game
let lastAlbum = 0

function Arrow({ d, onClick }) {
  return (
    <button className="arrow" tabIndex={-1} onClick={onClick}>
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
        <path d={d} />
      </svg>
    </button>
  )
}

/* How far an album is from the middle one, by the shortest side */
function getOrder(i, middle, count) {
  const distance = Math.abs(i - middle)
  return Math.min(distance, count - distance)
}

/* The covers in a row that starts again after the last one. There is only one of
   each: they go to the other side while they are out of view. The ones at the
   sides are turned towards the middle, which the styles do on their own */
function AlbumCarousel({ isReady, children }) {
  const listRef = useRef(null)
  const count = Children.count(children)
  const places = count * LOOPS

  // From the middle of a cover to the next one, in pixels
  const getStep = useCallback(() => {
    const list = listRef.current
    const { width } = list.firstElementChild.getBoundingClientRect()
    return (width - list.clientWidth) / (places - 1)
  }, [places])

  /* Puts each cover in the place that is closest to the middle one */
  const arrange = useCallback(
    (middle) => {
      // There is no layout in the tests
      if (!Number.isFinite(middle)) return
      listRef.current.querySelectorAll(".slide").forEach((slide, i) => {
        const place = i + count * Math.round((middle - i) / count)
        slide.style.setProperty("--place", place)
      })
      lastAlbum = Math.round(middle) % count
    },
    [count]
  )

  useLayoutEffect(() => {
    const middle = START_LOOP * count + lastAlbum
    // First the covers: the list only stops where there is one
    arrange(middle)
    // They show up from the middle to both sides
    listRef.current.querySelectorAll(".slide").forEach((slide, i) => {
      slide.style.setProperty("--order", getOrder(i, lastAlbum, count))
    })
    listRef.current.scrollLeft = middle * getStep()
  }, [count, getStep, arrange])

  useSwipeHint(listRef, isReady)

  function move(direction) {
    listRef.current.scrollBy({ left: direction * getStep(), behavior: "smooth" })
  }

  // With the keyboard. With a mouse it would move away before the click
  function center({ target }) {
    if (!target.matches(":focus-visible")) return
    target.scrollIntoView({ inline: "center", block: "nearest" })
  }

  return (
    <div className="albums-carousel">
      <div
        className="albums-list"
        ref={listRef}
        onFocus={center}
        onScroll={() => arrange(listRef.current.scrollLeft / getStep())}
      >
        <div className="track" style={{ "--places": places }}>
          {Children.toArray(children).map((child, i) => (
            // The place stays when the album takes the one of its placeholder
            <div
              className="slide"
              key={i}
              style={{ "--place": i, "--order": getOrder(i, 0, count) }}
              // It may have been at one side
              onClick={() => {
                lastAlbum = i
              }}
            >
              <div className="turn">{child}</div>
            </div>
          ))}
        </div>
      </div>
      {/* Only for a mouse: the rest can swipe, or go from one to the next */}
      <div className="arrows" aria-hidden="true">
        <Arrow d="M12 4l-6 6 6 6" onClick={() => move(-1)} />
        <Arrow d="M8 4l6 6-6 6" onClick={() => move(1)} />
      </div>
    </div>
  )
}

export default AlbumCarousel
