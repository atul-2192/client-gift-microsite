import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useAnimationFrame, useTransform } from 'framer-motion'
import { carouselPhotos } from '../data/photos'
import SectionTitle from './SectionTitle'

export default function Carousel3D({ onOpen }) {
  const n = carouselPhotos.length
  const step = 360 / n
  const [radius, setRadius] = useState(520)
  const [index, setIndex] = useState(0)
  const target = useMotionValue(0)
  const rot = useSpring(target, { stiffness: 60, damping: 18, mass: 0.8 })
  const transform = useTransform(rot, (r) => `translateZ(${-radius}px) rotateY(${r}deg)`)
  const hovering = useRef(false)
  const drag = useRef(null)
  const lastMoved = useRef(false)

  useEffect(() => {
    const fit = () => setRadius(window.innerWidth < 640 ? 300 : window.innerWidth < 1000 ? 420 : 540)
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  useEffect(() => rot.on('change', (r) => {
    const i = ((Math.round(-r / step) % n) + n) % n
    setIndex(i)
  }), [rot, step, n])

  useAnimationFrame((_, delta) => {
    if (!hovering.current && !drag.current) target.set(target.get() - delta * 0.006)
  })

  const goTo = (dir) => target.set(Math.round(target.get() / step) * step - dir * step)

  const onDown = (e) => {
    drag.current = { x: e.clientX, start: target.get(), moved: false }
  }
  const onMove = (e) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    if (Math.abs(dx) > 4) drag.current.moved = true
    target.set(drag.current.start + dx * 0.25)
  }
  const onUp = () => {
    if (!drag.current) return
    lastMoved.current = drag.current.moved
    drag.current = null
    target.set(Math.round(target.get() / step) * step)
  }

  return (
    <section id="moments" className="section moments">
      <SectionTitle kicker="spin the memories" title="Our Moments" />
      <div
        className="carousel"
        onMouseEnter={() => (hovering.current = true)}
        onMouseLeave={() => { hovering.current = false; onUp() }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <motion.div className="carousel__ring" style={{ transform }}>
          {carouselPhotos.map((p, i) => (
            <div
              key={p.id}
              className={`carousel__card ${i === index ? 'is-front' : ''}`}
              style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
              onClick={() => !lastMoved.current && onOpen(p)}
            >
              <img src={p.src} alt={p.title} draggable="false" loading="lazy" />
              <div className="carousel__caption">
                <span>♥</span> {p.title}
              </div>
            </div>
          ))}
        </motion.div>
        <div className="carousel__floor" />
      </div>
      <div className="carousel__controls">
        <button className="round-btn" onClick={() => goTo(-1)} aria-label="Previous">‹</button>
        <div className="carousel__dots">
          {carouselPhotos.map((p, i) => (
            <button
              key={p.id}
              className={i === index ? 'is-active' : ''}
              aria-label={`Go to ${p.title}`}
              onClick={() => {
                const cur = target.get()
                const base = Math.round(cur / 360) * 360
                target.set(base - i * step)
              }}
            />
          ))}
        </div>
        <button className="round-btn" onClick={() => goTo(1)} aria-label="Next">›</button>
      </div>
      <p className="hint">drag to spin · click a photo to open it</p>
    </section>
  )
}
