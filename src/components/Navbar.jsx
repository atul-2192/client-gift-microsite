import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion'

const links = [
  { id: 'home', label: 'Home' },
  { id: 'moments', label: 'Moments' },
  { id: 'album', label: 'Album' },
  { id: 'story', label: 'Our Story' },
  { id: 'wall', label: 'Love Wall' },
]

export default function Navbar() {
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    links.forEach((l) => {
      const el = document.getElementById(l.id)
      if (el) io.observe(el)
    })
    return () => {
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
    }
  }, [])

  const go = (id) => {
    setOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <motion.header
      className={`nav ${scrolled ? 'nav--scrolled' : ''}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div className="nav__progress" style={{ scaleX: progress }} />
      <button className="nav__logo" onClick={() => go('home')} aria-label="Back to top">
        <motion.span
          className="nav__logo-heart"
          animate={{ scale: [1, 1.25, 1, 1.18, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.6 }}
        >
          ♥
        </motion.span>
        <span className="nav__logo-text">Soumya</span>
      </button>

      <nav className="nav__links" aria-label="Main">
        {links.map((l) => (
          <button
            key={l.id}
            className={`nav__link ${active === l.id ? 'is-active' : ''}`}
            onClick={() => go(l.id)}
          >
            {active === l.id && (
              <motion.span layoutId="nav-pill" className="nav__pill" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
            )}
            <span className="nav__link-label">{l.label}</span>
          </button>
        ))}
      </nav>

      <button className={`nav__burger ${open ? 'is-open' : ''}`} onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
        <span /><span /><span />
      </button>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="nav__mobile"
            initial={{ opacity: 0, y: -20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.96 }}
            transition={{ duration: 0.3 }}
          >
            {links.map((l, i) => (
              <motion.button
                key={l.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className={active === l.id ? 'is-active' : ''}
                onClick={() => go(l.id)}
              >
                ♥ {l.label}
              </motion.button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
