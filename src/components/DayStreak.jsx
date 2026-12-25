import { getDayStreak } from "../game/days"
import useToday from "../hooks/useToday"

function DayStreak({ days }) {
  const today = useToday()
  const count = today === null ? 0 : getDayStreak(days, today)
  if (count === 0) return null

  return (
    <span className="day-streak">
      <span aria-hidden="true">🔥</span> {count} {count === 1 ? "day" : "days"}
    </span>
  )
}

export default DayStreak
