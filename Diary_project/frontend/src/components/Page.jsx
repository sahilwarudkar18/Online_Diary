// One page of the diary. `side` is "left" or "right". `children` is whatever is on the page.
function Page({ side, title, subtitle, children }) {
  return (
    <section className={`page ${side}`}>
      <h2>{title}</h2>
      <p className="sub">{subtitle}</p>
      {children}
    </section>
  )
}

export default Page
