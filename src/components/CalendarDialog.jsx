import { useLayoutEffect, useRef, useState } from "react"
import { ROUNDS } from "../config"
import {
  getDailyTotals,
  getDayName,
  getDayStatus,
  getMonth,
  getMonthDays,
  getMonthName,
  hasChallenge,
  moveMonth,
} from "../game/calendar"
import { getDailyAnswers, getDailyNumber } from "../game/daily"
import { formatPoints, summarize } from "../game/score"
import { useBack } from "../hooks/useBack"
import { useSwipeDown } from "../hooks/useSwipeDown"
import useToday from "../hooks/useToday"
import ExitButton from "./ExitButton"
import Marks from "./Marks"
import ModePicker from "./ModePicker"

const CLOSING = {
  duration: 200,
  easing: "cubic-bezier(0.25, 1, 0.3, 1)",
  fill: "forwards",
}
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"]

const ACTIONS = {
  new: "Play",
  started: "Continue",
  finished: "See answers",
  played: "Play it again",
}

function getLabel(status, answers) {
  if (status === "finished") {
    return `${summarize(answers).correctCount} of ${ROUNDS}`
  }
  return { new: "not played", started: "halfway", played: "played" }[status]
}

function Day({ date, status, answers, isToday, isChosen, onChoose }) {
  const { correctCount } = summarize(answers)
  const isPerfect = correctCount === ROUNDS

  return (
    <button
      className={`day ${status} ${isPerfect ? "perfect" : ""}`}
      style={{ "--part": `${(correctCount / ROUNDS) * 100}%` }}
      aria-label={`${getDayName(date)}, ${getLabel(status, answers)}`}
      aria-current={isToday ? "date" : undefined}
      aria-pressed={isChosen}
      onClick={() => onChoose(date)}
    >
      <span>{Number(date.slice(-2))}</span>
    </button>
  )
}

function Arrow({ label, path, month, onClick }) {
  return (
    <button
      className="month-arrow"
      aria-label={label}
      disabled={month === null}
      onClick={() => onClick(month)}
    >
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  )
}

/* What to do with the chosen day */
function ChosenDay({ date, status, answers, isToday, onPlay }) {
  return (
    <div className="chosen-day">
      <div aria-live="polite">
        <h3>
          Daily #{getDailyNumber(date)} · {isToday ? "Today" : getDayName(date)}
        </h3>
        {answers.length > 0 ? (
          <p>
            <Marks answers={answers} /> {formatPoints(summarize(answers).score)}{" "}
            pts
          </p>
        ) : (
          <p>
            {status === "played" && "You played this one already"}
            {status === "new" &&
              (isToday
                ? "It's waiting for you"
                : "It won't count for your streak")}
          </p>
        )}
      </div>
      <button className="button-primary" onClick={onPlay}>
        {ACTIONS[status]}
      </button>
    </div>
  )
}

/* Every daily challenge, to see how it went or to play the ones that were missed */
function CalendarDialog({
  date,
  daily,
  days,
  mode,
  onChoose,
  onModeChange,
  onPlay,
  onExit,
}) {
  const today = useToday()
  const [month, setMonth] = useState(getMonth(date))
  const [isClosing, setIsClosing] = useState(false)
  const dialogRef = useRef(null)
  const cardRef = useRef(null)

  useLayoutEffect(() => {
    dialogRef.current.showModal()
    // Instead of the first button, as if it was chosen
    dialogRef.current.focus()
  }, [])

  async function close() {
    if (isClosing) return
    setIsClosing(true)
    const card = cardRef.current
    // It may be where the finger left it
    const { transform } = getComputedStyle(card)
    card.style.transform = ""
    await card.animate?.({ transform: [transform, transform], opacity: [1, 0] }, CLOSING)
      .finished
    // It was left meanwhile, by playing
    if (!dialogRef.current) return
    // It gives the focus back to the button
    dialogRef.current.close()
    onExit()
  }

  useBack(true, () => close())
  useSwipeDown(dialogRef, cardRef, close)

  const { offset, dates } = getMonthDays(month)
  const totals = getDailyTotals(daily, mode)
  const getDay = (date) => ({
    date,
    status: getDayStatus({ daily, days, mode, date }),
    answers: getDailyAnswers(daily, mode, date),
    isToday: date === today,
  })

  return (
    <dialog
      ref={dialogRef}
      // It looks and leaves like the one of an album
      className={`album-dialog calendar-dialog ${isClosing ? "closing" : ""}`}
      aria-labelledby="calendar-title"
      tabIndex={-1}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      // The phone may close it without asking
      onClose={onExit}
    >
      <div className="curtain"></div>
      <div className="main-container">
        <div className="top" data-fades>
          <ExitButton onClick={() => close()} />
        </div>
        <h2 id="calendar-title" data-fades>
          Daily challenges
        </h2>
        <div className="calendar" ref={cardRef}>
          <ModePicker value={mode} onChange={onModeChange} />
          <div className="month">
            <div className="month-title">
              <Arrow
                label="Previous month"
                path="M12 5l-5 5 5 5"
                month={moveMonth(month, -1, today)}
                onClick={setMonth}
              />
              <h3 aria-live="polite">{getMonthName(month)}</h3>
              <Arrow
                label="Next month"
                path="M8 5l5 5-5 5"
                month={moveMonth(month, 1, today)}
                onClick={setMonth}
              />
            </div>
            <div className="days">
              {WEEKDAYS.map((name, i) => (
                <span key={i} className="weekday" aria-hidden="true">
                  {name}
                </span>
              ))}
              {dates.map((day, i) => (
                <div
                  key={day}
                  style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                >
                  {hasChallenge(day, today) ? (
                    <Day
                      {...getDay(day)}
                      isChosen={day === date}
                      onChoose={onChoose}
                    />
                  ) : (
                    <span className="day">
                      <span>{i + 1}</span>
                    </span>
                  )}
                </div>
              ))}
            </div>
            <ChosenDay {...getDay(date)} onPlay={() => onPlay(date)} />
          </div>
          <dl className="highlights">
            <div>
              <dt>Played</dt>
              <dd>{totals.finished}</dd>
            </div>
            <div>
              <dt>Perfect</dt>
              <dd>{totals.perfect}</dd>
            </div>
            <div>
              <dt>Best streak</dt>
              <dd>{days.best}</dd>
            </div>
          </dl>
        </div>
      </div>
    </dialog>
  )
}

export default CalendarDialog
