'use strict'
const cowArt = 'art/cow.webp'
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)]
const panel = $('#panel'),
  actions = {},
  KEY = 'melodys-place.v1'
const day = () => {
  let d = new Date()
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
}
const range = (n) => Array.from({ length: n }, (_, i) => i)
const random = (n) => Math.floor(Math.random() * n)
function seeded(n) {
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}
function shuffle(list, r = Math.random) {
  let a = list.slice()
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const icon = (n) => n === 80 ? '<i class="icon aloe" aria-hidden="true"></i>' :
  `<i class="icon${
    n >= 64 ? ' curio' : n >= 16 ? ' extra' : ''
  }" aria-hidden="true" style="background-position:${((n % 4) * 100) / 3}% ${
    (Math.floor((n % 16) / 4) * 100) / 3
  }%"></i>`
const btn = (label, doIt, cls = 'pill', attrs = '') =>
  `<button class="${cls}" data-do="${doIt}" ${attrs}>${label}</button>`
const go = (label, doIt) => btn(label, doIt, 'pill primary')
const tile = (i, title, sub, doIt) =>
  btn(icon(i) + '<span><b>' + title + '</b><small>' + sub + '</small></span>', doIt, 'tile')
const pile = (...s) => '<div class="wrap">' + s.join('') + '</div>'
const svg = (d) =>
  '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  d +
  '"/></svg>'
const additions = {
  pasta: ['Spaghetti & meatballs', 25],
  eggs: ['Frittata', 28],
  fetch: ['Fetch!', 14],
  run: ['Tunnel dash', 12],
  foam: ['Foam art', 13],
  pour: ['Milk & honey', 31],
  trek: ['Firefly trail', 10],
  radar: ['Cache compass', 20],
  duet: ['Play a duet', 21],
  loop: ['Loop lab', 9],
  stay: ['Wait for it', 15],
  echo: ['His sequence', 16],
  ride: ['Hayride rally', 18],
  serve: ['Dumpling rush', 26],
  noodle: ['Noodle knots', 25],
  bloom: ['Flower rain', 10],
}
const names = {
  ...Object.fromEntries(Object.entries(additions).map(([k, [name]]) => [k, name])),
  says: 'Jeff says',
  fountain: 'Water the garden',
  rush: 'Trinket rush',
  stretch: 'Morning stretchies',
  bake: 'Cutie Crack',
  color: 'Biscuit’s sketchbook',
  match: 'Copycat colors',
  park: 'Secret side quest',
  shoes: 'Scrub the shoes',
  dog: 'Dog park stories',
  coffee: 'Bean Bug',
  plates: 'Miso Moon',
  care: 'Look after Biscuit',
  farm: 'Garden time',
  swap: 'Trinket trade',
  tuck: 'Tuck in',
  water: 'Fill the Stanley',
  brush: 'Tooth brushies',
  wash: 'Wash Biscuit’s hair',
  comb: 'Brush Biscuit’s hair',
  potty: 'Potty',
  tidy: 'Tidy together',
  click: 'Daily clickies',
  claw: 'Claw machine',
  deal: 'Buy or sell a trinket',
  lights: 'Hayride lights',
  brew: 'Cookie butter latte',
}
const games = [
  ...Object.keys(additions),
  'says',
  'rush',
  'park',
  'dog',
  'coffee',
  'plates',
  'color',
  'match',
  'lights',
  'stretch',
  'claw',
  'tidy',
  'brew',
  'bake',
  'shoes',
  'wash',
  'comb',
]
const images = {
  ...Object.fromEntries(Object.entries(additions).map(([k, [, id]]) => [k, id])),
  says: 15,
  fountain: 10,
  rush: 4,
  stretch: 10,
  bake: 28,
  park: 20,
  shoes: 12,
  coffee: 13,
  plates: 25,
  dog: 14,
  color: 18,
  match: 18,
  lights: 21,
  claw: 5,
  tidy: 3,
  brew: 30,
  care: 7,
  swap: 4,
  tuck: 22,
  water: 13,
  brush: 10,
  wash: 66,
  comb: 72,
  click: 11,
  farm: 7,
}
// Places beyond home open one at a time. Each has a host, the games that live there,
// what it takes to open, and progress toward it as [have, need]. Once open, a place stays open.
const shoes = [12, 17, 23]
const wonGames = () => games.reduce((n, k) => n + (s.wins[k] || 0), 0)
const locks = {
  whimsy: {
    host: 0,
    games: ['rush', 'claw'],
    goal: 'Earn 30 Good Girl Points',
    line: 'I’m still stocking the shelves! Come back when you have a few points to spend.',
    hint: ['Jeff’s note', 'tasks'],
    at: () => [s.total, 30],
  },
  cafe: {
    host: 2,
    games: ['pour', 'coffee', 'foam'],
    goal: 'Finish everything on Jeff’s note once',
    line: 'First things first, sweet pea. Finish your note for the day and the first cup is on me.',
    hint: ['Jeff’s note', 'tasks'],
    at: () => [s.album.length, 1],
  },
  dogs: {
    host: 1,
    games: ['run', 'dog', 'fetch'],
    goal: 'Win 5 games',
    line: 'My pups play rough! Win a few games first so I know Biscuit can keep up.',
    hint: ['Jeff’s note', 'tasks'],
    at: () => [wonGames(), 5],
  },
  market: {
    host: 5,
    games: ['serve', 'noodle', 'plates'],
    goal: 'Cook one dinner in the kitchen',
    line: 'A table at Miso Moon is for people who love dinner. Cook one at home, then come eat with us.',
    hint: ['Go to the kitchen', 'kitchen'],
    at: () => [s.wins.pasta || s.wins.eggs ? 1 : 0, 1],
  },
  preserve: {
    host: 3,
    games: ['park', 'trek', 'radar', 'swap'],
    goal: 'Own a pair of shoes: Peach sneaker, Mary Janes or Rain boots',
    line: 'The trail is muddy past the boardwalk. Find yourself a pair of shoes and I’ll show you the caches.',
    hint: ['Look for shoes at Pip’s shop', 'shop'],
    at: () => [shoes.some(ownsItem) ? 1 : 0, 1],
  },
  ranch: {
    host: 6,
    games: ['ride', 'lights'],
    goal: 'Collect 6 fridge magnets and harvest something from your window garden',
    line: 'The cows only come out for a real explorer. Collect six magnets and bring something you grew yourself.',
    hint: ['Go to the window garden', 'garden'],
    at: () => [Math.min(stampCount(), 6) + (s.wins.farm ? 1 : 0), 7],
  },
}
const isOpen = (id) => !!window.OPEN_ALL || !locks[id === 'park' ? 'preserve' : id] || s.open.includes(id === 'park' ? 'preserve' : id)
// Opening hours are separate from unlocking: a place can be unlocked and still closed for the night.
// Hours are [opens, closes] on the game clock. A closing time past 24 runs into the next morning.
const hours = {
  whimsy: { open: [9, 21], line: 'Shop’s shut! I’m counting acorns. Back at 9 sharp.' },
  cafe: { open: [5, 18], line: 'The machines are cooling down for the night. I’ll have a fresh pot on at 5!' },
  market: { open: [12, 24], line: 'The kitchen’s dark until noon. Come back hungry!' },
  ranch: { open: [4, 25], line: 'Shh, the cows are asleep. The gate opens again at 4.' },
  dogs: { open: [6, 21], line: 'The pups are all tucked in. We’re back at sunrise!', label: 'Sunrise to sunset' },
}
const hourName = (h) =>
  h % 24 === 0 ? 'midnight' : h % 24 === 12 ? 'noon' : (h % 12 || 12) + (h % 24 < 12 ? ' am' : ' pm')
const hoursLabel = (id) => hours[id].label || cap(hourName(hours[id].open[0])) + ' to ' + hourName(hours[id].open[1])
function inHours(id) {
  if (id === 'park') id = 'preserve'
  if (window.OPEN_ALL || window.ALWAYS_OPEN || !hours[id]) return true
  const [a, b] = hours[id].open,
    h = worldMinutes() / 60
  return b > 24 ? h >= a || h < b - 24 : h >= a && h < b
}
// Unlocked and within its hours.
const canEnter = (id) => isOpen(id) && inHours(id)
// A game can be asked for when its home can be entered now, or when it also plays at home.
const canPlay = (k) => {
  const id = homeOf(k)
  return !id || canEnter(id) || !!alsoPlayedIn[k]?.includes('home')
}
let newlyOpen = [],
  unlocksReady = false
// Called whenever the HUD redraws. The first pass after loading opens anything already earned, quietly.
function checkUnlocks() {
  if (window.OPEN_ALL) return
  const quiet = !unlocksReady
  unlocksReady = true
  const opened = Object.keys(locks).filter((id) => {
    if (s.open.includes(id)) return false
    const [have, need] = locks[id].at()
    return have >= need
  })
  if (!opened.length) return
  s.open.push(...opened)
  save()
  if (quiet) return
  newlyOpen.push(...opened)
  toast('New place open: ' + opened.map(roomName).join(' and ') + '!')
}
const fresh = () => ({
  introduced: false,
  open: [],
  date: day(),
  balance: 0,
  total: 0,
  done: {},
  legacyGarden: false,
  legacyFoam: 0,
  wins: {},
  best: {},
  clicks: [],
  bag: [10, 10, 7, 9],
  seen: [10, 7, 9],
  decor: [],
  garden: [null, null, null],
  food: 3,
  flowers: 0,
  need: [65, 60, 70, 80],
  dirty: true,
  miles: 0,
  album: [],
  trades: 0,
  owned: [],
  theme: 0,
  sound: true,
  work: false,
  order: 0,
  colors: {},
  closet: [],
  level: 0,
})
let s = fresh(),
  volatile = false
try {
  let stored = localStorage.getItem(KEY)
  if (stored) s = readSave(stored)
} catch {
  volatile = true
}
function centerScene() {
  let world = $('#world')
  world.scrollLeft = (world.scrollWidth - world.clientWidth) / 2
}
window.addEventListener('resize', centerScene)
actions.pan = (n) => {
  let w = $('#world')
  w.scrollTo({
    left: +n ? w.scrollLeft + Number(n) * w.clientWidth * 0.72 : (w.scrollWidth - w.clientWidth) / 2,
    behavior: 'smooth',
  })
}
let room = 'home',
  tone = 0,
  pottyUntil = 0,
  fold = innerWidth < 740,
  hints = false,
  timer = 0,
  toastTimer,
  ctx,
  cleanup = () => {},
  speech = ''
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    volatile = true
  }
}
function rollover() {
  if (s.date === day()) return
  route = null
  s.date = day()
  s.clicks = []
  s.requests = []
  s.pals = []
  s.done = {}
  s.order = 0
  tone = 0
  pottyUntil = 0
  s.need = s.need.map((n, i) => Math.max(i === 3 ? 0 : 35, n - 20))
  s.trades = 0
  save()
}
function toast(t) {
  clearTimeout(toastTimer)
  $('#toast').textContent = t
  $('#toast').className = 'show'
  toastTimer = setTimeout(() => ($('#toast').className = ''), 2800)
}
function burst(x = innerWidth * 0.5, y = innerHeight * 0.58) {
  for (let i = 0; i < 9; i++) {
    let el = document.createElement('b')
    el.textContent = i % 2 ? '♥' : '✦'
    el.style.cssText = `left:${x + random(70) - 35}px;top:${y - random(32)}px;--x:${
      random(160) - 80
    }px;animation-delay:${i * 0.04}s`
    $('#fx').append(el)
    setTimeout(() => el.remove(), 1600)
  }
}
function closePanel() {
  cleanup()
  cleanup = () => {}
  panel.close()
  panel.innerHTML = ''
}
function modal(title, body, wide = false) {
  cleanup()
  cleanup = () => {}
  panel.className = ''
  panel.style.width = wide ? 'min(95%,690px)' : ''
  panel.innerHTML = `<div class="inner"><header><h2 id="heading">${title}</h2>${btn(
    '×',
    'close',
    'close',
    'aria-label="Close"'
  )}</header>${body}</div>`
  if (tone && !panel.querySelector('[data-do=soft]') && !panel.querySelector('[data-do="choose:0"]'))
    panel.querySelector('.inner').insertAdjacentHTML('beforeend', btn('Pause play', 'soft', 'link pause'))
  const table = panel.querySelector(
    '.board,.poses,.coloring,.dogs,.machine,.order,.call,.scrub,.track,.sorting,.rollGame'
  )
  if (table) {
    panel.className = 'playtable'
    // The table sits in the room you are actually in. Class guesses only cover direct calls.
    let bg = room === 'preserve'
      ? 'park'
      : ['bath', 'whimsy', 'kitchen', 'crate', 'garden', 'dogs', 'cafe', 'market', 'ranch', 'studio', 'park'].includes(room)
      ? room
      : room === 'home' && table.matches('.coloring')
      ? 'home'
      : table.matches('.dogs')
      ? 'dogs'
      : table.matches('.lights,.coloring,.machine')
      ? 'ranch'
      : table.matches('.order')
      ? 'cafe'
      : table.matches('.call')
      ? 'studio'
      : table.matches('.cards')
      ? 'market'
      : table.matches('.grass')
      ? 'park'
      : table.matches('.tray,.track')
      ? 'kitchen'
      : 'home'
    panel.dataset.bg = bg
    if (!table.matches('.call'))
      panel
        .querySelector('.inner')
        .insertAdjacentHTML('beforeend', '<div class="playmates">' + actor() + '</div>')
  }
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
}
panel.oncancel = (e) => {
  e.preventDefault()
  if (!$('.reveal')) closePanel()
}
panel.onclick = (e) => {
  if (
    !$('.reveal') &&
    e.target === panel &&
    (!panel.getBoundingClientRect().toJSON ||
      e.clientX < panel.getBoundingClientRect().left ||
      e.clientX > panel.getBoundingClientRect().right ||
      e.clientY < panel.getBoundingClientRect().top ||
      e.clientY > panel.getBoundingClientRect().bottom)
  )
    closePanel()
}
function run(str, el) {
  let [act, ...args] = str.split(':')
  if (!actions[act]) throw Error('Missing action ' + act)
  const closed = gateOf(act)
  if (closed) return isOpen(closed) ? hoursNote(closed) : lockNote(closed)
  goHomeOf(act)
  actions[act](...args)
}
document.addEventListener('click', (e) => {
  let b = e.target.closest('button[data-do]')
  if (!b || b.disabled) return
  if (s.date !== day() && !currentRound) {
    rollover()
    travel('home')
    toast('New day, new clickies!')
    return
  }
  if (!b.classList.contains('silent'))
    fx(b.matches('.dest,.hot,.sitepin,nav button') ? 'page' : b.matches('.pet') ? 'moo' : 'click')
  run(b.dataset.do, b)
})
const jeff = (text, pet = text, mean = pet) =>
  '<div class="msg">' +
  (tone ? btn('Stop', 'soft', 'link') : '') +
  '<b>Jeff</b> ' +
  [text, pet, mean][tone] +
  '</div>'
