/** VHS tape state for the display pass: rewind from scroll speed (W-02), frame catch on stop, VCR tear (D-30). */

export function createTape(animate: boolean) {
  const reel = document.getElementById('main')
  const pos = () => (reel ? reel.scrollLeft : scrollY)
  let lastY = pos()
  let vel = 0
  let rew = 0
  let peak = 0
  let catchT = 0
  let tearAt = -9
  let tearTune = false
  let degaussAt = -9
  let relicAt = -9
  let blackwallAt = -9
  const out = new Float32Array(4) // rewind 0..1, catch 0..1 (stepped), tear 0..1, step seed
  const cyber = new Float32Array(2) // x: relic 0..1, y: blackwall 0..1
  const state = {
    out,
    cyber,
    degaussVal: 0,
    tear(time: number, tune = false) {
      if (!animate) return
      tearAt = time
      tearTune = tune
    },
    /** Snap scroll baseline on programmatic channel jump so teleporting scrollLeft never triggers rewind smear. */
    resetScroll() {
      lastY = pos()
      vel = 0
      rew = 0
      peak = 0
      catchT = 0
    },
    degauss(time: number) {
      if (animate && time > 1.5) degaussAt = time
    },
    relic(time: number) {
      if (animate && time > 1.5) relicAt = time
    },
    blackwall(time: number) {
      if (animate && time > 1.5) blackwallAt = time
    },
    update(dt: number, time: number) {
      const y = pos()
      if (dt > 0) vel += ((y - lastY) / dt - vel) * Math.min(1, dt * 10)
      lastY = y
      // near-invisible below ~2500 px/s (normal reading scroll), full at ~9000 px/s (flick / scrollbar drag)
      const target = Math.min(1, Math.max(0, (Math.abs(vel) - 2500) / 6500))
      rew += (target - rew) * Math.min(1, dt * (target > rew ? 12 : 6))
      peak = Math.max(peak, rew)
      if (peak > 0.35 && rew < 0.06) {
        catchT = 0.36 // frame catch: picture slips, then locks
        peak = 0
      }
      catchT = Math.max(0, catchT - dt)
      out[0] = animate ? rew : 0
      out[1] = Math.ceil((catchT / 0.36) * 4) / 4
      const tVal = Math.max(0, 1 - (time - tearAt) / 0.38)
      out[2] = tearTune ? tVal : -tVal
      out[3] = Math.floor(time * 24)
      const dg = Math.max(0, 1 - (time - degaussAt) / 0.55)
      state.degaussVal = animate ? dg * dg : 0
      const rl = Math.max(0, 1 - (time - relicAt) / 0.95)
      const bw = Math.max(0, 1 - (time - blackwallAt) / 1.35)
      cyber[0] = animate ? rl * rl : 0
      cyber[1] = animate ? bw : 0
    },
  }
  return state
}
