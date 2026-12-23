import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { copyText, shareFile, shareText } from "./share"

const file = new File(["x"], "result.png", { type: "image/png" })
let click

function stubNavigator(stub) {
  vi.stubGlobal("navigator", stub)
}

beforeEach(() => {
  click = vi
    .spyOn(HTMLAnchorElement.prototype, "click")
    .mockImplementation(() => {})
  URL.createObjectURL = () => "blob:x"
  URL.revokeObjectURL = () => {}
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test("shares only the file, where there is a menu for it", async () => {
  const share = vi.fn(async () => {})
  stubNavigator({ canShare: () => true, share })
  expect(await shareFile(file)).toBe("shared")
  expect(share).toHaveBeenCalledWith({ files: [file] })
  expect(click).not.toHaveBeenCalled()
})

test("closing the menu doesn't save the file", async () => {
  const share = async () => {
    throw new DOMException("Closed", "AbortError")
  }
  stubNavigator({ canShare: () => true, share })
  expect(await shareFile(file)).toBe("cancelled")
  expect(click).not.toHaveBeenCalled()
})

test.each([
  ["there is no menu", {}],
  ["the menu doesn't take files", { canShare: () => false }],
  [
    "the menu fails",
    {
      canShare: () => true,
      share: async () => {
        throw new DOMException("No", "NotAllowedError")
      },
    },
  ],
])("saves the file if %s", async (_, stub) => {
  stubNavigator(stub)
  expect(await shareFile(file)).toBe("saved")
  expect(click).toHaveBeenCalledOnce()
})

test("copying tells whether it worked", async () => {
  stubNavigator({ clipboard: { writeText: async () => {} } })
  expect(await copyText("x")).toBe(true)
  stubNavigator({})
  expect(await copyText("x")).toBe(false)
})

test("shares a text, or copies it where there is no menu", async () => {
  const share = vi.fn(async () => {})
  const writeText = vi.fn(async () => {})
  stubNavigator({ share, clipboard: { writeText } })
  expect(await shareText("x")).toBe("shared")
  expect(share).toHaveBeenCalledWith({ text: "x" })
  expect(writeText).not.toHaveBeenCalled()

  share.mockRejectedValue(new DOMException("Closed", "AbortError"))
  expect(await shareText("x")).toBe("cancelled")
  stubNavigator({ clipboard: { writeText } })
  expect(await shareText("x")).toBe("copied")
  stubNavigator({})
  expect(await shareText("x")).toBe("failed")
})
