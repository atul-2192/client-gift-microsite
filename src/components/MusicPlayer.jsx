import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createLoveTheme } from './loveTheme'

// Drop your own song at public/music/love.mp3 and it will be used instead
// of the built-in music-box theme.
const CUSTOM_SONG = `${import.meta.env.BASE_URL}music/love.mp3`

async function hasCustomSong() {
  try {
    const r = await fetch(CUSTOM_SONG, { method: 'HEAD' })
    return r.ok && (r.headers.get('content-type') || '').startsWith('audio')
  } catch {
    return false
  }
}

export default function MusicPlayer() {
  const [playing, setPlaying] = useState(false)
  const [hint, setHint] = useState(false)
  const engine = useRef(null)
  const wasPlaying = useRef(false)

  useEffect(() => {
    const t = setTimeout(() => setHint(true), 2600)
    const t2 = setTimeout(() => setHint(false), 11000)
    return () => { clearTimeout(t); clearTimeout(t2); engine.current?.close() }
  }, [])

  // Pause quietly when the tab is hidden, resume when back.
  useEffect(() => {
    const onVis = () => {
      if (!engine.current) return
      if (document.hidden) {
        wasPlaying.current = playing
        if (playing) engine.current.pause()
      } else if (wasPlaying.current) {
        engine.current.play()
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [playing])

  const getEngine = async () => {
    if (engine.current) return engine.current
    if (await hasCustomSong()) {
      const audio = new Audio(CUSTOM_SONG)
      audio.loop = true
      audio.volume = 0
      let fade
      const ramp = (to, done) => {
        clearInterval(fade)
        fade = setInterval(() => {
          const v = audio.volume + (to > audio.volume ? 0.03 : -0.03)
          audio.volume = Math.min(1, Math.max(0, v))
          if (Math.abs(audio.volume - to) < 0.04) { audio.volume = to; clearInterval(fade); done?.() }
        }, 60)
      }
      engine.current = {
        play: async () => { await audio.play(); ramp(0.45) },
        pause: () => ramp(0, () => audio.pause()),
        close: () => { clearInterval(fade); audio.pause() },
      }
    } else {
      engine.current = createLoveTheme()
    }
    return engine.current
  }

  // The magic gate asks for the music to start once the heart opens.
  const playingRef = useRef(false)
  playingRef.current = playing
  useEffect(() => {
    const onPlay = async () => {
      if (playingRef.current) return
      setHint(false)
      try {
        await (await getEngine()).play()
        setPlaying(true)
      } catch {
        setHint(true) // browser blocked autoplay: fall back to the hint bubble
      }
    }
    window.addEventListener('soumya:play-music', onPlay)
    return () => window.removeEventListener('soumya:play-music', onPlay)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggle = async () => {
    setHint(false)
    const e = await getEngine()
    if (playing) {
      e.pause()
      setPlaying(false)
    } else {
      try {
        await e.play()
        setPlaying(true)
      } catch {
        setPlaying(false)
      }
    }
  }

  return (
    <div className="music">
      <AnimatePresence>
        {hint && !playing && (
          <motion.button
            className="music__hint"
            onClick={toggle}
            initial={{ opacity: 0, x: 20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.9 }}
          >
            ♪ Play our song
          </motion.button>
        )}
      </AnimatePresence>
      <motion.button
        className={`music__btn ${playing ? 'is-playing' : ''}`}
        onClick={toggle}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        aria-label={playing ? 'Pause music' : 'Play music'}
        aria-pressed={playing}
      >
        <span className="music__disc" aria-hidden="true">♥</span>
        <span className="music__eq" aria-hidden="true">
          <i /><i /><i /><i />
        </span>
      </motion.button>
    </div>
  )
}
