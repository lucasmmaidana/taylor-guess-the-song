function AlbumChip({ album }) {
  return (
    <div className="album-chip">
      <img
        className="album-thumbnail"
        src={album.thumbUrl}
        alt={`${album.name} cover`}
      />
      <h3 className="album--title">{album.name}</h3>
    </div>
  )
}

export default AlbumChip
