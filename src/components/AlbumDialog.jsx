import { useLayoutEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { ROUNDS } from "../config"
import { formatPoints } from "../game/score"
import Cover from "./Cover"
import ExitButton from "./ExitButton"
import Icon from "./Icon"

const OPENING = { duration: 420, easing: "cubic-bezier(0.32, 0.72, 0, 1)" }
const CLOSING = { ...OPENING, duration: 280, fill: "forwards" }

const canMove = () =>
  !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

/* What puts the cover over the one in the carousel, that may be turned */
function getMove(cover, origin) {
  const from = origin.getBoundingClientRect()
  const to = cover.getBoundingClientRect()
  const x = from.x + from.width / 2 - (to.x + to.width / 2)
  const y = from.y + from.height / 2 - (to.y + to.height / 2)
  return `translate(${x}px, ${y}px) scale(${from.height / to.height})`
}

function getWholeStatus(isCompleted, record) {
  if (isCompleted) return "You have it on your shelf"
  if (record) return `Your record: ${record} ${record === 1 ? "song" : "songs"}`
  return "Guess them all to fill your shelf"
}

/* How to play an album. Its cover grows from `origin`, the one that was chosen, and
   goes back to it */
function AlbumDialog({
  album,
  origin,
  record,
  wholeRecord,
  isCompleted,
  onQuick,
  onWhole,
  onExit,
}) {
  const dialogRef = useRef(null)
  const coverRef = useRef(null)
  const [isClosing, setIsClosing] = useState(false)

  useLayoutEffect(() => {
    dialogRef.current.showModal()
    // Instead of the first button, as if it was chosen
    dialogRef.current.focus()
    if (canMove()) {
      const transform = [getMove(coverRef.current, origin), "none"]
      coverRef.current.animate?.({ transform }, OPENING)
    }
  }, [origin])

  async function close() {
    if (isClosing) return
    setIsClosing(true)
    const cover = coverRef.current
    // It may still be growing
    const { transform } = getComputedStyle(cover)
    cover.getAnimations?.().forEach((animation) => animation.cancel())
    const move = canMove() ? [transform, getMove(cover, origin)] : "none"
    await cover.animate?.({ transform: move }, CLOSING).finished
    // The dialog was left meanwhile, by playing
    if (!dialogRef.current) return
    // Both at once, or the cover would be missing for a moment
    dialogRef.current.close()
    flushSync(onExit)
  }

  return (
    <dialog
      ref={dialogRef}
      className={`album-dialog ${isClosing ? "closing" : ""}`}
      aria-labelledby="album-name"
      tabIndex={-1}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
    >
      <div className="curtain"></div>
      <div className="main-container">
        <ExitButton onClick={close} />
        <div className="chosen-album">
          <div className="big-cover" ref={coverRef}>
            <Cover src={album.coverUrl} />
            {/* Over the one that is already loaded */}
            <img src={album.bigCoverUrl} alt="" />
          </div>
          <h2 id="album-name">{album.name}</h2>
        </div>
        <div className="ways-to-play">
          <button className="main-way" onClick={onQuick}>
            <Icon name="quick" />
            <span>Quick game</span>
            <span className="status">
              {ROUNDS} songs
              {record && ` · Your record: ${formatPoints(record)}`}
            </span>
          </button>
          <button onClick={onWhole}>
            <Icon name="whole" />
            <span>Whole album</span>
            <span className="status">
              {getWholeStatus(isCompleted, wholeRecord)}
            </span>
          </button>
        </div>
      </div>
    </dialog>
  )
}

export default AlbumDialog
