import AudioPlayer from "./AudioPlayer"
import ClueLoader from "./ClueLoader"

function getContent(mode, clue) {
  if (!clue) return <ClueLoader mode={mode} />
  if (mode === "audio") return <AudioPlayer key={clue} src={clue} />
  return (
    <p>
      {clue[0]}
      <br />
      {clue[1]}
    </p>
  )
}

function Clue({ mode, clue }) {
  return <div className="clue">{getContent(mode, clue)}</div>
}

export default Clue
