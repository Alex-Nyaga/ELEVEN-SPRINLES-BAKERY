import { useEffect, useMemo, useState } from 'react'

// A select that covers a full (optionally grouped) list AND an "Other…" that
// lets the user type a custom value. Custom values last for the session only
// (not persisted) and the input collapses once a value is entered.
export default function SelectOther({
  value, onChange, options = [], groups = null,
  placeholder = 'Select…', otherLabel = 'Other…', id,
}) {
  const flat = useMemo(() => (groups ? groups.flatMap(g => g.items) : options), [groups, options])
  const [custom, setCustom] = useState([]) // session-only custom values
  const all = useMemo(() => [...flat, ...custom.filter(c => !flat.includes(c))], [flat, custom])

  const isCustomValue = value && !all.includes(value)
  const [customMode, setCustomMode] = useState(!!isCustomValue)
  useEffect(() => { if (isCustomValue) setCustomMode(true) }, [isCustomValue])

  const handleSelect = (e) => {
    const v = e.target.value
    if (v === '__other__') { setCustomMode(true); onChange(''); return }
    setCustomMode(false)
    onChange(v)
  }

  const handleCustom = (text) => {
    onChange(text)
    if (text && !all.includes(text) && !custom.includes(text)) setCustom(c => [...c, text])
  }

  const opt = (o) => <option key={o} value={o}>{o}</option>

  return (
    <>
      <select id={id} value={customMode ? '__other__' : (value || '')} onChange={handleSelect}>
        <option value="">{placeholder}</option>
        {groups
          ? groups.map(g => <optgroup key={g.label} label={g.label}>{g.items.map(opt)}</optgroup>)
          : options.map(opt)}
        {custom.filter(c => !flat.includes(c)).map(opt)}
        <option value="__other__">{otherLabel}</option>
      </select>
      {customMode && (
        <input
          autoFocus type="text" value={value || ''} placeholder="Type your own…"
          onChange={e => handleCustom(e.target.value)}
          onBlur={() => setCustomMode(false)}
          style={{ marginTop: '.4rem' }}
        />
      )}
    </>
  )
}