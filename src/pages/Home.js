import React, { useContext } from "react"

import { Context } from "../Context"

import AlbumCard from "../components/AlbumCard"
import Loader from "../components/AlbumsLoader"

function Home() {
  const { ARTIST, albums, isAlbumsLoading } = useContext(Context)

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
        <h3>Choose your favorite album</h3>
        <div className="albums-list">
          {isAlbumsLoading ? (
            <Loader />
          ) : (
            albums.map((item) => <AlbumCard key={item.id} album={item} />)
          )}
        </div>
      </main>
    </div>
  )
}

export default Home
