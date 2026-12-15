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

// Goodbyes: the neighbor who hosts a place says something when she leaves it.
// Three kinds of line: "did" comments on a game she just won there ({game} is its name),
// "wish" asks her to bring something back (flavor only, nothing tracks it),
// and "bye" is the everyday library.
const goodbyes = {
  0: {
    bye: [
      'Bye bye! Mind the bell on your way out, it likes to ring twice.',
      'Come back soon! I’m putting new treasures out the second you leave.',
      'See you next time! I’ll keep the good shelf dusted for you.',
      'Off already? The trinkets will miss you. So will I.',
      'Thanks for stopping by! Tell Biscuit I said hi.',
      'Don’t be a stranger! Strangers don’t get the back-room prices.',
      'Bye! If anything in your backpack starts glowing, come straight back.',
      'Safe travels! Check your pockets, I may have slipped in a wish.',
      'Come back tomorrow! Tuesdays are lucky. So are the other days.',
      'See ya! I’ll be right here, counting buttons.',
      'Go on, adventure’s waiting. The shop will keep.',
      'Bye for now! Auntie says a shop is only as good as its visitors, so thanks.',
      'Toodle-oo! I’ll save you the shiniest one.',
      'Leaving? Okay, but wave at the window so I can wave back.',
      'Thanks for looking! Looking is free and I like the company.',
      'Until next time, treasure hunter.',
    ],
    did: [
      'You were so quick at {game}! Come show me again soon.',
      'Nobody does {game} like you. The shelves are still talking about it.',
      'That was the best {game} I’ve seen all week. Come back and beat it!',
      'Thanks for the {game}! Best part of my day.',
      'You and {game}. A perfect match. See you soon!',
    ],
    wish: [
      'Come back sometime with a {item}, would you? I’ve always wanted to see one up close.',
      'If you ever find a {item} out there, bring it by. I’ll make you a good offer.',
      'I’ve got a customer asking about a {item}. Keep an eye out for me?',
      'Next time, bring a {item} if you can. I have just the spot for it.',
      'Psst. A {item} would look lovely in my window. Just saying.',
    ],
  },
  1: {
    bye: [
      'See ya! The pups are already asking when you’re back.',
      'Bye! Stretch those legs, you earned it.',
      'Come back soon, the whole team’s going to nap now thanks to you.',
      'Later! Bring your fast shoes next time.',
      'Thanks for running with us! Tails are still wagging.',
      'Off you go! Drink some water, champ.',
      'Catch you later! Biscuit’s welcome any time.',
      'Bye bye! Somebody small and furry is watching you leave. Very sad eyes.',
      'Good hustle today. Same time tomorrow?',
      'See you next time! I’ll keep the good ball safe.',
      'Don’t stay away too long, they get the zoomies without you.',
      'Take care! The gate squeaks, that’s just it saying goodbye.',
      'Bye! Come back when your legs forgive you.',
      'You’re always welcome on my team. See ya!',
      'Later, speedy!',
      'Thanks for coming out! Fresh air suits you.',
    ],
    did: [
      'Great {game} today! The pups are worn out and happy.',
      'That {game} was something. You’ve got real hustle!',
      'Best {game} partner I’ve had all week. Come back soon!',
      'The dogs loved {game} with you. They’ll sleep well tonight.',
      'You crushed {game}. Go rest those legs.',
    ],
  },
  2: {
    bye: [
      'Bye, hon! Next cup’s on the warm side of the machine.',
      'Come back soon! I’ll have a fresh pot on.',
      'See you next time. Mind the step, and mind your foam mustache.',
      'Thanks for keeping me company at the window!',
      'Take care, sweet pea. Stay cozy out there.',
      'Bye for now! The regulars will ask where you went.',
      'Off you go! I’ll save you the corner seat.',
      'Come by tomorrow, I’m trying a new syrup and I need an honest face.',
      'See ya! You smell like cinnamon now. You’re welcome.',
      'Don’t be long! The place is quieter without you.',
      'Bye bye! Tell Jeff his usual is ready whenever.',
      'Thanks for the help today. You’re a natural behind the counter.',
      'Go on, have a lovely rest of your day.',
      'Until next cup!',
      'Come back when you need warming up.',
      'Leaving already? Take a napkin, you’ve got a little foam right there.',
    ],
    did: [
      'Lovely {game} today! The customers noticed.',
      'That {game} was your best yet. Come do it again!',
      'Thanks for the {game}, hon. You made my shift easy.',
      'You’ve got the touch for {game}. See you soon!',
      'After {game} like that, your next drink is extra foamy.',
    ],
  },
  3: {
    bye: [
      'Go gently. The trail will be here when you’re back.',
      'See you next time. Watch for the heron on your way out.',
      'Thanks for walking with me. The woods liked having you.',
      'Come back soon, the moss grows a little every day.',
      'Safe steps! Shake out your shoes before you go inside.',
      'Bye for now. Listen for the frogs tonight.',
      'Until next walk, friend.',
      'Take the quiet with you. There’s plenty.',
      'Come back after rain, everything smells better then.',
      'Mind the roots! And come back soon.',
      'See you down the path.',
      'Thanks for keeping the trail tidy. It notices.',
      'Bye! If you see a turtle, he’s with me.',
      'The boardwalk creaks goodbye. I just wave.',
      'Come back with muddy shoes, that’s how I know you had fun.',
      'Rest your feet. There’s more to find next time.',
    ],
    did: [
      'Good eye on {game} today. The woods gave up their secrets for you.',
      'That {game} was a fine walk. Come back soon.',
      'You did {game} like someone who belongs out here.',
      'Thanks for {game}. I enjoyed the company.',
      'After {game} like that, the trail owes you a nice sunset.',
    ],
    wish: [
      'If you ever come across a {item} out there, bring it by. I’d like a look.',
      'Next time, bring a {item} along. I’ll show you where it belongs.',
    ],
  },
  5: {
    bye: [
      'Bye bye! Come hungry next time.',
      'See you soon! I’ll keep the broth warm.',
      'Thank you for coming! Lanterns stay on for you.',
      'Come back any night. There’s always a bowl with your name on it.',
      'Off you go! Don’t forget to slurp, it’s polite here.',
      'Take care! You’ve still got a noodle on your sleeve.',
      'Thanks for the company. A full table is a happy table.',
      'See you next time, little dumpling.',
      'Bye for now! Tell Jeff I’m saving him the spicy one.',
      'Come back soon, I’m folding dumplings all evening.',
      'Go safely! The moon’s out to walk you home.',
      'Until next bowl!',
      'Don’t be a stranger. Strangers get the small bowls.',
      'Leaving so soon? Take the good smell with you.',
      'Good night! Sweet dreams and full bellies.',
      'Thank you, come again! I mean it every time.',
    ],
    did: [
      'Wonderful {game} tonight! The kitchen is proud.',
      'That {game} was delicious work. Come again!',
      'You handled {game} like family. See you soon.',
      'After {game} like that, you eat free in my heart.',
      'Thank you for {game}! Best table of the night.',
    ],
  },
  6: {
    bye: [
      'Bye now! The cows say moo, which means come back.',
      'See you soon! I’ll keep a hay bale warm for you.',
      'Thanks for visiting the farm! Mind the mud.',
      'Come back any time, the gate’s never really locked for friends.',
      'Take care! You’ve got a bit of straw in your hair. Keep it.',
      'Off you go! The cozy cows will be waiting.',
      'Bye bye! Somebody fluffy is watching you from the fence.',
      'Come by for the next hayride. I’ll save you the good blanket.',
      'See ya! Early mornings are the prettiest out here, just saying.',
      'Thanks for the help. Many hands, happy herd.',
      'Until next time! The barn door’s always open a crack.',
      'Don’t stay away long, the calves forget nobody.',
      'Bye for now! Go home and get warm.',
      'Safe trip back over the bridge!',
      'You’re good with them, you know. Come back soon.',
      'One more hayride next time? I thought so.',
    ],
    did: [
      'The herd loved {game} with you. Look at those happy faces.',
      'That {game} was a treat. Come back and do it again!',
      'Thanks for {game}! The cows are properly cozy now.',
      'You’re a natural at {game}. The farm suits you.',
      'After {game} like that, you’re an honorary farmhand.',
    ],
  },
  7: {
    bye: [
      'Bye bye! The sprouts will be taller when you’re back.',
      'Come back soon, the strawberries blush when you visit.',
      'See you next time! Bring your watering hands.',
      'Thanks for stopping in. The bees send their regards.',
      'Take care, petal.',
      'Off you go! You’ve got a little pollen on your nose.',
      'Come back tomorrow, something always opens overnight.',
      'Bye for now! I’ll tell the tomatoes you said hello.',
      'Until next bloom!',
      'Thanks for the company. Plants grow better with visitors.',
      'See ya! Leave the gate open a little, the butterflies like it.',
      'Go gently. Everything out here does.',
      'Don’t be long, the garden counts the days.',
      'Bye! Take a deep breath on your way out, it’s free.',
      'Come back when the sun’s low, it’s golden then.',
      'You’ve got a green thumb, you know. See you soon.',
    ],
    did: [
      'The garden loved {game} today. Thank you!',
      'After {game} like that, everything’s standing a little taller.',
      'Lovely {game}. Come back and see what grows from it.',
      'Thanks for {game}! The sprouts noticed.',
      'You did {game} so gently. The garden says thanks.',
    ],
  },
}
const anyOf = (list) => list[random(list.length)]
let goodbyeTimer = 0
function farewell(from, to) {
  const host = hostAt[from]
  const wins = visitWins
  visitWins = []
  if (host == null || host === hostAt[to] || !isOpen(from)) return
  const lines = goodbyes[host]
  if (!lines) return
  const roll = Math.random()
  let text
  if (wins.length && roll < 0.6) text = anyOf(lines.did).replace('{game}', names[wins.at(-1)] || 'that')
  else if (lines.wish && roll > 0.8) {
    const wanted = Object.keys(items).filter((id) => !ownsItem(+id))
    text = wanted.length ? anyOf(lines.wish).replace('{item}', itemName(+anyOf(wanted))) : anyOf(lines.bye)
  } else text = anyOf(lines.bye)
  let el = $('#goodbye')
  if (!el) {
    el = document.createElement('div')
    el.id = 'goodbye'
    $('#game').append(el)
  }
  el.innerHTML = face(host) + '<span><b>' + residents[host][0] + '</b> ' + text + '</span>'
  el.className = ''
  void el.offsetWidth
  el.className = 'show'
  clearTimeout(goodbyeTimer)
  goodbyeTimer = setTimeout(() => (el.className = ''), 5200)
}
