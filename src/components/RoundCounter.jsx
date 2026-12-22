function RoundCounter({ current, total }) {
  return (
    <div className="round-counter">
      <span className="actual">{current}</span>
      <span className="total">{total}</span>
    </div>
  )
}

export default RoundCounter
