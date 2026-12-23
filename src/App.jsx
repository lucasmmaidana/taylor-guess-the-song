import { useState } from "react"
import "./App.scss"
import "./transitions.css"
import { MODES } from "./config"
import { getDuelAlbum } from "./game/duel"
import { useAlbums } from "./hooks/useAlbums"
import { useGame } from "./hooks/useGame"
import Home from "./pages/Home"
import Invite from "./pages/Invite"
import Over from "./pages/Over"
import Quiz from "./pages/Quiz"

function App() {
  const albums = useAlbums()
  const game = useGame()
  const [mode, setMode] = useState(MODES[0].id)

  switch (game.screen) {
    case "invite": {
      const album = getDuelAlbum(game.duel, albums.albums)
      return (
        <Invite
          album={album}
          duel={game.duel}
          onAccept={() => game.startDuel(album)}
          onExit={game.exit}
        />
      )
    }
    case "quiz":
      return <Quiz game={game} albums={albums.albums} />
    case "over":
      return <Over game={game} albums={albums.albums} />
    default:
      return (
        <Home
          {...albums}
          mode={mode}
          records={game.records}
          daily={game.daily}
          days={game.days}
          misses={game.misses}
          collection={game.collection}
          stats={game.stats}
          progress={game.progress}
          bracelets={game.bracelets}
          onDaily={() => game.startDaily(albums.albums, mode)}
          onSurvival={() => game.startSurvival(albums.albums, mode)}
          onExtreme={() => game.startExtreme(albums.albums)}
          onPractice={() => game.startPractice(albums.albums, mode)}
          onEras={() => game.startEras(albums.albums, mode)}
          onCovers={() => game.startCovers(albums.albums)}
          onVerses={() => game.startVerses(albums.albums)}
          onTheme={(theme) => game.startTheme(theme, albums.albums, mode)}
          onModeChange={setMode}
          onQuick={(album) => game.start(album, mode)}
          onWhole={(album, isNew) => game.startWhole(album, mode, isNew)}
        />
      )
  }
}

export default App
