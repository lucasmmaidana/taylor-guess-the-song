import { getBeads } from "../game/bracelets"

/* The beads of a friendship bracelet, or their shape if it isn't earned */
function Bracelet({ bracelet, isEarned = true, className = "" }) {
  return (
    <span
      className={`bracelet ${isEarned ? "" : "missing"} ${className}`}
      aria-hidden="true"
    >
      {getBeads(bracelet).map(({ letter, isHeart, color }, i) => (
        <span
          key={i}
          className={`bead ${letter ? "letter" : isHeart ? "heart" : ""}`}
          style={{ "--order": i, "--color": color }}
        >
          {letter}
          {isHeart && (
            <svg viewBox="0 0 20 18">
              <path d="M10 18C4 13 0 10 0 5.500A5.500 5.500 0 0 1 10 2.500 5.500 5.500 0 0 1 20 5.500C20 10 16 13 10 18Z" />
            </svg>
          )}
        </span>
      ))}
    </span>
  )
}

export default Bracelet
