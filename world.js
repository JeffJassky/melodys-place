'use strict'
// Each stamp belongs to a distinct playable activity. The book reads wins from older saves too.
const atlas = {
  dogs: [
    'Dog park',
    'dogs',
    14,
    [
      ['run', 'Tunnel dash', 12, 34],
      ['dog', 'Bench stories', 51, 35],
      ['fetch', 'Play fetch', 82, 36],
    ],
  ],
  cafe: [
    'Bean Bug',
    'cafe',
    13,
    [
      ['pour', 'Milk & honey', 16, 42],
      ['coffee', 'Drive-through', 50, 40],
      ['foam', 'Foam art', 83, 38],
    ],
  ],
  preserve: [
    'Treasure trail',
    'park',
    20,
    [
      ['park', 'Secret side quest', 14, 48],
      ['trek', 'Firefly trail', 51, 37],
      ['radar', 'Cache compass', 89, 46],
    ],
  ],
  studio: [
    'Jeff’s place',
    'studio',
    16,
    [
      ['duet', 'Play a duet', 55, 38],
      ['loop', 'Loop lab', 36, 32],
      ['says', 'Jeff says', 76, 27],
      ['stay', 'Wait for it', 12, 49],
      ['echo', 'His sequence', 91, 40],
    ],
  ],
  market: [
    'Miso Moon',
    'market',
    25,
    [
      ['serve', 'Dumpling rush', 19, 39],
      ['noodle', 'Noodle knots', 50, 33],
      ['plates', 'Plate pairs', 84, 41],
    ],
  ],
  ranch: [
    'Cloverbell Farm',
    'ranch',
    18,
    [
      ['ride', 'Hayride rally', 13, 40],
      ['lights', 'Light the barn', 48, 32],
      ['color', 'Sketchbook', 86, 38],
    ],
  ],
  garden: [
    'Window garden',
    'garden',
    7,
    [
      ['fountain', 'Water the garden', 10, 52],
      ['farm', 'Grow & harvest', 73, 25],
      ['bloom', 'Flower rain', 36, 29],
    ],
  ],
}
const locations = Object.keys(atlas),
  stamped = (k) => !!s.wins[k] || (k === 'fountain' && s.legacyGarden),
  stamps = (id) => atlas[id][3].filter(([k]) => stamped(k)).length
const stampCount = () => locations.reduce((n, id) => n + stamps(id), 0)
const stampTotal = locations.reduce((n, k) => n + atlas[k][3].length, 0)
function placeFor(k) {
  if (['pasta', 'eggs', 'water'].includes(k)) return 'kitchen'
  return locations.find((id) => atlas[id][3].some((v) => v[0] === k))
}
// Every game has one home. A few may also be played in the rooms listed after it.
const homes = {
  kitchen: ['bake', 'brew'],
  whimsy: ['rush', 'claw'],
  studio: ['roll'],
  preserve: ['swap'],
  ranch: ['match'],
  home: ['stretch', 'shoes', 'tidy', 'water', 'click', 'brush'],
  crate: ['tuck'],
}
const alsoPlayedIn = {
  color: ['home', 'crate'],
  match: ['home', 'crate'],
  click: ['crate'],
  brush: ['crate'],
  park: ['park'],
}
const roomAction = { whimsy: 'shop' }
const roomNames = { home: 'my room', kitchen: 'the kitchen', whimsy: 'Pip’s shop', crate: 'little space' }
const roomName = (id) => roomNames[id] || atlas[id]?.[0] || 'my room'
function homeOf(k) {
  return Object.keys(homes).find((id) => homes[id].includes(k)) || placeFor(k)
}
// Games open where they live. Starting one from somewhere else is a trip there first.
function goHomeOf(k) {
  const id = homeOf(k)
  if (!id || room === id || alsoPlayedIn[k]?.includes(room) || currentRound) return
  if (!canEnter(id)) return run(alsoPlayedIn[k][0])
  run(roomAction[id] || id)
}
const padlock = '<span class="padlock" aria-label="Locked">🔒</span>'
const cap = (t) => t[0].toUpperCase() + t.slice(1)
const tripLabel = (k) =>
  mark(homeOf(k)) + 'Go to ' + roomName(homeOf(k)) + ' → ' + names[k]
