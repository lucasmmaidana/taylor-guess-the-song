import { MODES } from "../config"

/* Radio buttons, to change it with the arrow keys too */
function ModePicker({ value, onChange }) {
  return (
    <div className="mode-picker" role="radiogroup" aria-label="Guess by">
      {MODES.map(({ id, label }) => (
        <label key={id}>
          <input
            type="radio"
            name="mode"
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
