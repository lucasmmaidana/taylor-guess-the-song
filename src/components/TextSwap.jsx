import { useEffect, useLayoutEffect, useRef, useState } from "react"

const DURATION = 150

/* A text that leaves upwards when it changes, and the new one comes from below */
function TextSwap({ children: text }) {
  const [shown, setShown] = useState(text)
  const lastRef = useRef(text)
  const ref = useRef(null)
  const isLeaving = shown !== text

  useEffect(() => {
    if (!isLeaving) return
    const timer = setTimeout(() => setShown(text), DURATION)
    return () => clearTimeout(timer)
  }, [isLeaving, text])

  useLayoutEffect(() => {
    if (lastRef.current === shown) return
    lastRef.current = shown
    const { classList } = ref.current
    classList.add("is-enter-start")
    // So that the browser sees it below first
    void ref.current.offsetHeight
    classList.remove("is-enter-start")
  }, [shown])

  return (
    <>
      {/* Told at once */}
      <span className="visually-hidden">{text}</span>
      <span
        ref={ref}
        className={`t-text-swap ${isLeaving ? "is-exit" : ""}`}
        style={{ "--text-swap-dur": `${DURATION}ms` }}
        aria-hidden="true"
      >
        {shown}
      </span>
    </>
  )
}

export default TextSwap
