import { SURPRISE_BONUS } from "../config"

const DRAWINGS = {
  guitar: (
    <g transform="rotate(40 24 24)">
      <rect x="21.500" y="2" width="5" height="25" rx="1" fill="#7b4a2b" />
      <rect x="20" y="-3" width="8" height="8" rx="2" fill="#5a3420" />
      <path
        d="M24 19c5 0 8 2.500 8 6 0 2.500-1.500 3.500-1.500 5.500s4 3.500 4 8.500c0 6-4.500 9-10.500 9s-10.500-3-10.500-9c0-5 4-6.500 4-8.500s-1.500-3-1.500-5.500c0-3.500 3-6 8-6Z"
        fill="#f6ad55"
      />
      <circle cx="24" cy="31" r="4" fill="#5a3420" />
      <rect x="19" y="40" width="10" height="2.500" rx="1" fill="#7b4a2b" />
      <path d="M22.700 0v40M25.300 0v40" stroke="#fffaf0" strokeWidth="0.700" />
    </g>
  ),
  piano: (
    <g>
      <path
        d="M4 17C4 9 12 5 21 7s8 8 14 8 9 2 9 7v6H4Z"
        fill="#f590bb"
      />
      <rect x="3" y="25" width="42" height="15" rx="2.500" fill="#b83280" />
      <rect x="6" y="28" width="36" height="9" rx="1" fill="#ffffff" />
      <path
        d="M12 28v9M18 28v9M24 28v9M30 28v9M36 28v9"
        stroke="#d6bcfa"
        strokeWidth="0.800"
      />
      <path
        d="M12 28v5.500M18 28v5.500M30 28v5.500M36 28v5.500"
        stroke="#322659"
        strokeWidth="3"
      />
      <path d="M8 40v6M40 40v6" stroke="#b83280" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
}

/* Tells that this song is a surprise one */
function SurpriseBanner({ instrument }) {
  return (
    <div className="surprise-banner" role="status">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        {DRAWINGS[instrument]}
      </svg>
      <p>
        <strong>Surprise song!</strong>
        <span>Guess it for {SURPRISE_BONUS} extra points</span>
      </p>
    </div>
  )
}

export default SurpriseBanner
