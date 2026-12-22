import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./fonts.css"
import "./index.css"
import App from "./App"

if (import.meta.env.DEV) await import("./dev/dataToggle")

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
)
