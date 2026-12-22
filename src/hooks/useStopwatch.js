import { useCallback, useRef } from "react"

/* Tells how long ago it was started. Only the first start of each question
   counts */
export function useStopwatch(question) {
  const startRef = useRef({ question: null, time: 0 })

  const start = useCallback(() => {
    if (startRef.current.question === question) return
    startRef.current = { question, time: performance.now() }
  }, [question])

  // 0 if there was nothing to read or listen to yet
  const getSeconds = () =>
    startRef.current.question === question
      ? (performance.now() - startRef.current.time) / 1000
      : 0

  return { start, getSeconds }
}
