import { CROSS, TICK } from "./icons"

function Icon({ path }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path fillRule="evenodd" d={path} clipRule="evenodd" />
    </svg>
  )
}

/* `state` is "correct", "incorrect", "disabled", "blocked" (for now)
   or empty */
function Option({ children, state, disabled, onClick }) {
  return (
    <button className={`option ${state}`} disabled={disabled} onClick={onClick}>
      {children}
      {state === "incorrect" && <Icon path={CROSS} />}
      {state === "correct" && <Icon path={TICK} />}
    </button>
  )
}

export default Option
