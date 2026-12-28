import { afterEach, beforeEach, expect, test, vi, onTestFinished } from "vitest"
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import App from "./App"
import {
  ALBUMS,
  MAX_LOADING_SECONDS,
  NEXT_SONG_SECONDS,
  ROUNDS,
  SURPRISE_BONUS,
} from "./config"
import { formatPoints } from "./game/score"

// What is read out, apart from the text that is moving
const TITLE = { selector: "h3 > .visually-hidden" }
const getTitle = (text) => screen.getByText(text, TITLE)
const findTitle = (text) => screen.findByText(text, TITLE)

const TITLES = ["One", "Two", "Three", "Four", "Five", "Six"]
/* The button after an answer: the last one says something else */
const NEXT = /^(Next song|See the result)$/
const json = (body) => new Response(JSON.stringify(body))

let failing
let withoutLyrics
let now

/* The lyrics of each fake song say its title and then "hint <index>" twice.
   Its preview is "<index>.m4a" */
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
        : json({
            lyrics: `oh, ${title}!\nhint ${TITLES.indexOf(title)}\nhint ${TITLES.indexOf(title)}`,
          })
    )
  }
  if (url.searchParams.get("entity") === "song") {
    const [albumId] = url.searchParams.get("id").split(",").map(Number)
    const results = TITLES.map((trackName, trackId) => ({
      kind: "song",
      collectionId: albumId,
      trackId,
      trackName,
      previewUrl: `https://example.com/${trackId}.m4a`,
      trackViewUrl: `https://music.apple.com/us/album/1?i=${trackId}`,
    }))
    return Promise.resolve(json({ results: [{ kind: undefined }, ...results] }))
  }
  const results = ALBUMS.map(({ id }) => ({
    collectionId: id,
    collectionName: `Album ${id}`,
    artworkUrl100: "https://example.com/100x100bb.jpg",
  }))
  return Promise.resolve(json({ results }))
}

async function currentAnswer() {
  const clue = await screen.findByText(/hint/)
  expect(clue.textContent).not.toContain("oh")
  return TITLES[clue.textContent.at(-1)]
}

const getOptions = () =>
  screen
    .getAllByRole("button")
    .filter((button) => button.classList.contains("option"))

beforeEach(() => {
  localStorage.clear()
  failing = []
  withoutLyrics = null
  // Every answer is instant, unless a test moves the clock
  now = 0
  vi.spyOn(performance, "now").mockImplementation(() => now)
  vi.stubGlobal("fetch", vi.fn(fakeFetch))
  vi.spyOn(console, "error").mockImplementation(() => {})
  Element.prototype.scrollIntoView = () => {}
  // The tests have no dialogs
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
  window.scrollTo = () => {}
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function renderInLyricsMode() {
  render(<App />)
  fireEvent.click(screen.getByRole("radio", { name: "Lyrics" }))
}

async function chooseAlbum(album, way = /^Quick game/) {
  await userEvent.click(album)
  await userEvent.click(screen.getByRole("button", { name: way }))
}

async function startGame() {
  renderInLyricsMode()
  const albums = await screen.findAllByRole("button", { name: /Album/ })
  // "All albums" isn't one of them
  expect(albums).toHaveLength(ALBUMS.length)
  await chooseAlbum(albums[0])
}

test("plays a whole game without repeating songs", async () => {
  withoutLyrics = "Three"
  await startGame()
  const asked = []
  for (let round = 1; round <= ROUNDS; round++) {
    const answer = await currentAnswer()
    asked.push(answer)
    const options = getOptions()
    expect(options).toHaveLength(3)
    // Miss the first round, guess the rest
    const isRight = round > 1
    await userEvent.click(
      options.find((option) => (option.textContent === answer) === isRight)
    )
    getTitle(isRight ? /^Correct!/ : /not correct/)
    screen.getByText(round < ROUNDS ? "Next song" : "See the result")
    await userEvent.click(screen.getByRole("button", { name: NEXT }))
  }
  expect(new Set(asked).size).toBe(ROUNDS)
  expect(asked).not.toContain("Three")
  screen.getByText("4 / 5")
  // To listen to the ones that were played
  expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
    ...asked,
    "", // The badge
  ])

  await userEvent.click(screen.getByRole("button", { name: "Start again" }))
  screen.getByText("Choose your favorite album")
})