// Win headings rotate, never repeating twice in a row.
const cheers = [
  [
    'Great job!',
    'You did so good!',
    'Look at you go!',
    'Perfect!',
    'Well played, Biscuit!',
    'Nailed it!',
    'So proud of you!',
    'Beautiful work!',
    'You’re a natural!',
    'That was lovely!',
    'Good girl, Melody!',
    'Gold star!',
  ],
  ['Good girl, Melody!', 'Such a good pet!', 'That’s my girl!', 'Look at you go, puppy!', 'Perfect, pet!', 'So good for me!'],
]
let lastCheer = ''
function cheer() {
  const pool = cheers[tone ? 1 : 0].filter((c) => c !== lastCheer)
  return (lastCheer = pool[random(pool.length)])
}
// The neighbor who hosts a place speaks there. Jeff speaks at his place, at home and in the kitchen.
const hostAt = { whimsy: 0, dogs: 1, cafe: 2, preserve: 3, park: 3, market: 5, ranch: 6, garden: 7 }
// Games won since she arrived at the current place. The host mentions one when she leaves.
let visitWins = []
const said = (i, text) => '<div class="msg local">' + face(i) + '<span><b>' + residents[i][0] + '</b> ' + text + '</span></div>'
// A shuffled deck covers every featured game before the next deck starts.
// Avoid a double feature at the boundary without storing a local schedule.
const featured = (date) => {
  const pool = games.filter((k) => !['stretch', 'match', 'wash', 'comb'].includes(k))
  const cycle = Math.floor(date / pool.length)
  const deal = (index) => shuffle(pool, seeded(Math.imul(index, 2654435761)))
  const deck = deal(cycle)
  if (deck[0] === deal(cycle - 1).at(-1)) [deck[0], deck[1]] = [deck[1], deck[0]]
  return deck[date % pool.length]
}
// The day's featured game comes from an open place and stays put even if a place opens later that day.
function pickToday() {
  // Kept for the day, unless its place has closed for the night before it was played.
  if (s.pick?.day === s.date && (s.done[s.pick.k] || canPlay(s.pick.k))) return s.pick.k
  let k = featured(s.date)
  for (let i = 1; !canPlay(k) && i < 60; i++) k = featured(s.date + i)
  s.pick = { day: s.date, k }
  return k
}
const today = () => [s.work ? 'water' : 'stretch', pickToday(), 'click']
const available = () =>
  [
    ...today(),
    ...shuffle(
      games.filter((k) => !today().includes(k)),
      seeded(s.date)
    ),
    'tuck',
  ].filter((k) => !s.done[k] && canPlay(k))
