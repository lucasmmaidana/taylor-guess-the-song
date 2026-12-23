import { afterEach, expect, test, vi } from "vitest"
import { act, cleanup, render } from "@testing-library/react"
import TextSwap from "./TextSwap"

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

test("the new text is read at once, and seen when the other one left", () => {
  vi.useFakeTimers()
  const { container, rerender } = render(<TextSwap>Guess</TextSwap>)
  const [read, seen] = container.children
  rerender(<TextSwap>Correct!</TextSwap>)
  expect(read.textContent).toBe("Correct!")
  expect(seen.textContent).toBe("Guess")
  expect(seen.className).toMatch("is-exit")

  act(() => vi.advanceTimersByTime(200))
  expect(seen.textContent).toBe("Correct!")
  expect(seen.className).not.toMatch(/is-/)
})
