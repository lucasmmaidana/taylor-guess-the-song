/* In public/, as the page is also rendered when it's built */
function Icon({ name }) {
  return <img src={`/icons/${name}.webp`} alt="" width="96" height="96" />
}

export default Icon
