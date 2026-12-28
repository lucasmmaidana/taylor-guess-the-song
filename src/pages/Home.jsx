import { useState } from "react"
import {
  ALBUMS,
  ALL_ALBUMS_NAME,
  ARTIST,
  CLIP_SECONDS,
  EXTREME_SECONDS,
  HITS_TO_LEARN,
  OPTIONS_PER_ROUND,
  ROUNDS,
  SURPRISE_BONUS,
  TITLES_PENALTY,
  TITLES_SECONDS,
  UNLOCK_SECONDS,
} from "../config"
import AlbumCard from "../components/AlbumCard"
import AlbumCarousel from "../components/AlbumCarousel"
import AlbumDialog from "../components/AlbumDialog"
import AlbumPlaceholder from "../components/AlbumPlaceholder"
import AppleMusicBadge from "../components/AppleMusicBadge"
import CalendarButton from "../components/CalendarButton"
import CalendarDialog from "../components/CalendarDialog"
import Challenges from "../components/Challenges"
import ErrorMessage from "../components/ErrorMessage"
import ModePicker from "../components/ModePicker"
import Bracelets from "../components/Bracelets"
import MoreGames from "../components/MoreGames"
import Shelf from "../components/Shelf"
import { createAllAlbums } from "../game/allAlbums"
import { ARTIST_URL } from "../game/appleMusic"
import { BRACELETS } from "../game/bracelets"
import { ERAS } from "../game/eras"
import { getProgressKey } from "../game/progress"
import { recordKey } from "../game/score"

function Home({
  albums,
  status,
  retry,
  mode,
  records,
  daily,
  days,
  misses,
  collection,
  stats,
  progress,
  bracelets,
  calendarDate,
  onCalendar,
  onDayChange,
  onDay,
  onDaily,
  onSurvival,
  onExtreme,
  onPractice,
  onEras,
  onCovers,
  onVerses,
  onTitles,
  onTheme,
  onModeChange,
  onQuick,
  onWhole,
}) {
  // The album that was chosen and its cover in the carousel
  const [chosen, setChosen] = useState(null)
  const names = [ALL_ALBUMS_NAME, ...ALBUMS.map(({ name }) => name)]
  const choices =
    albums.length > 1 ? [createAllAlbums(albums), ...albums] : albums

  function select(album, origin) {
    // All of them at once can't be played whole, it would never end
    if (album.id === "all") onQuick(album)
    else setChosen({ album, origin })
  }

  return (
    <div className="home main-container">
      <header>
        <h1>
          How well do you know <br />
          <mark>{ARTIST}</mark>’s songs?
        </h1>
        <h2>Let's find out!</h2>
      </header>
      <main>
        <div className="mode-title">
          <h3>Guess by</h3>
          <ModePicker value={mode} onChange={onModeChange} />
        </div>
        <div className="challenges-title">
          <h3>Challenges</h3>
          <CalendarButton days={days} onClick={onCalendar} />
        </div>
        <Challenges
          daily={daily}
          days={days}
          misses={misses}
          mode={mode}
          records={records}
          onDaily={onDaily}
          onSurvival={onSurvival}
          onExtreme={onExtreme}
          onPractice={onPractice}
        />
        <h3>Choose your favorite album</h3>
        {status === "error" ? (
          <ErrorMessage onRetry={retry}>We couldn't load the albums</ErrorMessage>
        ) : (
          <AlbumCarousel isReady={status !== "loading"}>
            {status === "loading"
              ? names.map((name) => (
                  <AlbumPlaceholder key={name} name={name} />
                ))
              : choices.map((album, i) => (
                  <AlbumCard
                    key={album.id}
                    album={album}
                    isChosen={chosen?.album.id === album.id}
                    isCompleted={collection.includes(album.id)}
                    record={records.scores[recordKey(mode, album)]}
                    // The first ones may be in view
                    loading={i < 4 || i === choices.length - 1 ? "eager" : "lazy"}
                    onSelect={select}
                  />
                ))}
          </AlbumCarousel>
        )}
        <MoreGames
          mode={mode}
          records={records}
          onEras={onEras}
          onCovers={onCovers}
          onVerses={onVerses}
          onTitles={onTitles}
          onTheme={onTheme}
        />
        <Shelf albums={albums} collection={collection} />
        <Bracelets earned={bracelets} />
      </main>
      {chosen && (
        <AlbumDialog
          {...chosen}
          mode={mode}
          stats={stats[recordKey(mode, chosen.album)]}
          record={records.scores[recordKey(mode, chosen.album)]}
          wholeRecord={records.scores[recordKey(mode, chosen.album, "whole")]}
          isCompleted={collection.includes(chosen.album.id)}
          onQuick={() => onQuick(chosen.album)}
          progress={progress[getProgressKey(mode, chosen.album)]}
          onWhole={(isNew) => onWhole(chosen.album, isNew)}
          onExit={() => setChosen(null)}
        />
      )}
      {calendarDate && (
        <CalendarDialog
          date={calendarDate}
          daily={daily}
          days={days}
          mode={mode}
          onChoose={onDayChange}
          onModeChange={onModeChange}
          onPlay={onDay}
          onExit={() => onDayChange(null)}
        />
      )}
      <footer>
        <details className="how-to-play">
          <summary>
            <h3>How to play</h3>
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path d="M5 8l5 5 5-5" />
            </svg>
          </summary>
          <p>
            Read two lines of a {ARTIST} song, or listen to {CLIP_SECONDS} seconds
            of it, and choose its title out of {OPTIONS_PER_ROUND}. The faster you
            answer, the more points you get. Play one of her {ALBUMS.length} albums
            or all of them at once, and come back every day for a new challenge
            with the same songs for everybody. If you miss a day, you can play it
            from the calendar.
          </p>
          <p>
            Survival goes on until you miss a song. Extreme starts with{" "}
            {EXTREME_SECONDS} second of each one: you can unlock {UNLOCK_SECONDS}{" "}
            more at a time, for fewer points. Practice has the ones you missed in
            any game, until you get each one right {HITS_TO_LEARN} times.
          </p>
          <p>
            Each album has a quick game of {ROUNDS} songs, or you can play it whole.
            Guess every song and its cover goes to your shelf. If you leave halfway,
            you can continue later.
          </p>
          <p>
            Eras Tour goes through her {ERAS.length} eras in order, with a song of
            each one. In Guess the album you choose the cover instead of the title,
            and in Finish the lyric, the line that comes next. Track 5 and From the
            Vault have {ROUNDS} songs of that kind, and so are all the options. In Fill
            the title you have {TITLES_SECONDS} seconds to complete as many titles as
            you can, and each mistake takes {TITLES_PENALTY} of them.
          </p>
          <p>
            In All albums and Eras Tour there may be one or two extra songs, the surprise ones, as in
            the acoustic set of the tour. Each one gives {SURPRISE_BONUS} extra
            points.
          </p>
          <p>
            There are {BRACELETS.length} friendship bracelets, each one for a feat.
            Collect them all!
          </p>
        </details>
        <p>Covers and previews provided courtesy of iTunes.</p>
        <AppleMusicBadge href={ARTIST_URL} />
      </footer>
    </div>
  )
}

export default Home
