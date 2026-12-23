import { addDuelTags } from "../tags.js"

/* The apps where a link is shared don't run the JavaScript of the page, so what
   they show has to be in the HTML already */
export default async function duel(request, context) {
  const response = await context.next()
  if (!response.headers.get("content-type")?.includes("text/html")) {
    return response
  }
  const headers = new Headers(response.headers)
  // They were for the page before the change
  headers.delete("content-length")
  headers.delete("etag")
  const html = addDuelTags(await response.text(), request.url)
  return new Response(html, { status: response.status, headers })
}

export const config = {
  path: "/duel/*",
  // The duel can be played anyway: only the preview is the usual one
  onError: "bypass",
}
