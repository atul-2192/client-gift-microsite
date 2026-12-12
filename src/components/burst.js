const glyphs = ['♥', '❤', '💖', '🌸', '🌹', '💕', '✿']

export function burstHearts(x, y, count = 18) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) count = 4
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span')
    el.className = 'burst-heart'
    el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)]
    const angle = Math.random() * Math.PI * 2
    const dist = 60 + Math.random() * 160
    el.style.left = `${x}px`
    el.style.top = `${y}px`
    el.style.setProperty('--dx', `${Math.cos(angle) * dist}px`)
    el.style.setProperty('--dy', `${Math.sin(angle) * dist - 80}px`)
    el.style.setProperty('--r', `${(Math.random() - 0.5) * 120}deg`)
    el.style.fontSize = `${14 + Math.random() * 22}px`
    document.body.appendChild(el)
    el.addEventListener('animationend', () => el.remove())
  }
}
