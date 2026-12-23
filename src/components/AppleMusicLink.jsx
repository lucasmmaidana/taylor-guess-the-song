function AppleMusicLink({ href, children = "Listen on Apple Music" }) {
  return (
    <a className="apple-music-link" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

export default AppleMusicLink
