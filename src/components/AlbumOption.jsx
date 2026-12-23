import { ALBUMS } from "../config"
import Cover from "./Cover"

/* An album to choose, by its name in the config */
function AlbumOption({ name, albums }) {
  const { id } = ALBUMS.find((album) => album.name === name)

  return (
    <>
      <Cover
        // It may still be loading
        key={albums.length}
        className="option-cover"
        src={albums.find((album) => album.id === id)?.coverUrl}
      />
      <span>{name}</span>
    </>
  )
}

export default AlbumOption
