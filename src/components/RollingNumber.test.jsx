import { afterEach, expect, test } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import RollingNumber from "./RollingNumber"

afterEach(cleanup)

const getTexts = (selector) =>
  [...document.querySelectorAll(selector)].map((element) => element.textContent)

test("only the digits that change are replaced, and it's read as one number", () => {
  const { rerender } = render(<RollingNumber>195</RollingNumber>)
  expect(getTexts(".t-digit-slot")).toEqual([])

  rerender(<RollingNumber>183</RollingNumber>)
  expect(getTexts("[data-same]")).toEqual(["1"])
  expect(getTexts(".t-digit-old")).toEqual(["9", "5"])
  expect(getTexts(".t-digit")).toEqual(["1", "8", "3"])
  screen.getByText("183")
})

test("each digit takes the place of the one that was there, from the right", () => {
  const { rerender } = render(<RollingNumber>195</RollingNumber>)
  rerender(<RollingNumber>1,240</RollingNumber>)
  expect(getTexts(".t-digit-slot")).toEqual(["1", "12", "94", "50"])
  // The comma isn't a digit
  expect(getTexts("[data-same]")).toEqual([","])
})
