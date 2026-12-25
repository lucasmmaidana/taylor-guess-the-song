import { useEffect, useEffectEvent } from "react"

/* The back button of the phone leaves the page unless the history has something
   to go back to, so there is an entry for each screen that is open over the home
   page. They all have the same address: only `state.depth` changes */
const screens = [] // What closes each one, the last one is on top
let isMoving = false
let isLeavingDuel = false

const getDepth = () => history.state?.depth ?? 0

/* Makes the history as deep as the screens that are open */
function sync() {
  // It will be done on arrival
  if (isMoving) return
  const depth = getDepth()
  if (depth > screens.length) {
    // One was closed with its own button
    isMoving = true
    history.go(screens.length - depth)
    return
  }
  for (let next = depth + 1; next <= screens.length; next++) {
    history.pushState({ depth: next }, "")
  }
  if (isLeavingDuel && screens.length === 0) {
    isLeavingDuel = false
    history.replaceState(null, "", "/")
  }
}

/* Once for all the screens that open and close together, as one takes the place of
   another */
const requestSync = () => queueMicrotask(sync)

function onPopState() {
  const wasMoving = isMoving
  isMoving = false
  if (!wasMoving && getDepth() < screens.length) {
    // It syncs once it's closed, that may take an animation
    screens.at(-1)()
    return
  }
  // It also may have gone forward, where there is nothing anymore
  requestSync()
}

/* For the whole app */
export function useHistory() {
  useEffect(() => {
    window.addEventListener("popstate", onPopState)
    // The page may have been reloaded with some screen open
    requestSync()
    return () => window.removeEventListener("popstate", onPopState)
  }, [])
}

/* For a screen, while it's open: `onBack` closes it */
export function useBack(isOpen, onBack) {
  const goBack = useEffectEvent(onBack)

  useEffect(() => {
    if (!isOpen) return
    const close = () => goBack()
    screens.push(close)
    requestSync()
    return () => {
      screens.splice(screens.indexOf(close), 1)
      requestSync()
    }
  }, [isOpen])
}

/* So that reloading the page doesn't go back to the duel */
export function leaveDuel() {
  isLeavingDuel = true
  requestSync()
}
