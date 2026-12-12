import { useState, useCallback, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CHESS_SEQUENCE_LENGTH, CHESS_SEQUENCE_HASH } from './chessSequence'
import { sha256 } from './sha256'

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1']

const INIT_PIECES = {
  a8:['♜','b'],b8:['♞','b'],c8:['♝','b'],d8:['♛','b'],e8:['♚','b'],f8:['♝','b'],g8:['♞','b'],h8:['♜','b'],
  a7:['♟','b'],b7:['♟','b'],c7:['♟','b'],d7:['♟','b'],e7:['♟','b'],f7:['♟','b'],g7:['♟','b'],h7:['♟','b'],
  a2:['♙','w'],b2:['♙','w'],c2:['♙','w'],d2:['♙','w'],e2:['♙','w'],f2:['♙','w'],g2:['♙','w'],h2:['♙','w'],
  a1:['♖','w'],b1:['♘','w'],c1:['♗','w'],d1:['♕','w'],e1:['♔','w'],f1:['♗','w'],g1:['♘','w'],h1:['♖','w'],
}

const PIECE_TYPE = {
  '♙':'P','♟':'P','♘':'N','♞':'N','♗':'B','♝':'B',
  '♖':'R','♜':'R','♕':'Q','♛':'Q','♔':'K','♚':'K',
}

function getLegalMoves(sq, pieces) {
  const piece = pieces[sq]
  if (!piece) return []
  const [glyph, side] = piece
  const fi = FILES.indexOf(sq[0])
  const rank = parseInt(sq[1])
  const type = PIECE_TYPE[glyph]
  const moves = []

  const slide = (df, dr) => {
    let f = fi + df, r = rank + dr
    while (f >= 0 && f <= 7 && r >= 1 && r <= 8) {
      const t = FILES[f] + r
      if (pieces[t]) { if (pieces[t][1] !== side) moves.push(t); break }
      moves.push(t); f += df; r += dr
    }
  }

  if (type === 'P') {
    const dir = side === 'w' ? 1 : -1
    const fwd = FILES[fi] + (rank + dir)
    if (rank + dir >= 1 && rank + dir <= 8 && !pieces[fwd]) {
      moves.push(fwd)
      const start = side === 'w' ? 2 : 7
      if (rank === start) { const f2 = FILES[fi] + (rank + 2 * dir); if (!pieces[f2]) moves.push(f2) }
    }
    for (const df of [-1, 1]) {
      const cf = fi + df
      if (cf >= 0 && cf <= 7) {
        const ct = FILES[cf] + (rank + dir)
        if (pieces[ct] && pieces[ct][1] !== side) moves.push(ct)
      }
    }
  } else if (type === 'N') {
    for (const [df, dr] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
      const f = fi + df, r = rank + dr
      if (f >= 0 && f <= 7 && r >= 1 && r <= 8) {
        const t = FILES[f] + r
        if (!pieces[t] || pieces[t][1] !== side) moves.push(t)
      }
    }
  } else if (type === 'B') {
    for (const d of [[-1,-1],[-1,1],[1,-1],[1,1]]) slide(...d)
  } else if (type === 'R') {
    for (const d of [[-1,0],[1,0],[0,-1],[0,1]]) slide(...d)
  } else if (type === 'Q') {
    for (const d of [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]) slide(...d)
  } else if (type === 'K') {
    for (const [df, dr] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]) {
      const f = fi + df, r = rank + dr
      if (f >= 0 && f <= 7 && r >= 1 && r <= 8) {
        const t = FILES[f] + r
        if (!pieces[t] || pieces[t][1] !== side) moves.push(t)
      }
    }
  }
  return moves
}

