import { useState } from 'react'

// Renders a long list in chunks of `limit`, revealing `limit` more per click.
// as="tr"  -> rows + a control <tr> (inside <tbody>, pass cols)
// as="li"  -> items + a control <li> (inside <ul className="list">)
export default function ShowMore({ rows, render, limit = 10, cols = 1, as = 'tr' }) {
  const [visible, setVisible] = useState(limit)
  if (!rows || rows.length === 0) return null
  const shown = rows.slice(0, visible)
  const hasMore = visible < rows.length

  const control = (hasMore || visible > limit) ? (
    as === 'tr' ? (
      <tr>
        <td colSpan={cols} style={{ textAlign: 'center', padding: '.7rem' }}>
          {hasMore && <button className="btn btn-outline btn-sm" onClick={() => setVisible(v => Math.min(v + limit, rows.length))}>Show more ({Math.min(limit, rows.length - visible)} more)</button>}
          {visible > limit && <button className="btn btn-outline btn-sm" style={{ marginLeft: '.5rem' }} onClick={() => setVisible(limit)}>Show less</button>}
        </td>
      </tr>
    ) : (
      <li style={{ justifyContent: 'center' }}>
        {hasMore && <button className="btn btn-outline btn-sm" onClick={() => setVisible(v => Math.min(v + limit, rows.length))}>Show more ({Math.min(limit, rows.length - visible)} more)</button>}
        {visible > limit && <button className="btn btn-outline btn-sm" style={{ marginLeft: '.5rem' }} onClick={() => setVisible(limit)}>Show less</button>}
      </li>
    )
  ) : null

  return (
    <>
      {shown.map((r, i) => render(r, i))}
      {control}
    </>
  )
}