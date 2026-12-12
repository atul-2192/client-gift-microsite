import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { photos } from '../data/photos'

export default function Lightbox({ photo, onClose, onChange }) {
  useEffect(() => {
    if (!photo) return
    const i = photos.findIndex((p) => p.id === photo.id)
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onChange(photos[(i + 1) % photos.length])
      if (e.key === 'ArrowLeft') onChange(photos[(i - 1 + photos.length) % photos.length])
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [photo, onClose, onChange])

  const i = photo ? photos.findIndex((p) => p.id === photo.id) : 0

  return (
    <AnimatePresence>
      {photo && (
        <motion.div className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} role="dialog" aria-modal="true" aria-label={photo.title}>
          <button className="lightbox__close" onClick={onClose} aria-label="Close">×</button>
          <button className="lightbox__nav lightbox__nav--prev" aria-label="Previous" onClick={(e) => { e.stopPropagation(); onChange(photos[(i - 1 + photos.length) % photos.length]) }}>‹</button>
          <AnimatePresence mode="wait">
            <motion.figure
              key={photo.id}
              className="lightbox__frame"
              initial={{ opacity: 0, rotateY: -35, scale: 0.85 }}
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, rotateY: 35, scale: 0.85 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <img src={photo.src.replace('w=900', 'w=1600')} alt={photo.title} />
              <figcaption>
                <strong>{photo.title}</strong>
                <span>{photo.tag} · {i + 1} / {photos.length}</span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
          <button className="lightbox__nav lightbox__nav--next" aria-label="Next" onClick={(e) => { e.stopPropagation(); onChange(photos[(i + 1) % photos.length]) }}>›</button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
