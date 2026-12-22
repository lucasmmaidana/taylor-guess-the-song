import { ALBUM_IDS, ARTIST } from "../config"
import AlbumCard from "../components/AlbumCard"
import ErrorMessage from "../components/ErrorMessage"
import ModePicker from "../components/ModePicker"

function Home({ albums, status, retry, mode, onModeChange, onSelect }) {
  return (
    <div className="home main-container">
      <header>
        <h1>
          How well do you know <br />
          <mark>{ARTIST}</mark>’s songs?
        </h1>
        <h2>Let's find out!</h2>
      </header>
      <main>
        <h3>Guess by</h3>
        <ModePicker value={mode} onChange={onModeChange} />
        <h3>Choose your favorite album</h3>
        {status === "error" ? (
          <ErrorMessage onRetry={retry}>We couldn't load the albums</ErrorMessage>
        ) : (
          <div className="albums-list">
            {status === "loading"
              ? ALBUM_IDS.map((id) => (
                  <div key={id} className="album-placeholder"></div>
                ))
              : albums.map((album) => (
                  <AlbumCard key={album.id} album={album} onSelect={onSelect} />
                ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default Home
