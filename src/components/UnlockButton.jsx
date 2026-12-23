import { MAX_UNLOCKS, UNLOCK_COST, UNLOCK_SECONDS } from "../config"
import { getExtremeMaximum } from "../game/score"

/* Gives more seconds of the song, for fewer points. It stays there, disabled,
   when there are no more, so that nothing moves */
function UnlockButton({ unlocks, disabled, onUnlock }) {
  const isOver = unlocks === MAX_UNLOCKS

  return (
    <button
      className="unlock-button"
      disabled={disabled || isOver}
      onClick={onUnlock}
    >
      <span>{isOver ? "All unlocked" : `+${UNLOCK_SECONDS} seconds`}</span>
      <span className="status">
        {isOver ? `Up to ${getExtremeMaximum(unlocks)} pts` : `−${UNLOCK_COST} pts`}
      </span>
    </button>
  )
}

export default UnlockButton
