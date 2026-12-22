/* Shows a loading animation until there are lines */
function Lyrics({ lines }) {
  return (
    <div className="lyrics">
      {lines ? (
        <p>
          {lines[0]}
          <br />
          {lines[1]}
        </p>
      ) : (
        <div className="loader">
          <div className="line long"></div>
          <div className="line short"></div>
          <div className="line long"></div>
          <div className="line short"></div>
        </div>
      )}
    </div>
  )
}

export default Lyrics
