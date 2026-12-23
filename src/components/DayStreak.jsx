import { getToday } from "../game/daily"
import { getDayStreak } from "../game/days"

function DayStreak({ days }) {
  const count = getDayStreak(days, getToday())
  if (count === 0) return null

  return (
    <span className="day-streak">
      <span aria-hidden="true">🔥</span> {count} {count === 1 ? "day" : "days"}
    </span>
  )
}

export default DayStreak
