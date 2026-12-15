'use strict'
// The daily errand changes with the local date. Open requests count earlier wins too.
const residents = [
  [
    'Pip',
    'Whimsy shop',
    'Auntie told me to save for a rainy day. I saved all the rainy-day trinkets instead.',
    ['deal', 'rush', 'claw'],
    5,
  ],
  ['Skip', 'Dog park', 'I need someone fast enough to tire out my whole team!', ['fetch', 'run', 'dog'], 14],
  [
    'Maple',
    'Bean Bug',
    'The car at the window has a pup in the front seat. Two drinks and one cup of foam!',
    ['foam', 'coffee', 'pour'],
    13,
  ],
  [
    'Moss',
    'Treasure trail',
    'That glint by the boardwalk? I hid a surprise for you.',
    ['radar', 'trek', 'park'],
    20,
  ], // Preserve the original neighbor numbers for saved favors and sprite positions.
  ,
  [
    'Bao',
    'Miso Moon',
    'The lanterns are lit and the dinner line goes all the way to the bridge.',
    ['plates', 'noodle', 'serve'],
    25,
  ],
  [
    'Clover',
    'Cloverbell Farm',
    'The hay wagon leaves at the first jingle of the little brass bell.',
    ['ride', 'color', 'lights'],
    18,
  ],
  [
    'Honey',
    'Window garden',
    'Three flowerpots, two muddy shoes, and only one of me!',
    ['bloom', 'fountain', 'farm'],
    10,
  ],
  [
    'Crumb',
    'Kitchen',
    'My recipe book is bigger than me. Can I borrow your paws for dinner?',
    ['pasta', 'eggs', 'bake'],
    28,
  ],
]
const roomOf = [ 'whimsy', 'dogs', 'cafe', 'preserve', , 'market', 'ranch', 'garden', 'kitchen' ]
const neighborAt = { dogs: 1, cafe: 2, preserve: 3, market: 5, ranch: 6, garden: 7, kitchen: 8 }
const jobFor = (i) => residents[i][3][(s.date + i) % residents[i][3].length]
function face(i) {
  return `<i class="neighbor n${i}" style="--col:${(i % 3) * 50}%;--row:${
    Math.floor(i / 3) * 50
  }%" aria-hidden="true"></i>`
}
function localButton(i) {
  let [name] = residents[i],
    done = s.pals?.includes(i)
  return btn(
    face(i) + '<b>' + name + (done ? ' ♥' : s.done[jobFor(i)] ? ' ★' : ' !') + '</b>',
    'meet:' + i,
    'resident resident' + i
  )
}
function meet(id) {
  if (!residents[id]) return actions.neighbors()
  let i = +id,
    [name, place, intro, , pic] = residents[i],
    k = jobFor(i),
    here = room === roomOf[i] || (i === 3 && room === 'park'),
    spot = roomOf[i]
  let done = s.pals?.includes(i)
  modal(
    name + ' · ' + place,
    `<div class="introduction">${face(i)}<p>${
      done ? 'You made my day, Biscuit! I’ll have another favor to ask tomorrow.' : intro
    }</p></div>` +
      (done
        ? ''
        : tile(
            pic,
            'Today’s favor · ' + names[k],
            s.done[k]
              ? 'Claim my gift'
              : ownsItem(pic)
              ? 'Finish for ' + (8 + price(pic)) + ' points'
              : 'Finish for ' + itemName(pic) + ' and 8 points',
            s.done[k] ? 'claim:' + i : here ? k : 'close'
          )) +
      (here
        ? pile(
            ...residents[i][3].filter((k) => k !== 'deal').map((k) => btn(names[k], k)),
            ...(i === 3 ? [go('Swap trinkets', 'swap')] : []),
            ...(i === 0 ? [btn('Sell to Pip', 'sell')] : []),
            btn('Meet everyone', 'neighbors')
          )
        : '<p>Come find me at ' +
          roomName(spot) +
          '.</p>' +
          pile(go('Go to ' + roomName(spot), roomAction[spot] || spot), btn('Meet everyone', 'neighbors')))
  )
}
actions.meet = meet
actions.neighbors = () =>
  modal(
    'Around town',
    residents
      .map(([name, place], i) =>
        !isOpen(roomOf[i])
          ? ''
          : btn(
          face(i) +
            '<span><b>' +
            name +
            ' · ' +
            place +
            '</b><small>' +
            (s.pals?.includes(i)
              ? 'Thanked you today'
              : (s.done[jobFor(i)] ? '★ Claim gift · ' : '') + names[jobFor(i)]) +
            '</small></span>',
          'meet:' + i,
          'tile palTile'
        )
      )
      .join('')
  )
