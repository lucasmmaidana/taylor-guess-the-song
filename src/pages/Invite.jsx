import AlbumChip from "../components/AlbumChip"
import ExitButton from "../components/ExitButton"
import { getModeLabel } from "../game/daily"
import { getRivalTotals } from "../game/duel"
import { formatPoints } from "../game/score"
import { getBaseCount } from "../game/surprises"

/* What is shown when the link of a duel is opened */
function Invite({ album, duel, onAccept, onExit }) {
  const { correctCount, score } = getRivalTotals(duel)
  const isExtreme = duel.albumId === "extreme"
  const isEras = duel.albumId === "eras"
  const count = getBaseCount(duel.albumId)

  return (
    <div className="over main-container">
      <div className="screen">
        <div>
          <ExitButton onClick={onExit} />
          <header>
            <AlbumChip album={album} />
          </header>
          <h1>You have a duel!</h1>
          <h2>
            {duel.survival
              ? "The same songs your friend got, until you miss one. Can you last longer?"
              : isEras
                ? "A song of each era, the same ones your friend got. Can you beat them?"
                : `The same ${count} songs your friend got${isExtreme ? ", starting with 1 second of each" : ""}. Can you beat them?`}
          </h2>
          <dl className="results">
            <div>
              <dt>Guess by</dt>
              <dd>{getModeLabel(duel.mode)}</dd>
            </div>
            <div>
              <dt>{duel.survival ? "Friend's streak" : `Friend's ${isEras ? "eras" : "songs"}`}</dt>
              <dd>
                {duel.survival
                  ? correctCount
                  : `${correctCount} / ${count}`}
              </dd>
            </div>
            <div>
              <dt>Friend's score</dt>
              <dd>{formatPoints(score)}</dd>
            </div>
          </dl>
        </div>
        <button className="button-primary" onClick={onAccept}>
          Accept the duel
        </button>
      </div>
    </div>
  )
}

export default Invite
