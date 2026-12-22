import { useEffect, useRef, useState } from "react"
import { CLIP_SECONDS } from "../config"

const PLAY = "M6 4l10 6-10 6z"
const STOP = "M5 5h10v10H5z"

/* Plays the first seconds of a song, as many times as the player wants */
function AudioPlayer({ src }) {
  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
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
    if (isPlaying) return stop()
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

  return (
    <div className="audio-player">
      <audio
        ref={audioRef}
        src={src}
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={stop}
        onError={() => setHasFailed(true)}
        onTimeUpdate={({ currentTarget }) => {
          if (currentTarget.currentTime >= CLIP_SECONDS) stop()
          setSeconds(currentTarget.currentTime)
        }}
      />
      <button
        className="play-button"
        aria-label={isPlaying ? "Stop" : "Play"}
        onClick={toggle}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
          <path d={isPlaying ? STOP : PLAY} />
        </svg>
      </button>
      {hasFailed ? (
        <p role="alert">We couldn't play the song</p>
      ) : (
        <div className={`progress ${isPlaying ? "is-playing" : ""}`}>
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
