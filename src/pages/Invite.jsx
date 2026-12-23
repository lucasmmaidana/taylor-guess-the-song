import { ROUNDS } from "../config"
import AlbumChip from "../components/AlbumChip"
import ExitButton from "../components/ExitButton"
import { getModeLabel } from "../game/daily"
import { formatPoints, summarize } from "../game/score"

/* What is shown when the link of a duel is opened */
function Invite({ album, duel, onAccept, onExit }) {
  const { correctCount, score } = summarize(duel.rival)

  return (
    <div className="over main-container">
      <div className="screen">
        <div>
          <ExitButton onClick={onExit} />
          <header>
            <AlbumChip album={album} />
          </header>
          <h1>You have a duel!</h1>
          <h2>The same {ROUNDS} songs your friend got. Can you beat them?</h2>
          <dl className="results">
            <div>
              <dt>Guess by</dt>
              <dd>{getModeLabel(duel.mode)}</dd>
            </div>
            <div>
              <dt>Friend's songs</dt>
              <dd>
                {correctCount} / {ROUNDS}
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
