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
import MagicGate from './gate/MagicGate'
import Oops from './gate/Oops'
import { UNLOCK_KEY } from './gate/spell'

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
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem(UNLOCK_KEY) === '1')
  const [hash, setHash] = useState(() => window.location.hash)
  const [attempts, setAttempts] = useState(0)

  useEffect(() => {
    const onHash = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const clearHash = () => {
    history.replaceState(null, '', window.location.pathname + window.location.search)
    setHash('')
  }

  const onSuccess = () => {
    sessionStorage.setItem(UNLOCK_KEY, '1')
    clearHash()
    window.scrollTo(0, 0)
    setUnlocked(true)
    // start the love theme as the heart opens (the click counts as user consent for audio)
    setTimeout(() => window.dispatchEvent(new Event('soumya:play-music')), 1800)
  }

  const onFail = () => {
    setAttempts((a) => a + 1)
    window.location.hash = OOPS_HASH
  }

  const onRetry = () => {
    window.location.hash = ''
    clearHash()
  }

  const screen = unlocked ? 'site' : hash === OOPS_HASH ? 'oops' : 'gate'

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {screen === 'gate' && <MagicGate key="gate" onSuccess={onSuccess} onFail={onFail} />}
        {screen === 'oops' && <Oops key="oops" onRetry={onRetry} attempts={Math.max(attempts, 1)} />}
      </AnimatePresence>
      {screen === 'site' && <Site />}
    </MotionConfig>
  )
}
