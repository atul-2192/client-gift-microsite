import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/** Petals & hearts drifting down across the whole page (pure CSS animation). */
export function FallingPetals({ count = 22 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * -20,
        dur: 12 + Math.random() * 14,
        size: 10 + Math.random() * 16,
        glyph: ['🌸', '♥', '🌷', '❀', '💗'][i % 5],
        sway: 40 + Math.random() * 80,
      })),
    [count],
  )
  return (
    <div className="petals" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          style={{
            left: `${p.left}%`,
            fontSize: p.size,
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
            '--sway': `${p.sway}px`,
          }}
        >
          {p.glyph}
        </span>
      ))}
    </div>
  )
}

/** Tiny hearts that trail the cursor on desktop. */
export function CursorTrail() {
  const [hearts, setHearts] = useState([])
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return
    let last = 0
    let id = 0
    const onMove = (e) => {
      const now = performance.now()
      if (now - last < 70) return
      last = now
      const h = { id: id++, x: e.clientX, y: e.clientY }
      setHearts((s) => [...s.slice(-14), h])
      setTimeout(() => setHearts((s) => s.filter((x) => x.id !== h.id)), 900)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])
  return (
    <div className="trail" aria-hidden="true">
      <AnimatePresence>
        {hearts.map((h) => (
          <motion.span
            key={h.id}
            style={{ left: h.x, top: h.y }}
            initial={{ opacity: 0.9, scale: 0.4, y: 0 }}
            animate={{ opacity: 0, scale: 1.2, y: -40 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          >
            ♥
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  )
}

/** Intro curtain with a beating heart. */
export function Loader() {
  const [show, setShow] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setShow(false), 1600)
    return () => clearTimeout(t)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="loader"
          exit={{ clipPath: 'circle(0% at 50% 50%)' }}
          initial={{ clipPath: 'circle(150% at 50% 50%)' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.div
            className="loader__heart"
            animate={{ scale: [1, 1.3, 1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            ♥
          </motion.div>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            for Soumya
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
