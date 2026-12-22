import { ROUNDS } from "../config"
import AlbumChip from "../components/AlbumChip"
import ExitButton from "../components/ExitButton"
import { formatPoints, recordKey } from "../game/score"

function Over({ game }) {
  const { album, correctCount, exit, isNewRecord, mode, records, score } = game
  const record = records.scores[recordKey(mode, album)] ?? 0

  return (
    <div className="over main-container">
      <div>
        <ExitButton onClick={exit} />
        <header>
          <AlbumChip album={album} />
        </header>
        <h1>
          {correctCount < ROUNDS / 2 ? "Maybe try again?" : "You did great!"}
        </h1>
        <h2>
          You guessed{" "}
          <mark>
            {correctCount} / {ROUNDS}
          </mark>{" "}
          songs.
        </h2>
        <dl className="results">
          <div>
            <dt>Score</dt>
            <dd>{formatPoints(score)}</dd>
          </div>
          <div>
            <dt>{isNewRecord ? "New record! 🎉" : "Album record"}</dt>
            <dd>{formatPoints(record)}</dd>
          </div>
          <div>
            <dt>Best streak</dt>
            <dd>{records.bestStreak}</dd>
          </div>
        </dl>
      </div>
      <button className="button-primary" onClick={exit}>
        Start again
      </button>
    </div>
  )
}

export default Over
