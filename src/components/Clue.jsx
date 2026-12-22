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

function getContent({ mode, clue, onStart }) {
  if (!clue) return <ClueLoader mode={mode} />
  if (mode === "audio") {
    return <AudioPlayer key={clue} src={clue} onStart={onStart} />
  }
  return <Lyrics lines={clue} onStart={onStart} />
}

/* `onStart` is called once the clue can be read or heard */
function Clue(props) {
  return <div className="clue">{getContent(props)}</div>
}

export default Clue
