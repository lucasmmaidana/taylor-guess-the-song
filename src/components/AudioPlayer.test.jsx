import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import AudioPlayer from "./AudioPlayer"

let audio
const button = () => screen.getByRole("button")
const hasSpinner = () => document.querySelector(".spinner") !== null

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(
    async function () {
      this.dispatchEvent(new Event("play"))
    }
  )
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function () {
    this.dispatchEvent(new Event("pause"))
  })
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {})
  render(<AudioPlayer src="https://example.com/1.m4a" onStart={() => {}} onUnavailable={() => {}} />)
  audio = document.querySelector("audio")
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test("shows a spinner until the song sounds, also if it stalls", () => {
  expect(hasSpinner()).toBe(true)
  fireEvent.playing(audio)
  expect(hasSpinner()).toBe(false)
  expect(button().getAttribute("aria-label")).toBe("Stop")
  fireEvent.waiting(audio)
  expect(hasSpinner()).toBe(true)
  // It can be stopped before it sounds
  fireEvent.click(button())
  expect(hasSpinner()).toBe(false)
  expect(button().getAttribute("aria-label")).toBe("Play")
})

test("a song that fails can be tried again at once", () => {
  fireEvent.error(audio)
  expect(hasSpinner()).toBe(false)
  screen.getByRole("alert")
  fireEvent.click(button())
  expect(screen.queryByRole("alert")).toBeNull()
  expect(hasSpinner()).toBe(true)
})
