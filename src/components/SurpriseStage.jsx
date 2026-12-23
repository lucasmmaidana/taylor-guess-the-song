import { useEffect } from "react"
import { ERA_COLORS } from "../game/eras"

const LIGHTS = 90
const GROUPS = 3
const NIGHT = "#1a1040"

/* The bracelets of the crowd, always in the same places: more of them near the
   floor. The golden ratio spreads them without a pattern */
const lights = Array.from({ length: LIGHTS }, (_, i) => ({
  x: ((i * 0.618034) % 1) * 100,
  y: 100 - 88 * ((i * 0.754878) % 1) ** 1.7,
  radius: 1.5 + ((i * 7) % 5) * 0.45,
  color: ERA_COLORS[i % ERA_COLORS.length],
}))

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
    <div className={`surprise-stage ${isOn ? "on" : ""}`} aria-hidden="true">
      {Array.from({ length: GROUPS }, (_, group) => (
        <svg key={group} className="crowd">
          {lights
            .filter((_, i) => i % GROUPS === group)
            .map(({ x, y, radius, color }) => (
              <g key={x} fill={color}>
                <circle cx={`${x}%`} cy={`${y}%`} r={radius * 3} opacity="0.25" />
                <circle cx={`${x}%`} cy={`${y}%`} r={radius} />
              </g>
            ))}
        </svg>
      ))}
      <div className="spotlight"></div>
    </div>
  )
}

export default SurpriseStage
