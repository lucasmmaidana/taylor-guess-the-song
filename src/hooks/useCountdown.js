import { useEffect, useEffectEvent, useRef, useState } from "react"

const TICK = 100

/* The seconds that are left, that only go down while it's running. `onEnd` is
   called when there are none */
export function useCountdown(seconds, isRunning, onEnd) {
  const [left, setLeft] = useState(seconds)
  // The exact time, as it may stop between two seconds
  const exactRef = useRef(seconds * 1000)
  const end = useEffectEvent(onEnd)

  useEffect(() => {
    if (!isRunning) return
    const start = performance.now()
    const total = exactRef.current
    const getExact = () => Math.max(total - (performance.now() - start), 0)
    const timer = setInterval(() => {
      const exact = getExact()
      setLeft(Math.ceil(exact / 1000))
      if (exact > 0) return
      clearInterval(timer)
      end()
    }, TICK)
    return () => {
      clearInterval(timer)
      exactRef.current = getExact()
    }
  }, [isRunning])

  return left
}
