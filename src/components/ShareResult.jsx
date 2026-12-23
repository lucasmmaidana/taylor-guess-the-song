import { useState } from "react"
import { getShareText } from "../game/daily"
import { copyText } from "../share/share"
import { getDailyStory } from "../share/story"
import ShareImageButton from "./ShareImageButton"

const COPY = "Copy as text"

/* Shares a daily challenge, as a picture for a story or as a text */
function ShareResult({ date, mode, answers, dayStreak }) {
  const [copyLabel, setCopyLabel] = useState(COPY)
  const url = window.location.origin

  async function copy() {
    const isCopied = await copyText(getShareText({ date, mode, answers, url }))
    setCopyLabel(isCopied ? "Copied!" : "Couldn't copy it")
  }

  return (
    <div className="share-result">
      <ShareImageButton
        className="button-primary"
        story={getDailyStory({ date, mode, answers, dayStreak })}
      >
        Share result
      </ShareImageButton>
      <button className="button-text" onClick={copy}>
        <span aria-live="polite">{copyLabel}</span>
      </button>
    </div>
  )
}

export default ShareResult
