import { useLayoutEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { ROUNDS } from "../config"
import { formatPoints } from "../game/score"
import { useBack } from "../hooks/useBack"
import { useSwipeDown } from "../hooks/useSwipeDown"
import AlbumStats from "./AlbumStats"
import Cover from "./Cover"
import ExitButton from "./ExitButton"
import Icon from "./Icon"

const OPENING = { duration: 420, easing: "cubic-bezier(0.32, 0.72, 0, 1)" }
const CLOSING = { ...OPENING, duration: 280, fill: "forwards" }
const SHORTEST = 180
/* How much faster than the average that curve starts */
const FIRST_SPEED = 2.25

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

/* So that it goes on at the speed it had */
function getClosingTime(from, to, speed) {
  if (!speed) return CLOSING.duration
  const [a, b] = [from, to].map((transform) => new DOMMatrix(transform))
  const distance = Math.hypot(b.e - a.e, b.f - a.f)
  const time = (FIRST_SPEED * distance) / Math.abs(speed)
  return Math.min(Math.max(time, SHORTEST), CLOSING.duration)
}

function getWholeStatus({ isCompleted, progress, record }) {
  if (progress) return `${progress.answers.length} of ${progress.rounds} songs played`
  if (isCompleted) return "You have it on your shelf"
  if (record) return `Your record: ${record} ${record === 1 ? "song" : "songs"}`
  return "Guess them all to fill your shelf"
}

/* How to play an album. Its cover grows from `origin`, the one that was chosen, and
   goes back to it */
function AlbumDialog({
  album,
  origin,
  mode,
  record,
  wholeRecord,
  isCompleted,
  stats,
  progress,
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

  async function close(speed = 0) {
    if (isClosing) return
    setIsClosing(true)
    const cover = coverRef.current
    // It may still be growing, or where the finger left it
    const { transform } = getComputedStyle(cover)
    cover.getAnimations?.().forEach((animation) => animation.cancel())
    cover.style.transform = ""
    const target = canMove() ? getMove(cover, origin) : transform
    const frames = { transform: [transform, target] }
    if (!canMove()) frames.opacity = [1, 0]
    await cover.animate?.(frames, {
      ...CLOSING,
      duration: getClosingTime(transform, target, speed),
    }).finished
    // The dialog was left meanwhile, by playing
    if (!dialogRef.current) return
    // Both at once, or the cover would be missing for a moment
    dialogRef.current.close()
    flushSync(onExit)
  }

  useBack(true, () => close())
  useSwipeDown(dialogRef, coverRef, close)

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
      // The phone may close it without asking
      onClose={onExit}
    >
      <div className="curtain"></div>
      <div className="main-container">
        <div className="first-screen">
          <div className="top" data-fades>
            <ExitButton onClick={() => close()} />
          </div>
          <div className="chosen-album">
            <div className="big-cover" ref={coverRef}>
              <Cover className="glow" src={album.thumbUrl} />
              <Cover src={album.coverUrl} />
              {/* Over the one that is already loaded */}
              <img src={album.bigCoverUrl} alt="" />
            </div>
            <h2 id="album-name" data-fades>{album.name}</h2>
          </div>
          <div className="ways-to-play">
            <button className="main-way" data-fades onClick={onQuick}>
              <Icon name="quick" />
              <span>Quick game</span>
              <span className="status">
                {ROUNDS} songs
                {record && ` · Your record: ${formatPoints(record)}`}
              </span>
            </button>
            <button data-fades onClick={() => onWhole()}>
              <Icon name="whole" />
              <span>{progress ? "Continue the album" : "Whole album"}</span>
              <span className="status">
                {getWholeStatus({ isCompleted, progress, record: wholeRecord })}
              </span>
            </button>
            {progress && (
              <button
                className="button-text"
                data-fades
                onClick={() => onWhole(true)}
              >
                Start the album over
              </button>
            )}
          </div>
        </div>
        {/* Nothing until it's played */}
        {(stats || record || wholeRecord) && (
          <AlbumStats
            mode={mode}
            record={record}
            stats={stats}
            wholeRecord={wholeRecord}
          />
        )}
      </div>
    </dialog>
  )
}

export default AlbumDialog