test("shows the points and remembers the record", async () => {
  await startGame()
  for (let round = 1; round <= ROUNDS; round++) {
    const answer = await currentAnswer()
    await userEvent.click(
      getOptions().find((option) => option.textContent === answer)
    )
    getTitle(`Correct! +${formatPoints(round * 200)} 😄`)
    await userEvent.click(screen.getByRole("button", { name: NEXT }))
  }
  screen.getByText("New record! 🎉")
  expect(screen.getAllByText("3,000")).toHaveLength(2)

  // Another visit
  cleanup()
  renderInLyricsMode()
  await screen.findByRole("button", { name: /Best score: 3,000/ })
  // Each mode has its own
  await userEvent.click(screen.getByRole("radio", { name: "Audio" }))
  expect(screen.queryByRole("button", { name: /Best score/ })).toBeNull()
})

test("goes to the next song on its own, once per answer", async () => {
  await startGame()
  await currentAnswer()
  vi.useFakeTimers()
  try {
    const wait = (ms) => act(() => vi.advanceTimersByTimeAsync(ms))
    const total = NEXT_SONG_SECONDS * 1000
    const round = () => document.querySelector(".actual").textContent

    // Nothing happens until there is an answer
    await wait(total * 2)
    expect(round()).toBe("1")
    fireEvent.click(getOptions()[0])
    await wait(total - 1)
    expect(round()).toBe("1")
    await wait(1)
    expect(round()).toBe("2")

    // Skipping the wait doesn't skip the following song too
    fireEvent.click(getOptions()[0])
    await wait(total / 2)
    fireEvent.click(screen.getByRole("button", { name: NEXT }))
    await wait(total * 2)
    expect(round()).toBe("3")

    // Nor does leaving
    fireEvent.click(getOptions()[0])
    fireEvent.click(screen.getByRole("button", { name: "Exit" }))
    await wait(total * 2)
    screen.getByText("Choose your favorite album")
  } finally {
    vi.useRealTimers()
  }
})

test("plays with the songs of every album", async () => {
  // The 5 songs and two surprises
  TITLES.push("Seven")
  onTestFinished(() => void TITLES.pop())
  renderInLyricsMode()
  await userEvent.click(
    await screen.findByRole("button", { name: "All albums" })
  )
  const answer = await currentAnswer()
  const request = fetch.mock.calls
    .map(([url]) => new URL(url))
    .find((url) => url.searchParams.get("entity") === "song")
  expect(request.searchParams.get("id")).toBe(
    ALBUMS.map(({ id }) => id).join(",")
  )
  let surprises = 0
  for (let round = 1; round <= ROUNDS + surprises; round++) {
    const title = round === 1 ? answer : await currentAnswer()
    if (screen.queryByText("Surprise song!")) surprises += 1
    await userEvent.click(
      getOptions().find((option) => option.textContent === title)
    )
    await userEvent.click(screen.getByRole("button", { name: NEXT }))
  }
  await userEvent.click(screen.getByRole("button", { name: "Start again" }))
  // It has its own record
  expect(screen.getAllByRole("img", { name: /Best score/ })).toHaveLength(1)
  // Each game has none, one or two, apart from the 5 songs. All in a row, each one
  // is worth 1,000 from the fifth on
  const points = 3000 + surprises * (1000 + SURPRISE_BONUS)
  const score = points.toLocaleString("en-US")
  screen.getByRole("button", { name: `Best score: ${score} All albums` })
})

