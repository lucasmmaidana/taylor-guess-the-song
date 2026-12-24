import { ERA_COLORS } from "../game/eras"

const GROUPS = 3

/* The bracelets of the crowd, always in the same places: more of them near the
   floor. The golden ratio spreads them without a pattern */
const getLight = (_, i) => ({
  x: ((i * 0.618034) % 1) * 100,
  y: 100 - 88 * ((i * 0.754878) % 1) ** 1.7,
  radius: 1.5 + ((i * 7) % 5) * 0.45,
  color: ERA_COLORS[i % ERA_COLORS.length],
})

/* A stadium at night: the bracelets of the crowd twinkle, and there is a
   spotlight. `scale` is the size of the lights */
function StageLights({ count, scale = 1 }) {
  const lights = Array.from({ length: count }, getLight)

  return (
    <>
      {Array.from({ length: GROUPS }, (_, group) => (
        <svg key={group} className="crowd">
          {lights
            .filter((_, i) => i % GROUPS === group)
            .map(({ x, y, radius, color }) => (
              <g key={x} fill={color}>
                <circle cx={`${x}%`} cy={`${y}%`} r={radius * scale * 3} opacity="0.25" />
                <circle cx={`${x}%`} cy={`${y}%`} r={radius * scale} />
              </g>
            ))}
        </svg>
      ))}
      <span className="spotlight"></span>
    </>
  )
}

export default StageLights
