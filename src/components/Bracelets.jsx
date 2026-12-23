import { useState } from "react"
import { BRACELETS, getBracelets } from "../game/bracelets"
import { getBraceletsStory } from "../share/story"
import Bracelet from "./Bracelet"
import ShareImageButton from "./ShareImageButton"

/* How many are seen at first */
const PREVIEW = 3

/* The friendship bracelets: the last ones that were earned and what is left for
   the others */
function Bracelets({ earned }) {
  const [isOpen, setIsOpen] = useState(false)
  const missing = BRACELETS.filter(({ id }) => !earned.includes(id))
  const all = [...getBracelets(earned).reverse(), ...missing]

  return (
    <section className="bracelets">
      <div className="challenges-title">
        <h3>Friendship bracelets</h3>
        <span className="day-streak">
          {earned.length} / {BRACELETS.length}
        </span>
      </div>
      <ul>
        {all.slice(0, isOpen ? all.length : PREVIEW).map((bracelet) => {
          const isEarned = earned.includes(bracelet.id)
          return (
            <li key={bracelet.id}>
              <Bracelet bracelet={bracelet} isEarned={isEarned} />
              <span className="visually-hidden">
                {bracelet.text}, {isEarned ? "earned" : "not earned yet"}:
              </span>
              <span className="goal">{bracelet.goal}</span>
            </li>
          )
        })}
      </ul>
      <button
        className="button-text"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? "See fewer" : `See all ${BRACELETS.length}`}
      </button>
      {/* The picture is made when the button shows up */}
      {isOpen && earned.length > 0 && (
        <ShareImageButton
          className="button-text"
          story={getBraceletsStory(earned)}
        >
          Share my bracelets
        </ShareImageButton>
      )}
    </section>
  )
}

export default Bracelets
