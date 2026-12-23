/* The official badge, as Apple gives it: only one on each screen, 30px high or
   more, with some space around and without any effect. The rules are in
   https://marketing.services.apple/apple-music-identity-guidelines */
function AppleMusicBadge({ href }) {
  return (
    <a
      className="apple-music-badge"
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      <img
        src="/apple-music-badge.svg"
        alt="Listen on Apple Music"
        width="141"
        height="41"
      />
    </a>
  )
}

export default AppleMusicBadge
