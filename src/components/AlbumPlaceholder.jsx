/* The name isn't visible: it reserves as many lines as the real card needs */
function AlbumPlaceholder({ name }) {
  return (
    <div className="album-placeholder" aria-hidden="true">
      <div className="image-container"></div>
      <h3 className="album--title">{name}</h3>
    </div>
  )
}

export default AlbumPlaceholder