actions.claim = (id) => {
  let i = +id
  if (!residents[i]) return actions.neighbors()
  if (!s.done[jobFor(i)] || s.pals?.includes(i)) return meet(i)
  s.pals ??= []
  s.pals.push(i)
  let [name, , , , pic] = residents[i]
  const owned = ownsItem(pic)
  if (!owned) addItem(pic)
  const bonus = owned ? 8 + price(pic) : 8
  earn(bonus)
  save()
  if (atlas[room]) visit(room)
  else if (room === 'kitchen') kitchen()
  else renderHUD()
  modal(
    'A gift from ' + name,
    (owned
      ? '<p>You have my favorite trinket already! Here are ' + bonus + ' Good Girl Points instead.</p>'
      : '<p>Thanks, Biscuit! I thought you’d like this one.</p>') +
      pile(go('My trinkets', 'bag'), btn('More friends', 'neighbors'))
  )
  if (!owned) reveal(pic, 'From ' + name, 8)
}
// Open the backpack at Pip's counter, pick a trinket, then take or turn down his offer.
function sell() {
  if (room !== 'whimsy') shop()
  const loose = [...new Set(s.bag)].filter((id) => collectibles.includes(id))
  modal(
    'Your backpack',
    '<div class="introduction">' +
      face(0) +
      '<p>' +
      (loose.length
        ? 'Ooh, what have you got? Show me one and I’ll make you an offer.'
        : 'Nothing to sell today! Come back when your backpack has a trinket or two.') +
      '</p></div><div class="grid">' +
      loose
        .map((id) =>
          btn(
            itemIcon(id) + '<b>' + itemName(id) + ' ×' + s.bag.filter((v) => v === id).length + '</b>' + badge(id),
            'offer:' + id,
            'item'
          )
        )
        .join('') +
      '</div>' +
      pile(btn(loose.length ? 'Never mind' : 'Back to the shop', 'close'))
  )
}
actions.sell = sell
// Pip's shop favor: buying or selling anything counts.
actions.deal = () => {
  closePanel()
  toast('Buy something from the shelves, or sell Pip a trinket.')
}
const dealt = () => (s.done.deal = true)
actions.offer = (id) =>
  modal(
    'Pip’s offer',
    '<div class="lookAt" style="font-size:0.6em">' +
      itemIcon(+id) +
      '</div>' +
      badge(+id) +
      '<h3>' +
      itemName(+id) +
      '</h3><div class="introduction">' +
      face(0) +
      '<p>' +
      [
        'Oh, that’s a good one! I can give you ',
        'Hmm, let me get my magnifying glass… I’ll give you ',
        'I know just the shelf for it. How about ',
      ][+id % 3] +
      '<b>' +
      price(+id) +
      ' Good Girl Points</b>' +
      (+id % 3 === 2 ? '?' : '.') +
      '</p></div>' +
      pile(go('Accept', 'sold:' + id), btn('Decline', 'sell'))
  )
actions.sold = (id) => {
  let i = +id,
    at = s.bag.indexOf(i)
  if (at < 0 || !collectibles.includes(i)) return sell()
  s.bag.splice(at, 1)
  dealt()
  s.balance += price(i)
  save()
  renderHUD()
  refreshShelf()
  modal(
    'Sold to Pip!',
    face(0) +
      '<h3>+' +
      price(i) +
      ' Good Girl Points</h3><p>Balance · ' +
      s.balance +
      '</p>' +
      pile(go('Sell more', 'sell'), btn('Browse shop', 'shop'))
  )
  fx('coins')
  burst()
}
// One roll per game, including first wins and records. Never re-award room decor.
function drawLoot(k, record, preferred) {
  if ((!games.includes(k) && !['click', 'water', 'fountain'].includes(k)) || random(100) >= 20) return null
  const roll = random(100)
  const tier = (record ? [48, 79, 93, 98, 100] : [60, 85, 95, 99, 100]).findIndex((limit) => roll < limit)
  // No automatic upgrade to a legendary item when common shelves are full.
  const available = collectibles.filter((id) => !ownsItem(id) && tierOf(id) <= tier)
  if (!available.length) return null
  const highest = Math.max(...available.map(tierOf))
  let pool = available.filter((id) => tierOf(id) === highest)
  const fresh = pool.filter((id) => !s.seen.includes(id))
  if (fresh.length) pool = fresh
  const choice = pool.includes(preferred) ? preferred : shuffle(pool)[0]
  addItem(choice)
  return choice
}
function reveal(id, headline, points) {
  const screen = document.createElement('section')
  screen.className = 'reveal'
  screen.innerHTML = `<span class="starburst"></span><div class="unbox"><small>${headline}</small><strong id="prizeName">${itemName(
    id
  )}</strong><span class="podium">${itemIcon(id)}</span>${badge(id)}<b>Pip pays ${price(id)} pts</b><span>${
    points ? '+' + points + ' Good Girl Points' : 'Ready to pack'
  }</span><button type="button" class="pill primary keep" aria-describedby="prizeName">Keep in backpack</button></div>`
  const body = panel.querySelector('.inner')
  body.inert = true
  panel.append(screen)
  const keep = screen.querySelector('.keep')
  keep.onclick = () => {
    screen.remove()
    body.inert = false
    body.querySelector('.primary, .close')?.focus({ preventScroll: true })
    fx('drop')
  }
  keep.focus({ preventScroll: true })
  fx('treasure')
}
function beatBreak(text) {
  const area = $('#arcade .arena') || $('.inner') || $('#game')
  const b = document.createElement('span')
  b.textContent = text
  b.className = 'breakNote'
  area.append(b)
  fx('ripple')
  setTimeout(() => b.remove(), 930)
}

