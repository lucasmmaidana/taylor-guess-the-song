import { useEffect, useRef, useState } from "react"
import { getShareText } from "../game/daily"
import { copyText, shareFile } from "../share/share"
import { createStoryImage } from "../share/storyImage"

const SHARE = "Share result"
const COPY = "Copy as text"

/* Shares a daily challenge, as a picture for a story or as a text */
function ShareResult({ date, mode, answers, dayStreak }) {
  const [shareLabel, setShareLabel] = useState(SHARE)
  const [copyLabel, setCopyLabel] = useState(COPY)
  const imageRef = useRef(null)
  const url = window.location.origin

  // Made in advance: browsers only open the menu right after a tap
  useEffect(() => {
    imageRef.current = createStoryImage({
      date,
      mode,
      answers,
      dayStreak,
      url,
    }).catch((error) => console.error(error))
  }, [date, mode, answers, dayStreak, url])

  async function share() {
    const image = await imageRef.current
    if (!image) return setShareLabel("Couldn't create it")
    const outcome = await shareFile(image)
    setShareLabel(outcome === "saved" ? "Image saved!" : SHARE)
  }

  async function copy() {
    const isCopied = await copyText(getShareText({ date, mode, answers, url }))
    setCopyLabel(isCopied ? "Copied!" : "Couldn't copy it")
  }

  return (
    <div className="share-result">
      <button className="button-primary" onClick={share}>
        <span aria-live="polite">{shareLabel}</span>
      </button>
      <button className="button-text" onClick={copy}>
        <span aria-live="polite">{copyLabel}</span>
      </button>
    </div>
  )
}

export default ShareResult
