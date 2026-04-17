export default function Topbar({ config }) {
  const c = config || { title: 'AXON HUB', sub: '' }

  return (
    <header className="topbar">
      <div className="topbar-title">
        <h1>{c.title}</h1>
        <span>{c.sub}</span>
      </div>
    </header>
  )
}