let previewUntil = 0
actions.previewLight = () => {
  closePanel()
  const night = worldMinutes() >= 1230 || worldMinutes() < 360
  previewUntil = performance.now() + 7800
  document.documentElement.style.setProperty('--dark', night ? '0' : '1')
  toast((night ? 'Day' : 'Night') + ' preview · back to the clock in 8s')
}
function daylight() {
  const h = worldMinutes() / 60
  // Short transitions keep separately painted edges crisp for most of the day.
  let light = h < 5.8 || h >= 20.5 ? 1 : h < 6.3 ? (6.3 - h) / 0.5 : h > 20 ? (h - 20) / 0.5 : 0
  if (performance.now() > previewUntil)
    document.documentElement.style.setProperty('--dark', String(clamp(light, 0, 1)))
  document.documentElement.dataset.warm = h >= 17 && h < 20.5 ? 'dusk' : h >= 6 && h < 10 ? 'dawn' : ''
}
function bathroom(kind) {
  let line = kind === 'please' ? 'Of course. Go ahead, sweetheart.' : 'Got it. Go ahead, sweetheart.'
  modal(
    kind === 'garden' ? 'Water the garden' : 'Yes, go ahead ♡',
    (kind === 'garden'
      ? '<p>Help Honey get water to the greenhouse.</p>'
      : jeff(
          line,
          'Yes, pet. Go ahead. I like how you asked me.',
          'Yes, Melody. Go ahead. Even my dumb girl knows her manners.'
        ) + '<p>When you’re back, help Honey get water to the greenhouse.</p>') +
      '<p>Tap the pipes to turn them. Connect the blue drop to the flower.</p>' +
      '<div class="hydrant"><b>💧</b><div class="plumbing"></div><b>🌷</b></div><small id="pipeStatus"></small>' +
      pile(btn('Hint', 'pipeHint'), btn('Another layout', 'fountain'), go('All done', 'close'))
  )
  // Water flows from west to east. Each pipe is a pair of direction bits (N E S W).
  const order = shuffle([
    [4, 0, 1, 5, 6, 10, 11, 7],
    [4, 8, 9, 5, 1, 2, 6, 7],
    [4, 5, 9, 10, 6, 2, 3, 7],
    [4, 0, 1, 2, 6, 5, 9, 10, 11, 7],
  ])[0]
  const dirs = [-4, 1, 4, -1],
    ends = [
      [50, 0],
      [100, 50],
      [50, 100],
      [0, 50],
    ]
  let masks = range(12).map(() => (random(2) ? 3 : 5)),
    solved = 0,
    moves = 0
  const rotate = (v) => ((v << 1) & 15) | (v >> 3)
  order.forEach((id, i) => {
    let a = i ? dirs.indexOf(order[i - 1] - id) : 3,
      b = i === order.length - 1 ? 1 : dirs.indexOf(order[i + 1] - id)
    masks[id] = (1 << a) | (1 << b)
  })
  let goal = masks.slice()
  masks = masks.map((v) => {
    for (let n = random(4); n > 0; n--) v = rotate(v)
    return v
  })
  masks[4] = rotate(goal[4])
  function flow() {
    let id = 4,
      dir = 3,
      wet = new Set(),
      win = false
    while (!wet.has(id) && masks[id] & (1 << dir)) {
      wet.add(id)
      let exit = range(4).find((j) => j !== dir && masks[id] & (1 << j))
      if (id === 7 && exit === 1) {
        win = true
        break
      }
      let next = id + dirs[exit]
      if (next < 0 || next >= 12 || Math.abs((id % 4) - (next % 4)) > 1) break
      id = next
      dir = (exit + 2) % 4
    }
    $('.plumbing').innerHTML = masks
      .map((v, i) => {
        let [a, b] = ends.filter((p, j) => v & (1 << j))
        let path = `M${a.join(' ')} Q50 50 ${b.join(' ')}`
        return btn(
          `<svg viewBox="0 0 100 100"><path d="${path}" stroke="#a5694b" stroke-width="29"/><path d="${path}" stroke="${
            wet.has(i) ? '#55c9f3' : '#ffe8bd'
          }" stroke-width="18"/></svg>`,
          'pipe:' + i,
          'pipe',
          'aria-label="Rotate pipe ' + (i + 1) + '"'
        )
      })
      .join('')
    $('#pipeStatus').textContent =
      moves +
      ' turns · ' +
      wet.size +
      ' flowing · ' +
      (s.done.fountain ? 'Free play' : 'First solve waters dry seeds and boosts growing plants by 30 min')
    if (win && !solved) {
      solved = 1
      fx('ripple')
      if (!s.done.fountain)
        s.garden.forEach((p) => {
          if (!p) return
          if (!p.water) p.water = Date.now()
          else if (cropLeft(p) > 0) p.turns++
        })
      add(2, 10)
      finish('fountain', 'Water all the way to the greenhouse! I’m doing a happy little dance.', {
        points: s.done.fountain ? 2 : 8,
        action: 'garden',
        label: 'See the garden',
      })
    }
  }
  actions.pipe = (i) => {
    if (!solved) {
      moves++
      masks[i] = rotate(masks[i])
      fx('drop')
      flow()
    }
  }
  actions.pipeHint = () => {
    let i = order.find((k) => masks[k] !== goal[k])
    if (i != null) actions.pipe(i)
  }
  flow()
}
actions.fountain = () => bathroom('garden')

