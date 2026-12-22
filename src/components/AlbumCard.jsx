import Cover from "./Cover"

function AlbumCard({ album, onSelect }) {
  return (
    <button className="album-card" onClick={() => onSelect(album)}>
      <div className="image-container">
        <Cover className="album-cover-shadow" src={album.thumbUrl} />
        <Cover className="album-cover" src={album.coverUrl} />
      </div>
      <div className="album--info">
        <h3 className="album--title">{album.name}</h3>
      </div>
    </button>
  )
}

export default AlbumCard
