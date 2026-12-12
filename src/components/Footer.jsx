import { motion } from 'framer-motion'
import { burstHearts } from './burst'

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

export default function Footer() {
  return (
    <footer className="footer">
      <svg className="footer__wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 60 C 240 120 480 0 720 50 S 1200 110 1440 40 V120 H0Z" />
      </svg>
      <div className="footer__inner">
        <div className="footer__brand">
          <motion.div
            className="footer__heart"
            animate={{ scale: [1, 1.15, 1, 1.1, 1] }}
            transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 0.8 }}
            onClick={(e) => burstHearts(e.clientX, e.clientY, 24)}
            role="button"
            tabIndex={0}
            aria-label="Burst hearts"
          >
            ♥
          </motion.div>
          <h3>Soumya</h3>
          <p>A small corner of the internet, blooming with hearts and flowers — all for you.</p>
        </div>

        <div className="footer__col">
          <h4>Explore</h4>
          {['home', 'moments', 'album', 'story', 'wall'].map((id) => (
            <button key={id} onClick={() => go(id)}>{id === 'wall' ? 'Love Wall' : id === 'story' ? 'Our Story' : id[0].toUpperCase() + id.slice(1)}</button>
          ))}
        </div>

        <div className="footer__col">
          <h4>Little things</h4>
          <span>🌹 Roses on Mondays</span>
          <span>🌸 Cherry blossom walks</span>
          <span>☕ Coffee & conversations</span>
          <span>✨ Wishes on stars</span>
        </div>

        <div className="footer__col footer__col--cta">
          <h4>Leave some love</h4>
          <p>Tap the button and fill the screen with hearts.</p>
          <button className="btn btn--primary" onClick={(e) => burstHearts(e.clientX, e.clientY, 36)}>
            Shower hearts ♥
          </button>
        </div>
      </div>
      <div className="footer__bottom">
        <span>© {new Date().getFullYear()} Soumya · Made with ♥ and a lot of flowers</span>
        <button onClick={() => go('home')}>Back to top ↑</button>
      </div>
    </footer>
  )
}
