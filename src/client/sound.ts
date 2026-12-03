/** Opt-in procedural sound (W-05): CRT hum, tape hiss, channel click, hover tick, rewind whir, power off/on. Lazy; started by a gesture. */
import { ticker } from '../lib/ticker'

const TARGETS = 'a, button, summary, [data-cursor]:not(html)'

export function startSound(): () => void {
  const root = document.documentElement
  const ac = new AudioContext()
  const master = ac.createGain()
  master.gain.value = 0.7
  const an = ac.createAnalyser()
  an.fftSize = 256
  master.connect(an)
  an.connect(ac.destination)
  const gain = (v: number) => {
    const g = ac.createGain()
    g.gain.value = v
    g.connect(master)
    return g
  }
  const filter = (type: BiquadFilterType, f: number) => {
    const b = ac.createBiquadFilter()
    b.type = type
    b.frequency.value = f
    return b
  }
  const noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
  const ch = noise.getChannelData(0)
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1

  // CRT hum: 50 Hz saw, low-passed
  const hum = ac.createOscillator()
  hum.type = 'sawtooth'
  hum.frequency.value = 50
  const humG = gain(0.03)
  hum.connect(filter('lowpass', 180)).connect(humG)
  // tape hiss: looped noise, high-passed
  const hiss = ac.createBufferSource()
  hiss.buffer = noise
  hiss.loop = true
  const hissG = gain(0.012)
  hiss.connect(filter('highpass', 4500)).connect(hissG)
  // rewind whir: triangle swept by scroll speed
  const whir = ac.createOscillator()
  whir.type = 'triangle'
  const whirG = gain(0)
  whir.connect(filter('bandpass', 700)).connect(whirG)
  for (const s of [hum, hiss, whir]) s.start()

  const burst = (f: number, dur: number, v: number) => {
    const src = ac.createBufferSource()
    src.buffer = noise
    const g = gain(0)
    src.connect(filter('bandpass', f)).connect(g)
    const t = ac.currentTime
    g.gain.setValueAtTime(v, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.start(t, Math.random(), dur)
  }
  const onJump = () => burst(1800, 0.09, 0.5) // relay click
  // CRT power: pitch sweep (flyback whine) + thump; hum follows the screen
  const sweep = (from: number, to: number, dur: number, v: number) => {
    const o = ac.createOscillator()
    const g = gain(0)
    o.connect(g)
    const t = ac.currentTime
    o.frequency.setValueAtTime(from, t)
    o.frequency.exponentialRampToValueAtTime(to, t + dur)
    g.gain.setValueAtTime(v, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.start(t)
    o.stop(t + dur)
  }
  const onOff = () => {
    burst(300, 0.12, 0.35)
    sweep(1400, 60, 0.35, 0.08)
    humG.gain.setTargetAtTime(0, ac.currentTime, 0.08)
    hissG.gain.setTargetAtTime(0, ac.currentTime, 0.08)
  }
  const onOn = () => {
    burst(220, 0.08, 0.5)
    sweep(80, 9000, 0.42, 0.05)
    humG.gain.setTargetAtTime(0.03, ac.currentTime + 0.1, 0.1)
    hissG.gain.setTargetAtTime(0.012, ac.currentTime + 0.1, 0.1)
  }
  addEventListener('tv:power-off', onOff)
  addEventListener('tv:power-on', onOn)
  // Tick once on entering an interactive element: pointerover also fires between its children, so track the current one.
  let hovered: Element | null = null
  const onOver = (e: PointerEvent) => {
    const el = e.target instanceof Element ? e.target.closest(TARGETS) : null
    if (el === hovered) return
    hovered = el
    if (el) burst(5200, 0.015, 0.12)
  }
  addEventListener('tv:jump', onJump)
  addEventListener('pointerover', onOver, { passive: true })

  const reel = document.getElementById('main')
  const pos = () => (reel ? reel.scrollLeft : scrollY)
  let lastY = pos()
  let vel = 0
  const buf = new Uint8Array(an.fftSize)
  const off = ticker.add(
    (_t, dt) => {
      const y = pos()
      if (dt > 0) vel += ((y - lastY) / dt - vel) * Math.min(1, dt * 10)
      lastY = y
      const rew = Math.min(1, Math.max(0, (Math.abs(vel) - 2500) / 6500))
      whir.frequency.setTargetAtTime(120 + rew * 900, ac.currentTime, 0.05)
      whirG.gain.setTargetAtTime(rew * 0.06, ac.currentTime, 0.05)
      // grain pulse: overlay grain follows the signal level (global.css .crt::after)
      an.getByteTimeDomainData(buf)
      let sum = 0
      for (const b of buf) sum += ((b - 128) / 128) ** 2
      root.style.setProperty('--snd', Math.min(1, Math.sqrt(sum / buf.length) * 6).toFixed(2))
    },
    { fps: 30 },
  )

  return () => {
    off()
    removeEventListener('tv:jump', onJump)
    removeEventListener('tv:power-off', onOff)
    removeEventListener('tv:power-on', onOn)
    removeEventListener('pointerover', onOver)
    root.style.removeProperty('--snd')
    void ac.close()
  }
}
