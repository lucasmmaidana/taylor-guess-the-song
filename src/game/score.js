import { MAX_MULTIPLIER, POINTS } from "../config"

/* Each correct song in a row is worth more than the one before */
export const getPoints = (streak) => POINTS * Math.min(streak, MAX_MULTIPLIER)

export const recordKey = (mode, album) => `${mode}:${album.id}`

/* The same thousands separator everywhere, as the game is in English */
export const formatPoints = (points) => points.toLocaleString("en-US")