test("plays the daily challenge once, across visits", async () => {
  const writeText = vi.fn(async () => {})
  const user = userEvent.setup()
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } })
  const visit = async (status) => {
    cleanup()
    renderInLyricsMode()
    await user.click(screen.getByRole("button", { name: status }))
  }
  const play = async () => {
    const answer = await currentAnswer()
    await user.click(
      getOptions().find((option) => option.textContent === answer)
    )
    return answer
  }

  const getDot = () => document.querySelector(".new-dot")

  await visit(/^Daily #\d+ ?Play$/)
  const asked = [await play()]
  await user.click(screen.getByRole("button", { name: NEXT }))
  asked.push(await play())

  // The link doesn't give the song away until it's answered
  const getLink = () => screen.getByRole("link", { name: /Apple Music/ }).href
  expect(getLink()).toContain(`?i=${TITLES.indexOf(asked[1])}`)

  // It waits until it's finished
  cleanup()
  render(<App />)
  expect(getDot()).not.toBeNull()

  // Reloading goes on with the third song
  await visit(/Round 3\/5/)
  for (let round = 3; round <= ROUNDS; round++) {
    expect(document.querySelector(".actual").textContent).toBe(`${round}`)
    asked.push(await play())
    await user.click(screen.getByRole("button", { name: NEXT }))
  }
  expect(new Set(asked).size).toBe(ROUNDS)
  screen.getByRole("button", { name: "Exit" })

  // Playing it in one mode is enough
  cleanup()
  render(<App />)
  screen.getByRole("button", { name: /^Daily #\d+ ?Play$/ })
  expect(getDot()).toBeNull()
  // Until tomorrow, even if the page stays open
  vi.useFakeTimers({ now: Date.now() + 86_400_000, toFake: ["Date"] })
  fireEvent(document, new Event("visibilitychange"))
  expect(getDot()).not.toBeNull()
  vi.useRealTimers()

  await visit(/^Daily #\d+ ?3,000 pts$/)
  // It was opened to see it
  screen.getByRole("button", { name: "Back" })
  expect(screen.getAllByRole("link")).toHaveLength(ROUNDS + 1)
  const marks = Array(ROUNDS).fill("Correct").join(", ")
  screen.getByRole("img", { name: marks })
  expect(screen.getByText("Days in a row").nextSibling.textContent).toBe("1")
  await user.click(screen.getByRole("button", { name: "Copy as text" }))
  await screen.findByRole("button", { name: "Copied!" })
  expect(writeText.mock.calls[0][0]).toContain("✅✅✅✅✅")
  vi.unstubAllGlobals()
})

test("plays a day that was missed from the calendar", async () => {
  const user = userEvent.setup()
  vi.useFakeTimers({ now: new Date(2026, 11, 25, 12), toFake: ["Date"] })
  renderInLyricsMode()
  await user.click(screen.getByRole("button", { name: "Calendar" }))
  screen.getByRole("heading", { name: "Daily #4 · Today" })
  await user.click(
    screen.getByRole("button", { name: "December 23, not played" })
  )
  await user.click(screen.getByRole("button", { name: "Play" }))
  for (let round = 1; round <= ROUNDS; round++) {
    const answer = await currentAnswer()
    await user.click(
      getOptions().find((option) => option.textContent === answer)
    )
    await user.click(screen.getByRole("button", { name: NEXT }))
  }
  expect(screen.queryByText("Days in a row")).toBeNull()

  // Back to the same day
  await user.click(screen.getByRole("button", { name: "Back" }))
  const day = screen.getByRole("button", { name: "December 23, 5 of 5" })
  expect(day.getAttribute("aria-pressed")).toBe("true")
  screen.getByRole("button", { name: "See answers" })
  // The one of today is still waiting
  expect(document.querySelector(".new-dot")).not.toBeNull()
  vi.useRealTimers()
})

test("the back button of the phone closes what is open", async () => {
  const user = userEvent.setup()
  const goBack = async () => {
    const isBack = new Promise((resolve) =>
      window.addEventListener("popstate", resolve, { once: true })
    )
    history.back()
    await isBack
  }
  const getDepth = () => history.state?.depth ?? 0
  renderInLyricsMode()
  await waitFor(() => expect(getDepth()).toBe(0))

  await user.click(screen.getByRole("button", { name: "Calendar" }))
  await user.click(screen.getByRole("button", { name: "Play" }))
  await currentAnswer()
  await waitFor(() => expect(getDepth()).toBe(2))
  await goBack()
  // The game, and then the calendar
  await screen.findByRole("heading", { name: "Daily challenges" })
  expect(getDepth()).toBe(1)
  await goBack()
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  expect(getDepth()).toBe(0)

  // Its own button goes back in the history too
  const [album] = await screen.findAllByRole("button", { name: /Album/ })
  await chooseAlbum(album)
  await currentAnswer()
  await waitFor(() => expect(getDepth()).toBe(1))
  await user.click(screen.getByRole("button", { name: "Exit" }))
  await waitFor(() => expect(getDepth()).toBe(0))
  screen.getByRole("heading", { name: "Challenges" })
})

test("fills titles until the time is up", async () => {
  const titles = ["Cruel Summer", "Love Story", "Blank Space", "Wildest Dreams", "Paper Rings"]
  fetch.mockImplementation(async (input) => {
    const res = await fakeFetch(input)
    if (!input.includes("entity=song")) return res
    const { results } = await res.json()
    return json({
      results: results.map((song) => ({
        ...song,
        trackName: titles[song.trackId] ?? "Fearless",
      })),
    })
  })
  render(<App />)
  await screen.findAllByRole("button", { name: /Album/ })
  vi.useFakeTimers()
  onTestFinished(() => vi.useRealTimers())
  // Both clocks move together
  const wait = async (ms) => {
    for (let i = 0; i < ms; i += 100) {
      now += 100
      await act(() => vi.advanceTimersByTimeAsync(100))
    }
  }
  const answer = async (isRight) => {
    const text = document.querySelector(".clue p").textContent
    const isAnswer = ({ textContent }) =>
      titles.some((title) => {
        const [first, second] = title.split(" ")
        return (
          (textContent === first && text.endsWith(` ${second}`)) ||
          (textContent === second && text.startsWith(`${first} `))
        )
      })
    await act(async () =>
      getOptions()
        .find((option) => isAnswer(option) === isRight)
        .click()
    )
  }
  const getLeft = () => parseInt(screen.getByRole("timer").textContent)

  fireEvent.click(screen.getByRole("button", { name: /Fill the title/ }))
  await wait(2300)
  expect(getLeft()).toBe(43)
  await answer(true)
  getTitle("Correct! 😄")
  // It doesn't run while the answer is shown
  await wait(700)
  expect(getLeft()).toBe(43)
  await answer(false)
  await wait(3000)
  expect(getLeft()).toBe(40)
  getTitle("Fill in the missing word")

  await wait(40_000)
  getTitle("Time's up! ⏰")
  await wait(2000)
  expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
    "You completed 1 title in 45 seconds."
  )
  screen.getByText("New record! 🎉")
  // The history needs the real ones
  vi.useRealTimers()
  fireEvent.click(screen.getByRole("button", { name: "Exit" }))
  screen.getByText("Best: 1 title")
  await waitFor(() => expect(history.state?.depth ?? 0).toBe(0))
  // The words aren't songs to practice
  expect(JSON.parse(localStorage.getItem("guess-the-song:misses")) ?? {}).toEqual({})
})

test("recovers when the albums fail to load", async () => {
  failing = ["itunes"]
  renderInLyricsMode()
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

test("plays a game in audio mode", async () => {
  const play = vi
    .spyOn(HTMLMediaElement.prototype, "play")
    .mockImplementation(async function () {
      this.dispatchEvent(new Event("play"))
      this.dispatchEvent(new Event("playing"))
    })
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function () {
    this.dispatchEvent(new Event("pause"))
  })
  render(<App />)
  // It's the mode selected at the start
  expect(screen.getByRole("radio", { name: "Audio" }).checked).toBe(true)
  await chooseAlbum((await screen.findAllByRole("button", { name: /Album/ }))[0])

  for (let round = 1; round <= ROUNDS; round++) {
    // It starts on its own
    await userEvent.click(await screen.findByRole("button", { name: "Stop" }))
    screen.getByRole("button", { name: "Play" })
    expect(play).toHaveBeenCalledTimes(round)
    const answer = TITLES[document.querySelector("audio").src.at(-5)]
    await userEvent.click(
      getOptions().find((option) => option.textContent === answer)
    )
    await userEvent.click(screen.getByRole("button", { name: NEXT }))
  }
  screen.getByText("5 / 5")
  expect(fetch.mock.calls.flat().join()).not.toContain("lyrics.ovh")
})

test("the time counts from when the clue can be read", async () => {
  await startGame()
  const answer = await currentAnswer()
  now += 5000
  await userEvent.click(
    getOptions().find((option) => option.textContent === answer)
  )
  getTitle("Correct! +110 😄")
  now += 60_000
  await userEvent.click(screen.getByRole("button", { name: NEXT }))
  const next = await currentAnswer()
  await userEvent.click(
    getOptions().find((option) => option.textContent === next)
  )
  getTitle("Correct! +400 😄")
})

test("the time counts from the first sound", async () => {
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(async () => {})
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {})
  render(<App />)
  await chooseAlbum((await screen.findAllByRole("button", { name: /Album/ }))[0])
  await screen.findByRole("button", { name: "Play" })
  const audio = document.querySelector("audio")
  // Still loading: it can't be answered yet
  const areBlocked = () => getOptions().every((option) => option.disabled)
  getTitle("Listen to the song")
  expect(areBlocked()).toBe(true)
  now += 60_000
  fireEvent.playing(audio)
  expect(areBlocked()).toBe(false)
  now += 4000
  // Listening again doesn't start over
  fireEvent.playing(audio)
  now += 1000
  await userEvent.click(
    getOptions().find((option) => option.textContent === TITLES[audio.src.at(-5)])
  )
  getTitle("Correct! +110 😄")
})

test("a friend gets the same songs with the link of a duel", async () => {
  const share = vi.fn(async () => {})
  vi.stubGlobal("navigator", { ...navigator, share })
  const user = userEvent.setup()
  const playAll = async (delay) => {
    const seen = []
    for (let round = 1; round <= ROUNDS; round++) {
      const answer = await currentAnswer()
      seen.push([answer, ...getOptions().map((option) => option.textContent)])
      now += delay
      await user.click(
        getOptions().find((option) => option.textContent === answer)
      )
      await user.click(screen.getByRole("button", { name: NEXT }))
    }
    return seen
  }
  try {
    await startGame()
    const seen = await playAll(5000)
    await user.click(screen.getByRole("button", { name: "Challenge a friend" }))
    const { text } = share.mock.calls[0][0]
    expect(text).toContain("5/5 Taylor Swift songs and got 1,650 pts")

    cleanup()
    localStorage.clear()
    history.replaceState(null, "", new URL(text.split("\n").at(-1)).pathname)
    render(<App />)
    screen.getByText("You have a duel!")
    screen.getByText("1,650")
    await user.click(screen.getByRole("button", { name: "Accept the duel" }))
    expect(await playAll(0)).toEqual(seen)
    screen.getByText("You won! 🏆")
    screen.getByText("By 1,350 points")
    expect(
      [...document.querySelectorAll(".player")].map((player) => player.textContent)
    ).toEqual(["You 🏆3,000points", "Friend1,650points"])
    await user.click(screen.getByRole("button", { name: "Send the result" }))
    expect(share.mock.calls[1][0].text).toContain("I won our duel!")

    // It isn't an album record, and the link isn't opened again
    await user.click(screen.getByRole("button", { name: "Play something else" }))
    await screen.findAllByRole("button", { name: /Album/ })
    expect(screen.queryByRole("img", { name: /Best score/ })).toBeNull()
    expect(location.pathname).toBe("/")
  } finally {
    vi.unstubAllGlobals()
    history.replaceState(null, "", "/")
  }
})

const pick = async (isRight) => {
  const answer = await currentAnswer()
  await userEvent.click(
    getOptions().find((option) => (option.textContent === answer) === isRight)
  )
  return answer
}
const click = (name) => userEvent.click(screen.getByRole("button", { name }))

test("practices the missed songs", async () => {
  renderInLyricsMode()
  expect(screen.getByRole("button", { name: /Practice/ }).disabled).toBe(true)
  await chooseAlbum((await screen.findAllByRole("button", { name: /Album \d/ }))[0])
  const missed = []
  for (let round = 1; round <= ROUNDS; round++) {
    const answer = await pick(round > 2)
    if (round <= 2) missed.push(answer)
    await click(NEXT)
  }

  // Another visit
  cleanup()
  renderInLyricsMode()
  await click(/Practice ?2 misses/)
  const practice = async () => {
    const asked = [await pick(true)]
    await click(NEXT)
    asked.push(await pick(true))
    await click(NEXT)
    expect(asked.sort()).toEqual(missed.sort())
    screen.getByText("2 / 2")
  }
  await practice()
  await click("Keep practicing")
  await practice()
  screen.getByText("No misses left! 🎉")
  await click("Play something else")
  screen.getByRole("button", { name: /Practice ?No misses/ })
})

test("survives until the first miss, and a friend gets the same songs", async () => {
  const share = vi.fn(async () => {})
  vi.stubGlobal("navigator", { ...navigator, share })
  try {
    renderInLyricsMode()
    await click(/Survival ?Play/)
    const asked = [await pick(true)]
    await click(NEXT)
    asked.push(await pick(true))
    await click(NEXT)
    asked.push(await pick(false))
    await click("See the result")
    expect(screen.getByText("New record! 🎉").nextSibling.textContent).toBe("2 in a row")
    await click("Challenge a friend")
    const { text } = share.mock.calls[0][0]
    await click("Exit")
    screen.getByRole("button", { name: /Survival ?Best: 2/ })

    cleanup()
    localStorage.clear()
    history.replaceState(null, "", new URL(text.split("\n").at(-1)).pathname)
    render(<App />)
    expect(screen.getByText("Friend's streak").nextSibling.textContent).toBe("2")
    await click("Accept the duel")
    for (const title of asked) {
      expect(await pick(true)).toBe(title)
      await click(NEXT)
    }
    // It ends by itself with the six songs there are
    for (let left = TITLES.length - asked.length; left > 0; left--) {
      await pick(true)
      await click(NEXT)
    }
    await screen.findByText("You won! 🏆")
    screen.getByText("By 4 songs")
  } finally {
    vi.unstubAllGlobals()
    history.replaceState(null, "", "/")
  }
})

test("the options aren't blocked forever if the song can't be heard", async () => {
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(async () => {})
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {})
  render(<App />)
  await chooseAlbum((await screen.findAllByRole("button", { name: /Album \d/ }))[0])
  await findTitle("Listen to the song")
  fireEvent.error(document.querySelector("audio"))
  await userEvent.click(getOptions()[0])
  await click(NEXT)

  // The next one is blocked again, and never stops loading
  await findTitle("Listen to the song")
  vi.useFakeTimers()
  try {
    fireEvent.play(document.querySelector("audio"))
    const wait = (ms) => act(() => vi.advanceTimersByTimeAsync(ms))
    await wait(MAX_LOADING_SECONDS * 1000 - 1)
    expect(getOptions()[0].disabled).toBe(true)
    await wait(1)
    expect(getOptions()[0].disabled).toBe(false)
  } finally {
    vi.useRealTimers()
  }
})

