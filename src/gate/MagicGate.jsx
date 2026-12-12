import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useAnimation } from 'framer-motion'
import { checkSpell } from './spell'

function Stars() {
  const stars = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        s: Math.random() * 2 + 1,
        d: Math.random() * 4,
      })),
    [],
  )
  const hearts = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: 12 + Math.random() * 22,
        dur: 9 + Math.random() * 10,
        delay: Math.random() * -18,
      })),
    [],
  )
  return (
    <div className="gate__sky" aria-hidden="true">
      {stars.map((s) => (
        <i key={s.id} className="gate__star" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }} />
      ))}
      {hearts.map((h) => (
        <span key={h.id} className="gate__float" style={{ left: `${h.x}%`, fontSize: h.size, animationDuration: `${h.dur}s`, animationDelay: `${h.delay}s` }}>
          ♥
        </span>
      ))}
    </div>
  )
}

function SpellHeart({ state, controls }) {
  return (
    <motion.div className={`gate__heart gate__heart--${state}`} animate={controls}>
      {/* rotating ring of runes */}
      <svg className="gate__ring" viewBox="0 0 300 300" aria-hidden="true">
        <defs>
          <path id="ringPath" d="M150,150 m-125,0 a125,125 0 1,1 250,0 a125,125 0 1,1 -250,0" />
        </defs>
        <text>
          <textPath href="#ringPath">
            ✦ only true love may enter ✦ whisper the words ✦ let the heart open ✦
          </textPath>
        </text>
      </svg>

      <motion.svg
        className="gate__heart-svg"
        viewBox="0 0 200 180"
        animate={state === 'idle' || state === 'typing' ? { scale: [1, 1.08, 1, 1.05, 1] } : {}}
        transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 0.4 }}
      >
        <defs>
          <radialGradient id="heartFill" cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="#ffb3c6" />
            <stop offset="0.45" stopColor="#ff4d6d" />
            <stop offset="1" stopColor="#9d0b35" />
          </radialGradient>
          <radialGradient id="keyGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fff6c9" />
            <stop offset="1" stopColor="#ffd166" stopOpacity="0" />
          </radialGradient>
          <filter id="heartGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="8" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <path
          filter="url(#heartGlow)"
          fill="url(#heartFill)"
          d="M100 170 C 40 125, 8 92, 8 55 C 8 25, 32 6, 58 6 C 78 6, 92 17, 100 32 C 108 17, 122 6, 142 6 C 168 6, 192 25, 192 55 C 192 92, 160 125, 100 170 Z"
        />
        <ellipse cx="62" cy="42" rx="22" ry="12" fill="#fff" opacity="0.35" transform="rotate(-25 62 42)" />
        {/* keyhole */}
        <g className="gate__keyhole">
          <circle cx="100" cy="78" r="30" fill="url(#keyGlow)" className="gate__keyglow" />
          <circle cx="100" cy="72" r="11" fill="#3b0717" />
          <path d="M93 78 L 107 78 L 111 108 L 89 108 Z" fill="#3b0717" />
        </g>
      </motion.svg>
    </motion.div>
  )
}

export default function MagicGate({ onSuccess, onFail }) {
  const [spell, setSpell] = useState('')
  const [show, setShow] = useState(false)
  const [state, setState] = useState('idle') // idle | typing | casting | success | fail
  const [sparks, setSparks] = useState([])
  const controls = useAnimation()
  const inputRef = useRef(null)
  const sparkId = useRef(0)

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 900)
    return () => clearTimeout(t)
  }, [])

  const onType = (e) => {
    setSpell(e.target.value)
    setState('typing')
    const id = sparkId.current++
    const spark = { id, x: 20 + Math.random() * 60, glyph: ['✦', '✧', '♥', '⋆', '✨'][id % 5] }
    setSparks((s) => [...s.slice(-10), spark])
    setTimeout(() => setSparks((s) => s.filter((p) => p.id !== id)), 900)
  }

  const cast = async (e) => {
    e.preventDefault()
    if (!spell.trim() || state === 'casting') return
    setState('casting')
    await new Promise((r) => setTimeout(r, 900))
    if (checkSpell(spell)) {
      setState('success')
      await controls.start({ scale: [1, 1.15, 0.95, 18], opacity: [1, 1, 1, 0], transition: { duration: 1.4, times: [0, 0.25, 0.45, 1], ease: 'easeIn' } })
      onSuccess()
    } else {
      setState('fail')
      await controls.start({ x: [0, -18, 16, -12, 10, -6, 0], rotate: [0, -6, 6, -4, 3, 0], transition: { duration: 0.6 } })
      onFail()
    }
  }

  return (
    <motion.div
      className="gate"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6 } }}
    >
      <Stars />
      <div className="gate__card">
        <SpellHeart state={state} controls={controls} />

        <motion.p className="gate__kicker" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          a secret little world awaits
        </motion.p>
        <motion.h1 className="gate__title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          Enter your magic spell
        </motion.h1>

        <motion.form className="gate__form" onSubmit={cast} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <div className={`gate__field ${state === 'fail' ? 'is-wrong' : ''}`}>
            <span className="gate__wand" aria-hidden="true">🪄</span>
            <input
              ref={inputRef}
              type={show ? 'text' : 'password'}
              value={spell}
              onChange={onType}
              placeholder="whisper it softly…"
              aria-label="Magic spell"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck="false"
              disabled={state === 'casting' || state === 'success'}
            />
            <button type="button" className="gate__eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide spell' : 'Show spell'}>
              {show ? '🙈' : '👁️'}
            </button>
            <AnimatePresence>
              {sparks.map((p) => (
                <motion.span
                  key={p.id}
                  className="gate__spark"
                  style={{ left: `${p.x}%` }}
                  initial={{ opacity: 1, y: 0, scale: 0.6 }}
                  animate={{ opacity: 0, y: -60, scale: 1.3, rotate: 90 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9 }}
                >
                  {p.glyph}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          <motion.button type="submit" className="gate__cast" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} disabled={state === 'casting' || state === 'success'}>
            {state === 'casting' ? (
              <span className="gate__casting">casting<span>.</span><span>.</span><span>.</span></span>
            ) : state === 'success' ? (
              'The heart opens… ♥'
            ) : (
              'Cast the spell ✨'
            )}
          </motion.button>
        </motion.form>

        <p className="gate__note">Only Soumya knows the words…</p>
      </div>
    </motion.div>
  )
}
