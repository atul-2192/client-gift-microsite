import { lazy, Suspense } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { burstHearts } from './burst'

const HeartScene = lazy(() => import('./HeartScene'))

const letters = 'Soumya'.split('')

export default function Hero() {
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 600], [0, 180])
  const fade = useTransform(scrollY, [0, 500], [1, 0])

  return (
    <section id="home" className="hero">
      <div className="hero__bg" />
      <Suspense fallback={null}>
        <HeartScene />
      </Suspense>

      {/* graffiti tags */}
      <motion.svg className="graffiti graffiti--tl" viewBox="0 0 300 120" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
        <motion.path
          d="M20 80 C60 10, 120 10, 140 60 S220 110, 280 40"
          fill="none" stroke="#ff4d6d" strokeWidth="6" strokeLinecap="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.6, duration: 1.6 }}
        />
        <text x="40" y="110" className="graffiti__text">xoxo</text>
      </motion.svg>
      <motion.div className="tag-sticker tag-sticker--a" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: -12 }} transition={{ delay: 2, type: 'spring' }}>
        LOVE
      </motion.div>
      <motion.div className="tag-sticker tag-sticker--b" initial={{ scale: 0, rotate: 40 }} animate={{ scale: 1, rotate: 9 }} transition={{ delay: 2.2, type: 'spring' }}>
        always ♥
      </motion.div>

      <motion.div className="hero__content" style={{ y, opacity: fade }}>
        <motion.p
          className="hero__eyebrow"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          a little universe of love, made for
        </motion.p>

        <h1 className="hero__title" aria-label="Soumya">
          {letters.map((l, i) => (
            <motion.span
              key={i}
              className="hero__letter"
              initial={{ opacity: 0, y: 80, rotateX: -90 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ delay: 0.5 + i * 0.09, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -14, rotate: i % 2 ? 6 : -6, color: '#ff4d6d' }}
            >
              {l}
            </motion.span>
          ))}
        </h1>

        <motion.p
          className="hero__sub"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3, duration: 1 }}
        >
          Hearts, flowers & every tiny moment that reminds me of you.
        </motion.p>

        <motion.div
          className="hero__cta"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6 }}
        >
          <button className="btn btn--primary" onClick={() => document.getElementById('moments')?.scrollIntoView({ behavior: 'smooth' })}>
            Explore our moments
          </button>
          <button className="btn btn--ghost" onClick={(e) => burstHearts(e.clientX, e.clientY, 28)}>
            Send a heart ♥
          </button>
        </motion.div>
      </motion.div>

      <motion.div className="hero__scroll" animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}>
        <span>scroll</span>
        <i />
      </motion.div>
    </section>
  )
}
