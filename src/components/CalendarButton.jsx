import { getDayStreak } from "../game/days"
import useToday from "../hooks/useToday"

/* The days in a row, that open the calendar */
function CalendarButton({ days, onClick }) {
  const today = useToday()
  const count = today === null ? 0 : getDayStreak(days, today)

  return (
    <button className="calendar-button" onClick={onClick}>
      {count > 0 ? (
        <span>
          <span aria-hidden="true">🔥</span> {count}{" "}
          {count === 1 ? "day" : "days"}
          <span className="visually-hidden"> in a row. Calendar</span>
        </span>
      ) : (
        "Calendar"
      )}
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M3 8h14M6.5 2v3M13.5 2v3M5 3.7h10a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5.700a2 2 0 0 1 2-2z" />
      </svg>
    </button>
  )
}

export default CalendarButton
