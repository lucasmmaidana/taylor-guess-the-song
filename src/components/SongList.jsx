import { ARTIST_URL } from "../game/appleMusic"
import AppleMusicBadge from "./AppleMusicBadge"
import Marks from "./Marks"

/* The songs of a game, to listen to them whole */
function SongList({ album, answers }) {
  // The ones of a challenge that was saved before don't have the link
  const songs = answers.filter(({ url }) => url)
  if (songs.length === 0) return null

  return (
    <section className="song-list">
      <h3>Songs you played</h3>
      <ul>
        {songs.map(({ url, title, isCorrect }) => (
          <li key={url}>
            <Marks answers={[{ isCorrect }]} />
            <a href={url} target="_blank" rel="noreferrer">
              {title}
            </a>
          </li>
        ))}
      </ul>
      <AppleMusicBadge href={album.url ?? ARTIST_URL} />
    </section>
  )
}

export default SongList
