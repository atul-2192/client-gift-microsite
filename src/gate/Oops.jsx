import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

const laughs = ['HAHA!', 'hehehe', 'giggle', 'LOL', 'teehee', 'BWAHAHA', 'hihihi', 'ROFL']
const faces = ['😂', '🤭', '😆', '🤣', '😜', '😹', '🙈', '😝']
const dodgeLines = ['Catch me first! 😜', 'Too slow! 🤪', 'Okay okay, click me 🥺']

function giggle() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    const ctx = new Ctx()
    const now = ctx.currentTime
    const notes = [880, 990, 880, 1046, 932, 1174]
    notes.forEach((f, i) => {
      const t = now + i * 0.11
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'triangle'
      o.frequency.setValueAtTime(f, t)
      o.frequency.exponentialRampToValueAtTime(f * 1.35, t + 0.08)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.015)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1)
      o.connect(g).connect(ctx.destination)
      o.start(t)
      o.stop(t + 0.12)
    })
    setTimeout(() => ctx.close(), 1200)
  } catch {
    /* sound is optional */
  }
}

function Eye({ cx, cy, mx, my }) {
  const ref = useRef(null)
  const px = useSpring(useMotionValue(0), { stiffness: 300, damping: 18 })
  const py = useSpring(useMotionValue(0), { stiffness: 300, damping: 18 })
  useEffect(() => {
    const update = () => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const ex = r.left + r.width / 2
      const ey = r.top + r.height / 2
      const a = Math.atan2(my.get() - ey, mx.get() - ex)
      const d = Math.min(7, Math.hypot(mx.get() - ex, my.get() - ey) / 30)
      px.set(Math.cos(a) * d)
      py.set(Math.sin(a) * d)
    }
    const u1 = mx.on('change', update)
    const u2 = my.on('change', update)
    return () => { u1(); u2() }
  }, [mx, my, px, py])
  return (
    <g ref={ref}>
      <circle cx={cx} cy={cy} r="16" fill="#fff" stroke="#3b0717" strokeWidth="3" />
      <motion.circle cx={cx} cy={cy} r="7" fill="#3b0717" style={{ x: px, y: py }} />
      <motion.circle cx={cx + 2} cy={cy - 3} r="2.2" fill="#fff" style={{ x: px, y: py }} />
    </g>
  )
}

