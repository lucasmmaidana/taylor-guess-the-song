function ErrorMessage({ children, onRetry }) {
  return (
    <div role="alert">
      <h3>{children} 😕</h3>
      <button className="button-primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  )
}

export default ErrorMessage
