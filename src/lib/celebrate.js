// Celebration: shower of colorful ribbons & sprinkles that fall and fade.
const COLORS = ['#f2b705', '#1f6fb2', '#e06050', '#4aaa5a', '#c9456b', '#8a3abf', '#f4c430', '#2f86cf', '#ff8c42', '#9b5de5', '#00b4d8', '#ef476f']

export function celebrate(count = 46) {
  if (typeof document === 'undefined') return
  const layer = document.createElement('div')
  layer.className = 'celebrate-layer'
  document.body.appendChild(layer)

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div')
    p.className = 'celebrate-piece'
    const size = 6 + Math.random() * 8
    const ribbon = Math.random() < 0.5
    p.style.left = Math.random() * 100 + 'vw'
    p.style.background = COLORS[Math.floor(Math.random() * COLORS.length)]
    p.style.width = (ribbon ? size * 0.5 : size) + 'px'
    p.style.height = (ribbon ? size * 2.2 : size) + 'px'
    p.style.borderRadius = ribbon ? '2px' : '50%'
    p.style.animationDuration = (2.4 + Math.random() * 1.8) + 's'
    p.style.animationDelay = (Math.random() * 0.6) + 's'
    layer.appendChild(p)
    setTimeout(() => p.remove(), 5200)
  }
  setTimeout(() => layer.remove(), 5600)
}