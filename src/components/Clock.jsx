const RADIUS = 21

/* The seconds that are left, inside a ring that empties with them */
function Clock({ left, total, isWarning }) {
  return (
    <div className={`clock ${isWarning ? "warning" : ""}`} role="timer">
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r={RADIUS} />
        <circle
          className="left"
          cx="24"
          cy="24"
          r={RADIUS}
          pathLength="1"
          strokeDasharray="1 1"
          strokeDashoffset={1 - left / total}
        />
      </svg>
      <span>
        {left}
        <span className="visually-hidden"> seconds left</span>
      </span>
    </div>
  )
}

export default Clock
