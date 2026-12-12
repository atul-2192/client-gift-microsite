// An original, gentle "music box" love theme synthesized with the Web Audio API.
// No audio files needed. Progression: C – Am – F – G (I–vi–IV–V), 72 BPM.

const BPM = 72
const BEAT = 60 / BPM
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12)

const chords = [
  [48, 60, 64, 67], // C
  [45, 57, 60, 64], // Am
  [41, 53, 57, 60], // F
  [43, 55, 59, 62], // G
]

// [midi | null, beats] — 8 bars of melody
const melody = [
  [76, 1], [79, 1], [84, 2],
  [76, 1], [72, 1], [76, 2],
  [72, 1], [69, 1], [72, 2],
  [74, 3], [null, 1],
  [76, 1], [79, 1], [84, 2],
  [81, 1], [79, 1], [76, 2],
  [77, 1], [76, 1], [74, 1], [72, 1],
  [74, 2], [71, 2],
]
const LOOP_BEATS = 32

function makeImpulse(ctx, seconds = 3.2, decay = 2.6) {
  const len = ctx.sampleRate * seconds
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay)
  }
  return buf
}

export function createLoveTheme() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  const master = ctx.createGain()
  master.gain.value = 0
  const comp = ctx.createDynamicsCompressor()
  master.connect(comp).connect(ctx.destination)

  const reverb = ctx.createConvolver()
  reverb.buffer = makeImpulse(ctx)
  const wet = ctx.createGain()
  wet.gain.value = 0.45
  reverb.connect(wet).connect(master)

  const bus = ctx.createGain()
  const tone = ctx.createBiquadFilter()
  tone.type = 'lowpass'
  tone.frequency.value = 3200
  bus.connect(tone)
  tone.connect(master)
  tone.connect(reverb)

  const pluck = (midi, t, { vol = 0.18, decay = 1.8, bright = 0.25, type = 'sine' } = {}) => {
    const f = mtof(midi)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
    g.connect(bus)
    const o1 = ctx.createOscillator()
    o1.type = type
    o1.frequency.value = f
    o1.connect(g)
    const g2 = ctx.createGain()
    g2.gain.value = bright
    const o2 = ctx.createOscillator()
    o2.type = 'sine'
    o2.frequency.value = f * 3.01 // bell-like partial
    o2.connect(g2).connect(g)
    for (const o of [o1, o2]) { o.start(t); o.stop(t + decay + 0.05) }
  }

  const pad = (notes, t, dur) => {
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.035, t + dur * 0.4)
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.6)
    g.connect(bus)
    notes.forEach((m, i) => {
      const o = ctx.createOscillator()
      o.type = 'triangle'
      o.frequency.value = mtof(m)
      o.detune.value = (i % 2 ? 1 : -1) * 6
      o.connect(g)
      o.start(t)
      o.stop(t + dur + 0.7)
    })
  }

  // Build the event list for one loop
  const events = []
  let beat = 0
  for (const [m, len] of melody) {
    if (m) events.push({ beat, fn: (t) => pluck(m, t, { vol: 0.2, decay: Math.max(1.6, len * BEAT * 1.4) }) })
    beat += len
  }
  for (let bar = 0; bar < 8; bar++) {
    const [bass, a, b, c] = chords[bar % 4]
    const start = bar * 4
    events.push({ beat: start, fn: (t) => pad([a, b, c], t, 4 * BEAT) })
    events.push({ beat: start, fn: (t) => pluck(bass, t, { vol: 0.12, decay: 3, bright: 0.05, type: 'triangle' }) })
    const arp = [a, b, c, b + 12, c, b, a + 12, b]
    arp.forEach((m, i) =>
      events.push({ beat: start + i * 0.5, fn: (t) => pluck(m, t, { vol: 0.045, decay: 1.1, bright: 0.12 }) }),
    )
  }
  events.sort((x, y) => x.beat - y.beat)

  let timer = null
  let loopStart = 0
  let nextIdx = 0
  let playing = false
  let stopTimeout = null

  const schedule = () => {
    const ahead = ctx.currentTime + 0.25
    while (true) {
      const ev = events[nextIdx]
      const t = loopStart + ev.beat * BEAT
      if (t > ahead) break
      if (t >= ctx.currentTime - 0.05) ev.fn(t)
      nextIdx++
      if (nextIdx >= events.length) {
        nextIdx = 0
        loopStart += LOOP_BEATS * BEAT
      }
    }
  }

  return {
    async play(volume = 0.8) {
      clearTimeout(stopTimeout)
      await ctx.resume()
      if (!playing) {
        playing = true
        loopStart = ctx.currentTime + 0.1
        nextIdx = 0
        timer = setInterval(schedule, 60)
        schedule()
      }
      master.gain.cancelScheduledValues(ctx.currentTime)
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
      master.gain.linearRampToValueAtTime(volume, ctx.currentTime + 2)
    },
    pause() {
      master.gain.cancelScheduledValues(ctx.currentTime)
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8)
      clearTimeout(stopTimeout)
      stopTimeout = setTimeout(() => {
        clearInterval(timer)
        playing = false
        ctx.suspend()
      }, 900)
    },
    close() {
      clearTimeout(stopTimeout)
      clearInterval(timer)
      ctx.close()
    },
  }
}