const skill = (k) => Math.min(5, 1 + Math.floor((s.wins[k] || 0) / 3))
function earn(n) {
  s.balance += n
  s.total += n
}
function ownsItem(id) {
  return s.bag.includes(id) || s.decor.some((d) => d.id === id)
}
function addItem(id) {
  s.bag.push(id)
  if (!s.seen.includes(id)) s.seen.push(id)
}
// Like the other care meters, higher means Biscuit is more comfortable.
const pottyLow = () => s.need[3] <= 25
function spendPottyComfort(amount) {
  s.need[3] = Math.max(0, s.need[3] - amount)
}
function award(k, points = 10, score = 0) {
  rollover()
  const first = !s.done[k]
  s.done[k] = true
  s.wins[k] = (s.wins[k] || 0) + 1
  let gained = first ? points : Math.ceil(points / 2)
  if (score > s.best[k] || (!s.best[k] && score)) s.best[k] = score
  const boosted = games.includes(k) ? growCrops() : 0
  if (games.includes(k)) {
    s.need[1] = Math.min(100, s.need[1] + 8)
    spendPottyComfort(5)
  } else if (k === 'water') spendPottyComfort(18)
  let stamp = false
  if (today().every((t) => s.done[t]) && !s.album.some((a) => a.day === day())) {
    s.album.push({ day: day(), task: today()[1] })
    stamp = true
    gained += 25
    if (s.album.length % 7 === 0) {
      const pin = 40 + ((s.album.length / 7 - 1) % 12)
      if (!ownsItem(pin)) addItem(pin)
    }
  }
  let gift = requestBonus(k)
  gained += gift
  earn(gained)
  save()
  renderHUD()
  chime(true)
  burst()
  return { gained, stamp, gift, boosted }
}
function finish(k, text, opts = {}) {
  rollover()
  visitWins.push(k)
  const host = hostAt[room]
  const here = room
  const record = !!opts.score && opts.score > (s.best[k] || 0)
  const stop = atlas[placeFor(k)]
  const souvenir =
    stop && !stamped(k) && stamps(placeFor(k)) === stop[3].length - 1 && !ownsItem(stop[2]) ? stop[2] : null
  if (souvenir) addItem(souvenir)
  const prize =
    souvenir ?? opts.prize ?? drawLoot(k, record, opts.preferred ?? (k === 'bloom' ? 10 : undefined))
  let { gained, stamp, gift, boosted } = award(k, opts.points || 10, opts.score)
  const opened = newlyOpen.splice(0)
  const progress = routeProgress(k)
  if (k === 'click' && room !== 'crate') home()
  else if (k === 'park') visit('preserve')
  else if (room === 'kitchen') kitchen()
  else if (room === 'whimsy') shop()
  else if (atlas[room]) visit(room)
  else if (progress) renderHUD()
  let stampResult = stampBonus(k)
  if (
    (['park', 'trek'].includes(k) && s.miles === 20) ||
    (['studio', 'cafe'].includes(placeFor(k)) &&
      s.wins[k] === 1 &&
      stamps(placeFor(k)) === atlas[placeFor(k)][3].length)
  )
    stampResult += btn('New outfit! Open closet', 'wardrobe')
  const next = available()[0]
  modal(
    tone === 2 ? 'Report to Jeff' : cheer(),
    `<div class="reward">${icon(11)} +${gained} Good Girl Points</div>
 ${host == null ? '' : said(host, text)}
 ${host != null && !tone ? '' : jeff(
   text,
   opts.pet ||
     (host == null ? text + ' ' : '') +
       [
         'That’s my good pet.',
         'Right back to my side, puppy.',
         'Come collect your head scratches.',
         'Look at you making me proud, pet.',
       ][(s.total % 7) % 4],
   opts.mean ||
     (host == null ? text + ' ' : '') +
       [
         'There’s my dumb girl. So much prettier when you stop trying to be clever and do what you’re told.',
         'All done, and not one thought in that pretty head the whole time. That’s my brainless little toy. Good girl.',
         'Back at my feet already? Needy thing. Right where you belong.',
         'Look at you, Melody. Head empty, collar on, doing exactly what you’re told. Mine.',
         'I point, you obey, and that pretty head goes quiet. Tell me how much you like being my toy.',
       ][Math.floor(s.total / 6) % 5]
 )}
 ${tone === 2 ? go('Report back to Sir', 'report') : ''}
 ${opts.score ? '<p>Score ' + opts.score + ' · Best ' + s.best[k] + ' · Level ' + skill(k) + '</p>' : ''}
 ${
   stamp
     ? tile(0, 'A new journal entry!', 'Entry ' + s.album.length + ' · 25 bonus points included', 'album')
     : ''
 }
 ${gift ? '<p>♥ Jeff’s ' + phase().toLowerCase() + ' request complete · 15 bonus points included</p>' : ''}
 ${prize ? btn(itemIcon(prize) + itemName(prize) + badge(prize) + ' · ' + price(prize) + ' pts', 'bag') : ''}
 ${
   boosted
     ? tile(
         10,
         s.garden.some((p) => cropLeft(p) === 0) ? 'Ready to harvest!' : 'Garden boost',
         '30 minutes off each growing crop · See my pots',
         'farm'
       )
     : ''
 }
 ${stampResult}
 ${opened.map((id) => tile(atlas[id]?.[2] ?? 6, 'New place! ' + cap(roomName(id)) + ' is open', said(locks[id].host, 'Come on in!').replace(/<[^>]+>/g, ' ').trim(), roomAction[id] || id)).join('')}
 ${progress}
 ${opts.extra || ''}
 ${pile(
   go(
     opts.label || 'Back to ' + roomName(here),
     opts.action || (here === 'home' || here === 'park' ? 'home' : 'close')
   ),
   games.includes(k) && k !== 'rush' ? btn('Play again', k) : '',
   !progress && (route || (tone && next)) ? btn('Lead me', 'lead') : ''
 )}
 ${tone ? btn('A soft minute, please', 'soft', 'link') : ''}`
  )
  panel.classList.add('won')
  if (souvenir) reveal(souvenir, 'All magnets here!', gained)
  else if (prize) reveal(prize, record ? 'Personal best!' : 'A new find!', gained)
}
const hot = (...args) => hotspot(...args)
// Trinkets in her room: ones further back (higher on screen) are drawn smaller, and
// ones behind Biscuit's feet sit under her so she walks in front of them.
const decorStyle = (x, y) =>
  `left:${x}%;top:${y}%;--depth:${(0.68 + (clamp(y, 55, 80) - 55) * 0.02).toFixed(2)};z-index:${y >= 74 ? 3 : 1}`
