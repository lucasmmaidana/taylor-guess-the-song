import { ALBUMS } from "../config"
import { load, save } from "./storage"

/* The ids of the albums that were guessed whole, without a miss, from the first
   one. In any mode: each album is collected once */
export const addToCollection = (collection, { id }) =>
  collection.includes(id) ? collection : [...collection, id]

export function loadCollection() {
  const saved = load("collection")
  if (!Array.isArray(saved)) return []
  return [...new Set(saved)].filter((id) =>
    ALBUMS.some((album) => album.id === id)
  )
}

export const saveCollection = (collection) => save("collection", collection)
