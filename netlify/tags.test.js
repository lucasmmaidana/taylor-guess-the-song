import { readFile } from "node:fs/promises"
import { expect, test } from "vitest"
import { ALBUMS } from "../src/config"
import { drawDuel } from "./drawDuel"
import { addDuelTags } from "./tags"

const songs = "1-200.2-0.3-20.4-110.5-0"
const code = `audio.${ALBUMS[9].id}.k3j9.${songs}`
const html = await readFile("index.html", "utf8")

function getTags(page) {
  const { head } = new DOMParser().parseFromString(page, "text/html")
  return Object.fromEntries(
    [...head.querySelectorAll("meta[property]")].map((tag) => [
      tag.getAttribute("property"),
      tag.content,
    ])
  )
}

test("the preview of a duel has its points, its album and its picture", () => {
  const origin = "https://example.com"
  const tags = getTags(addDuelTags(html, `${origin}/duel/${code}?utm=x`))
  expect(tags).toEqual({
    ...getTags(html),
    "og:url": `${origin}/duel/${code}`,
    "og:title": "Can you beat my 440 points?",
    "og:description":
      "Guess the same 5 Taylor Swift songs as me. Fearless (Taylor's Version), by audio.",
    "og:image": `${origin}/duel-image/${code}.png`,
    "og:image:height": "630",
    "og:image:alt": "Can you beat my 440 points?",
  })
})

test("nothing changes with a broken link", () => {
  expect(addDuelTags(html, 'https://example.com/duel/"><script>')).toBe(html)
})

test("draws a tile for each answer", () => {
  const rival = [200, 0, 20, 110, 0].map((points, i) => ({
    id: i,
    points,
    isCorrect: points > 0,
  }))
  const svg = drawDuel({ mode: "audio", albumId: "all", rival }, "cat.png")
  const { documentElement } = new DOMParser().parseFromString(svg, "image/svg+xml")
  expect(documentElement.querySelectorAll("g path")).toHaveLength(5)
  expect(documentElement.textContent).toContain("440 points?")
  expect(documentElement.textContent).toContain("All albums · Audio")
})

test("a duel of survival shows its streak", () => {
  const url = "https://example.com/duel/audio.survival.k3j9.12-9000"
  const tags = getTags(addDuelTags(html, url))
  expect(tags["og:title"]).toBe("Can you beat my streak of 12?")
  expect(tags["og:description"]).toBe(
    "Guess the same Taylor Swift songs as me, until you miss one. Survival, by audio."
  )
  const survival = { correctCount: 12, score: 9000 }
  const svg = drawDuel({ mode: "audio", albumId: "survival", survival }, "cat.png")
  expect(svg).toContain("streak of 12?")
  expect(svg).toContain("9,000 points<")
})
