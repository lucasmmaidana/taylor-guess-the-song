import { createMix } from "./allAlbums"

/* Games with songs that have something in common. The other options have it too */
export const THEMES = [
  {
    id: "track5",
    name: "Track 5",
    // It's always the most personal one: fans wait for it on every album
    description: "The one that hurts the most",
    isIncluded: ({ trackNumber }) => trackNumber === 5,
  },
  {
    id: "vault",
    name: "From the Vault",
    description: "Songs she kept for years",
    isIncluded: ({ isFromVault }) => isFromVault,
  },
]

export const createThemeAlbum = ({ id, name }, albums) =>
  createMix(id, name, albums)
