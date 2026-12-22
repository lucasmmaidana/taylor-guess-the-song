import { ALBUMS, ARTIST } from "../config"
import AlbumCard from "../components/AlbumCard"
import AlbumPlaceholder from "../components/AlbumPlaceholder"
import ErrorMessage from "../components/ErrorMessage"
import ModePicker from "../components/ModePicker"
import { recordKey } from "../game/score"

function Home({
  albums,
  status,
  retry,
  mode,
  records,
  onModeChange,
  onSelect,
}) {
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
              ? ALBUMS.map(({ id, name }) => (
                  <AlbumPlaceholder key={id} name={name} />
                ))
              : albums.map((album) => (
                  <AlbumCard
                    key={album.id}
                    album={album}
                    record={records.scores[recordKey(mode, album)]}
                    onSelect={onSelect}
                  />
                ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default Home