const sparkle = () =>
  range(12)
    .map(
      (i) =>
        `<i class="twinkle" style="left:${(i * 37 + 5) % 96}%;top:${12 + ((i * 23) % 71)}%;animation-delay:-${
          i * 0.48
        }s">✦</i>`
    )
    .join('')
function screen(id, content, bar = '') {
  closePanel()
  const from = room
  room = id
  if (from && from !== id && typeof farewell === 'function') farewell(from, id)
  $('#world').innerHTML = '<div class="scene ' + id + (hints ? ' hints' : '') + '">' + content + '</div>'
  $('#prompt').innerHTML = bar ? '<div class="bar">' + bar + '</div>' : ''
  clearInterval(timer)
  $('#toast').className = ''
  centerScene()
  renderHUD()
}
function renderHUD() {
  checkUnlocks()
  let home = room === 'home'
  $('#pan').innerHTML =
    btn('‹', 'pan:-1', 'round', 'aria-label="Pan left"') +
    btn(
      {
        map: 'Our places',
        park: 'Secret side quest',
        bath: 'Bathroom',
        kitchen: 'Our kitchen',
        whimsy: 'Pip’s shop',
        crate: 'Little space',
        home: 'Swipe to explore',
      }[room] ??
        (atlas[room] ? atlas[room][0] + ' · ' + stamps(room) + '/' + atlas[room][3].length : 'Explore'),
      'pan:0',
      'pan-title'
    ) +
    btn('›', 'pan:1', 'round', 'aria-label="Pan right"')
  let speaker = svg('M11 4 5 9H2v6h3l6 5z ' + (s.sound ? 'M15 8q4 4 0 8M18 5q7 7 0 14' : 'M16 9l6 6m0-6-6 6'))
  let settings = svg(
    'M10 2h4l.7 2.6 2 .9 2.5-1.2 2.5 3.5-1.9 2.2v4l1.9 2.2-2.5 3.5-2.5-1.2-2 .9L14 22h-4l-.7-2.6-2-.9-2.5 1.2-2.5-3.5L4.2 14v-4L2.3 7.8l2.5-3.5 2.5 1.2 2-.9z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0'
  )
  $('#hud').innerHTML =
    (home
      ? btn(icon(7) + 'Melody’s<span>Place</span>', 'album', 'logo', 'aria-label="Daily journal"')
      : btn('‹ &nbsp; My room', 'home', 'back')) +
    '<div class="tools">' +
    (tone && !home ? btn('Pause', 'soft', 'back stop') : '') +
    btn(
      icon(11) + '<b>' + s.balance + '</b><span>Good Girl<br>Points</span>',
      'shop',
      'points',
      'aria-label="' + s.balance + ' Good Girl Points, open shop"'
    ) +
    btn(speaker, 'sound', 'round', 'aria-label="Sound ' + (s.sound ? 'on' : 'off') + '"') +
    btn(settings, 'settings', 'round', 'aria-label="Settings"') +
    '</div>'
  $('#note').innerHTML = home
    ? fold
      ? btn(icon(0) + ' Jeff’s note', 'fold', 'sideBtn')
      : `<div class="paper"><div class="line"><h3>Jeff’s note <em>♡</em></h3>${btn(
          '−',
          'fold',
          'collapse',
          'aria-label="Fold note"'
        )}</div><p class="from">Three little things for today.</p>${today()
          .map((k) =>
            btn(
              '<span class="box">' +
                (s.done[k] ? '✓' : '') +
                '</span>' +
                names[k] +
                (k === 'click' ? ' ' + s.clicks.length + '/4' : '') +
                (canPlay(k) ? '' : ' ' + clockMark),
              k,
              'check' + (s.done[k] ? ' done' : '')
            )
          )
          .join('')}<footer>${btn(
          route ? 'Next stop  ›' : tone ? 'Lead me, Jeff ›' : 'Open note  ›',
          tone || route ? 'lead' : 'tasks'
        )}</footer></div>`
    : ''
  $('#side').innerHTML = home
    ? btn(
        icon(15) + (tone ? 'On leash' : 'Play style'),
        tone ? 'leash' : 'tone',
        'sideBtn' + (tone ? ' active' : '')
      ) +
      btn(icon(66) + ' Bathroom', 'bath', 'sideBtn' + (pottyLow() ? ' needsBreak' : ''),
        pottyLow() ? 'aria-label="Bathroom · Biscuit could use a potty break"' : '') +
      btn(icon(0) + ' Journal', 'album', 'sideBtn')
    : ''
  $('#dock').innerHTML = home
    ? [
        [0, 'Jeff', 'jeff'],
        [1, 'Outings', 'map'],
        [2, 'Kitchen', 'kitchen'],
        [4, 'Backpack', 'bag'],
        [5, 'Little space', 'crate'],
        [6, 'Shop', 'shop'],
      ]
        .map(([i, t, a]) => btn(icon(i) + (a === 'shop' ? mark('whimsy') : '') + t, a, ''))
        .join('')
    : ''
  progressHUD()
}
const themeNames = ['Strawberry milk', 'Lavender dusk', 'Mint tea', 'Golden hour', 'Blueberry', 'Rosewater']
function travel(id) {
  run(id)
}
function home() {
  let greeting =
    speech ||
    { Morning: 'Good morningsss!', Afternoon: 'Hi, Melody!', Sunset: 'Dinner time?', Night: 'Cuddle time?' }[
      phase()
    ]
  screen(
    'home',
    sparkle() +
      hot(0, 48, 6, 24, 'Stretchies', 'stretch') +
      hot(6, 54, 6, 13, 'Backpack', 'bag') +
      hot(10, 66, 8, 8, 'Shoes → Bathroom', 'bath') +
      hot(11, 37, 9, 13, 'Clickies', 'click') +
      hot(19, 40, 4, 8, 'Stanley', 'water') +
      hot(23, 38, 7, 12, 'Color', 'color') +
      hot(39, 14, 22, 23, 'Outings', 'map') +
      hot(74, 11, 24, 19, 'Stuffies', 'stuffies') +
      hot(78, 36, 11, 27, 'Little space', 'crate') +
      hot(68, 35, 7, 11, 'Lamp', 'lamp') +
      hot(23, 52, 7, 10, 'Tidy', 'tidy') +
      btn('', 'album', 'deskJournal souvenirs', 'aria-label="Daily journal" title="Daily journal"') +
      hot(46, 37, 10, 9, 'Garden', 'garden') +
      btn(
        `<span class="bubble">${greeting} <em>♥</em></span>${actor()}<span class="tag">Biscuit · You <em>♡</em> Lv. ${
          1 + Math.floor(s.total / 100)
        }</span>`,
        'care',
        'pet player',
        'aria-label="Care for Biscuit"'
      ) +
      s.decor
        .map((d, i) =>
          btn(
            itemIcon(d.id),
            'move:' + i,
            'decor',
            `style="${decorStyle(d.x, d.y)}" aria-label="Move ${itemName(d.id)}"`
          )
        )
        .join('')
  )
  cast()
  speech = ''
  $('.scene').style.setProperty('--hue', [0, 285, 80, 15, 170, 335][s.theme] + 'deg')
  $('.scene').classList.toggle('night', !!s.night)
  if (s.dirty) $('.home').insertAdjacentHTML('beforeend', '<span class="mudmark">••<br>• •</span>')
}
// Jeff's note: the three things for today. The same list as the card in her room.
function tasks() {
  const list = today()
  const left = list.filter((k) => !s.done[k]).length
  modal(
    'Jeff’s note',
    jeff(
      left
        ? 'Three little things for today. One at a time, or let me choose for you.'
        : 'All three done. I’m proud of you. Anything else today is just for fun.',
      left
        ? 'Three things on my list, pet. Give me your leash and I’ll pick one at a time.'
        : 'All three done, pet. Good girl. The rest of the day is play.',
      left
        ? 'Three things, dumb girl. Hand over that leash. I’ll make the decisions.'
        : 'All three done, dumb girl. Look at you. Go play.'
    ) +
      '<div class="taskgrid today">' +
      list
        .map((k) =>
          btn(
            '<span class="box">' +
              (s.done[k] ? '✓' : '') +
              '</span>' +
              names[k] +
              (k === 'click' ? ' ' + s.clicks.length + '/4' : '') +
              (canPlay(k) ? '' : ' ' + clockMark),
            k,
            'check ' + (s.done[k] ? 'done' : '')
          )
        )
        .join('') +
      '</div>' +
      pile(go('Jeff, pick for me', 'lead'), btn('More things to do', 'everything'), btn('Daily journal', 'album')) +
      '<div class="dayKind"><span>Today is a</span>' +
      btn('Day off', 'work:0', s.work ? '' : 'on', 'aria-pressed="' + !s.work + '"') +
      btn('Workday', 'work:1', s.work ? 'on' : '', 'aria-pressed="' + !!s.work + '"') +
      '</div><small>Finish all three to add today to your journal. A workday swaps Morning stretchies for a quick water break. Skipping is always okay.</small>'
  )
}
// Everything she can do right now, on or off the note.
function everything() {
  const list = [
    ...new Set([
      ...today(),
      'says',
      'rush',
      'stretch',
      'care',
      'water',
      'tidy',
      'shoes',
      'bake',
      'brew',
      'brush',
      'wash',
      'comb',
      'tuck',
      'swap',
      'farm',
      'fountain',
      ...games,
    ]),
  ].filter(canPlay)
  modal(
    'Everything you can do',
    '<p>All of it is optional. A ✓ means you’ve done it today.</p><div class="taskgrid">' +
      list
        .map((k) =>
          btn(
            '<span class="box">' + (s.done[k] ? '✓' : '') + '</span>' + names[k],
            k,
            'check ' + (s.done[k] ? 'done' : '')
          )
        )
        .join('') +
      '</div>' +
      pile(btn('Back to Jeff’s note', 'tasks'))
  )
}
function style() {
  modal(
    'How should Jeff play?',
    icon(15).replace('class="icon', 'class="icon hero') +
      '<p>These are scripted messages just for you. Adult roleplay is for this session only. The collar is yours, and you can take it off anytime.</p>' +
      tile(10, 'Sweet', 'Praise and gentle reminders', 'choose:0') +
      tile(15, 'Pet · 18+', 'Pink collar, heart charm, permission play and a guided route', 'choose:1') +
      tile(
        16,
        'Dumb girl · 18+',
        'Consensual degradation: dumb girl, owned toy, brain switched off and scripted replies to Sir',
        'choose:2'
      ) +
      '<small>Choose an adult style only if you’re 18+ and want it. Little space returns you to sweet play. Same rewards in every style.</small>'
  )
}
function lead() {
  if (route) return guided()
  let k = available()[0] || shuffle(games.filter(canPlay))[0]
  modal(
    'One thing for me',
    jeff(
      'I’ve got a plan. Start here, then come back to me.',
      'Leash clipped. Stay with me, puppy. I want this one first.',
      'That pretty head’s off duty. I’ve got your leash, dumb girl. One job.'
    ) +
      tile(images[k], names[k], tone ? 'Yes, Sir ♡' : 'Okay hehe', k) +
      pile(btn('Pick something else', 'everything'), btn('Tease back', 'brat'), btn('Pause', 'soft'))
  )
}
Object.assign(actions, {
  home,
  close: closePanel,
  fold: () => {
    fold = !fold
    renderHUD()
  },
  tasks,
  everything,
  tone: style,
  lead,
  work: (on) => {
    s.work = on == null ? !s.work : !!+on
    save()
    renderHUD()
    tasks()
  },
  choose: (n) => {
    reports = 0
    pottyUntil = 0
    tone = +n
    renderHUD()
    tone ? dateMenu() : actions.soft()
  },
  soft: () => {
    tone = 0
    pottyUntil = 0
    route = null
    home()
    modal(
      'I’m right here',
      jeff('You’re my good girl. You don’t have to do another thing. I can wait with you.') +
        pile(go('Little space', 'crate'), btn('Back to my room', 'home'))
    )
  },
  brat: () =>
    modal(
      'Oh, really?',
      jeff(
        'Already negotiating? I knew those pink glasses meant trouble.',
        'Tugging back on that leash? You want me to pull you close, don’t you?',
        'So much attitude for a needy pet who just asked me to think for her.'
      ) + pile(go('Okay, you pick', 'lead'), btn('My turn to pick', 'map'), btn('Enough', 'soft'))
    ),
  jeff: () =>
    modal(
      'From Jeff',
      jeff(
        'Hey, cutie. Want me to plan today?',
        'Come here, pet. Let me hold the other end of that pink leash.',
        'Dumb girl wants her instructions, hmm? Come here. You’re mine.'
      ) +
        tile(
          1,
          route ? 'Continue our date' : 'Three-stop date',
          route ? route.title : 'A surprise route and 15 bonus points',
          route ? 'lead' : 'dates'
        ) +
        (tone === 2 ? tile(15, 'Report back to Sir', 'Put your reply in order', 'report') : '') +
        tile(16, 'Visit Jeff’s place', 'Songs and cue games on the rug', 'studio') +
        (!route
          ? tile(
              15,
              'On my word',
              'Three games · Jeff says, Wait for it, His sequence',
              'date:' + dates.findIndex((d) => d[0] === 'On my word')
            )
          : '') +
        tile(15, 'Jeff says', tone ? 'Pink leash, three cues, one rule' : 'Follow my instructions', 'says') +
        tile(0, 'Jeff’s note', 'Today’s three little things', 'tasks') +
        tile(
          15,
          tone ? 'Change play style' : 'Pick our dynamic',
          tone ? ['', 'Pet · 18+', 'Dumb girl · 18+'][tone] : 'Praise, pet or dumb girl',
          'tone'
        ) +
        tile(1, 'You choose for me', 'One thing at a time', 'lead') +
        tile(16, 'Daily journal', 'Your days, our dates and your best scores', 'album') +
        tile(22, 'Wind down', tripLabel('brush'), 'brush')
    ),
  sound: () => {
    s.sound = !s.sound
    unlock()
    mix()
    if (s.sound) chime(true)
    save()
    renderHUD()
  },
  lamp: () => {
    s.night = !s.night
    save()
    home()
  },
  hints: () => {
    hints = !hints
    $('.scene').classList.toggle('hints', hints)
    closePanel()
  },
  settings: () =>
    modal(
      'Settings',
      mixer() +
        tile(21, 'Time of day', s.fast ? '30-minute days' : 'Device time', 'time') +
        pile(
          btn('Sound ' + (s.sound ? 'on' : 'off'), 'toggleSound'),
          btn(hints ? 'Hide clues' : 'Show clues', 'hints')
        ) +
        tile(72, 'Replay the welcome tour', 'Walk through Biscuit’s room', 'tour') +
        tile(0, 'How to play', 'Find things to tap in every room', 'help') +
        tile(15, 'Play style', 'Change tone or pause', 'tone') +
        tile(3, 'Backpack & room', 'Customize your space', 'bag') +
        '<p class="sub">' +
        (volatile
          ? 'Browser saving is unavailable. Export a backup before leaving.'
          : 'Progress saves in this browser. Back up before moving the game.') +
        '</p>' +
        pile(btn('Save a copy', 'backup'), btn('Load a save', 'restore')) +
        '<input type="file" id="load" hidden accept=".json">'
    ),
  toggleSound: () => {
    actions.sound()
    actions.settings()
  },
  help: () =>
    modal(
      'Welcome, Melody!',
      jeff('Play as Biscuit. I’ll send my notes to you, Melody. Tap your calf on the rug!') +
        '<p>You’re Biscuit. Tap the ground to stroll, double-tap to run and press Space to jump. Tap Biscuit for care and tricks. Tap the clock to find a bonus request, or try a 30-minute day. Outings leads to seven places, each with fridge magnets to bring home.</p><p>Tap the mat, desk, bed, window, lamp, drawers and shoes. Turn on clues to find them. On a phone, swipe the room sideways.</p><p>Finish all three things on Jeff’s note to add a day to your journal. Play any game again for more points, grow treats and trade trinkets. Your journal is on the desk.</p><p>Everything stays on this device. Your replies go to the game only.</p>' +
        go('Got it', 'close')
    ),
  backup: () => {
    let a = document.createElement('a')
    a.download = 'melodys-place.json'
    a.href = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' }))
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  },
  restore: () => {
    let f = $('#load')
    f.onchange = async () => {
      if (!f.files[0]) return
      try {
        let v = readSave(await f.files[0].text())
        actions.loadNow = () => {
          s = v
          unlock()
          mix()
          tone = 0
          pottyUntil = 0
          route = null
          rollover()
          save()
          home()
          toast('Welcome back!')
        }
        modal('Replace current progress?', pile(go('Restore this save', 'loadNow'), btn('Cancel', 'close')))
      } catch {
        modal('Couldn’t read this save', 'Choose a backup from Melody’s Place.' + btn('Back', 'settings'))
      }
    }
    f.click()
  },
})

