import { useEffect, useEffectEvent, useRef, useState } from "react"
import { CLIP_SECONDS, MAX_LOADING_SECONDS } from "../config"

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

/* Plays the first seconds of a song, as many times as the player wants.
   `onStart` is called whenever there is sound, and `onUnavailable` if it fails or
   takes too long */
function AudioPlayer({ src, onStart, onUnavailable }) {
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

  useEffect(() => {
    const audio = audioRef.current
    audio.play().catch(() => {})
    return () => audio.pause()
  }, [])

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
          if (currentTarget.currentTime >= CLIP_SECONDS) stop()
          setSeconds(currentTarget.currentTime)
        }}
      />
      <button
        className="play-button"
        aria-label={status === "stopped" ? "Play" : "Stop"}
        aria-busy={status === "loading"}
        onClick={toggle}
      >
        <Icon status={status} />
      </button>
      {hasFailed ? (
        <p role="alert">We couldn't play the song</p>
      ) : (
        <div className={`progress ${status === "playing" ? "is-playing" : ""}`}>
          <div
            className="bar"
            style={{ transform: `scaleX(${seconds / CLIP_SECONDS})` }}
          ></div>
        </div>
      )}
    </div>
  )
}

export default AudioPlayer
