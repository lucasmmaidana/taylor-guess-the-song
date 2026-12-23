import { useEffect, useRef, useState } from "react"
import { shareFile } from "../share/share"
import { createStoryImage } from "../share/storyImage"

const LABELS = { saved: "Image saved!", failed: "Couldn't create it" }

/* Shares a result as a picture for a story, or saves it where there is no menu */
function ShareImageButton({ className, story, children }) {
  const [outcome, setOutcome] = useState(null)
  const imageRef = useRef(null)
  // A text, so that the same story doesn't make the picture again
  const content = JSON.stringify(story)

  // Made in advance: browsers only open the menu right after a tap
  useEffect(() => {
    imageRef.current = createStoryImage({
      ...JSON.parse(content),
      url: window.location.origin,
    }).catch((error) => console.error(error))
  }, [content])

  async function share() {
    const image = await imageRef.current
    setOutcome(image ? await shareFile(image) : "failed")
  }

  return (
    <button className={className} onClick={share}>
      <span aria-live="polite">{LABELS[outcome] ?? children}</span>
    </button>
  )
}

export default ShareImageButton
