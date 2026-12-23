import { useRef } from "react"
import { formatPoints } from "../game/score"
import Cover from "./Cover"
import Marks from "./Marks"

/* With `isChosen` the cover isn't in its place: it's the one of the dialog */
function AlbumCard({ album, isChosen, isCompleted, record, loading, onSelect }) {
  const coverRef = useRef(null)

  return (
    <button className="album-card" onClick={() => onSelect(album, coverRef.current)}>
      <div className={`image-container ${isChosen ? "chosen" : ""}`} ref={coverRef}>
        <Cover className="album-cover-shadow" src={album.thumbUrl} loading={loading} />
        <Cover className="album-cover" src={album.coverUrl} loading={loading} />
        {isCompleted && (
          <span className="completed">
            <Marks answers={[{ isCorrect: true }]} label="Completed" />
          </span>
        )}
        {record && (
          <span
            className="record"
            role="img"
            aria-label={`Best score: ${formatPoints(record)}`}
          >
            {formatPoints(record)}
          </span>
        )}
      </div>
      <div className="album--info">
        <h3 className="album--title">{album.name}</h3>
      </div>
    </button>
  )
}

export default AlbumCard
