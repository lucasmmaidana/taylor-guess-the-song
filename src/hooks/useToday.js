import { useSyncExternalStore } from "react"
import { getToday } from "../game/daily"

/* The game may have been open since yesterday */
function subscribe(onChange) {
  document.addEventListener("visibilitychange", onChange)
  return () => document.removeEventListener("visibilitychange", onChange)
}

/* The page is also rendered when it's built, days before it's opened */
const getUnknown = () => null

export default function useToday() {
  return useSyncExternalStore(subscribe, () => getToday(), getUnknown)
}
