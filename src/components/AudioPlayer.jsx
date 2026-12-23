import { useEffect, useEffectEvent, useRef, useState } from "react"
import { CLIP_SECONDS, MAX_LOADING_SECONDS } from "../config"
import Cover from "./Cover"

const PLAY = "M6 4l10 6-10 6z"
const STOP = "M5 5h10v10H5z"

function Icon({ status }) {
  if (status === "loading") {
    return (
      <svg className="spinner" aria-hidden="true" viewBox="0 0 20 20">
        <circle cx="10" cy="10" r="7" />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
      <path d={status === "playing" ? STOP : PLAY} />
    </svg>
  )
}

/* Plays the first `clipSeconds` of a song, as many times as the player wants.
   If they are fewer than `maxSeconds`, the bar shows how many are left to unlock.
   With a `cover`, the button is a record that turns while it plays.
   `onStart` is called whenever there is sound, and `onUnavailable` if it fails or
   takes too long */
function AudioPlayer({
  src,
  clipSeconds = CLIP_SECONDS,
  maxSeconds = clipSeconds,
  cover,
  onStart,
  onUnavailable,
}) {
  const audioRef = useRef(null)
  // stopped | loading (it was asked to play, but there is no sound yet) | playing
  const [status, setStatus] = useState("stopped")
  const [seconds, setSeconds] = useState(0)
  const [hasFailed, setHasFailed] = useState(false)

  // Rejects if the browser blocks autoplay, and then the button is still there.
  // If the song can't be loaded, `onError` takes care of it
  const play = () => audioRef.current.play().catch(() => {})

  function stop() {
    audioRef.current.pause()
    audioRef.current.currentTime = 0
  }

  function toggle() {
    if (status !== "stopped") return stop()
    if (hasFailed) {
      setHasFailed(false)
      audioRef.current.load()
    }
    play()
  }

  // At the start, and again when there is more to hear
  useEffect(() => {
    const audio = audioRef.current
    audio.play().catch(() => {})
    return () => audio.pause()
  }, [clipSeconds])

  // `onTimeUpdate` comes every 250 ms, too late for a clip of 1 second
  useEffect(() => {
    if (status !== "playing") return
    let frame
    const check = () => {
      if (audioRef.current.currentTime >= clipSeconds) stop()
      else frame = requestAnimationFrame(check)
    }
    frame = requestAnimationFrame(check)
    return () => cancelAnimationFrame(frame)
  }, [status, clipSeconds])

  const giveUp = useEffectEvent(() => onUnavailable())
  useEffect(() => {
    if (status !== "loading") return
    const timer = setTimeout(() => giveUp(), MAX_LOADING_SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <div className="audio-player">
      <audio
        ref={audioRef}
        src={src}
        preload="auto"
        onPlay={() => setStatus("loading")}
        onWaiting={() => setStatus("loading")}
        onPlaying={() => {
          setStatus("playing")
          onStart()
        }}
        onPause={() => setStatus("stopped")}
        onEnded={stop}
        onError={() => {
          setStatus("stopped")
          setHasFailed(true)
          onUnavailable()
        }}
        onTimeUpdate={({ currentTarget }) => {
          if (currentTarget.currentTime >= clipSeconds) stop()
          setSeconds(currentTarget.currentTime)
        }}
      />
      <button
        className={`play-button ${cover ? "record" : ""} ${status}`}
        aria-label={status === "stopped" ? "Play" : "Stop"}
        aria-busy={status === "loading"}
        onClick={toggle}
      >
        {cover && <Cover className="record-cover" src={cover} />}
        <Icon status={status} />
      </button>
      {hasFailed ? (
        <p role="alert">We couldn't play the song</p>
      ) : (
        <div className={`progress ${status === "playing" ? "is-playing" : ""}`}>
          <div
            className="unlocked"
            style={{ transform: `scaleX(${clipSeconds / maxSeconds})` }}
          ></div>
          <div
            className="bar"
            style={{ transform: `scaleX(${seconds / maxSeconds})` }}
          ></div>
        </div>
      )}
    </div>
  )
}

export default AudioPlayer
