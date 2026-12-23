function RoundCounter({ current, total }) {
  const hasTotal = Number.isFinite(total)

  return (
    <div className={`round-counter ${hasTotal ? "" : "endless"}`}>
      <span className="actual">{current}</span>
      {hasTotal && <span className="total">{total}</span>}
    </div>
  )
}

export default RoundCounter
