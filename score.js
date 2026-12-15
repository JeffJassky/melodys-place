'use strict'
// Short Web Audio lookahead keeps the pulse independent of rendering and input.
let bus,
  musicBus,
  effectBus,
  nextBeat = 0,
  beat = 0,
  lastHover = 0,
  playing = ''
const midi = (n) => 440 * 2 ** ((n - 69) / 12)
const scores = {
  home: [98, [0, 5, 9, 7], [16, 19, 21, 19, 14, 16, 12, 7, 9, 12, 16, 14, 12, 9, 7, 12]],
  dogs: [122, [0, 5, 7, 0], [12, 16, 19, 24, 21, 19, 16, 14, 9, 14, 17, 21, 19, 16, 12, 7]],
  cafe: [108, [5, 4, 2, 7], [21, 19, 16, 12, 11, 14, 16, 19, 12, 14, 17, 16, 14, 9, 7, 11]],
  studio: [112, [9, 5, 0, 7], [12, 16, 21, 19, 17, 21, 19, 16, 12, 16, 19, 24, 23, 19, 14, 11]],
  market: [116, [2, 7, 0, 9], [14, 17, 21, 24, 23, 19, 14, 19, 16, 19, 12, 19, 16, 12, 9, 7]],
  ranch: [93, [0, 9, 5, 7], [19, 24, 23, 21, 19, 16, 12, 9, 12, 17, 16, 14, 19, 14, 11, 7]],
  park: [89, [5, 0, 2, 7], [17, 19, 24, 21, 19, 16, 12, 7, 9, 14, 17, 21, 23, 19, 14, 11]],
  crate: [68, [0, 4, 5, 0], [19, 16, 12, 7, 11, 14, 16, 19, 17, 16, 12, 9, 12, 7, 4, 0]],
}
function unlock() {
  if (!s.sound) return
  try {
    if (!ctx) {
      ctx = new AudioContext()
      bus = ctx.createDynamicsCompressor()
      bus.connect(ctx.destination)
      musicBus = ctx.createGain()
      effectBus = ctx.createGain()
      musicBus.connect(bus)
      effectBus.connect(bus)
      mix()
      setInterval(schedule, 55)
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  } catch {}
}
function mix() {
  if (!ctx) return
  musicBus.gain.setTargetAtTime(
    s.sound && !document.hidden && !playing ? s.music ?? 0.45 : 0,
    ctx.currentTime,
    0.045
  )
  effectBus.gain.setTargetAtTime(s.sound && !document.hidden ? s.effects ?? 0.75 : 0, ctx.currentTime, 0.01)
}
function voice(freq, len, vol = 0.07, type = 'sine', offset = 0, slide = 0, music = false) {
  if (!ctx || !s.sound || document.hidden) return
  let o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime + offset
  o.type = type
  o.frequency.value = freq
  if (slide) {
    o.frequency.setValueAtTime(freq, t)
    o.frequency.exponentialRampToValueAtTime(slide, t + len * 0.72)
  }
  g.gain.setValueAtTime(0.00001, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g)
  g.connect(music ? musicBus : effectBus)
  o.start(t)
  o.stop(t + len + 0.01)
}
function schedule() {
  if (!ctx || document.hidden || !s.sound || playing || (!s.music && s.music !== undefined)) return
  let song = scores[room === 'preserve' ? 'park' : room] || scores[phase() === 'Night' ? 'crate' : 'home'],
    [bpm, roots, melody] = song
  if (nextBeat < ctx.currentTime) nextBeat = ctx.currentTime + 0.03
  while (nextBeat < ctx.currentTime + 0.18) {
    let delay = nextBeat - ctx.currentTime,
      j = beat % 8,
      bar = Math.floor(beat / 8),
      root = roots[bar % 4],
      third = [2, 4, 9].includes(root) ? 3 : 4
    const note = (n, l, v, t = 'sine', d = 0) => voice(midi(n), l, v, t, delay + d, 0, true)
    if (j === 0 || j === 4) note(36 + root + (j === 4 && bar % 2 === 1 ? 7 : 0), 1, 0.115, 'triangle')
    if (j === 0 || j === 5)
      [0, third, 7].forEach((n, i) => note(48 + root + n, 1.2, 0.052, 'sine', 0.028 * i))
    if (j % 2 === 0 || (j === 7 && bar % 2)) {
      let pitch =
        60 + melody[(Math.floor(beat / 2) + (bar % 8 >= 4 ? 4 : 0)) % 16] - (bar % 16 >= 12 ? 12 : 0)
      note(pitch, 0.68, 0.052)
      note(pitch + 12, 0.27, 0.012, 'triangle')
      note(pitch, 0.49, 0.012, 'sine', 0.22)
    }
    if (song !== scores.crate && j % 2 === 1) voice(3400, 0.046, 0.007, 'triangle', delay, 2150, true)
    if (song !== scores.crate && j % 4 === 0) voice(145, 0.16, 0.07, 'sine', delay, 48, true)
    if (song === scores.studio && s.loop)
      for (let i = 0; i < 4; i++) if (s.loop[i * 8 + j]) note([52, 55, 60, 64][i], 0.44, 0.055, 'triangle')
    nextBeat += 30 / bpm
    beat++
  }
}
const sounds = {
  dig: [
    [150, 0.17, 0.13, 'triangle', 0, 55],
    [659, 0.22, 0.085, 'sine', 0.09],
    [988, 0.3, 0.07, 'sine', 0.18],
    [1318, 0.39, 0.06, 'sine', 0.27],
  ],
  treasure: [523, 784, 988, 1175, 1568].map((f, i) => [f, 0.72, 0.07, 'sine', 0.05 + i * 0.107]),
  coins: [
    [1250, 0.18, 0.07],
    [1670, 0.3, 0.07, 'sine', 0.09],
  ],
  ripple: [
    [392, 0.25, 0.08],
    [523, 0.33, 0.065, 'sine', 0.15],
    [784, 0.5, 0.05, 'triangle', 0.28],
  ],
  hover: [[510, 0.08, 0.032, 'sine', 0, 720]],
  click: [
    [510, 0.092, 0.075, 'sine', 0, 300],
    [970, 0.1, 0.025, 'sine', 0.03],
  ],
  page: [
    [840, 0.12, 0.04, 'triangle', 0, 350],
    [980, 0.09, 0.036, 'sine', 0.065, 640],
  ],
  step: [
    [154, 0.11, 0.065, 'triangle', 0, 80],
    [180, 0.13, 0.065, 'triangle', 0.16, 70],
  ],
  bark: [
    [240, 0.14, 0.098, 'triangle', 0, 650],
    [330, 0.13, 0.054, 'triangle', 0.1, 156],
  ],
  jump: [[310, 0.23, 0.09, 'sine', 0, 930]],
  drop: [[920, 0.17, 0.05, 'sine', 0, 360]],
  pour: [
    [342, 0.19, 0.043, 'sine', 0, 532],
    [649, 0.12, 0.024, 'sine', 0.06, 735],
  ],
  hit: [
    [113, 0.16, 0.11, 'triangle', 0, 55],
    [235, 0.1, 0.04, 'sine', 0.09, 200],
  ],
  bell: [
    [740, 0.38, 0.074],
    [1110, 0.42, 0.04, 'sine', 0.064],
  ],
  star: [
    [659, 0.25, 0.08],
    [988, 0.32, 0.06, 'sine', 0.09],
    [1318, 0.28, 0.04, 'triangle', 0.18],
  ],
  win: [523, 659, 784, 1046, 1318].map((f, i) => [f, 0.5, 0.082, 'sine', i * 0.082]),
  moo: [
    [160, 0.45, 0.06, 'triangle', 0, 220],
    [220, 0.41, 0.063, 'triangle', 0.29, 100],
  ],
  miss: [
    [349, 0.18, 0.056],
    [294, 0.19, 0.043, 'sine', 0.11],
  ],
  soft: [
    [392, 0.6, 0.052],
    [587, 0.6, 0.036, 'sine', 0.12],
  ],
}
function fx(name) {
  if (!s.sound) return
  for (let args of sounds[name] || sounds.click) voice(...args)
}
function chime(win = false) {
  unlock()
  fx(win ? 'win' : 'click')
}
document.addEventListener('pointerdown', unlock, true)
document.addEventListener('keydown', unlock, true)
document.addEventListener('visibilitychange', mix)
document.addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch' || !ctx || e.target.closest('#arcade')) return
  const b = e.target.closest('button')
  if (!b || b.contains(e.relatedTarget) || performance.now() - lastHover < 95) return
  fx(b.matches('.pet') ? 'moo' : b.matches('.dest,.sitepin') ? 'bell' : 'hover')
  lastHover = performance.now()
})
document.addEventListener('input', (e) => {
  if (!e.target.matches('[data-mix]')) return
  s[e.target.dataset.mix] = +e.target.value / 100
  mix()
  save()
})
function mixer() {
  return ['music', 'effects']
    .map(
      (k) =>
        `<label class="mix">${
          k === 'music' ? '♫ Music' : '✦ Effects'
        }<input type="range" min="0" max="100" data-mix="${k}" value="${
          100 * (s[k] ?? (k === 'music' ? 0.45 : 0.75))
        }"></label>`
    )
    .join('')
}
