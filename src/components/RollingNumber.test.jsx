import { afterEach, expect, test } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import RollingNumber from "./RollingNumber"

afterEach(cleanup)

test("only the digits that change are new, and it's read as one number", () => {
  const getDigits = () => [...document.querySelectorAll(".digit")]
  const { rerender } = render(<RollingNumber>195</RollingNumber>)
  const [one, , five] = getDigits()
  expect(one.className).toBe("digit")

  rerender(<RollingNumber>1,185</RollingNumber>)
  const digits = getDigits()
  expect(digits.map(({ textContent }) => textContent).join("")).toBe("1,185")
  expect(digits[2]).toBe(one)
  expect(digits[4]).toBe(five)
  expect(digits[3].className).toBe("digit rolling")
  screen.getByText("1,185")
})
