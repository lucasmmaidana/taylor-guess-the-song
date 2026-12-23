import AppleMusicLink from "./AppleMusicLink"

/* The songs of a game, to listen to them whole */
function SongList({ answers }) {
  // The ones of a challenge that was saved before don't have the link
  const songs = answers.filter(({ url }) => url)
  if (songs.length === 0) return null

  return (
    <section className="song-list">
      <h3>Listen on Apple Music</h3>
      <ul>
        {songs.map(({ url, title, isCorrect }) => (
          <li key={url}>
            <span aria-label={isCorrect ? "Correct" : "Incorrect"} role="img">
              {isCorrect ? "✅" : "❌"}
            </span>
            <AppleMusicLink href={url}>{title}</AppleMusicLink>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default SongList
