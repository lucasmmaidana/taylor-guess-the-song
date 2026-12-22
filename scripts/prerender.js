/* Writes the first screen into build/index.html, so that it can be read before
   (or without) running any JavaScript. React replaces it when it starts */
import { readFile, writeFile } from "node:fs/promises"
import { createElement } from "react"
import { renderToString } from "react-dom/server"
import { createServer } from "vite"

const FILE = "build/index.html"
const ROOT = '<div id="root"></div>'

const vite = await createServer({
  server: { middlewareMode: true, ws: false },
  appType: "custom",
  logLevel: "error",
})
try {
  const { default: App } = await vite.ssrLoadModule("/src/App.jsx")
  const html = await readFile(FILE, "utf8")
  if (!html.includes(ROOT)) throw new Error(`${FILE} has no empty root`)
  const content = renderToString(createElement(App))
  await writeFile(
    FILE,
    html.replace(ROOT, () => `<div id="root">${content}</div>`)
  )
} finally {
  await vite.close()
}