// Sorted longest-first so the most specific match wins
const OPENINGS = [
  { seq: ['e4','e5','d3','f6','c3','h5','h5'], name: 'Vienna — Qxh5' },
  { seq: ['e4','e5','d3','f6','c3','h5'],      name: 'Vienna — Nh5' },
  { seq: ['e4','e5','d3','f6','c3'],           name: 'Vienna Game' },
  { seq: ['e4','e5','d3','f6'],                name: "KIA — Nf6" },
  { seq: ['e4','e5','d3'],                     name: "King's Indian Attack" },
  { seq: ['e4','e5','f4'],                     name: "King's Gambit" },
  { seq: ['e4','e5','c3'],                     name: 'Vienna Game' },
  { seq: ['e4','e5','f3'],                     name: "King's Knight" },
  { seq: ['e4','e5'],                          name: 'Open Game' },
  { seq: ['e4','c5'],                          name: 'Sicilian Defense' },
  { seq: ['e4','e6'],                          name: 'French Defense' },
  { seq: ['e4','d5'],                          name: 'Scandinavian Defense' },
  { seq: ['e4','c6'],                          name: 'Caro-Kann Defense' },
  { seq: ['d4','d5'],                          name: "Queen's Pawn Game" },
  { seq: ['d4','f5'],                          name: 'Dutch Defense' },
  { seq: ['e4'],                               name: "King's Pawn" },
  { seq: ['d4'],                               name: "Queen's Pawn" },
  { seq: ['c4'],                               name: 'English Opening' },
]

function getOpeningName(moves) {
  if (!moves.length) return 'Starting Position'
  for (const { seq, name } of OPENINGS) {
    if (moves.length >= seq.length && seq.every((s, i) => s === moves[i])) return name
  }
  return 'Custom Position'
}

const PROJECTS = [
  { name: 'noteshelf', desc: 'Markdown note-taking app with live preview and sync.', lang: 'TypeScript', stars: 42 },
  { name: 'palette-gen', desc: 'Accessible colour palette generator from any image.', lang: 'Python', stars: 29 },
  { name: 'chess-analysis', desc: 'PGN parser and opening explorer built on Stockfish.', lang: 'Python', stars: 18 },
]

const CAT_AVATAR = 'https://api.dicebear.com/9.x/adventurer/svg?seed=soumya&eyes=variant06&eyebrows=variant08&mouth=variant26&hair=long17&earrings=variant01&backgroundColor=ffd6e0'

