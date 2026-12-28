import { TITLES_SECONDS } from "../config"
import {
  createCoversAlbum,
  createErasAlbum,
  createTitlesAlbum,
  createVersesAlbum,
} from "../game/allAlbums"
import { ERAS } from "../game/eras"
import { formatPoints, recordKey } from "../game/score"
import { createThemeAlbum, THEMES } from "../game/themes"
import Icon from "./Icon"
import StageLights from "./StageLights"

const ERAS_ALBUM = createErasAlbum([])
const COVERS = createCoversAlbum([])
const VERSES = createVersesAlbum([])
const TITLES = createTitlesAlbum([])

/* The games that don't fit with the challenges, or the albums would be out of view */
function MoreGames({
  mode,
  records,
  onEras,
  onCovers,
  onVerses,
  onTitles,
  onTheme,
}) {
  const getStatus = (mode, album, text) => {
    const record = records.scores[recordKey(mode, album)]
    return record ? `Best: ${formatPoints(record)} pts` : text
  }

  // It's about how many, not about points
  const titles = records.scores[recordKey("lyrics", TITLES)]

  return (
    <section className="more-games">
      <h3>More games</h3>
      <button className="eras-game" onClick={onEras}>
        <span className="stage" aria-hidden="true">
          <StageLights count={42} scale={0.65} />
        </span>
        <Icon name="eras" />
        <span>Eras Tour</span>
        <span className="status">
          {getStatus(mode, ERAS_ALBUM, `${ERAS.length} eras, one song each`)}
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
      <button onClick={onTitles}>
        <Icon name="titles" />
        <span>Fill the title</span>
        <span className="status">
          {titles
            ? `Best: ${titles} ${titles === 1 ? "title" : "titles"}`
            : `${TITLES_SECONDS} seconds, go!`}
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