// Which closed place, if any, an action would lead into.
const placeAlias = { shop: 'whimsy', sell: 'whimsy', cozy: 'ranch' }
function gateOf(act) {
  let id = placeAlias[act] || (locks[act] && !names[act] ? act : null)
  if (!id) {
    id = homeOf(act)
    if (!id || !locks[id] || alsoPlayedIn[act]?.includes('home') || alsoPlayedIn[act]?.includes(room)) return null
  }
  // Already inside when the doors close: she can stay and keep playing until she leaves.
  return !isOpen(id) || (!inHours(id) && room !== id) ? id : null
}
const clockMark = '<span class="padlock" aria-label="Closed for now">🕐</span>'
// The badge and style for any button that leads to a place.
const mark = (id) => (!isOpen(id) ? padlock + ' ' : !inHours(id) ? clockMark + ' ' : '')
const shutClass = (id) => (!isOpen(id) ? ' shut' : !inHours(id) ? ' asleep' : '')
function hoursNote(id) {
  const { open, line } = hours[id]
  modal(
    cap(roomName(id)) + ' is closed right now',
    said(locks[id].host, line) +
      '<p><b>Hours:</b> ' +
      hoursLabel(id) +
      '. It opens again at ' +
      hourName(open[0]) +
      '.</p>' +
      pile(go('Okay', 'close'), btn('Check the clock', 'time'))
  )
  panel.classList.add('hoursNote')
}
function lockNote(id) {
  const { host, goal, line, hint, at } = locks[id]
  const [have, need] = at()
  const [label, act] = hint[1] === 'shop' && !isOpen('whimsy') ? ['Jeff’s note', 'tasks'] : hint
  modal(
    cap(roomName(id)) + ' isn’t open yet',
    said(host, line) +
      '<p><b>To open it:</b> ' +
      goal +
      '.</p><span class="tracklet"><i style="width:' +
      Math.round((100 * Math.min(have, need)) / need) +
      '%"></i></span><small>' +
      Math.min(have, need) +
      ' / ' +
      need +
      '</small>' +
      pile(go(label, act), btn('Okay', 'close'))
  )
  panel.classList.add('lockNote')
}
const timeNames = { Morning: '☀', Afternoon: '☼', Sunset: '◒', Night: '☾' }
function worldMinutes() {
  let date = new Date()
  return s.fast
    ? ((Math.floor((Date.now() - s.fast) / 1250 + 420) % 1440) + 1440) % 1440
    : date.getHours() * 60 + date.getMinutes()
}
function phase() {
  let h = worldMinutes() / 60
  return h < 6 || h >= 21 ? 'Night' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Sunset'
}
function clockText() {
  let v = worldMinutes()
  return (
    timeNames[phase()] +
    ' ' +
    (Math.floor(v / 60) % 12 || 12) +
    ':' +
    String(v % 60).padStart(2, '0') +
    (v >= 720 ? ' pm' : ' am')
  )
}
const growStep = 30 * 60000
function cropLeft(p) {
  if (!p?.water) return Infinity
  return Math.max(0, (p.type + 1 - p.turns) * growStep - Math.max(0, Date.now() - p.water))
}
function growCrops() {
  const growing = s.garden.filter((p) => p?.water && cropLeft(p) > 0)
  growing.forEach((p) => p.turns++)
  return growing.length
}
const requests = {
  Morning: ['stretch', 'pour', 'coffee', 'foam', 'brew', 'tidy'],
  Afternoon: ['run', 'fetch', 'bloom', 'dog', 'radar', 'ride'],
  Sunset: ['serve', 'noodle', 'plates', 'trek', 'bake', 'lights'],
  Night: ['stay', 'echo', 'says', 'loop', 'duet', 'rush'],
}
function phaseJob() {
  let list = requests[phase()]
  // Jeff only asks for something in a place that is open.
  for (let i = 0; i < list.length; i++) {
    const k = list[(s.date + i) % list.length]
    if (canPlay(k)) return k
  }
  return list[s.date % list.length]
}
function requestBonus(k) {
  if (k !== phaseJob() || s.requests?.includes(phase())) return 0
  s.requests ??= []
  s.requests.push(phase())
  return 15
}
function phaseLeft() {
  let until = { Morning: 720, Afternoon: 1020, Sunset: 1260, Night: 360 }[phase()]
  let left = (until - worldMinutes() + 1440) % 1440
  if (!s.fast) return (left >= 60 ? Math.floor(left / 60) + 'h ' : '') + (left % 60) + 'm'
  let remaining = Math.ceil(left * 1.25 - ((Date.now() - s.fast) % 1250) / 1000)
  return Math.floor(remaining / 60) + 'm ' + String(remaining % 60).padStart(2, '0') + 's'
}
let doorsShown = ''
function updateTime() {
  let card = $('.phaseCard')
  if (card) {
    let k = phaseJob(),
      paid = s.requests?.includes(phase())
    if (card.dataset.period !== phase()) {
      card.dataset.period = phase()
      card.innerHTML =
        tile(
          images[k],
          phase() + ' · ' + names[k],
          paid ? '✓ Bonus collected today' : 'Finish before the light changes · +15 points',
          k
        ) + '<small class="phaseLeft"></small>'
    }
    $('.phaseLeft').textContent = 'Next request in ' + phaseLeft()
  }
  $('#game').dataset.phase = phase()
  // Redraw the map when a place opens or closes while it is on screen.
  const doors = Object.keys(hours).map((id) => +inHours(id)).join('')
  const changed = doorsShown && doorsShown !== doors
  doorsShown = doors
  if (changed && room === 'map' && !panel.open) outingMap()
  daylight()
  for (const b of $$('.clocktext')) b.textContent = clockText()
  for (const b of $$('.gardenTime')) {
    const ms = Math.min(...s.garden.map(cropLeft))
    b.textContent =
      ms === 0
        ? 'Ready to harvest!'
        : !Number.isFinite(ms)
        ? 'Plant & water a seed'
        : Math.floor(ms / 60000) + 'm ' + (Math.floor(ms / 1000) % 60) + 's to harvest'
  }
  refreshPlants()
  let harvest = $('.harvest')
  if (harvest) harvest.hidden = !s.garden.some((p) => cropLeft(p) === 0)
}
setInterval(updateTime, 1000)
function timePanel() {
  modal(
    'Your day',
    `<h3 class="clocktext">${clockText()}</h3><p>${
      s.fast ? 'A day lasts 30 minutes, starting at 7 am.' : 'Following the clock on this device.'
    } The light changes with the hour. Daily notes and plant timers always use real time.</p>` +
      pile(
        btn(s.fast ? 'Use local clock' : 'Try a 30-minute day', 'fast'),
        btn('Preview ' + (worldMinutes() >= 1230 || worldMinutes() < 360 ? 'day' : 'night'), 'previewLight')
      ) +
      jeff(
        'Care to join me for this one?',
        'A little assignment, pet. Come show me when you’re done.',
        'One little job for my pretty, empty-headed girl.'
      ) +
      '<div class="phaseCard"></div><div class="msg"><b>Window garden</b><span class="gardenTime"></span></div>' +
      pile(go('Garden', 'garden'), btn('Jeff’s note', 'tasks'))
  )
  updateTime()
}
function progressHUD() {
  const b = $('#trip'),
    place = atlas[room],
    isMap = room === 'map',
    home = room === 'home'
  if (!b) return
  const done = today().filter((k) => s.done[k]).length
  const count = place ? stamps(room) : home ? done : stampCount(),
    max = place ? place[3].length : home ? 3 : stampTotal
  b.innerHTML =
    btn(
      `<span class="clocktext">${clockText()}</span>`,
      'time',
      'clockBtn',
      'aria-label="Time and Jeff’s request" title="Time and Jeff’s request"'
    ) +
    btn(
      `<span>${
        place ? place[0] : home ? 'Jeff’s note' : 'Magnets'
      } <b>${count}/${max}</b></span><span class="tracklet"><i style="width:${
        (100 * count) / max
      }%"></i></span>`,
      home ? 'tasks' : 'passport',
      'journeyCount'
    ) +
    (isMap || place ? btn(home ? '' : '⌂', 'home', 'miniHome', 'aria-label="My room"') : '') +
    btn('✿', 'farm', 'harvest', 'aria-label="Ready to harvest"')
  if (!isMap && !place && !home)
    b.innerHTML =
      btn(
        `<span class="clocktext">${clockText()}</span>`,
        'time',
        'clockBtn',
        'aria-label="Time and Jeff’s request" title="Time and Jeff’s request"'
      ) + btn('★ ' + stampCount() + '/' + stampTotal, 'passport', 'clockBtn', 'aria-label="Fridge magnets" title="Fridge magnets"')
  if (home)
    b.insertAdjacentHTML(
      'beforeend',
      btn(
        '<span class="wide">Magnets </span>★ <b>' + stampCount() + '/' + stampTotal + '</b>',
        'passport',
        'clockBtn bookBtn',
        'aria-label="Fridge magnets" title="Fridge magnets"'
      )
    )
  if (place || isMap) {
    const left = $('#hud .back')
    if (place) {
      left.dataset.do = 'map'
      left.textContent = '‹  Map'
    }
    if (isMap)
      $('#side').innerHTML =
        btn(icon(16) + ' Jeff’s place', 'studio', 'sideBtn') +
        btn(icon(14) + ' Neighbors', 'neighbors', 'sideBtn') +
        btn(icon(6) + ' ' + mark('whimsy') + 'Pip’s shop', 'shop', 'sideBtn' + shutClass('whimsy'))
    else $('#side').innerHTML = ''
  }
  $('#game').dataset.room = room
  updateTime()
}
// A magnet is one game won at a place. The markup is ready for painted art:
// every magnet carries data-magnet (a game key, or place-<id> for the big one).
const magnet = (key, label, got, pic, big = '') =>
  `<span class="magnet ${big}${got ? '' : ' empty'}" data-magnet="${key}" style="--tilt:${
    ((label.length * 7) % 13) - 6
  }deg" title="${label}">${got ? icon(pic) : ''}<small>${label}</small></span>`
