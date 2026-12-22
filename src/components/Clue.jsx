import AudioPlayer from "./AudioPlayer"

function Loader() {
  return (
    <div className="loader">
      <div className="line long"></div>
      <div className="line short"></div>
      <div className="line long"></div>
      <div className="line short"></div>
    </div>
  )
}

/* Shows a loading animation until there is a clue */
function Clue({ mode, clue }) {
  if (clue && mode === "audio") {
    return (
      <div className="clue">
        <AudioPlayer key={clue} src={clue} />
      </div>
    )
  }
  return (
    <div className="clue">
      {clue ? (
        <p>
          {clue[0]}
          <br />
          {clue[1]}
        </p>
      ) : (
        <Loader />
      )}
    </div>
  )
}

export default Clue
