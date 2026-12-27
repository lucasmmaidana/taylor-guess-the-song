import { useEffect, useEffectEvent, useState } from "react"
import { TITLES_PENALTY, TITLES_SECONDS } from "../config"
import AlbumChip from "../components/AlbumChip"
import BlankTitle from "../components/BlankTitle"
import Clock from "../components/Clock"
import ClueLoader from "../components/ClueLoader"
import ErrorMessage from "../components/ErrorMessage"
import ExitButton from "../components/ExitButton"
import Option from "../components/Option"
import RollingNumber from "../components/RollingNumber"
import TextSwap from "../components/TextSwap"
import { useCountdown } from "../hooks/useCountdown"

/* How long a right answer is shown, and the last one, in milliseconds */
const RIGHT_DELAY = 700
const END_DELAY = 1800
/* The clock turns red */
const LAST_SECONDS = 10

function getTitle(isCorrect, isAnswered, isTimeUp) {
  if (isTimeUp) return "Time's up! ⏰"
  if (!isAnswered) return "Fill in the missing word"
  return isCorrect ? "Correct! 😄" : "That's not correct! 😕"
}

function getOptionState(option, { selected, question }, isShown) {
  if (!isShown) return ""
  if (option === question.answer) return "correct"
  return option === selected ? "incorrect" : "disabled"
}

/* As many titles as possible before the time is up */
function Titles({ game }) {
  const { album, correctCount, question, round, selected, status } = game
  const [isTimeUp, setIsTimeUp] = useState(false)
  const isAnswered = selected !== null
  const isCorrect = isAnswered && selected === question.answer
  // It waits after a right answer, but not after a wrong one: that's the penalty
  const isRunning = status === "ready" && !isCorrect && !isTimeUp
  const left = useCountdown(TITLES_SECONDS, isRunning, () => setIsTimeUp(true))

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])

  const goOn = useEffectEvent(() =>
    isTimeUp ? game.finish() : game.nextRound()
  )
  useEffect(() => {
    if (!isAnswered && !isTimeUp) return
    const delay = isTimeUp
      ? END_DELAY
      : isCorrect
        ? RIGHT_DELAY
        : TITLES_PENALTY * 1000
    const timer = setTimeout(() => goOn(), delay)
    return () => clearTimeout(timer)
  }, [isAnswered, isCorrect, isTimeUp])

  return (
    <div className="quizz titles-game main-container">
      <div>
        <div className="top-bar">
          <ExitButton onClick={game.exit} />
          <div className="score-board">
            <span className="points">
              <strong>
                <RollingNumber>{String(correctCount)}</RollingNumber>
              </strong>{" "}
              {correctCount === 1 ? "title" : "titles"}
            </span>
          </div>
        </div>
        <header>
          <AlbumChip album={album} />
          <Clock
            left={left}
            total={TITLES_SECONDS}
            isWarning={left <= LAST_SECONDS || (isAnswered && !isCorrect)}
          />
        </header>
        {status !== "error" && (
          <div className="clue">
            {question ? (
              <BlankTitle
                key={round}
                question={question}
                isFilled={isAnswered || isTimeUp}
              />
            ) : (
              <ClueLoader mode="lyrics" />
            )}
          </div>
        )}
      </div>
      {status === "error" && (
        <ErrorMessage onRetry={game.retry}>
          We couldn't load the songs
        </ErrorMessage>
      )}
      {status === "ready" && (
        <div className="options-container">
          <h3 aria-live="polite">
            <TextSwap>{getTitle(isCorrect, isAnswered, isTimeUp)}</TextSwap>
          </h3>
          <div className="options">
            {question.options.map((option, i) => (
              <Option
                // The same buttons for every title, to go fast with the keyboard
                key={i}
                state={getOptionState(option, game, isAnswered || isTimeUp)}
                onClick={() => !isTimeUp && game.answer(option, 0)}
              >
                {option}
              </Option>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Titles
