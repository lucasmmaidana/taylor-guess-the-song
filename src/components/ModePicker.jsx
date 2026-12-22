import { MODES } from "../config"

function ModePicker({ value, onChange }) {
  return (
    <div className="mode-picker">
      {MODES.map(({ id, label }) => (
        <button
          key={id}
          aria-pressed={id === value}
          onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export default ModePicker
