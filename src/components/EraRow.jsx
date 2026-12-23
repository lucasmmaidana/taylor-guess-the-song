import { getEraResults } from "../game/eras"
import Cover from "./Cover"

const getLabel = ({ name, isCorrect }) =>
  `${name}: ${isCorrect === undefined ? "not asked" : isCorrect ? "correct" : "incorrect"}`

/* The covers of the eras in order: how it went with those that were asked, and
   where the player is now */
function EraRow({ albums, answers, current, className = "" }) {
  return (
    <ol className={`era-row ${className}`}>
      {getEraResults(answers).map((era) => {
        const { id, isCorrect } = era
        const result = { true: "right", false: "wrong" }[isCorrect] ?? "next"
        return (
          <li
            key={id}
            className={id === current?.id ? "current" : result}
            aria-current={id === current?.id ? "step" : undefined}
          >
            <Cover
              key={albums.length}
              className="era-cover"
              src={albums.find((album) => album.id === id)?.thumbUrl}
            />
            <span className="visually-hidden">{getLabel(era)}</span>
          </li>
        )
      })}
    </ol>
  )
}

export default EraRow