function ChessBoard({ onUnlock }) {
  const [pieces, setPieces] = useState({ ...INIT_PIECES })
  const [selectedSq, setSelectedSq] = useState(null)
  const [legalMoves, setLegalMoves] = useState([])
  const [opening, setOpening] = useState('Starting Position')

  const selectedRef   = useRef(null)
  const piecesRef     = useRef({ ...INIT_PIECES })
  const seqRef        = useRef([])
  const historyRef    = useRef([])

  const handleClick = useCallback((sq) => {
    const sel = selectedRef.current
    const cur = piecesRef.current

    if (sel === null) {
      if (!cur[sq]) return
      selectedRef.current = sq
      setSelectedSq(sq)
      setLegalMoves(getLegalMoves(sq, cur))
    } else {
      // deselect
      if (sel === sq) {
        selectedRef.current = null
        setSelectedSq(null)
        setLegalMoves([])
        return
      }
      // block illegal moves
      const legal = getLegalMoves(sel, cur)
      if (!legal.includes(sq)) {
        // clicked another own piece → reselect
        if (cur[sq] && cur[sq][1] === cur[sel][1]) {
          selectedRef.current = sq
          setSelectedSq(sq)
          setLegalMoves(getLegalMoves(sq, cur))
        }
        return
      }

      // execute move
      const newPieces = { ...cur, [sq]: cur[sel] }
      delete newPieces[sel]
      piecesRef.current = newPieces
      selectedRef.current = null
      setPieces(newPieces)
      setSelectedSq(null)
      setLegalMoves([])

      // update history & opening name
      const newHistory = [...historyRef.current, sq]
      historyRef.current = newHistory
      setOpening(getOpeningName(newHistory))

      // check secret sequence
      const next = [...seqRef.current, sq].slice(-CHESS_SEQUENCE_LENGTH)
      seqRef.current = next
      if (next.length === CHESS_SEQUENCE_LENGTH && sha256(next.join('')) === CHESS_SEQUENCE_HASH) {
        setTimeout(onUnlock, 500)
      }
    }
  }, [onUnlock])

  const legalSet = new Set(legalMoves)

  return (
    <div className="fl-chess-wrap">
      <div className="fl-board">
        <div className="fl-board__frame">
          <div className="fl-board__inner">
            {RANKS.map((rank) =>
              FILES.map((file) => {
                const sq = file + rank
                const fi = FILES.indexOf(file)
                const light = (fi + Number(rank)) % 2 === 1
                const piece = pieces[sq]
                const isSelected = selectedSq === sq
                const isHint = legalSet.has(sq) && !pieces[sq]
                const isCap  = legalSet.has(sq) && !!pieces[sq]
                return (
                  <div
                    key={sq}
                    className={[
                      'fl-sq',
                      light ? 'fl-sq--l' : 'fl-sq--d',
                      isSelected ? 'fl-sq--selected' : '',
                      isHint    ? 'fl-sq--hint' : '',
                      isCap     ? 'fl-sq--hint-cap' : '',
                    ].filter(Boolean).join(' ')}
                    onClick={() => handleClick(sq)}
                    role="button"
                    aria-label={sq}
                    title={sq}
                  >
                    {fi === 0 && <span className="fl-coord fl-coord--rank">{rank}</span>}
                    {piece && <span className={`fl-piece fl-piece--${piece[1]}`}>{piece[0]}</span>}
                    {rank === '1' && <span className="fl-coord fl-coord--file">{file}</span>}
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
      <div className="fl-chess-meta">
        <span className="fl-chess-meta__label">Opening</span>
        <span className="fl-chess-meta__name">{opening}</span>
      </div>
    </div>
  )
}

export default function FakeLanding({ onUnlock }) {
  // Fix page title so the tab doesn't say "Soumya ♥"
  useEffect(() => {
    const prev = document.title
    document.title = 'Soumya Pandey | Developer'
    return () => { document.title = prev }
  }, [])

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
          <a href="https://github.com/soumyapandey-sp" target="_blank" rel="noopener noreferrer">github</a>
        </div>
      </nav>

      <section className="fl-hero">
        <div className="fl-hero__top">
          <img src={CAT_AVATAR} alt="Soumya Pandey" className="fl-avatar" />
          <div>
            <p className="fl-hero__prompt">{'>'} whoami</p>
            <h1 className="fl-hero__name">Soumya Pandey</h1>
            <p className="fl-hero__role">Software Developer · UI/UX · Chess Enthusiast</p>
          </div>
        </div>
        <div className="fl-hero__stack">
          {['React', 'TypeScript', 'Python', 'Figma', 'Chess'].map((t) => (
            <span key={t} className="fl-tag">{t}</span>
          ))}
        </div>
      </section>

      <section className="fl-section" id="about">
        <h2 className="fl-section__title">// about</h2>
        <p className="fl-section__body">
          I build clean user interfaces, care deeply about design details, and unwind with chess.
          Currently exploring frontend architecture and creative side projects.
          Based in India · she/her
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
        <p className="fl-section__body">
          I think in moves. This is a little opening explorer I built — play any line and
          it'll name the opening for you.
        </p>
        <ChessBoard onUnlock={onUnlock} />
      </section>

      <footer className="fl-footer">
        <div className="fl-footer__links">
          <a href="https://github.com/soumyapandey-sp" target="_blank" rel="noopener noreferrer">github</a>
          <a href="https://linkedin.com/in/soumya-pandey-dev" target="_blank" rel="noopener noreferrer">linkedin</a>
          <a href="https://twitter.com/soumyapandeydev" target="_blank" rel="noopener noreferrer">twitter</a>
          <a href="mailto:soumya.pandey.dev@gmail.com">email</a>
        </div>
        <p>© 2026 Soumya Pandey · built with caffeine and late nights</p>
      </footer>
    </motion.div>
  )
}
