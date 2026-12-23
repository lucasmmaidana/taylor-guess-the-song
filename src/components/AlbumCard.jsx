import { formatPoints } from "../game/score"
import Cover from "./Cover"
import Marks from "./Marks"

function AlbumCard({ album, isCompleted, record, loading, onSelect }) {
  return (
    <button className="album-card" onClick={() => onSelect(album)}>
      <div className="image-container">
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
