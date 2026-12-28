import { useState } from "react"
import "./App.scss"
import "./transitions.css"
import { MODES } from "./config"
import { getToday } from "./game/daily"
import { getDuelAlbum } from "./game/duel"
import { useAlbums } from "./hooks/useAlbums"
import { useBack, useHistory } from "./hooks/useBack"
import { useGame } from "./hooks/useGame"
import Home from "./pages/Home"
import Invite from "./pages/Invite"
import Over from "./pages/Over"
import Quiz from "./pages/Quiz"
import Titles from "./pages/Titles"

function App() {
  const albums = useAlbums()
  const game = useGame()
  const [mode, setMode] = useState(MODES[0].id)
  // The day that is chosen in the calendar, while it's open. It goes back to it
  // after playing one
  const [calendarDate, setCalendarDate] = useState(null)
  const isPlaying = ["quiz", "over"].includes(game.screen)

  useHistory()
  // The calendar waits below the game, and it closes by itself when it's there
  useBack(isPlaying && calendarDate !== null, () => setCalendarDate(null))
  useBack(isPlaying, game.exit)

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
      if (game.kind === "titles") return <Titles game={game} />
      return <Quiz game={game} albums={albums.albums} />
    case "over":
      return (
        <Over
          game={game}
          albums={albums.albums}
          isBack={game.isReview || calendarDate !== null}
        />
      )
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
          calendarDate={calendarDate}
          onCalendar={() => setCalendarDate(getToday())}
          onDayChange={setCalendarDate}
          onDay={(date) => game.startDaily(albums.albums, mode, date)}
          onDaily={() => game.startDaily(albums.albums, mode)}
          onSurvival={() => game.startSurvival(albums.albums, mode)}
          onExtreme={() => game.startExtreme(albums.albums)}
          onPractice={() => game.startPractice(albums.albums, mode)}
          onEras={() => game.startEras(albums.albums, mode)}
          onCovers={() => game.startCovers(albums.albums)}
          onVerses={() => game.startVerses(albums.albums)}
          onTitles={() => game.startTitles(albums.albums)}
          onTheme={(theme) => game.startTheme(theme, albums.albums, mode)}
          onModeChange={setMode}
          onQuick={(album) => game.start(album, mode)}
          onWhole={(album, isNew) => game.startWhole(album, mode, isNew)}
        />
      )
  }
}

export default App