test("extreme starts with a second, and a friend gets the same mode", async () => {
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(async () => {})
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {})
  const share = vi.fn(async () => {})
  vi.stubGlobal("navigator", { ...navigator, share })
  const getUnlock = () => screen.getByRole("button", { name: /seconds/ })
  async function playExtreme() {
    for (let round = 1; round <= ROUNDS; round++) {
      await findTitle("Listen to the song")
      expect(getUnlock().disabled).toBe(true)
      const audio = document.querySelector("audio")
      fireEvent.playing(audio)
      if (round === 1) await userEvent.click(getUnlock())
      const title = TITLES[audio.src.match(/(\d)\.m4a/)[1]]
      await userEvent.click(screen.getByRole("button", { name: title }))
      await click(NEXT)
    }
  }
  try {
    // It doesn't depend on the mode that is chosen
    renderInLyricsMode()
    await click(/Extreme/)
    await playExtreme()
    // 160 + 200 × (2 + 3 + 4 + 5)
    expect(screen.getByText("Score").nextSibling.textContent).toBe("2,960")
    await click("Challenge a friend")
    const { text } = share.mock.calls[0][0]
    expect(text).toContain("Extreme · Audio")

    cleanup()
    history.replaceState(null, "", new URL(text.split("\n").at(-1)).pathname)
    render(<App />)
    await click("Accept the duel")
    await playExtreme()
    screen.getByText("It's a tie!")
  } finally {
    vi.unstubAllGlobals()
    history.replaceState(null, "", "/")
  }
})

