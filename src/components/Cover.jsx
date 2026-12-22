import { useState } from "react"

/* An album cover, or a plain square if there isn't one or it doesn't load.
   Several images make a mosaic.
   Decorative: the album's name is always written next to it */
function Cover({ className, src, loading }) {
  const [hasFailed, setHasFailed] = useState(false)

  if (Array.isArray(src)) {
    return (
      <div className={`${className} mosaic`}>
        {src.map((tile, i) => (
          <Cover key={i} className="tile" src={tile} loading={loading} />
        ))}
      </div>
    )
  }
  if (!src || hasFailed) return <div className={`${className} no-cover`}></div>
  return (
    <img
      className={className}
      src={src}
      alt=""
      width="300"
      height="300"
      loading={loading}
      onError={() => setHasFailed(true)}
    />
  )
}

export default Cover
