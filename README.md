![Project cover Guess the song](https://1.bp.blogspot.com/-QW5Z3zsVStc/YBR5h3STYFI/AAAAAAACb1Q/7vBzpdgsD0AzLpDwMRS0lPrgPY_ZpjffgCLcBGAsYHQ/s2000/social.png)

# Guess the song - Taylor Swift
Quiz game made with React and Vite: read two lines of a song, or listen to a few seconds of it, and guess which one it is.

[**📱 Prototype in Figma**](https://www.figma.com/proto/F36sSIDponxiFMix3ALfK2/Guess-the-Song-Taylor-Swift?node-id=1%3A3&scaling=scale-down)

### APIs
* [iTunes Search API](https://performance-partners.apple.com/search-api) for albums, songs and audio previews (no API key needed)
* [lyrics.ovh](https://lyricsovh.docs.apiary.io/) for lyrics

> **You can change the artist, the albums and the number of rounds in `src/config.js`**

After each answer the next song (or the result, after the last one) starts on its own (`NEXT_SONG_SECONDS` in `src/config.js`), or right away with "Next song".

"All albums" mixes the songs of the whole discography, asking once for those that were recorded again.

The daily challenge has the same five songs for everybody, one set for each mode. It can be played once a day, going on later if it's left halfway, and its result can be shared as a picture for a story or as a text. Albums, survival and duels can be shared as a picture too. The days in a row with a finished challenge, in any mode, are counted too.

An album can be played in a quick game of 5 songs or whole, with all of them. After a quick game "Play the whole album" goes on to the other one. The options are songs of the album too, but those that were already asked give their place to songs of other albums, so that the last ones can't be found by ruling out. Its record is how many were guessed, and with no misses, in any mode, the album goes to the shelf of the home page. If it's left halfway, it can be continued later or started over.

Below the ways to play an album are its stats, for the chosen mode. They count its quick games, whole ones and duels, and are saved in the browser.

Some games have up to two surprise songs (`src/game/surprises.js`), like the acoustic set of the Eras Tour, and never the first one. Each gives 500 extra points (`SURPRISE_BONUS`). They are extra, between two of the 5 songs of "All albums" or the 12 of Eras Tour, and aren't counted with them. They come from the seed, so that both players of a duel get the same.

Survival mixes the songs of every album until the first wrong answer. Its record is how many were guessed in a row.

Extreme has five songs of any album, always by audio. It starts with 1 second of each one, and 2 more can be unlocked up to 4 times. See the points below.

Eras Tour goes through the original albums in order, with one song of each. The ones recorded again belong to the era of the first one, and the options are always from the same era, over the colors of its cover.

Guess the album is played by audio, with covers as options: never the two editions of the same album. Finish the lyric shows a line and asks for the next one, among others of the same song. Neither of them adds songs to Practice.

Track 5 has the fifth song of each album, and From the Vault the ones released only when an album was recorded again (`src/game/themes.js`). The options are songs of the same kind, and never one that was already asked.

Fill the title is against the clock: 45 seconds to choose the word that is missing in each title (`src/game/blanks.js`). A right answer stops the clock while it's shown, and a wrong one takes 3 seconds. No option makes another title of hers. Its record is how many were completed, and it doesn't count for Practice nor for the best streak.

Of these games, only Eras Tour can be sent as a duel.

The friendship bracelets are the achievements of the game: 13 feats in `src/game/bracelets.js`, given when a game ends. Those that can be told from what was already saved, like the albums on the shelf, are given when the page is opened.

Practice has the songs that were missed in any game, one list for each mode. A song leaves it after two right answers (`HITS_TO_LEARN`). It gives no record.

### Duels
At the end of a game, "Challenge a friend" makes a link with the same songs and the points of each one. There is no server: the friend sees both results, and can send them back as a text. Both scores start without a streak. A duel of survival only has the seed that decides the songs: whoever guesses more in a row wins, and the points break a tie.

The link has its own preview, with the points to beat. Two Netlify functions make it, only when a duel is opened or shared: `netlify/edge-functions/duel.js` changes the tags of the page and `netlify/functions/duel-image.js` draws the picture. The modules of `src` that they use need the extension in their imports.

### Apple's terms
Previews and covers can be used to promote the music, not as entertainment on their own: they have to be next to a link to it, previews need the credit "Provided courtesy of iTunes" and can't be saved. The link is the official badge, which can't be changed: see its [rules](https://marketing.services.apple/apple-music-identity-guidelines). See "Legal" in the [documentation](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/index.html).

### Score
Each correct song gives from 200 points, if it's answered at once, to 20, after 10 seconds. The time counts from when the lyrics are shown or the song starts to sound, and until then the options are blocked. In extreme the first figure goes down by 40 with each unlock, and the time takes up to half of it. The points are multiplied by the current streak, up to ×5. The streak goes on from one game to the next (challenges, practice, those of "More games" and duels have their own), and ends with a wrong answer or by leaving a question unanswered. The best streak, and the best score of each album and mode, are saved in the browser.

## Scripts

Requires Node 22.13 or newer and Yarn 1.

| Command | |
| --- | --- |
| `yarn start` | Development server on http://localhost:3000 |
| `yarn build` | Production build in `build/`, with the first screen already in the HTML |
| `yarn preview` | Serves the production build |
| `yarn test` | Tests |
| `yarn lint` | ESLint |

## Structure

* `src/api` talks to iTunes and lyrics.ovh
* `src/game` has the rules of the game, without React
* `src/share` draws the picture of a result and shares it
* `src/hooks` connects both with the components
* `src/pages` and `src/components` are the UI
