import { useId } from "react"
import { MODES } from "../config"

/* Radio buttons, to change it with the arrow keys too */
function ModePicker({ value, onChange }) {
  // There may be another one behind a dialog
  const name = useId()

  return (
    <div className="mode-picker" role="radiogroup" aria-label="Guess by">
      {MODES.map(({ id, label }) => (
        <label key={id}>
          <input
            type="radio"
            name={name}
            className="visually-hidden"
            checked={id === value}
            onChange={() => onChange(id)}
          />
          <span>{label}</span>
        </label>
      ))}
    </div>
  )
}

export default ModePicker
