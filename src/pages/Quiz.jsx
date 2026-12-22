import { useEffect, useRef } from "react"
import { ROUNDS } from "../config"
import AlbumChip from "../components/AlbumChip"
import Clue from "../components/Clue"
import ErrorMessage from "../components/ErrorMessage"
import ExitButton from "../components/ExitButton"
import Option from "../components/Option"
import RoundCounter from "../components/RoundCounter"

function getTitle({ selected, question }) {
  if (selected === null) return "Guess the song"
  return selected === question.answer
    ? "Correct! 😄"
    : "That's not correct! 😕"
}

function getOptionState(option, { selected, question }) {
  if (selected === null) return ""
  if (option === question.answer) return "correct"
  return option === selected ? "incorrect" : "disabled"
}

function Quiz({ game }) {
  const { album, mode, question, round, selected, status } = game
  const isAnswered = selected !== null
  const bottomRef = useRef(null)

  /* Reveal the "Next song" button on small screens, once it starts expanding */
  useEffect(() => {
    if (!isAnswered) return
    const timer = setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, 150)
    return () => clearTimeout(timer)
  }, [isAnswered])

  return (
    <div className="quizz main-container">
      <div>
        <ExitButton onClick={game.exit} />
        <header>
          <AlbumChip album={album} />
          <RoundCounter current={round} total={ROUNDS} />
        </header>
        {status !== "error" && <Clue mode={mode} clue={question?.clue} />}
      </div>
      {status === "error" && (
        <ErrorMessage onRetry={game.retry}>
          We couldn't load the song
        </ErrorMessage>
      )}
      {status === "ready" && (
        <div className="options-container" key={round}>
          <h3 aria-live="polite">{getTitle(game)}</h3>
          <div className="options">
            {question.options.map((option) => (
              <Option
                key={option}
                state={getOptionState(option, game)}
                disabled={isAnswered}
                onClick={() => game.answer(option)}
              >
                {option}
              </Option>
            ))}
            <div
              className={`next-song-container ${isAnswered ? "expanded" : ""}`}
            >
              {isAnswered && (
                <button className="button-primary" onClick={game.nextRound}>
                  Next song
                </button>
              )}
            </div>
            <div ref={bottomRef}></div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Quiz