// The fridge: every place's magnets on the door. Internally still the "passport".
function passport() {
  modal(
    'The fridge',
    `<h3>★ ${stampCount()} of ${stampTotal} magnets</h3>
 <p>Win a game at a place to bring home its magnet. Collect every magnet from a place for its big magnet, 30 extra points and any missing souvenir.</p><div class="fridgeDoor"><i class="handle"></i>` +
      locations
        .map((id) => {
          const [name, , pic, list] = atlas[id]
          if (!isOpen(id))
            return (
              '<section class="fridgeRow shut">' +
              btn(padlock + ' ' + name, id, 'fridgePlace') +
              '<small>To open: ' +
              locks[id].goal +
              '</small></section>'
            )
          return (
            '<section class="fridgeRow">' +
            btn(mark(id) + name + ' · ' + stamps(id) + '/' + list.length, id, 'fridgePlace') +
            (hours[id]
              ? '<small>' + hoursLabel(id) + (inHours(id) ? '' : ' · Closed now') + '</small>'
              : '') +
            '<div class="magnets">' +
            magnet('place-' + id, name, stamps(id) === list.length, pic, 'big') +
            list.map(([k, n]) => magnet(k, n, stamped(k), images[k] ?? pic)).join('') +
            '</div></section>'
          )
        })
        .join('') +
      '</div>' +
      pile(btn('Open the freezer', 'freezer'), btn('Daily journal', 'album'))
  )
}
function pin(id, x, y) {
  const [title, , , list] = atlas[id]
  if (!isOpen(id))
    return (
      `<i class="fog" style="left:${x}%;top:${y}%"></i>` +
      btn(`<span>${padlock} ${title}</span>`, id, 'dest shut', `style="left:${x}%;top:${y}%"`)
    )
  if (!inHours(id))
    return (
      `<i class="fog night" style="left:${x}%;top:${y}%"></i>` +
      btn(
        `<span>${clockMark} ${title}<small>Opens ${hourName(hours[id].open[0])}</small></span>`,
        id,
        'dest asleep',
        `style="left:${x}%;top:${y}%"`
      )
    )
  return btn(
    `<span>${title}<small>★ ${stamps(id)}/${list.length}</small></span>`,
    id,
    'dest',
    `style="left:${x}%;top:${y}%"`
  )
}
function outingMap() {
  let order = ['market', 'garden', 'ranch', 'cafe', 'dogs', 'preserve']
  screen(
    'map',
    order.map((id, i) => pin(id, [17, 50, 83, 18, 49, 83][i], i < 3 ? 26 : 68)).join('') + sparkle(),
    '<div class="jumps">' +
      order.map((id) => btn(mark(id) + atlas[id][0], id, 'pill' + shutClass(id))).join('') +
      '</div>'
  )
}
function visit(id) {
  const [title, , pic, stations] = atlas[id]
  const pins = stations
    .map(([k, label, x, y], i) =>
      btn(
        `<span>${stamped(k) ? '✓ ' : ''}${label}</span><i></i>`,
        k,
        'sitepin ' + (stamped(k) ? 'stamped' : ''),
        `style="left:${x}%;top:${y}%;--delay:-${i * 0.43}s"`
      )
    )
    .join('')
  const todo = stations.find((v) => !stamped(v[0]))
  screen(
    id,
    sparkle() + pins + `<div class="atmos"></div>`,
    `<div class="sitefoot"><b>${title}</b> · ${
      route
        ? btn('Date · Stop ' + (route.at + 1) + '/3', 'lead', 'link')
        : todo
        ? 'Try ' + todo[1] + ' for a magnet'
        : 'All magnets found! Play for a new best.'
    } ${id === 'garden' ? '<small class="gardenTime"></small>' : ''}</div>` +
      '<div class="jumps">' +
      stations.map(([k, n]) => btn(n, k)).join('') +
      '</div>'
  )
  cast()
  if (id === 'garden')
    $('.scene').insertAdjacentHTML(
      'beforeend',
      '<div class="sprouts">' +
        s.garden
          .map((p, i) =>
            btn(
              p ? icon(cropLeft(p) === 0 ? [7, 10, 28][p.type] : 10) : '+',
              'plot:' + i + ':' + Number(cropLeft(p) === 0),
              'pot'
            )
          )
          .join('') +
        '</div>'
    )
  if (neighborAt[id] != null) $('.scene').insertAdjacentHTML('beforeend', localButton(neighborAt[id]))
  if (id === 'studio')
    $('.scene').insertAdjacentHTML('beforeend', btn('Roll one up', 'roll', 'sideBtn tradeHere'))
  if (id === 'preserve')
    $('.scene').insertAdjacentHTML('beforeend', btn(icon(4) + ' Trade', 'swap', 'sideBtn tradeHere'))
  updateTime()
}
function stampBonus(k) {
  const id = placeFor(k)
  if (!atlas[id] || s.wins[k] !== 1 || (k === 'fountain' && s.legacyGarden)) return ''
  const [title, , pic, list] = atlas[id]
  const all = stamps(id) === list.length
  if (all) {
    earn(30)
    save()
    renderHUD()
  }
  return btn(
    `★ ${title} · ${stamps(id)}/${list.length}${all ? ' · Complete! +30 points' : ' · Visit'}`,
    id,
    'pill mint'
  )
}
function profile() {
  modal(
    'You’re Biscuit',
    `<div class="profile">${actor('melody', 'wave')}</div>` +
      '<p>Tap the ground to walk or double-tap to run. Use ← and → to walk, Shift to run, ↑ or Space to jump and hold ↓ to crouch. Jeff sends messages to Melody.</p>' +
      pile(
        go('My closet', 'wardrobe'),
        btn('Visit Jeff', 'studio'),
        btn('Fridge magnets', 'passport'),
        btn('Care & tricks', 'care'),
        btn('Meet everyone', 'neighbors')
      )
  )
}
const silhouettes = {
  Stretchies: '6,96 23,2 88,0 99,9 62,99',
  Backpack: '2,99 5,49 12,18 32,6 51,2 83,21 96,74 63,98',
  Shoes: '3,99 0,51 18,10 53,19 68,1 99,67 91,99',
  Clickies: '1,2 80,2 86,72 99,89 12,98',
  Stanley: '0,14 50,15 60,0 64,16 99,17 87,99 22,99',
  Color: '0,93 13,70 3,10 88,5 80,72 100,90 69,100',
  Outings: '0,99 9,31 29,4 70,2 96,33 100,99',
  Stuffies: '0,20 30,7 43,0 72,24 99,2 85,71 54,99 29,88',
  'Little space': '2,16 52,1 99,8 99,96 13,80 0,35',
  Lamp: '1,53 12,18 45,1 76,10 99,54 61,58 74,99 31,99 46,60',
  Tidy: '2,2 98,1 99,100 1,98',
  Fridge: '1,9 10,2 92,1 98,12 99,99 0,99',
  Mixer: '5,98 16,34 0,29 2,11 14,1 84,5 97,29 81,79 96,98',
  Oven: '2,2 98,2 96,99 4,99',
  Pot: '1,25 32,9 41,0 91,21 99,40 85,55 79,98 18,98 15,55',
  'Cookie jar': '8,96 4,31 41,1 61,1 94,31 88,95',
  Sweatshirt: '1,62 16,17 37,4 54,4 65,22 97,57 90,95 40,99',
  Dino: '3,82 23,60 42,44 53,16 69,3 97,13 95,27 73,37 83,80 49,98 5,98',
  Blanket: '0,67 13,29 60,2 97,32 97,72 57,91 8,98',
}
function hotspot(x, y, w, h, title, a) {
  const poly = silhouettes[title]
  const shape = poly
    ? 'polygon(' +
      poly
        .split(' ')
        .map((pt) => pt.split(',').join('% ') + '%')
        .join(',') +
      ')'
    : 'ellipse(50% 49%)'
  return btn(
    `<span>${title}</span><em class="glow"><em style="clip-path:${shape}"></em></em><i style="clip-path:${shape}"></i>`,
    a,
    'hot',
    `aria-label="${title}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--cut:${shape}"`
  )
}
Object.assign(actions, {
  map: outingMap,
  cozy: () => visit('ranch'),
  profile,
  passport,
  time: timePanel,
  fast: () => {
    previewUntil = 0
    s.fast = s.fast ? 0 : Date.now()
    save()
    updateTime()
    timePanel()
  },
})
for (const id of locations) actions[id] = () => visit(id)