test("a whole album without a miss goes to the shelf, and stays there", async () => {
  const getShelf = () =>
    screen.getByText("Your shelf").closest("section").querySelectorAll("li:not([aria-hidden])")
  renderInLyricsMode()
  const [first] = await screen.findAllByRole("button", { name: /Album \d/ })
  expect(getShelf()).toHaveLength(0)
  screen.getByText("Completed albums go here")
  await chooseAlbum(first)
  for (let round = 1; round <= ROUNDS; round++) {
    await pick(true)
    await click(NEXT)
  }
  await click("Play the whole album")
  for (let i = 0; i < TITLES.length; i++) {
    await pick(true)
    await click(NEXT)
  }
  await screen.findByText("Album completed! 🏆")
  await click("Play something else")
  expect(getShelf()).toHaveLength(1)
  expect(screen.queryByText("Completed albums go here")).toBeNull()
  expect(getShelf()[0].textContent).toBe(ALBUMS[0].name)

  cleanup()
  render(<App />)
  expect(getShelf()).toHaveLength(1)
  await screen.findByRole("img", { name: "Completed" })
})

test("asks how to play an album, and it can be left", async () => {
  renderInLyricsMode()
  const [first] = await screen.findAllByRole("button", { name: /Album \d/ })
  await userEvent.click(first)
  screen.getByRole("dialog", { name: `Album ${ALBUMS[0].id}` })
  expect(screen.queryByText("Your stats")).toBeNull()
  await click("Exit")
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  expect(getOptions()).toHaveLength(0)

  await chooseAlbum(first, /^Whole album/)
  await currentAnswer()
  await waitFor(() =>
    expect(document.querySelector(".total").textContent).toBe(`${TITLES.length}`)
  )
})

