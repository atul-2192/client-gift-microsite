import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Carousel3D from './components/Carousel3D'
import Album from './components/Album'
import Story from './components/Story'
import LoveWall from './components/LoveWall'
import Footer from './components/Footer'
import Lightbox from './components/Lightbox'
import MusicPlayer from './components/MusicPlayer'
import { FallingPetals, CursorTrail, Loader } from './components/Ambient'
import FakeLanding from './gate/FakeLanding'
import MagicGate from './gate/MagicGate'
import Oops from './gate/Oops'
import { readUnlocked, writeUnlocked, clearUnlocked, SESSION_MS } from './gate/unlock'

const OOPS_HASH = '#/oops'

function Site() {
  const [photo, setPhoto] = useState(null)
  const close = useCallback(() => setPhoto(null), [])
  return (
    <>
      <Loader />
      <FallingPetals />
      <CursorTrail />
      <Navbar />
      <main>
        <Hero />
        <Carousel3D onOpen={setPhoto} />
        <Album onOpen={setPhoto} />
        <Story />
        <LoveWall />
      </main>
      <Footer />
      <Lightbox photo={photo} onClose={close} onChange={setPhoto} />
      <MusicPlayer />
    </>
  )
}

export default function App() {
  const [unlocked, setUnlocked] = useState(() => readUnlocked() === true)
  const [hash, setHash] = useState(() => {
    // Start on oops immediately if someone has set a honeypot key
    if (readUnlocked() === 'trapped') return OOPS_HASH
    return window.location.hash
  })
  const [attempts, setAttempts] = useState(0)
  const [chessCleared, setChessCleared] = useState(false)

  // 15-minute session expiry — sends the user back to FakeLanding (chess board).
  useEffect(() => {
    if (!unlocked) return
    const id = setTimeout(() => {
      clearUnlocked()
      setUnlocked(false)
      setChessCleared(false)
    }, SESSION_MS)
    return () => clearTimeout(id)
  }, [unlocked])

  // Real-time tamper detection — catches console manipulation without a page reload.
  // If a honeypot key appears in storage at any point, bounce to oops within 2 s.
  useEffect(() => {
    if (unlocked) return
    const id = setInterval(() => {
      if (readUnlocked() === 'trapped') {
        setAttempts((a) => a + 1)
        window.location.hash = OOPS_HASH
        setHash(OOPS_HASH)
      }
    }, 2000)
    return () => clearInterval(id)
  }, [unlocked])

  useEffect(() => {
    const onHash = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const onChessSuccess = () => setChessCleared(true)

  const clearHash = () => {
    history.replaceState(null, '', window.location.pathname + window.location.search)
    setHash('')
  }

  const onSuccess = () => {
    writeUnlocked()
    clearHash()
    window.scrollTo(0, 0)
    setUnlocked(true)
    setTimeout(() => window.dispatchEvent(new Event('soumya:play-music')), 1800)
  }

  const onFail = () => {
    clearUnlocked()
    setAttempts((a) => a + 1)
    window.location.hash = OOPS_HASH
  }

  const onRetry = () => {
    window.location.hash = ''
    clearHash()
  }

  const screen = unlocked
    ? 'site'
    : hash === OOPS_HASH
    ? 'oops'
    : chessCleared
    ? 'gate'
    : 'landing'

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {screen === 'landing' && <FakeLanding key="landing" onUnlock={onChessSuccess} />}
        {screen === 'gate' && <MagicGate key="gate" onSuccess={onSuccess} onFail={onFail} />}
        {screen === 'oops' && <Oops key="oops" onRetry={onRetry} attempts={Math.max(attempts, 1)} />}
      </AnimatePresence>
      {screen === 'site' && <Site />}
    </MotionConfig>
  )
}