// Session-only dialogue for the adult player. Only game progress enters a backup.
let reports = 0
const replies = [
  [
    'Who gets to make the decisions when you hand me that leash?',
    'You do, Sir. I’m your dumb girl.',
    'Good. All that effort pretending to be clever, and look how relieved you are when I take over.',
  ],
  [
    'Tell me why you keep coming back for instructions.',
    'I’m a needy little attention slut, Sir.',
    'There she is. I give you two words of praise and you’re ready to beg for the next order.',
  ],
  [
    'You want me to call you a good girl? Ask properly.',
    'Please, Sir. Tell me I’m your good girl.',
    'Good girl. A little praise and that pretty head goes completely blank. Pathetic. Adorable. Mine.',
  ],
  [
    'Tell me what that heart on your collar means.',
    'I’m your obedient pet, Sir.',
    'You love having a reminder of who holds the leash. Good pet. I’m proud of you.',
  ],
]
actions.report = () => {
  if (tone !== 2) return actions.jeff()
  const [cue, answer, praise] = replies[reports % replies.length]
  let words = answer.split(' '),
    mixup = shuffle(range(words.length)),
    spoken = []
  function draw(correction = '') {
    modal(
      'Report to Jeff',
      jeff(cue) +
        '<p>Put your reply in order, Melody.</p><div class="replyLine">' +
        (spoken.map((i) => words[i]).join(' ') || '…') +
        '</div>' +
        pile(...mixup.filter((i) => !spoken.includes(i)).map((i) => btn(words[i], 'word:' + i))) +
        '<small>' +
        (correction || 'Start with “' + words[0] + '”') +
        '</small>' +
        pile(btn('Say it for me', 'promptMe'), btn('Tease back', 'brat'), btn('Skip', 'close'))
    )
  }
  function accept() {
    reports++
    modal(
      'Jeff · ' + reports + ' replies',
      '<div class="replyLine">' +
        answer +
        '</div>' +
        jeff(praise) +
        pile(
          go(route ? 'Next stop' : 'Give me another order', 'lead'),
          btn('One more', 'report'),
          btn('Unclip', 'soft')
        )
    )
    fx('soft')
  }
  actions.word = (i) => {
    if (tone !== 2) return
    if (words[i] !== words[spoken.length])
      return draw('Lost your place already, dumb girl? Say “' + words[spoken.length] + '”.')
    spoken.push(+i)
    if (spoken.length === words.length) accept()
    else draw('Keep going.')
  }
  actions.promptMe = accept
  draw()
}
