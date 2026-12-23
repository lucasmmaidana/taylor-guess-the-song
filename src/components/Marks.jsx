import { CROSS, TICK } from "./icons"

const getLabel = ({ isCorrect }) => (isCorrect ? "Correct" : "Incorrect")

/* A circle with a tick or a cross for each answer. Drawn, as the emojis are
   different on each system */
function Marks({ answers }) {
  return (
    <span
      className="marks"
      role="img"
      aria-label={answers.map(getLabel).join(", ")}
    >
      {answers.map(({ isCorrect }, i) => (
        <svg
          key={i}
          className={isCorrect ? "right" : "wrong"}
          viewBox="0 0 20 20"
        >
          <circle cx="10" cy="10" r="10" />
          <path
            // Smaller than the circle, from its center
            transform="translate(10 10) scale(0.68) translate(-10 -10)"
            fillRule="evenodd"
            clipRule="evenodd"
            d={isCorrect ? TICK : CROSS}
          />
        </svg>
      ))}
    </span>
  )
}

export default Marks
