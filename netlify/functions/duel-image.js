import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { Resvg } from "@resvg/resvg-js"
import { parseDuel } from "../../src/game/duel.js"
import { drawDuel } from "../drawDuel.js"

const FONTS = ["merriweather-700", "merriweather-900", "poppins-600"]

// A link always has the same picture
const CACHE = "public, max-age=31536000, immutable"

/* The picture of a duel, for the previews of its link. The files it reads are in
   `included_files` (netlify.toml) */
export default async function duelImage(request) {
  const url = new URL(request.url)
  const pathname = url.pathname
    .replace("/duel-image/", "/duel/")
    .replace(/\.png$/, "")
  const duel = parseDuel({ pathname, search: "" })
  if (!duel) return Response.redirect(`${url.origin}/social.png`, 302)

  const cat = await readFile(resolve("src/share/cat.png"), "base64")
  const image = new Resvg(drawDuel(duel, `data:image/png;base64,${cat}`), {
    font: {
      loadSystemFonts: false,
      fontFiles: FONTS.map((name) => resolve(`netlify/assets/${name}.ttf`)),
    },
  })
  return new Response(image.render().asPng(), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": CACHE,
      "Netlify-CDN-Cache-Control": `${CACHE}, durable`,
    },
  })
}

export const config = { path: "/duel-image/*" }
