import { useEffect, useState } from "react"
import { ALBUMS } from "../config"
import { fetchAlbums } from "../api/itunes"

export function useAlbums() {
  const [albums, setAlbums] = useState([])
  const [status, setStatus] = useState("loading") // loading | ready | error
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let isCurrent = true
    fetchAlbums(ALBUMS.map(({ id }) => id))
      .then((loaded) => {
        if (!isCurrent) return
        setAlbums(loaded)
        setStatus("ready")
      })
      .catch((error) => {
        console.error(error)
        if (isCurrent) setStatus("error")
      })
    return () => {
      isCurrent = false
    }
  }, [attempt])

  function retry() {
    setStatus("loading")
    setAttempt((prev) => prev + 1)
  }

  return { albums, status, retry }
}
