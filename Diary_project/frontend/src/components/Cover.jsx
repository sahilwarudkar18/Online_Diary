// The red cloth cover. The drawing (SVG) makes the white stitches.
function Cover({ owner, year, isOpen, onOpen }) {
  return (
    <div className="cover" onClick={onOpen} inert={isOpen}>
      <svg aria-hidden="true">
        <defs>
          <pattern id="stitches" width="56" height="56" patternUnits="userSpaceOnUse">
            <path
              d="M0 28 28 0 56 28 28 56Z"
              fill="none"
              stroke="#fff"
              strokeWidth="2.4"
              strokeDasharray="8 5.2"
              strokeLinecap="round"
            />
            <circle cx="28" cy="28" r="2.6" fill="#fff" />
          </pattern>
        </defs>
        <rect x="13%" y="5%" width="80%" height="90%" fill="url(#stitches)" opacity=".62" />
        <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="13 9">
          <rect x="10%" y="3%" width="86%" height="94%" rx="6" />
          <rect x="13%" y="5%" width="80%" height="90%" rx="3" />
        </g>
      </svg>

      <div className="plate">
        <h1>{owner}</h1>
        <p>My personal diary</p>
        <p>{year}</p>
      </div>

      {/* A click here also reaches the cover's onClick, so it needs no handler of its own. */}
      <button className="open">Open diary</button>
    </div>
  )
}

export default Cover
