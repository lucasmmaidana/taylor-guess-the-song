import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import App from "./App"
import { ALBUM_IDS, ROUNDS } from "./config"

const TITLES = ["One", "Two", "Three", "Four", "Five", "Six"]
const json = (body) => new Response(JSON.stringify(body))

let failing
let withoutLyrics

/* The lyrics of each fake song are "<title> a" and "<title> b" */
function fakeFetch(input) {
  const url = new URL(input)
  if (failing.some((part) => input.includes(part))) {
    return Promise.reject(new TypeError("Failed to fetch"))
  }
  if (url.hostname === "api.lyrics.ovh") {
    const title = decodeURIComponent(url.pathname.split("/").at(-1))
    return Promise.resolve(
      title === withoutLyrics
        ? new Response("{}", { status: 404 })
        : json({ lyrics: `${title} a\n${title} b` })
    )
  }
  if (url.searchParams.get("entity") === "song") {
    const results = TITLES.map((trackName, trackId) => ({
      kind: "song",
      trackId,
      trackName,
    }))
    return Promise.resolve(json({ results: [{ kind: undefined }, ...results] }))
  }
  const results = ALBUM_IDS.map((id) => ({
    collectionId: id,
    collectionName: `Album ${id}`,
    artworkUrl100: "https://example.com/100x100bb.jpg",
  }))
  return Promise.resolve(json({ results }))
}

const currentAnswer = async () =>
  (await screen.findByText(/ a/, { selector: ".lyrics p" })).textContent.split(
    " "
  )[0]

beforeEach(() => {
  failing = []
  withoutLyrics = null
  vi.stubGlobal("fetch", vi.fn(fakeFetch))
  vi.spyOn(console, "error").mockImplementation(() => {})
  Element.prototype.scrollIntoView = () => {}
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

async function startGame() {
  render(<App />)
  const albums = await screen.findAllByRole("button", { name: /Album/ })
  expect(albums).toHaveLength(ALBUM_IDS.length)
  await userEvent.click(albums[0])
}

test("plays a whole game without repeating songs", async () => {
  withoutLyrics = "Three"
  await startGame()
  const asked = []
  for (let round = 1; round <= ROUNDS; round++) {
    const answer = await currentAnswer()
    asked.push(answer)
    const options = screen
      .getAllByRole("button")
      .filter((button) => button.classList.contains("option"))
    expect(options).toHaveLength(3)
    // Miss the first round, guess the rest
    const isRight = round > 1
    await userEvent.click(
      options.find((option) => (option.textContent === answer) === isRight)
    )
    screen.getByText(isRight ? /^Correct!/ : /not correct/)
    await userEvent.click(screen.getByRole("button", { name: "Next song" }))
  }
  expect(new Set(asked).size).toBe(ROUNDS)
  expect(asked).not.toContain("Three")
  screen.getByText("4 / 5")

  await userEvent.click(screen.getByRole("button", { name: "Start again" }))
  screen.getByText("Choose your favorite album")
})

test("recovers when the albums fail to load", async () => {
  failing = ["itunes"]
  render(<App />)
  const retry = await screen.findByRole("button", { name: "Try again" })
  failing = []
  await userEvent.click(retry)
  await screen.findAllByRole("button", { name: /Album/ })
})

test("recovers when the lyrics fail to load", async () => {
  failing = ["lyrics"]
  await startGame()
  const retry = await screen.findByRole("button", { name: "Try again" })
  failing = []
  await userEvent.click(retry)
  await currentAnswer()
})
