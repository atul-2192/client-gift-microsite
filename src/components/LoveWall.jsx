import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { notes } from '../data/photos'
import SectionTitle from './SectionTitle'

export default function LoveWall() {
  const ref = useRef(null)
  const wall = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], ['-20%', '10%'])
  const x2 = useTransform(scrollYProgress, [0, 1], ['10%', '-25%'])

  return (
    <section id="wall" className="section wall" ref={ref}>
      <div className="wall__bricks" />
      <SectionTitle kicker="spray-painted feelings" title="The Love Wall" light />

      <div className="wall__stage" ref={wall}>
        <svg className="wall__spray" viewBox="0 0 900 260" aria-hidden="true">
          <defs>
            <filter id="spray">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="6" />
              <feGaussianBlur stdDeviation="0.6" />
            </filter>
            <linearGradient id="sprayGrad" x1="0" x2="1">
              <stop offset="0" stopColor="#ff4d6d" />
              <stop offset="0.5" stopColor="#ff8fab" />
              <stop offset="1" stopColor="#c77dff" />
            </linearGradient>
          </defs>
          <motion.text
            x="50%" y="62%" textAnchor="middle" className="wall__word" filter="url(#spray)" fill="url(#sprayGrad)"
            initial={{ opacity: 0, scale: 0.6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            transition={{ duration: 1, type: 'spring' }}
          >
            SOUMYA
          </motion.text>
          {[140, 260, 410, 560, 690, 780].map((cx, i) => (
            <motion.rect
              key={cx} x={cx} y="175" width="5" rx="2.5" fill={i % 2 ? '#ff8fab' : '#ff4d6d'}
              initial={{ height: 0 }} whileInView={{ height: 30 + (i * 17) % 50 }} viewport={{ once: true }}
              transition={{ delay: 1 + i * 0.15, duration: 1.4, ease: 'easeIn' }}
            />
          ))}
          <motion.path
            d="M830 22 c 16 -24 48 -8 32 16 l -32 36 l -32 -36 c -16 -24 16 -40 32 -16z"
            fill="none" stroke="#fff" strokeWidth="5" filter="url(#spray)"
            initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ delay: 0.8, duration: 1.5 }}
          />
          <motion.path
            d="M60 60 l 30 30 m 0 -30 l -30 30" stroke="#ffd166" strokeWidth="6" strokeLinecap="round" filter="url(#spray)"
            initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ delay: 1.2, duration: 0.8 }}
          />
        </svg>

        <div className="wall__notes">
          {notes.map((n, i) => (
            <motion.div
              key={n.text}
              className="note"
              drag
              dragConstraints={wall}
              dragElastic={0.2}
              whileDrag={{ scale: 1.12, rotate: 0, zIndex: 20, boxShadow: '0 30px 50px rgba(0,0,0,.45)' }}
              whileHover={{ scale: 1.05, rotate: 0 }}
              style={{ background: n.color, rotate: n.rot }}
              initial={{ opacity: 0, y: -80, rotate: n.rot * 3 }}
              whileInView={{ opacity: 1, y: 0, rotate: n.rot }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 + i * 0.1, type: 'spring', stiffness: 120 }}
            >
              <span className="note__pin" />
              {n.text}
            </motion.div>
          ))}
        </div>
        <p className="hint hint--light">psst… drag the notes around</p>
      </div>

      <div className="marquee" aria-hidden="true">
        <motion.div className="marquee__row" style={{ x }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i}>LOVE ♥ HEARTS ✿ FLOWERS ♥ SOUMYA ✿ FOREVER ♥ </span>
          ))}
        </motion.div>
        <motion.div className="marquee__row marquee__row--alt" style={{ x: x2 }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i}>✿ always yours ♥ petals & poems ✿ my favourite person ♥ </span>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
