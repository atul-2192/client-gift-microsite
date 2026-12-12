import { useState } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { photos } from '../data/photos'
import SectionTitle from './SectionTitle'
import { burstHearts } from './burst'

const filters = ['All', 'Roses', 'Blooms', 'Hearts', 'Us']

function TiltCard({ photo, onOpen, liked, onLike }) {
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rx = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 200, damping: 18 })
  const ry = useSpring(useTransform(mx, [0, 1], [-12, 12]), { stiffness: 200, damping: 18 })
  const glare = useTransform([mx, my], ([x, y]) => `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.45), transparent 55%)`)

  return (
    <motion.figure
      layout
      className="pin"
      initial={{ opacity: 0, y: 60, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      style={{ rotateX: rx, rotateY: ry }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width)
        my.set((e.clientY - r.top) / r.height)
      }}
      onMouseLeave={() => { mx.set(0.5); my.set(0.5) }}
    >
      <motion.div className="pin__media" style={{ aspectRatio: `1 / ${photo.h}` }} onClick={() => onOpen(photo)}>
        <img src={photo.src} alt={photo.title} loading="lazy" />
        <motion.div className="pin__glare" style={{ background: glare }} />
        <span className="pin__tag">{photo.tag}</span>
      </motion.div>
      <figcaption className="pin__caption">
        <span>{photo.title}</span>
        <motion.button
          whileTap={{ scale: 1.6 }}
          className={`pin__like ${liked ? 'is-liked' : ''}`}
          aria-label={liked ? 'Unlike' : 'Like'}
          onClick={(e) => { onLike(photo.id); if (!liked) burstHearts(e.clientX, e.clientY, 10) }}
        >
          {liked ? '♥' : '♡'}
        </motion.button>
      </figcaption>
    </motion.figure>
  )
}

export default function Album({ onOpen }) {
  const [filter, setFilter] = useState('All')
  const [likes, setLikes] = useState(() => new Set())
  const shown = filter === 'All' ? photos : photos.filter((p) => p.tag === filter)

  const toggleLike = (id) =>
    setLikes((s) => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })

  return (
    <section id="album" className="section album">
      <SectionTitle kicker="pinned with love" title="The Album" />
      <div className="filters" role="tablist">
        {filters.map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} className={`filter ${filter === f ? 'is-active' : ''}`} onClick={() => setFilter(f)}>
            {filter === f && <motion.span layoutId="filter-pill" className="filter__pill" />}
            <span>{f}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="masonry">
        <AnimatePresence mode="popLayout">
          {shown.map((p) => (
            <TiltCard key={p.id} photo={p} onOpen={onOpen} liked={likes.has(p.id)} onLike={toggleLike} />
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}