function outfits() {
  return [
    ['Strawberry heart', true, ''],
    ['Sweatshirt charm', s.closet.includes(1), 'Tap the sweatshirt in Little space'],
    ['Couch concert', stamps('studio') === 5, 'Jeff’s place · ' + stamps('studio') + '/5 magnets'],
    ['Walking club', s.miles >= 20, 'Walk the two trails · ' + s.miles + '/20 miles'],
    ['Latte love', stamps('cafe') === 3, 'Café · ' + stamps('cafe') + '/3 magnets'],
  ]
}
actions.wardrobe = () =>
  modal(
    'Biscuit’s closet',
    '<div class="outfits">' +
      outfits()
        .map(([name, open, hint], i) =>
          btn(
            actor('melody', open ? 'wave' : '', i) +
              '<b>' +
              name +
              '</b><small>' +
              (open ? ((s.outfit || 0) === i ? 'Wearing ✓' : 'Wear this') : hint) +
              '</small>',
            open ? 'wear:' + i : ['home', 'crate', 'studio', 'preserve', 'cafe'][i],
            'item ' + (open ? 'unlocked' : 'locked')
          )
        )
        .join('') +
      '</div>'
  )
actions.wear = (i) => {
  if (!outfits()[i]?.[1]) return
  s.outfit = +i
  save()
  if (atlas[room]) visit(room)
  else home()
  fx('star')
  toast('Now wearing ' + outfits()[i][0])
}
