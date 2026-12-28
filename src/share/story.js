import { ROUNDS, TITLES_SECONDS } from "../config"
import { BRACELETS, getBeads, getBracelets } from "../game/bracelets"
import { getDailyNumber, getModeLabel } from "../game/daily"
import { ERAS, getEraResults } from "../game/eras"
import { compareDuel, getDuelMargin, getRivalTotals } from "../game/duel"
import { getBaseCount, withoutSurprises } from "../game/surprises"
import { formatPoints, summarize } from "../game/score"

const toMarks = (answers) =>
  withoutSurprises(answers).map(({ isCorrect }) => isCorrect)
const toPoints = (score) => `${formatPoints(score)} pts`

/* What the picture for a story says. It doesn't give the songs away */
export function getDailyStory({ date, mode, answers, dayStreak }) {
  const { correctCount, score } = summarize(answers)
  const number = getDailyNumber(date)
  return {
    name: `daily-${number}`,
    label: `Daily #${number} · ${getModeLabel(mode)}`,
    total: `${correctCount} / ${ROUNDS}`,
    marks: toMarks(answers),
    points: toPoints(score),
    pill: dayStreak > 1 ? `🔥 ${dayStreak} days in a row` : null,
  }
}

function getDuelStory({ album, answers, duel }) {
  const difference = compareDuel(answers, duel)
  const isSurvival = Boolean(duel.survival)
  const getPlayer = (name, list, { correctCount, score }, isWinner) => ({
    name,
    isWinner,
    total: isSurvival ? `${correctCount}` : formatPoints(score),
    unit: isSurvival ? "in a row" : "points",
    // The second line
    ...(isSurvival
      ? { points: toPoints(score) }
      : duel.albumId === "eras"
        ? { points: `${correctCount} / ${getBaseCount("eras")} eras` }
        : { marks: toMarks(list) }),
  })
  const winner = difference > 0 ? "I won! 🏆" : "My friend won!"
  return {
    name: "duel",
    label: `${album.name} · ${getModeLabel(duel.mode)}`,
    title: difference === 0 ? "It's a tie!" : winner,
    // The margin of a tie is told by the title
    margin: difference === 0 ? null : getDuelMargin(answers, duel),
    players: [
      getPlayer("Me", answers, summarize(answers), difference > 0),
      getPlayer("Friend", duel.rival, getRivalTotals(duel), difference < 0),
    ],
  }
}

/* The covers of the eras, as in the poster of a tour */
function getErasStory({ album, answers, isNewRecord, mode, score }, albums) {
  const { correctCount } = summarize(answers)
  return {
    name: "eras",
    label: `${album.name} · ${getModeLabel(mode)}`,
    total: `${correctCount} / ${ERAS.length} eras`,
    eras: getEraResults(answers).map(({ id, isCorrect }) => ({
      isCorrect: Boolean(isCorrect),
      coverUrl: albums.find((other) => other.id === id)?.coverUrl ?? null,
    })),
    points: toPoints(score),
    pill: isNewRecord ? "New record! 🎉" : null,
  }
}

export const getBraceletsStory = (ids) => ({
  name: "bracelets",
  label: "Friendship bracelets",
  total: `${ids.length} / ${BRACELETS.length}`,
  bracelets: getBracelets(ids).map(getBeads),
  question: "Can you collect them all?",
})

export function getGameStory(game, albums = []) {
  if (game.duel) return getDuelStory(game)
  if (game.kind === "eras") return getErasStory(game, albums)

  const { album, answers, isNewRecord, kind, mode } = game
  const { correctCount, score } = summarize(answers)
  const isSurvival = kind === "survival"
  const isTitles = kind === "titles"
  const isEndless = isSurvival || isTitles
  const isWhole = kind === "whole"
  const isCompleted = isWhole && correctCount === answers.length
  return {
    name: kind,
    // These are always played in the same one
    label: ["covers", "verses", "titles"].includes(kind)
      ? album.name
      : `${album.name} · ${getModeLabel(mode)}`,
    total: isEndless ? `${correctCount}` : `${correctCount} / ${withoutSurprises(answers).length}`,
    ...(isSurvival && { unit: "in a row" }),
    ...(isTitles && {
      unit: `${correctCount === 1 ? "title" : "titles"} in ${TITLES_SECONDS} seconds`,
    }),
    // Too many for a row of marks
    ...(isWhole && { unit: "the whole album" }),
    ...(!isEndless && !isWhole && { marks: toMarks(answers) }),
    ...(!isTitles && { points: toPoints(score) }),
    // Only one album has it: "All albums" is a mosaic of several
    ...(album.bigCoverUrl && {
      album: {
        name: album.name,
        mode: getModeLabel(mode),
        coverUrl: album.bigCoverUrl,
      },
    }),
    pill: isCompleted ? "Album completed! 🏆" : isNewRecord ? "New record! 🎉" : null,
  }
}
