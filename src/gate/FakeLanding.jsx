import { useState, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { CHESS_SEQUENCE_LENGTH, CHESS_SEQUENCE_HASH } from './chessSequence'
import { sha256 } from './sha256'

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1']

// [glyph, 'w' | 'b']
const INIT_PIECES = {
  a8: ['♜','b'], b8: ['♞','b'], c8: ['♝','b'], d8: ['♛','b'], e8: ['♚','b'], f8: ['♝','b'], g8: ['♞','b'], h8: ['♜','b'],
  a7: ['♟','b'], b7: ['♟','b'], c7: ['♟','b'], d7: ['♟','b'], e7: ['♟','b'], f7: ['♟','b'], g7: ['♟','b'], h7: ['♟','b'],
  a2: ['♙','w'], b2: ['♙','w'], c2: ['♙','w'], d2: ['♙','w'], e2: ['♙','w'], f2: ['♙','w'], g2: ['♙','w'], h2: ['♙','w'],
  a1: ['♖','w'], b1: ['♘','w'], c1: ['♗','w'], d1: ['♕','w'], e1: ['♔','w'], f1: ['♗','w'], g1: ['♘','w'], h1: ['♖','w'],
}

const PROJECTS = [
  { name: 'noteshelf', desc: 'Markdown-based note-taking app with live preview.', lang: 'TypeScript', stars: 42 },
  { name: 'palette-gen', desc: 'Accessible color palette generator from any image.', lang: 'Python', stars: 29 },
  { name: 'chess-analysis', desc: 'PGN parser and blunder detector built on Stockfish.', lang: 'Python', stars: 18 },
]

function ChessBoard({ onUnlock }) {
  const [pieces, setPieces] = useState({ ...INIT_PIECES })
  const [selectedSq, setSelectedSq] = useState(null)

  // refs keep values current inside the callback — no stale closure issues
  const selectedRef = useRef(null)
  const piecesRef = useRef({ ...INIT_PIECES })
  const seqRef = useRef([])

  const handleClick = useCallback((sq) => {
    const sel = selectedRef.current
    const curPieces = piecesRef.current

    if (sel === null) {
      if (curPieces[sq]) {
        selectedRef.current = sq
        setSelectedSq(sq)
      }
    } else {
      if (sel === sq) {
        selectedRef.current = null
        setSelectedSq(null)
        return
      }

      // move piece
      const newPieces = { ...curPieces, [sq]: curPieces[sel] }
      delete newPieces[sel]
      piecesRef.current = newPieces
      selectedRef.current = null
      setPieces(newPieces)
      setSelectedSq(null)

      // track destination squares, compare via hash — sequence is never in plaintext
      const next = [...seqRef.current, sq].slice(-CHESS_SEQUENCE_LENGTH)
      seqRef.current = next
      if (next.length === CHESS_SEQUENCE_LENGTH && sha256(next.join('')) === CHESS_SEQUENCE_HASH) {
        setTimeout(onUnlock, 500)
      }
    }
  }, [onUnlock])

  return (
    <div className="fl-board">
      <div className="fl-board__frame">
        <div className="fl-board__inner">
          {RANKS.map((rank) =>
            FILES.map((file) => {
              const sq = file + rank
              const fileIdx = FILES.indexOf(file)
              const light = (fileIdx + Number(rank)) % 2 === 1
              const piece = pieces[sq]
              return (
                <div
                  key={sq}
                  className={`fl-sq ${light ? 'fl-sq--l' : 'fl-sq--d'}${selectedSq === sq ? ' fl-sq--selected' : ''}`}
                  onClick={() => handleClick(sq)}
                  role="button"
                  aria-label={sq}
                  title={sq}
                >
                  {fileIdx === 0 && <span className="fl-coord fl-coord--rank">{rank}</span>}
                  {piece && <span className={`fl-piece fl-piece--${piece[1]}`}>{piece[0]}</span>}
                  {rank === '1' && <span className="fl-coord fl-coord--file">{file}</span>}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

export default function FakeLanding({ onUnlock }) {
  return (
    <motion.div
      className="fl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
    >
      <nav className="fl-nav">
        <span className="fl-nav__logo">sp<span className="fl-nav__cursor">_</span></span>
        <div className="fl-nav__links">
          <a href="#about">about</a>
          <a href="#work">work</a>
          <a href="#chess">chess</a>
        </div>
      </nav>

      <section className="fl-hero">
        <p className="fl-hero__prompt">{'>'} whoami</p>
        <h1 className="fl-hero__name">Soumya Pandey</h1>
        <p className="fl-hero__role">Software Developer · UI/UX · Chess Enthusiast</p>
        <div className="fl-hero__stack">
          {['React', 'TypeScript', 'Python', 'Figma', 'Chess'].map((t) => (
            <span key={t} className="fl-tag">{t}</span>
          ))}
        </div>
      </section>

      <section className="fl-section" id="about">
        <h2 className="fl-section__title">// about</h2>
        <p className="fl-section__body">
          I build clean user interfaces, care deeply about design details, and unwind with a game of chess.
          Currently exploring frontend architecture and creative side projects.
        </p>
      </section>

      <section className="fl-section" id="work">
        <h2 className="fl-section__title">// work</h2>
        <div className="fl-projects">
          {PROJECTS.map((p) => (
            <div key={p.name} className="fl-card">
              <div className="fl-card__header">
                <span className="fl-card__icon">📁</span>
                <span className="fl-card__name">{p.name}</span>
              </div>
              <p className="fl-card__desc">{p.desc}</p>
              <div className="fl-card__footer">
                <span className="fl-card__lang">{p.lang}</span>
                <span className="fl-card__stars">★ {p.stars}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="fl-section" id="chess">
        <h2 className="fl-section__title">// chess</h2>
        <p className="fl-section__body">I think in moves. Sometimes I play for hours.</p>
        <ChessBoard onUnlock={onUnlock} />
      </section>

      <footer className="fl-footer">
        <p>© 2026 Soumya Pandey · built with caffeine and late nights</p>
      </footer>
    </motion.div>
  )
}
