/* Development only: a switch to run the game with worst-case data.
   The choice lives in the URL (?data=worst) so it survives a reload */
import "./dataToggle.css"
import { createFakeFetch, DATASETS } from "./fixtures"

const selected = new URLSearchParams(location.search).get("data")

if (DATASETS[selected]) {
  window.fetch = createFakeFetch(DATASETS[selected], window.fetch.bind(window))
}

const nav = document.createElement("nav")
nav.className = "data-toggle"
for (const [id, label] of [
  ["", "Live data"],
  ...Object.entries(DATASETS).map(([id, { label }]) => [id, label]),
]) {
  const link = document.createElement("a")
  link.href = id ? `?data=${id}` : location.pathname
  link.textContent = label
  if (id === (DATASETS[selected] ? selected : "")) {
    link.setAttribute("aria-current", "true")
  }
  nav.append(link)
}
document.body.append(nav)
