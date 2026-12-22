import { ROUNDS } from "../config"
import AlbumChip from "../components/AlbumChip"
import ExitButton from "../components/ExitButton"

function Over({ game }) {
  const { album, correctCount, exit } = game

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
      </div>
      <button className="button-primary" onClick={exit}>
        Start again
      </button>
    </div>
  )
}

export default Over
