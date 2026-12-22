import Cover from "./Cover"

function AlbumChip({ album }) {
  return (
    <div className="album-chip">
      <Cover className="album-thumbnail" src={album.thumbUrl} />
      <h3 className="album--title" title={album.name}>{album.name}</h3>
    </div>
  )
}

export default AlbumChip