test("the stats show up once the album is played", async () => {
  await startGame()
  await pick(true)
  await click("Exit")
  await userEvent.click((await screen.findAllByRole("button", { name: /Album \d/ }))[0])
  screen.getByText("Your stats")
  screen.getByText("100%")
})

test("a whole album left halfway goes on where it was", async () => {
  renderInLyricsMode()
  const getFirst = async () =>
    (await screen.findAllByRole("button", { name: /Album \d/ }))[0]
  await chooseAlbum(await getFirst(), /^Whole album/)
  const asked = [await pick(true)]
  await click(NEXT)
  asked.push(await pick(true))
  await click("Exit")

  cleanup()
  renderInLyricsMode()
  await userEvent.click(await getFirst())
  screen.getByText(`2 of ${TITLES.length} songs played`)
  await click(/^Continue the album/)
  for (let left = TITLES.length - 2; left > 0; left--) {
    asked.push(await pick(true))
    await click(NEXT)
  }
  // None twice, and the ones from before count
  expect(asked.toSorted()).toEqual(TITLES.toSorted())
  await screen.findByText("Album completed! 🏆")
  await click("Play something else")
  await userEvent.click(await getFirst())
  screen.getByRole("button", { name: /^Whole album/ })
})

test("a whole album left halfway can be started over", async () => {
  renderInLyricsMode()
  const [first] = await screen.findAllByRole("button", { name: /Album \d/ })
  await chooseAlbum(first, /^Whole album/)
  await pick(true)
  await click("Exit")
  await userEvent.click((await screen.findAllByRole("button", { name: /Album \d/ }))[0])
  await click("Start the album over")
  await currentAnswer()
  expect(document.querySelector(".quizz").textContent).toContain("0 pts")
})

