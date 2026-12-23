import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react"
import {
  EXTREME_SECONDS,
  MAX_UNLOCKS,
  NEXT_SONG_SECONDS,
  UNLOCK_SECONDS,
} from "../config"
import AlbumOption from "../components/AlbumOption"
import AlbumChip from "../components/AlbumChip"
import AppleMusicBadge from "../components/AppleMusicBadge"
import Clue from "../components/Clue"
import EraRow from "../components/EraRow"
import ErrorMessage from "../components/ErrorMessage"
import ExitButton from "../components/ExitButton"
import Option from "../components/Option"
import RoundCounter from "../components/RoundCounter"
import ScoreBoard from "../components/ScoreBoard"
import UnlockButton from "../components/UnlockButton"
import Confetti from "../components/Confetti"
import SurpriseBanner from "../components/SurpriseBanner"
import SurpriseStage from "../components/SurpriseStage"
import TextSwap from "../components/TextSwap"
import { ARTIST_URL } from "../game/appleMusic"
import { ERAS, getCurrentEra } from "../game/eras"
import { isLastRound } from "../game/reducer"
import { getInstrument, isSurprise } from "../game/surprises"
import { formatPoints } from "../game/score"
import { useStopwatch } from "../hooks/useStopwatch"

/* The surprise songs of the Eras Tour come between two eras, without a number.
   How many songs there are would tell if there is any left */
function getCounter({ kind, round, rounds, surprises }, isSurpriseSong) {
  if (kind !== "eras") return { current: round, total: rounds }
  if (isSurpriseSong) return { current: "★", total: Infinity }
  const before = surprises.filter((i) => i < round - 1).length
  return { current: round - before, total: ERAS.length }
}

/* What has to be chosen */
const TASKS = {
  covers: "Guess the album",
  verses: "Finish the lyric",
}

function getTitle({ kind, selected, question, points }, isBlocked) {
  if (isBlocked) return "Listen to the song"
  if (selected === null) return TASKS[kind] ?? "Guess the song"
  return selected === question.answer
    ? `Correct! +${formatPoints(points)} 😄`
    : "That's not correct! 😕"
}

function getOptionState(option, { selected, question }, isBlocked) {
  if (isBlocked) return "blocked"
  if (selected === null) return ""
  if (option === question.answer) return "correct"
  return option === selected ? "incorrect" : "disabled"
}

const getExtremeSeconds = (unlocks) =>
  EXTREME_SECONDS + UNLOCK_SECONDS * unlocks

function Quiz({ game, albums }) {
  const { album, answers, kind, mode, question, round, selected, status, unlocks } = game
  const isExtreme = kind === "extreme"
  const isSurpriseSong = isSurprise(game)
  // The one of a surprise song isn't told
  const era =
    kind === "eras" && !isSurpriseSong ? getCurrentEra(question, answers) : null
  // Its cover may still be loading
  const eraAlbum = era && (albums.find(({ id }) => id === era.id) ?? era)
  const isAnswered = selected !== null
  const stopwatch = useStopwatch(question)
  // The question whose song has already sounded, or never will
  const [heardQuestion, setHeardQuestion] = useState(null)
  const isBlocked =
    mode === "audio" && !isAnswered && heardQuestion !== question
  const bottomRef = useRef(null)
  const nextRef = useRef(null)

  const { start } = stopwatch
  const handleStart = useCallback(() => {
    start()
    setHeardQuestion(question)
  }, [start, question])

  /* Each round starts from its clue */
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [round])

  /* The button fills up in the meantime */
  const goNext = useEffectEvent(() => game.nextRound())
  useEffect(() => {
    if (!isAnswered) return
    const timer = setTimeout(() => goNext(), NEXT_SONG_SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [isAnswered])

  /* Reveal the "Next song" button on small screens, and focus it: the option
     that had the focus is now disabled */
  useEffect(() => {
    if (!isAnswered) return
    nextRef.current.focus({ preventScroll: true })
    bottomRef.current.scrollIntoView()
  }, [isAnswered])

  return (
    <div
      className={`quizz main-container ${era ? "with-record" : ""} ${isSurpriseSong ? "surprise" : ""}`}
    >
      {game.surprises.length > 0 && <SurpriseStage isOn={isSurpriseSong} />}
      {isSurpriseSong && isAnswered && selected === question.answer && (
        <Confetti />
      )}
      {eraAlbum?.thumbUrl && (
        <img
          className="backdrop"
          key={era.id}
          src={eraAlbum.thumbUrl}
          alt=""
        />
      )}
      <div>
        <div className="top-bar">
          <ExitButton onClick={game.exit} />
          <ScoreBoard score={game.score} streak={game.streak} />
        </div>
        <header>
          <AlbumChip album={eraAlbum ?? album} key={era?.id} />
          <RoundCounter {...getCounter(game, isSurpriseSong)} />
        </header>
        {isSurpriseSong && (
          <SurpriseBanner key={round} instrument={getInstrument(game)} />
        )}
        {era && <EraRow albums={albums} answers={answers} current={era} />}
        {status !== "error" && (
          <Clue
            mode={mode}
            clue={question?.clue}
            player={{
              cover: eraAlbum?.coverUrl,
              ...(isExtreme && {
                clipSeconds: getExtremeSeconds(unlocks),
                maxSeconds: getExtremeSeconds(MAX_UNLOCKS),
              }),
            }}
            onStart={handleStart}
            onUnavailable={() => setHeardQuestion(question)}
          >
            {isExtreme && (
              <UnlockButton
                unlocks={unlocks}
                disabled={isAnswered || isBlocked}
                onUnlock={game.unlock}
              />
            )}
          </Clue>
        )}
        <div className="credit">
          {mode === "audio" && <span>Provided courtesy of iTunes</span>}
          <AppleMusicBadge
            // Not the song until it's answered
            href={(isAnswered ? question.url : album.url) ?? ARTIST_URL}
          />
        </div>
      </div>
      {status === "error" && (
        <ErrorMessage onRetry={game.retry}>
          We couldn't load the song
        </ErrorMessage>
      )}
      {status === "ready" && (
        <div className="options-container" key={round}>
          <h3 aria-live="polite">
            <TextSwap>{getTitle(game, isBlocked)}</TextSwap>
          </h3>
          <div className={`options ${kind}`}>
            {question.options.map((option) => (
              <Option
                key={option}
                state={getOptionState(option, game, isBlocked)}
                disabled={isAnswered || isBlocked}
                onClick={() => game.answer(option, stopwatch.getSeconds())}
              >
                {kind === "covers" ? (
                  <AlbumOption name={option} albums={albums} />
                ) : (
                  option
                )}
              </Option>
            ))}
            <div
              className={`next-song-container ${isAnswered ? "expanded" : ""}`}
            >
              <button
                ref={nextRef}
                className="button-primary"
                style={{ "--fill-duration": `${NEXT_SONG_SECONDS}s` }}
                onClick={game.nextRound}
              >
                {isLastRound(game) ? "See the result" : "Next song"}
              </button>
            </div>
            <div ref={bottomRef}></div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Quiz
