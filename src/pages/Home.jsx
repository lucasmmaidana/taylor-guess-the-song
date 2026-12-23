import {
  ALBUMS,
  ALL_ALBUMS_NAME,
  ARTIST,
  CLIP_SECONDS,
  EXTREME_SECONDS,
  HITS_TO_LEARN,
  OPTIONS_PER_ROUND,
  UNLOCK_SECONDS,
} from "../config"
import AlbumCard from "../components/AlbumCard"
import AlbumCarousel from "../components/AlbumCarousel"
import AlbumPlaceholder from "../components/AlbumPlaceholder"
import AppleMusicBadge from "../components/AppleMusicBadge"
import Challenges from "../components/Challenges"
import DayStreak from "../components/DayStreak"
import ErrorMessage from "../components/ErrorMessage"
import ModePicker from "../components/ModePicker"
import Shelf from "../components/Shelf"
import { createAllAlbums } from "../game/allAlbums"
import { ARTIST_URL } from "../game/appleMusic"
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
  onDaily,
  onSurvival,
  onExtreme,
  onPractice,
  onModeChange,
  onSelect,
}) {
  const names = [ALL_ALBUMS_NAME, ...ALBUMS.map(({ name }) => name)]
  const choices =
    albums.length > 1 ? [createAllAlbums(albums), ...albums] : albums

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
          <DayStreak days={days} />
        </div>
        <Challenges
          daily={daily}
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
                    isCompleted={collection.includes(album.id)}
                    record={records.scores[recordKey(mode, album)]}
                    // The first ones may be in view
                    loading={i < 4 || i === choices.length - 1 ? "eager" : "lazy"}
                    onSelect={onSelect}
                  />
                ))}
          </AlbumCarousel>
        )}
        <Shelf albums={albums} collection={collection} />
      </main>
      <footer>
        <h3>How to play</h3>
        <p>
          Read two lines of a {ARTIST} song, or listen to {CLIP_SECONDS} seconds
          of it, and choose its title out of {OPTIONS_PER_ROUND}. The faster you
          answer, the more points you get. Play one of her {ALBUMS.length} albums
          or all of them at once, and come back every day for a new challenge
          with the same songs for everybody.
        </p>
        <p>
          Survival goes on until you miss a song. Extreme starts with{" "}
          {EXTREME_SECONDS} second of each one: you can unlock {UNLOCK_SECONDS}{" "}
          more at a time, for fewer points. Practice has the ones you missed in
          any game, until you get each one right {HITS_TO_LEARN} times.
        </p>
        <p>
          At the end of a game with an album you can play it whole. Guess every
          song and its cover goes to your shelf.
        </p>
        <p>Covers and previews provided courtesy of iTunes.</p>
        <AppleMusicBadge href={ARTIST_URL} />
      </footer>
    </div>
  )
}

export default Home
