/* Same shape and height as the clue that takes its place */
function ClueLoader({ mode }) {
  if (mode === "audio") {
    return (
      <div className="audio-player loader" aria-hidden="true">
        <div className="play-button"></div>
        <div className="progress"></div>
      </div>
    )
  }
  return (
    <div className="loader" aria-hidden="true">
      <div className="line long"></div>
      <div className="line short"></div>
    </div>
  )
}

export default ClueLoader
