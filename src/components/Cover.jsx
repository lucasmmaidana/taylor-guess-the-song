import { useState } from "react"

/* An album cover, or a plain square if there isn't one or it doesn't load.
   Decorative: the album's name is always written next to it */
function Cover({ className, src }) {
  const [hasFailed, setHasFailed] = useState(false)

  if (!src || hasFailed) return <div className={`${className} no-cover`}></div>
  return (
    <img
      className={className}
      src={src}
      alt=""
      width="300"
      height="300"
      onError={() => setHasFailed(true)}
    />
  )
}

export default Cover
