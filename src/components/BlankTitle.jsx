/* A title without one word. The blank is as wide as the longest option, so that it
   doesn't tell the answer and nothing moves when it's filled */
function BlankTitle({ question, isFilled }) {
  const { answer, clue, options } = question
  return (
    <p>
      {clue.before}
      <span className={`blank ${isFilled ? "filled" : ""}`}>
        {options.map((option) => (
          <span key={option} className="room" aria-hidden="true">
            {option}
          </span>
        ))}
        {isFilled ? (
          <span className="word">{answer}</span>
        ) : (
          <span className="visually-hidden">blank</span>
        )}
      </span>
      {clue.after}
    </p>
  )
}

export default BlankTitle
