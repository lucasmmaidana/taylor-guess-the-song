import { Children, useLayoutEffect, useRef } from "react"
import { useSwipeHint } from "../hooks/useSwipeHint"

// To come back to the same album after a game
let lastPosition = 0

function Arrow({ d, onClick }) {
  return (
    <button className="arrow" tabIndex={-1} onClick={onClick}>
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
        <path d={d} />
      </svg>
    </button>
  )
}

/* The covers in a row, the ones at the sides turned towards the middle. The
   styles do it all while it's scrolled */
function AlbumCarousel({ isReady, children }) {
  const listRef = useRef(null)
  useSwipeHint(listRef, isReady)

  useLayoutEffect(() => {
    listRef.current.scrollLeft = lastPosition
  }, [])

  function move(step) {
    const list = listRef.current
    const { width } = list.firstElementChild.getBoundingClientRect()
    list.scrollBy({ left: step * width, behavior: "smooth" })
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
        onScroll={({ currentTarget }) => {
          lastPosition = currentTarget.scrollLeft
        }}
      >
        {Children.map(children, (child) => (
          <div className="slide">
            <div className="turn">{child}</div>
          </div>
        ))}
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
