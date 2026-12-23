import { useState } from "react"

/* A number whose digits roll in when they change. The ones that stay the same
   don't move, so it can be read all the time */
function RollingNumber({ children }) {
  const [first] = useState(children)
  // It starts still: there was no change to show yet
  const className = children === first ? "digit" : "digit rolling"

  return (
    <>
      <span className="visually-hidden">{children}</span>
      <span aria-hidden="true">
        {[...children].map((digit, i) => (
          <span
            // By its place from the right: another digit there is a new element
            key={`${children.length - i}:${digit}`}
            className={className}
            style={{ "--i": i }}
          >
            {digit}
          </span>
        ))}
      </span>
    </>
  )
}

export default RollingNumber