test("guesses the album of a song, and the title isn't a miss", async () => {
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(async () => {})
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {})
  render(<App />)
  await screen.findAllByRole("button", { name: /Album \d/ })
  await click(/^Guess the album/)
  for (let round = 1; round <= ROUNDS; round++) {
    await findTitle("Listen to the song")
    fireEvent.playing(document.querySelector("audio"))
    const options = getOptions().map(({ textContent }) => textContent)
    // Every fake song is from the first one
    const wrong = options.find((name) => name !== ALBUMS[0].name)
    expect(options).toContain(ALBUMS[0].name)
    await click(round === 1 ? wrong : ALBUMS[0].name)
    await click(NEXT)
  }
  expect((await screen.findByText(/You guessed/)).textContent).toBe(
    `You guessed 4 / ${ROUNDS} albums.`
  )
  expect(screen.queryByText("Challenge a friend")).toBeNull()
  await click("Exit")
  screen.getByText("No misses")
})

test("the first game gives a bracelet, that stays on the home page", async () => {
  await startGame()
  for (let round = 1; round <= ROUNDS; round++) {
    await pick(round !== 1)
    await click(NEXT)
  }
  await screen.findByText("New bracelet!")
  screen.getByText("Finish your first game")
  await click("Exit")
  screen.getByText("Enchanted, earned:")
  await click(/^See all/)
  screen.getByText("Daylight, not earned yet:")
  screen.getByRole("button", { name: "Share my bracelets" })

  cleanup()
  renderInLyricsMode()
  screen.getByText("Enchanted, earned:")
})
