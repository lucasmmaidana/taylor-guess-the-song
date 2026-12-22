import "./App.scss"
import { useAlbums } from "./hooks/useAlbums"
import { useGame } from "./hooks/useGame"
import Home from "./pages/Home"
import Over from "./pages/Over"
import Quiz from "./pages/Quiz"

function App() {
  const albums = useAlbums()
  const game = useGame()

  switch (game.screen) {
    case "quiz":
      return <Quiz game={game} />
    case "over":
      return <Over game={game} />
    default:
      return <Home {...albums} onSelect={game.start} />
  }
}

export default App
