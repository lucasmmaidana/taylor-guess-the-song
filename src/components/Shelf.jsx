import { ALBUMS } from "../config"
import Cover from "./Cover"

/* Covers in each shelf */
const COLUMNS = 4

/* The albums that were guessed whole, as if they were records on a shelf. There
   is always a place left for the next one */
function Shelf({ albums, collection }) {
  const isFull = collection.length === ALBUMS.length
  const shelves = Math.ceil((collection.length + (isFull ? 0 : 1)) / COLUMNS)
  const places = Array.from(
    { length: shelves * COLUMNS },
    (_, i) => collection[i]
  )

  return (
    <section className="collection">
      <div className="challenges-title">
        <h3>Your shelf</h3>
        <span className="day-streak">
          {collection.length} / {ALBUMS.length}
        </span>
      </div>
      <div className="shelves">
        <ul className="shelf">
          {places.map((id, i) =>
            id ? (
              <li key={i}>
                {/* The covers may still be loading */}
                <Cover
                  key={albums.length}
                  className="shelf-cover"
                  src={albums.find((album) => album.id === id)?.coverUrl}
                  loading="lazy"
                />
                <span className="visually-hidden">
                  {ALBUMS.find((album) => album.id === id).name}
                </span>
              </li>
            ) : (
              <li key={i} aria-hidden="true">
                {i < ALBUMS.length && <div className="empty-place"></div>}
              </li>
            )
          )}
        </ul>
        {collection.length === 0 && (
          <p className="shelf-hint">Completed albums go here</p>
        )}
      </div>
    </section>
  )
}

export default Shelf