function readSave(raw) {
  const v = JSON.parse(raw)
  const nat = (n) => Number.isSafeInteger(n) && n >= 0
  const record = (x) => x && Object.getPrototypeOf(x) === Object.prototype
  const list = (x, fn) => Array.isArray(x) && x.every(fn)
  const check = (ok) => {
    if (!ok) throw Error('Invalid save')
  }
  check(raw.length < 2000000 && record(v))
  const base = fresh()
  if (!Object.hasOwn(v, 'introduced')) v.introduced = true
  if (!Object.hasOwn(v, 'legacyFoam')) {
    v.legacyFoam = v.best?.foam ?? 0
    if (v.best) delete v.best.foam
  }
  if (!Object.hasOwn(v, 'legacyGarden')) v.legacyGarden = !!v.wins?.water
  // Saves from before places locked keep every place a game was already won in.
  if (!Object.hasOwn(v, 'open'))
    v.open = Object.keys(locks).filter((id) => locks[id].games.some((k) => v.wins?.[k]))
  for (let k in base) {
    const d = base[k]
    if (Array.isArray(d)) check(Array.isArray(v[k]))
    else if (typeof d === 'number') check(nat(v[k]))
    else if (typeof d === 'boolean') check(typeof v[k] === 'boolean')
    else check(record(v[k]))
  }
  check(
    Object.keys(v).every(
      (k) =>
        Object.hasOwn(base, k) ||
        [
          'night',
          'tiles',
          'shelf',
          'dateCount',
          'freezer',
          'music',
          'effects',
          'fast',
          'loop',
          'requests',
          'outfit',
          'pals',
          'pick',
          'magnetOrder',
        ].includes(k)
    )
  )
  for (let k of ['shelf', 'dateCount', 'freezer']) if (k in v) check(nat(v[k]))
  check(list(v.open, (id) => Object.hasOwn(locks, id)))
  check(!('pick' in v) || (record(v.pick) && nat(v.pick.day) && games.includes(v.pick.k)))
  check(!('night' in v) || typeof v.night === 'boolean')
  for (let k of ['bag', 'seen', 'need', 'clicks', 'owned', 'closet']) check(list(v[k], nat))
  if (v.need.length === 3) v.need.push(base.need[3])
  check(v.need.length === 4 && v.need.every(n => n <= 100) && v.theme <= 5)
  check(
    v.garden.length === 3 &&
      v.garden.every(
        (p) => p === null || (record(p) && [0, 1, 2, 3, 4].includes(p.type) && nat(p.turns) && nat(p.water))
      )
  )
  check(v.decor.every((d) => record(d) && [d.id, d.x, d.y].every(nat)))
  check(v.album.every((a) => record(a) && nat(a.day) && games.includes(a.task)))
  if ('open' in v.colors) check(nat(v.colors.open) && v.colors.open < drawings.length)
  if ('ink' in v.colors) check(nat(v.colors.ink) && v.colors.ink < 24)
  for (const key of ['pages', 'signed'])
    if (key in v.colors)
      check(
        list(
          v.colors[key],
          (page) =>
            page === null || (list(page, (n) => n === null || (nat(n) && n < 24)) && page.length <= 128)
        ) && v.colors[key].length <= drawings.length
      )
  check(!v.colors.page || list(v.colors.page, (n) => n === null || (nat(n) && n < 10)))
  for (let k of ['done', 'wins', 'best'])
    check(
      Object.entries(v[k]).every(
        ([id, val]) => Object.hasOwn(names, id) && (k === 'done' ? typeof val === 'boolean' : nat(val))
      )
    )
  if ('magnetOrder' in v) {
    const order = v.magnetOrder
    check(list(order, (n) => nat(n) && n < 30) && order.length === 30 && new Set(order).size === 30)
  }
  if ('tiles' in v) {
    const b = v.tiles
    check(
      record(b) &&
        nat(b.left) &&
        nat(b.mixes) &&
        nat(b.score) &&
        list(b.board, (n) => nat(n) && n < 6) &&
        b.board.length === 36 &&
        list(b.goals, nat) &&
        b.goals.length === 3
    )
  }
  for (const k of ['music', 'effects']) if (k in v) check(Number.isFinite(v[k]) && v[k] >= 0 && v[k] <= 1)
  if ('outfit' in v) check(nat(v.outfit) && v.outfit < 5)
  if ('fast' in v) check(nat(v.fast))
  if ('requests' in v)
    check(
      list(v.requests, (x) => ['Morning', 'Afternoon', 'Sunset', 'Night'].includes(x)) &&
        v.requests.length <= 4
    )
  if ('pals' in v) check(list(v.pals, (n) => nat(n) && n <= 8) && v.pals.length <= 9)
  if ('loop' in v) check(list(v.loop, (n) => n === 0 || n === 1) && v.loop.length === 32)
  return v
}
