// The red cloth cover. The drawing (SVG) makes the white stitches.
// It has two sides: the cloth outside, and printed paper inside that you see while it opens.
function Cover({ owner, year, isClosed, onOpen }) {
  return (
    <div className="cover" onClick={onOpen} inert={!isClosed}>
      <div className="outside">
        <svg className="stitches" aria-hidden="true">
          <defs>
            <pattern id="stitches" width="56" height="56" patternUnits="userSpaceOnUse">
              <path
                d="M0 28 28 0 56 28 28 56Z"
                fill="none"
                stroke="#fff"
                strokeWidth="2.2"
                strokeDasharray="8 5.2"
                strokeLinecap="round"
              />
              <circle cx="28" cy="28" r="2.6" fill="#ffce4f" />
            </pattern>
          </defs>
          <rect x="14%" y="6%" width="79%" height="88%" fill="url(#stitches)" opacity=".5" />
          <g fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="12 9">
            <rect x="11%" y="4%" width="85%" height="92%" rx="8" />
            <rect x="14%" y="6%" width="79%" height="88%" rx="4" />
          </g>
        </svg>

        <div className="plate">
          <h1>{owner}</h1>
          <p>My personal diary</p>
          <p className="year">{year}</p>
        </div>

        {/* A click here also reaches the cover's onClick, so it needs no handler of its own. */}
        <button className="open">Open diary</button>
        <div className="shade" />
      </div>

      <div className="inside" aria-hidden="true">
        <div className="endpaper" />
        <div className="shade" />
      </div>
    </div>
  )
}

export default Cover
