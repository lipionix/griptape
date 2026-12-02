/** The ONLY requestAnimationFrame loop. Everything animated subscribes here. */
export type Tick = (t: number, dt: number) => void
interface Sub {
  fn: Tick
  priority: number
  minDt: number
  last: number
}

const subs: Sub[] = []
let raf = 0
let paused = false
let prev = 0

function frame(now: number) {
  raf = requestAnimationFrame(frame)
  const t = now / 1000
  if (!prev) prev = t
  prev = t
  for (const s of subs) {
    const dt = t - s.last
    if (dt + 0.002 < s.minDt) continue
    s.last = t
    s.fn(t, Math.min(dt, 0.1)) // clamp dt so tab switches don't jump
  }
}

function start() {
  if (!raf && !paused && subs.length) {
    prev = 0
    raf = requestAnimationFrame(frame)
  }
}
function stop() {
  cancelAnimationFrame(raf)
  raf = 0
}

export const ticker = {
  /** Subscribe; lower priority runs first. fps caps this subscriber. Returns unsubscribe. */
  add(fn: Tick, opts: { priority?: number; fps?: number } = {}) {
    const s: Sub = {
      fn,
      priority: opts.priority ?? 0,
      minDt: opts.fps ? 1 / opts.fps : 0,
      last: performance.now() / 1000,
    }
    subs.push(s)
    subs.sort((a, b) => a.priority - b.priority)
    start()
    return () => {
      const i = subs.indexOf(s)
      if (i > -1) subs.splice(i, 1)
      if (!subs.length) stop()
    }
  },
  setFps(fn: Tick, fps: number) {
    const s = subs.find((x) => x.fn === fn)
    if (s) s.minDt = fps ? 1 / fps : 0
  },
  pause() {
    paused = true
    stop()
  },
  resume() {
    paused = false
    start()
  },
  get paused() {
    return paused
  },
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => (document.hidden ? ticker.pause() : ticker.resume()))
}
