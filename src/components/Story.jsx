import { useState } from 'react'
import { motion } from 'framer-motion'
import { chapters } from '../data/photos'
import SectionTitle from './SectionTitle'

function FlipCard({ c, i }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <motion.div
      className="flip"
      initial={{ opacity: 0, y: 80, rotateX: 30 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ delay: (i % 3) * 0.12, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
      onClick={() => setFlipped((f) => !f)}
    >
      <motion.div className="flip__inner" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
        <div className="flip__face flip__front">
          <span className="flip__num">0{i + 1}</span>
          <span className="flip__emoji">{c.emoji}</span>
          <h3>{c.front}</h3>
          <span className="flip__hint">hover to open</span>
        </div>
        <div className="flip__face flip__back">
          <p>{c.back}</p>
          <span className="flip__sig">— with love</span>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Story() {
  return (
    <section id="story" className="section story">
      <SectionTitle kicker="chapter by chapter" title="Our Story" />
      <div className="story__grid">
        {chapters.map((c, i) => (
          <FlipCard key={c.front} c={c} i={i} />
        ))}
      </div>
    </section>
  )
}
