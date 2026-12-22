import { useState } from "react"

/* The phone's own menu if there is one, otherwise the clipboard */
async function share(text) {
  if (navigator.share) {
    try {
      await navigator.share({ text })
      return "Share result"
    } catch (error) {
      if (error.name === "AbortError") return "Share result"
    }
  }
  try {
    await navigator.clipboard.writeText(text)
    return "Copied!"
  } catch {
    return "Couldn't copy it"
  }
}

function ShareButton({ text }) {
  const [label, setLabel] = useState("Share result")

  return (
    <button
      className="button-primary share-button"
      onClick={async () => setLabel(await share(text))}
    >
      <span aria-live="polite">{label}</span>
    </button>
  )
}

export default ShareButton
