import { useState } from "react"
import { shareText } from "../share/share"

const LABELS = { copied: "Copied!", failed: "Couldn't copy it" }

/* Shares the text with another app, or copies it where there is no menu */
function ShareTextButton({ className, text, children }) {
  const [outcome, setOutcome] = useState(null)

  return (
    <button
      className={className}
      onClick={async () => setOutcome(await shareText(text))}
    >
      <span aria-live="polite">{LABELS[outcome] ?? children}</span>
    </button>
  )
}

export default ShareTextButton
