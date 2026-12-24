import { useEffect } from "react"
import StageLights from "./StageLights"

const NIGHT = "#1a1040"

/* The lights go down, there is a spotlight, and the bracelets of the crowd
   twinkle. It stays there to turn the lights on again little by little */
function SurpriseStage({ isOn }) {
  /* The bar of the browser goes dark too */
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]')
    if (!isOn || !meta) return
    const color = meta.content
    meta.content = NIGHT
    return () => {
      meta.content = color
    }
  }, [isOn])

  return (
    <div
      className={`stage surprise-stage ${isOn ? "on" : ""}`}
      aria-hidden="true"
    >
      <StageLights count={90} />
    </div>
  )
}

export default SurpriseStage
