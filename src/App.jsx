import { useCallback, useState } from 'react'
import { MotionConfig } from 'framer-motion'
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

export default function App() {
  const [photo, setPhoto] = useState(null)
  const close = useCallback(() => setPhoto(null), [])

  return (
    <MotionConfig reducedMotion="user">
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
    </MotionConfig>
  )
}
