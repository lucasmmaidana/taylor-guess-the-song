import { useState } from "react"

const isDigit = (character) => /\d/.test(character)

/* The first ones that both numbers share stay still */
function countSame(number, previous) {
  if (number.length !== previous.length) return 0
  const first = [...number].findIndex((digit, i) => digit !== previous[i])
  return first === -1 ? number.length : first
}

/* A number whose digits pop in when they change */
function RollingNumber({ children: number }) {
  const [{ current, previous }, setNumbers] = useState({
    current: number,
    // It starts still: there was no change to show yet
    previous: number,
  })
  if (number !== current) setNumbers({ current: number, previous: current })

  const same = countSame(current, previous)
  return (
    <>
      <span className="visually-hidden">{number}</span>
      <span
        // Another one each time, so that the animation starts again
        key={current}
        className="t-digit-group is-animating"
        aria-hidden="true"
      >
        {[...current].map((digit, i) => {
          if (i < same || !isDigit(digit)) {
            return (
              <span key={i} className="t-digit" data-same="">
                {digit}
              </span>
            )
          }
          const fromEnd = current.length - 1 - i
          // The one that was in the same place, from the right
          const old = previous.at(-1 - fromEnd) ?? ""
          return (
            <span
              key={i}
              className="t-digit-slot"
              data-stagger={fromEnd < 2 ? 2 - fromEnd : undefined}
            >
              {isDigit(old) && <span className="t-digit-old">{old}</span>}
              <span className="t-digit">{digit}</span>
            </span>
          )
        })}
      </span>
    </>
  )
}

export default RollingNumber