function LaughingHeart() {
  const mx = useMotionValue(window.innerWidth / 2)
  const my = useMotionValue(window.innerHeight)
  useEffect(() => {
    const onMove = (e) => { mx.set(e.clientX); my.set(e.clientY) }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [mx, my])

  return (
    <motion.svg
      className="oops__heart"
      viewBox="0 0 200 190"
      animate={{ rotate: [-6, 6, -6], y: [0, -8, 0, -4, 0] }}
      transition={{ rotate: { duration: 0.35, repeat: Infinity }, y: { duration: 0.7, repeat: Infinity } }}
      aria-label="A heart laughing at you"
      role="img"
    >
      <path
        fill="#ff4d6d" stroke="#3b0717" strokeWidth="5" strokeLinejoin="round"
        d="M100 178 C 40 130, 8 96, 8 58 C 8 28, 32 8, 58 8 C 78 8, 92 19, 100 34 C 108 19, 122 8, 142 8 C 168 8, 192 28, 192 58 C 192 96, 160 130, 100 178 Z"
      />
      <ellipse cx="60" cy="40" rx="18" ry="9" fill="#fff" opacity="0.45" transform="rotate(-25 60 40)" />
      <Eye cx={72} cy={70} mx={mx} my={my} />
      <Eye cx={128} cy={70} mx={mx} my={my} />
      <ellipse cx="52" cy="100" rx="13" ry="8" fill="#ff8fab" />
      <ellipse cx="148" cy="100" rx="13" ry="8" fill="#ff8fab" />
      {/* laughing mouth */}
      <motion.g animate={{ scaleY: [1, 0.75, 1] }} transition={{ duration: 0.18, repeat: Infinity }} style={{ originX: '100px', originY: '100px' }}>
        <path d="M70 98 Q 100 150 130 98 Z" fill="#3b0717" stroke="#3b0717" strokeWidth="4" strokeLinejoin="round" />
        <path d="M84 124 Q 100 138 116 124 Q 100 116 84 124 Z" fill="#ff8fab" />
        <rect x="80" y="98" width="40" height="8" rx="3" fill="#fff" />
      </motion.g>
      {/* tears of laughter */}
      <motion.path d="M48 78 q -10 14 0 20 q 10 -6 0 -20z" fill="#7fd1ff" animate={{ y: [0, 30], opacity: [1, 0] }} transition={{ duration: 0.9, repeat: Infinity }} />
      <motion.path d="M152 78 q -10 14 0 20 q 10 -6 0 -20z" fill="#7fd1ff" animate={{ y: [0, 30], opacity: [1, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0.45 }} />
    </motion.svg>
  )
}

export default function Oops({ onRetry, attempts }) {
  const [dodges, setDodges] = useState(0)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const maxDodges = 3

  useEffect(() => {
    giggle()
    const t = setInterval(giggle, 4500)
    return () => clearInterval(t)
  }, [])

  const bubbles = useMemo(
    () =>
      laughs.map((t, i) => ({
        t,
        // spots around the edges so the bubbles never cover the message
        x: [5, 78, 12, 82, 4, 72, 18, 84][i],
        y: [8, 10, 38, 40, 68, 72, 88, 86][i],
        r: (i % 2 ? 1 : -1) * (6 + (i * 7) % 14),
        d: i * 0.25,
        c: ['#ffd166', '#ff8fab', '#9be7ff', '#c7f9cc', '#e0c3fc'][i % 5],
      })),
    [],
  )
  const rain = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        f: faces[i % faces.length],
        x: Math.random() * 100,
        dur: 4 + Math.random() * 5,
        delay: Math.random() * -8,
        size: 22 + Math.random() * 26,
      })),
    [],
  )

  const dodge = () => {
    if (dodges >= maxDodges) return
    const w = Math.min(window.innerWidth, 900) / 2 - 120
    const h = 140
    setPos({ x: (Math.random() * 2 - 1) * w, y: (Math.random() * 2 - 1) * h })
    setDodges((d) => d + 1)
  }

  return (
    <motion.div className="oops" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
      <div className="oops__rays" aria-hidden="true" />
      <div className="oops__dots" aria-hidden="true" />

      <div className="oops__rain" aria-hidden="true">
        {rain.map((r) => (
          <span key={r.id} style={{ left: `${r.x}%`, fontSize: r.size, animationDuration: `${r.dur}s`, animationDelay: `${r.delay}s` }}>
            {r.f}
          </span>
        ))}
      </div>

      {bubbles.map((b) => (
        <motion.span
          key={b.t}
          className="oops__bubble"
          style={{ left: `${b.x}%`, top: `${b.y}%`, background: b.c }}
          initial={{ scale: 0, rotate: 0 }}
          animate={{ scale: [0, 1.15, 1, 1.08, 1], rotate: [b.r, -b.r, b.r] }}
          transition={{ delay: b.d, scale: { duration: 1.2, repeat: Infinity, repeatDelay: 1.2 }, rotate: { duration: 0.8, repeat: Infinity } }}
          aria-hidden="true"
        >
          {b.t}
        </motion.span>
      ))}

      <div className="oops__center">
        <LaughingHeart />
        <motion.h1
          className="oops__title"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 10, delay: 0.2 }}
        >
          {'Wrong spell, cutie!'.split('').map((ch, i) => (
            <motion.span
              key={i}
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.05 }}
              style={{ display: 'inline-block', whiteSpace: 'pre' }}
            >
              {ch}
            </motion.span>
          ))}
          {' '}🤭
        </motion.h1>
        <p className="oops__sub">
          The heart laughed so hard it forgot to open.
          {attempts > 1 && <><br /><b>Attempt #{attempts}</b> — it’s still giggling 😂</>}
        </p>

        <div className="oops__actions">
          <motion.button
            className="oops__retry"
            animate={{ x: pos.x, y: pos.y }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            onPointerEnter={(e) => e.pointerType === 'mouse' && dodge()}
            onClick={() => (dodges < maxDodges ? dodge() : onRetry())}
          >
            {dodges === 0 ? 'Try again 🪄' : dodgeLines[dodges - 1]}
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}
