import { ALBUMS, MODES } from "../config"
import { isStoreUrl } from "./appleMusic"
import { recordKey } from "./score"
import { load, save } from "./storage"

/* The whole albums that were left halfway: { [key]: { answers, rounds } }, where
   the key is the one of its record */
export const getProgressKey = (mode, album) => recordKey(mode, album, "whole")

export function removeProgress(progress, key) {
  if (!progress[key]) return progress
  return Object.fromEntries(
    Object.entries(progress).filter(([other]) => other !== key)
  )
}

const isAnswer = (answer) =>
  Number.isInteger(answer?.id) &&
  typeof answer.title === "string" &&
  typeof answer.isCorrect === "boolean" &&
  Number.isInteger(answer.points) &&
  (answer.url === undefined || isStoreUrl(answer.url))

const isSaved = (game) =>
  Number.isInteger(game?.rounds) &&
  Array.isArray(game.answers) &&
  game.answers.length > 0 &&
  game.answers.length <= game.rounds &&
  game.answers.every(isAnswer)

export function loadProgress() {
  const saved = load("progress") ?? {}
  const keys = MODES.flatMap(({ id }) =>
    ALBUMS.map((album) => getProgressKey(id, album))
  )
  return Object.fromEntries(
    keys.filter((key) => isSaved(saved[key])).map((key) => [key, saved[key]])
  )
}

export const saveProgress = (progress) => save("progress", progress)
