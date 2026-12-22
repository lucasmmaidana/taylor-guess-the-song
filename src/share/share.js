function download(file) {
  const url = URL.createObjectURL(file)
  const link = document.createElement("a")
  link.href = url
  link.download = file.name
  link.click()
  // Later, as some browsers haven't started reading it yet
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/* Opens the phone's own menu, or saves the file where there isn't one.
   Resolves to "shared", "saved" or "cancelled" */
export async function shareFile(file) {
  // Without a text: with one, some apps don't offer their stories
  const data = { files: [file] }
  if (navigator.canShare?.(data)) {
    try {
      await navigator.share(data)
      return "shared"
    } catch (error) {
      if (error.name === "AbortError") return "cancelled"
    }
  }
  download(file)
  return "saved"
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
