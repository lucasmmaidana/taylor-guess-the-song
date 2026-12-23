import {
  createCoversAlbum,
  createErasAlbum,
  createVersesAlbum,
} from "../game/allAlbums"
import { ERAS } from "../game/eras"
import { formatPoints, recordKey } from "../game/score"
import { createThemeAlbum, THEMES } from "../game/themes"
import Cover from "./Cover"
import Icon from "./Icon"

const ERAS_ALBUM = createErasAlbum([])
const COVERS = createCoversAlbum([])
const VERSES = createVersesAlbum([])

/* The games that don't fit with the challenges, or the albums would be out of view */
function MoreGames({
  albums,
  mode,
  records,
  onEras,
  onCovers,
  onVerses,
  onTheme,
}) {
  const getStatus = (mode, album, text) => {
    const record = records.scores[recordKey(mode, album)]
    return record ? `Best: ${formatPoints(record)} pts` : text
  }

  return (
    <section className="more-games">
      <h3>More games</h3>
      <button className="eras-game" onClick={onEras}>
        <Icon name="eras" />
        <span>Eras Tour</span>
        <span className="status">
          {getStatus(mode, ERAS_ALBUM, `${ERAS.length} eras, one song each`)}
        </span>
        <span className="era-row">
          {ERAS.map(({ id }) => (
            <Cover
              // The covers may still be loading
              key={`${id}-${albums.length}`}
              className="era-cover"
              src={albums.find((album) => album.id === id)?.thumbUrl}
              loading="lazy"
            />
          ))}
        </span>
      </button>
      <button onClick={onCovers}>
        <Icon name="covers" />
        <span>Guess the album</span>
        <span className="status">
          {getStatus("audio", COVERS, "Listen and pick its cover")}
        </span>
      </button>
      <button onClick={onVerses}>
        <Icon name="verses" />
        <span>Finish the lyric</span>
        <span className="status">
          {getStatus("lyrics", VERSES, "Pick the line that follows")}
        </span>
      </button>
      {THEMES.map((theme) => (
        <button key={theme.id} onClick={() => onTheme(theme)}>
          <Icon name={theme.id} />
          <span>{theme.name}</span>
          <span className="status">
            {getStatus(mode, createThemeAlbum(theme, []), theme.description)}
          </span>
        </button>
      ))}
    </section>
  )
}

export default MoreGames
