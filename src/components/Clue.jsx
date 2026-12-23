import { useEffect } from "react"
import AudioPlayer from "./AudioPlayer"
import ClueLoader from "./ClueLoader"

function Lyrics({ lines, onStart }) {
  useEffect(() => onStart(), [lines, onStart])
  return (
    <p>
      {lines[0]}
      <br />
      {lines[1]}
    </p>
  )
}

function getContent({ mode, clue, player, onStart, onUnavailable }) {
  if (!clue) return <ClueLoader mode={mode} />
  if (mode === "audio") {
    return (
      <AudioPlayer
        key={clue}
        src={clue}
        {...player}
        onStart={onStart}
        onUnavailable={onUnavailable}
      />
    )
  }
  return <Lyrics lines={clue} onStart={onStart} />
}

/* `onStart` is called once the clue can be read or heard, and `onUnavailable` if
   it can't be heard. `player` has more props for the audio */
function Clue({ children, ...props }) {
  return (
    <div className="clue">
      {getContent(props)}
      {children}
    </div>
  )
}

export default Clue
