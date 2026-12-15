'use strict'
const items = {
  5: 'Pearl lamb',
  7: 'Strawberry',
  8: 'Brachiosaurus',
  9: 'Berry owl',
  10: 'Twin flowers',
  12: 'Peach sneaker',
  13: 'Cloud latte',
  14: 'Wiggly pup',
  16: 'Dino bracelet',
  17: 'Mary Janes',
  18: 'Santa gator',
  19: 'Long girl',
  20: 'Trail turtle',
  21: 'Winter train',
  22: 'Star slippers',
  23: 'Rain boots',
  25: 'Noodle bowl',
  28: 'Cookie charm',
  31: 'Cocoa mug',
  64: 'Daisy can',
  65: 'Berry macaron',
  66: 'Duckling',
  67: 'Petal cactus',
  68: 'Pocket rainbow',
  69: 'Mushroom house',
  70: 'Lilac camera',
  71: 'Heart shades',
  72: 'Tiny Biscuit',
  73: 'Wish whale',
  74: 'Sunset camper',
  75: 'Calico nap',
  76: 'Ruby key',
  77: 'Lagoon crystal',
  78: 'Castle globe',
  79: 'Moon & star',
}
const collectibles = Object.keys(items).map(Number)
const chapters = [
  'Dino bracelet',
  'Twin flowers',
  'Morning mats',
  'First cocoa',
  'Trinket trail',
  'Cozy sleeves',
  'Cookie butter',
  'Muddy sneakers',
  'Fairy forest',
  'The long girl',
  'Pink glasses',
  'One more hayride',
]
const memories = [
  'A bracelet, a statue, and your favorite dinosaur. Of course it had to be the one with the longest neck.',
  'All the leaves were ugly, so you found two tiny flowers instead. I liked your choice better.',
  'The mat we found at Five Below. Two mats on the floor the next morning.',
  'A cup of hot chocolate, two cookies, and suddenly we were watercolor painters.',
  '“My normal backpack” already had trinkets in it. Of course it did.',
  'Four in the morning. You thought you’d overslept. My sweatshirt got you back to sleep.',
  'You lined up the cookies so neatly. Then came the dance break.',
  'You went looking for palm trees. You came back with a walking club and a whole lot of dirt.',
  'Four last clicks in a fairy forest before bed.',
  'You found a caterpillar so long she needed her own shopping cart.',
  'Three places to find the right pink glasses. Worth it.',
  'One ride through the lights. One sleepy drive home.',
]
const itemIcon = (id) =>
  collectibles.includes(id)
    ? icon(id)
    : '<span class="special" style="filter:hue-rotate(' +
      (id - 40) * 27 +
      'deg)">' +
      icon([16, 10, 23, 31, 20, 22, 28, 12, 21, 19, 9, 18][id - 40]) +
      '</span>'
function itemName(id) {
  return items[id] || chapters[id - 40] + ' pin'
}
const add = (i, n) => (s.need[i] = Math.min(100, s.need[i] + n))
function care() {
  modal(
    'Biscuit',
    '<img class="calf" src="' +
      cowArt +
      '" alt="Biscuit the Highland calf">' +
      '<p>Your character · Biscuit · Level ' +
      (1 + Math.floor(s.total / 100)) +
      '</p>' +
      ['Snacks', 'Fun', 'Cuddles']
        .map(
          (t, i) =>
            '<label class="meter">' +
            t +
            '<meter value="' +
            s.need[i] +
            '" max="100"></meter>' +
            s.need[i] +
            '</label>'
        )
        .join('') +
      pile(btn('Feed · ' + s.food, 'feed'), btn('Play', 'stretch'), go('Pet Biscuit', 'pet')) +
      pile(
        btn('Jump!', 'trick:jump'),
        btn('Turn around', 'trick:turn'),
        btn('Sit', 'trick:sit'),
        btn('Closet', 'wardrobe'),
        btn('Grow snacks', 'farm', 'link')
      )
  )
}
function pet(i) {
  add(i, 18)
  let first = !s.done.care
  if (first) award('care')
  else save()
  speech = i ? 'More scritches!' : 'Yummyyyy!'
  home()
  $('.pet').classList.add('hop')
  burst()
  toast(
    first
      ? 'Good girl! +10 for looking after Biscuit'
      : i
      ? 'Biscuit nuzzles your hand'
      : 'A very happy moo ♡'
  )
}
function bag() {
  let unique = [...new Set(s.bag)]
  modal(
    'Backpack',
    jeff('Leave something good for the next person. We respect the whimsy around here.') +
      pile(
        btn('Decorate', 'decorate'),
        room === 'preserve' ? go('Trade trinkets', 'swap') : btn(tripLabel('swap'), 'swap'),
        room === 'whimsy' ? btn('Sell to Pip', 'sell') : btn('Go to Pip’s shop → Sell', 'sell')
      ) +
      '<p>' +
      s.seen.length +
      ' found · ' +
      s.bag.length +
      ' in your backpack · ' +
      s.decor.length +
      ' on display</p><div class="grid">' +
      unique
        .map((id) =>
          btn(
            itemIcon(id) +
              '<b>' +
              itemName(id) +
              ' ×' +
              s.bag.filter((v) => v === id).length +
              '</b>' +
              badge(id),
            'place:' + id,
            'item'
          )
        )
        .join('') +
      '</div>' +
      (unique.length
        ? '<small>Pick a trinket to place it in your room.</small>'
        : tile(6, 'Find more trinkets', 'Shop or visit the geocache', 'shop')) +
      pile(btn('Collection book', 'collection'), btn('Visit Pip’s shop', 'shop'))
  )
}
function position(id, old) {
  let spots = [
    [32, 72],
    [67, 72],
    [24, 75],
    [76, 75],
    [37, 64],
    [62, 64],
    [9, 80],
    [90, 80],
    [32, 55],
    [68, 55],
  ]
  home()
  $('#note').innerHTML = ''
  $('#dock').innerHTML = ''
  $('#side').innerHTML = ''
  $('#prompt').innerHTML =
    '<div class="bar">Pick a spot for ' + itemName(id) + ' ' + btn('Cancel', 'home', 'link') + '</div>'
  for (let [x, y] of spots)
    if (!s.decor.some((d) => d.x === x && d.y === y))
      $('.home').insertAdjacentHTML(
        'beforeend',
        btn('+', 'put:' + x + ':' + y, 'decor spot', `style="left:${x}%;top:${y}%"`)
      )
  actions.put = (x, y) => {
    if (old !== undefined) s.decor.splice(old, 1)
    else if (s.bag.includes(id)) s.bag.splice(s.bag.indexOf(id), 1)
    else return
    s.decor.push({ x: +x, y: +y, id })
    save()
    home()
    burst()
  }
}
function swap() {
  let offer = shuffle(
      collectibles.filter((id) => tierOf(id) <= 1),
      seeded(s.date + s.trades * 501)
    ).slice(0, 3),
    take = offer[0]
  function show() {
    modal(
      'Leave one, take one',
      '<div class="introduction">' +
        face(3) +
        '<p>Moss keeps the cache stocked. Choose one, then offer a different charm.</p></div><div class="grid">' +
        offer
          .map((id) =>
            btn(
              icon(id) + '<b>' + itemName(id) + '</b>' + badge(id),
              'take:' + id,
              'item ' + (take === id ? 'picked' : '')
            )
          )
          .join('') +
        '</div><h3>What will you leave?</h3>' +
        pile(
          ...[...new Set(s.bag)]
            .filter((id) => collectibles.includes(id) && id !== take)
            .map((id) => btn(icon(id) + ' ' + itemName(id), 'give:' + id))
        ) +
        '<small>Choose a different charm to complete the trade. Your collection book keeps the memory.</small>' +
        btn('Get another trinket', 'shop', 'link')
    )
  }
  actions.take = (n) => {
    take = +n
    show()
  }
  actions.give = (n) => {
    s.bag.splice(s.bag.indexOf(+n), 1)
    addItem(take)
    s.trades++
    finish(
      'swap',
      'You left something lovely and took home ' + itemName(take) + '. No empty boxes on your watch.',
      { action: 'bag', label: 'See my finds', points: 4 }
    )
  }
  show()
}
function album() {
  let page = Math.floor(s.album.length / 7),
    ch = page % 12
  const filled = s.album.length - page * 7
  modal(
    'Daily journal',
    `<div class="journal"><div class="leaf"><small>Volume ${1 + Math.floor(page / 12)} · Chapter ${
      ch + 1
    } of 12</small><h3>${chapters[ch]}</h3><p>${memories[ch]}</p></div><div class="leaf"><small>This chapter · ${filled} of 7 days</small><div class="stamps days">${range(
      7
    )
      .map((i) =>
        s.album[page * 7 + i]
          ? '<span class="day done">' + icon(images[s.album[page * 7 + i].task]) + '</span>'
          : '<span class="day">' + (i + 1) + '</span>'
      )
      .join('')}</div><span class="pinSpot" title="Chapter pin">pin</span></div></div>
 <small>Finish all three things on Jeff’s note to add today’s entry. Seven entries finish a chapter and earn its pin. Missed days don’t count against you.</small>` +
      pile(btn('Jeff’s note', 'tasks'), btn('Past chapters', 'chapters'), btn('Collection', 'collection')) +
      `<h3>Totals and records</h3><p>${s.album.length} journal entries · ${s.total} points earned · ${
        s.miles
      } trail miles · ${s.dateCount || 0} dates</p><div class="records">` +
      games
        .map((k) =>
          btn(
            names[k] +
              '<small>Lv. ' +
              skill(k) +
              ' · ' +
              (s.wins[k] || 0) +
              ' wins · Best ' +
              (s.best[k] || '—') +
              (k === 'foam' ? '/60' + (s.legacyFoam ? ' · Old scoring ' + s.legacyFoam : '') : '') +
              '</small>',
            k
          )
        )
        .join('') +
      '</div><small>Every three wins raises a game’s level, up to five.</small>'
  )
}
const crops = ['Strawberries', 'Twin flowers', 'Cookie tree']
const yields = ['3 snacks for Biscuit', '1 flower trinket', '1 cookie charm']
const cropIcons = [7, 10, 28]
function farm() {
  modal(
    'Grow & harvest',
    '<p>Plant a seed, water it once, then come back to harvest. Your plants keep growing while the game is closed.</p>' +
      '<div class="beds">' +
      s.garden.map((p, i) => btn('', 'plot:' + i + ':0', 'tile bed')).join('') +
      '</div>' +
      '<p class="greenTip">Want to grow faster? Each mini-game you win takes 30 minutes off <b>every watered plant</b>. You can also just wait. Nothing wilts.</p>' +
      pile(
        go('Pick a game', 'growGames'),
        btn('Biscuit · ' + s.food + ' snacks', 'care'),
        btn('Window garden', 'garden')
      )
  )
  updateTime()
}
function refreshPlants() {
  for (const b of $$('.sprouts .pot, .beds .bed')) {
    const i = +b.dataset.do.split(':')[1],
      p = s.garden[i],
      left = cropLeft(p),
      ready = left === 0
    const stage = !p ? 'empty' : p.type + '-' + (ready ? 'grown' : p.water ? 'growing' : 'dry')
    b.dataset.do = 'plot:' + i + ':' + Number(ready)
    const label = !p ? 'Plant a seed' : !p.water ? 'Water once' : ready ? 'Harvest' : 'Growing'
    if (b.dataset.stage !== stage) {
      b.dataset.stage = stage
      b.classList.toggle('picked', ready)
      if (b.classList.contains('pot')) {
        b.innerHTML = !p
          ? '+'
          : icon(cropIcons[p.type]) + '<b>' + (!p.water ? '💧' : ready ? '✓' : '') + '</b>'
        b.setAttribute('aria-label', (p ? crops[p.type] : 'Pot ' + (+i + 1)) + ' · ' + label)
      } else {
        b.innerHTML =
          (p ? icon(cropIcons[p.type]) : '<em>+</em>') +
          '<span><b>' +
          (p ? crops[p.type] : 'Empty pot ' + (i + 1)) +
          '</b><small>' +
          (p ? yields[p.type] : 'Choose what to grow') +
          '</small>' +
          (p?.water && !ready ? '<progress max="1"></progress>' : '') +
          '</span><strong>' +
          label +
          '</strong>'
        b.disabled = !!p?.water && !ready
      }
    }
    const bar = b.querySelector('progress')
    if (bar) {
      const sec = Math.ceil(left / 1000)
      bar.value = 1 - left / ((p.type + 1) * growStep)
      b.querySelector('strong').innerHTML =
        'Ready in<br>' + Math.floor(sec / 60) + 'm ' + String(sec % 60).padStart(2, '0') + 's'
    }
  }
}
actions.growGames = () =>
  modal(
    'Help your plants grow',
    '<p>Win any of these games to cut 30 minutes from each growing plant. Replays count too.</p>' +
      ['ride', 'foam', 'color', 'match', 'radar', 'echo']
        .map((k) => tile(images[k], names[k], 'Play for a 30-minute boost', k))
        .join('') +
      btn('Back to my pots', 'farm')
  )
function plot(i) {
  const p = s.garden[i]
  if (!p)
    return modal(
      'Plant a seed',
      '<p>Choose a crop for pot ' +
        (+i + 1) +
        '. Water it after planting to start the timer.</p>' +
        cropIcons
          .map((id, t) => tile(id, crops[t], 30 * (t + 1) + ' min · ' + yields[t], 'plant:' + i + ':' + t))
          .join('') +
        btn('Back to my pots', 'farm')
    )
  if (!p.water) {
    p.water = Date.now()
    save()
    fx('ripple')
    return farm()
  }
  if (cropLeft(p) > 0) return farm()
  const prize = p.type ? cropIcons[p.type] : null
  if (prize) addItem(prize)
  else s.food += 3
  s.garden[i] = null
  finish(
    'farm',
    prize ? 'You grew a ' + itemName(prize) + ' trinket!' : 'Three berry snacks for Biscuit. Nice growing!',
    { label: 'Back to my pots', action: 'farm', prize }
  )
}
Object.assign(actions, {
  bag,
  swap,
  album,
  shop,
  care,
  farm,
  plot,
  pet: () => pet(2),
  feed: () => {
    if (!s.food) return farm()
    s.food--
    pet(0)
  },
  plant: (i, t) => {
    s.garden[i] = { type: +t, turns: 0, water: 0 }
    save()
    farm()
  },
  chapters: () =>
    modal(
      'Our story',
      chapters
        .slice(0, 1 + Math.floor(s.album.length / 7))
        .map((t, i) => '<div class="msg"><b>' + t + '</b>' + memories[i] + '</div>')
        .join('') + btn('Back', 'album')
    ),
  collection: () =>
    modal(
      'Collection book',
      '<p>Every find stays here, even after a trade.</p><div class="grid">' +
        collectibles
          .concat(range(12).map((i) => i + 40))
          .map(
            (id) =>
              '<div class="item ' +
              (s.seen.includes(id) ? '' : 'missing') +
              '">' +
              itemIcon(id) +
              '<b>' +
              itemName(id) +
              '</b>' +
              badge(id) +
              '</div>'
          )
          .join('') +
        '</div>' +
        btn('Back', 'bag')
    ),
  decorate: () =>
    modal(
      'Decorate your room',
      '<p>Pick a trinket from your bag to display. Tap it in your room to move it.</p>' +
        s.decor
          .map((d, i) =>
            tile(collectibles.includes(d.id) ? d.id : 11, itemName(d.id), 'Move or put away', 'move:' + i)
          )
          .join('') +
        go('Pick from backpack', 'bag')
    ),
  place: (n) => (s.decor.length >= 10 ? actions.decorate() : position(+n)),
  move: (i) =>
    modal(
      itemName(s.decor[i].id),
      badge(s.decor[i].id) + pile(go('Move', 'relocate:' + i), btn('Put away', 'return:' + i))
    ),
  relocate: (i) => position(s.decor[i].id, +i),
  return: (i) => {
    s.bag.push(s.decor.splice(i, 1)[0].id)
    save()
    home()
  },
  theme: (n) => {
    let id = +n
    if (id && !s.owned.includes(id)) {
      if (s.balance < 50)
        return modal('Room lighting', '<p>Save up 50 points to change the light.</p>' + go('Play', 'map'))
      s.balance -= 50
      s.owned.push(id)
    }
    s.theme = id
    save()
    home()
  },
  click: () => {
    if (s.clicks.length === 4)
      return modal(
        'All four clickies!',
        jeff('You got every last one. Good girl. More appear tomorrow.') + go('Open my backpack', 'bag')
      )
    home()
    $('#note').innerHTML = ''
    $('#side').innerHTML = ''
    $('#dock').innerHTML = ''
    $('#prompt').innerHTML =
      '<div class="bar">Find four sparkling hearts · ' +
      s.clicks.length +
      '/4 ' +
      btn('Later', 'home', 'link') +
      '</div>'
    let spots = shuffle(
      [
        [26, 24],
        [54, 36],
        [80, 36],
        [73, 43],
        [19, 71],
        [7, 39],
        [37, 25],
        [11, 62],
        [90, 64],
        [80, 19],
        [56, 16],
        [32, 70],
        [26, 52],
        [69, 63],
      ],
      seeded(s.date)
    ).slice(0, 4)
    spots.forEach(([x, y], i) => {
      if (!s.clicks.includes(i))
        $('.home').insertAdjacentHTML(
          'beforeend',
          btn('♥', 'found:' + i, 'clicky', `aria-label="Clicky ${i + 1}" style="left:${x}%;top:${y}%"`)
        )
    })
  },
  found: (n) => {
    s.clicks.push(+n)
    save()
    if (s.clicks.length < 4) actions.click()
    else {
      finish('click', 'All four clickies! You spotted every last heart.', {
        action: 'bag',
        label: 'Look in my bag',
      })
    }
  },
  water: () =>
    meterGame(
      'water',
      'Fill the Stanley',
      'At the kitchen sink, stop the water in the green band. Leave room for ice!',
      1,
      () => finish('water', 'Water and ice, just how you like it. Good job looking after yourself.')
    ),
  brush: () => scrub(false),
  shoes: () => scrub(true),
})
function scrub(shoe) {
  let count = shoe ? 7 + skill('shoes') : 8,
    left = count
  modal(
    shoe ? 'Muddy work shoes' : 'Tooth brushies',
    jeff(
      shoe
        ? 'Those tennis shoes have seen the whole preserve. Scrub off every spot.'
        : 'Get the sparkles all the way to the back!',
      shoe
        ? 'Mud on your work shoes again, puppy? Scrub every spot for me.'
        : 'All the way to the back, pet.',
      shoe
        ? 'Playing in the dirt again, piggy girl? Scrub those spots for me.'
        : 'All the way to the back. You know this one.'
    ) +
      '<div class="scrub">' +
      (shoe
        ? icon(12)
        : '<div class="teeth">' +
          range(8)
            .map(() => '<b></b>')
            .join('') +
          '</div>') +
      shuffle(
        shoe
          ? [
              [26, 60],
              [17, 75],
              [40, 66],
              [51, 50],
              [56, 76],
              [69, 62],
              [73, 31],
              [84, 49],
              [79, 72],
              [37, 49],
              [60, 30],
              [46, 80],
            ]
          : range(8).map((i) => [16 + (i % 4) * 22, i < 4 ? 31 : 68])
      )
        .slice(0, count)
        .map(([x, y], i) =>
          btn(
            shoe ? '' : '✦',
            'spot',
            shoe ? 'dirt' : 'foam',
            `style="left:${x}%;top:${y}%" aria-label="Scrub ${i + 1}"`
          )
        )
        .join('') +
      '</div><p id="remain">Rub or tap each spot · ' +
      left +
      ' left</p>'
  )
  const scrub = $('.scrub')
  function clean(el) {
    if (!el?.matches('.dirt,.foam') || !scrub.contains(el)) return
    el.remove()
    chime()
    $('#remain').textContent = --left + ' left'
    if (!left) {
      if (shoe) s.dirty = false
      finish(
        shoe ? 'shoes' : 'brush',
        shoe
          ? 'All clean. Ready for work, or one more walk.'
          : 'Look at that smile. I’ve got your sweatshirt ready.',
        shoe ? { score: count * 10 } : { label: 'Tuck me in', action: 'crate' }
      )
    }
  }
  actions.spot = () => {}
  scrub.onclick = (e) => clean(e.target)
  scrub.onpointermove = (e) => {
    if (e.buttons) clean(document.elementFromPoint(e.clientX, e.clientY))
  }
}
function meterGame(k, title, desc, rounds, done) {
  let hits = 0,
    score = 0,
    level = skill(k),
    pos = 0,
    goal,
    frame,
    t0 = performance.now(),
    size = 17 - level * 1.6
  modal(
    title,
    '<p>' +
      desc +
      '</p>' +
      (k === 'water' ? tumbler(true) : '') +
      '<div id="meterinfo"></div><div class="track"><div class="goal"></div><i></i></div>' +
      go('Stop!', 'stopMeter') +
      '<p id="tip">Aim for the green band.</p>'
  )
  const liquid = $('.liquid')
  function markCup() {
    if (!liquid) return
    const band = $('.waterBand')
    band.setAttribute('y', 132 - (goal + size) * 0.8)
    band.setAttribute('height', size * 1.6)
  }
  function target() {
    goal = liquid ? 60 + random(19) : 16 + random(69)
    markCup()
    $('.goal').style.cssText = 'left:' + (goal - size) + '%;width:' + size * 2 + '%'
    $('#meterinfo').textContent = liquid ? '' : hits + 1 + ' / ' + rounds
  }
  function tick(t) {
    pos = 50 - 48 * Math.cos((t - t0) * (0.002 + level * 0.00032))
    if (liquid) liquid.setAttribute('transform', 'translate(0 ' + (132 - pos * 0.8) + ')')
    $('.track i').style.left = pos + '%'
    frame = requestAnimationFrame(tick)
  }
  target()
  tick(t0)
  cleanup = () => cancelAnimationFrame(frame)
  actions.stopMeter = () => {
    let diff = Math.abs(pos - goal)
    if (diff <= size) {
      score += 100 - Math.floor(diff * 3)
      hits++
      chime(true)
      if (hits === rounds) return done(score)
      target()
      $('#tip').textContent = 'Nice! Next one.'
    } else {
      $('#tip').textContent = 'A little ' + (pos < goal ? 'left' : 'right') + ' of the line. Try again.'
      size = Math.min(22, size + 1)
      markCup()
      $('.goal').style.cssText = 'left:' + (goal - size) + '%;width:' + size * 2 + '%'
    }
  }
}
function stretch() {
  let sequence = [],
    index = 0,
    round = 0,
    err = 0,
    level = skill('stretch'),
    wait
  const labels = ['Reach', 'Butterfly', 'Twist', 'Fold'],
    poses = ['↑', '↔', '↻', '↓']
  modal(
    'Morning stretchies',
    jeff(
      'Two mats, side by side. Watch Biscuit, then repeat her moves with the buttons.',
      'On your mat, pet. Watch the moves, then follow my lead.',
      'On the mat, dumb girl. Let me pick the moves. Copy them back to me.'
    ) +
      '<div class="yoga">' +
      actor() +
      '</div><p id="cue"></p><div class="poses">' +
      labels.map((t, i) => btn('<b>' + poses[i] + '</b>' + t, 'pose:' + i, 'pill')).join('') +
      '</div>' +
      pile(btn('Show me again', 'replay', 'link'), btn('I did my own yoga', 'real', 'link'))
  )
  let buttons = $$('.poses button')
  function light(n) {
    buttons.forEach((b, i) => b.classList.toggle('lit', i === n))
    $('.yoga').dataset.stretch = n
    if (n < 4) chime()
  }
  function play() {
    clearTimeout(wait)
    buttons.forEach((b) => (b.disabled = true))
    let i = 0
    index = 0
    $('#cue').textContent = 'Watch · round ' + (round + 1) + ' of 3'
    function step() {
      if (i === sequence.length) {
        buttons.forEach((b) => (b.disabled = false))
        $('#cue').textContent = 'Your turn · ' + sequence.length + ' moves'
        return
      }
      light(sequence[i++])
      wait = setTimeout(() => {
        light(4)
        wait = setTimeout(step, 230)
      }, 630 - level * 40)
    }
    wait = setTimeout(step, 450)
  }
  cleanup = () => clearTimeout(wait)
  actions.replay = () => {
    light(4)
    play()
  }
  actions.real = () => finish('stretch', 'You made time for your own stretchies. I’m proud of you.')
  actions.pose = (n) => {
    clearTimeout(wait)
    light(+n)
    wait = setTimeout(() => light(4), 320)
    if (+n !== sequence[index]) {
      err++
      $('#cue').textContent = 'Try ' + labels[sequence[index]] + ' next ♡'
      return
    }
    index++
    $('#cue').textContent = index + ' / ' + sequence.length
    if (index === sequence.length) {
      if (++round === 3)
        return finish('stretch', 'You matched every move. I loved doing stretchies with you.', {
          score: Math.max(25, 300 + level * 20 - err * 10),
          pet: 'My obedient pet. All three rounds beside me.',
          mean: 'A head full of fluff and you still followed every move. Good girl.',
        })
      beatBreak('Round ' + round + ' complete!')
      sequence.push(random(4))
      light(4)
      play()
    }
  }
  sequence = range(2 + Math.floor(level / 2)).map(() => random(4))
  play()
}
actions.stretch = stretch

// The squat handle, warm metal and pink straw match the cup beside the laptop.
function tumbler(meter = false) {
  const key = meter ? 'fill' : 'cup'
  return `<svg viewBox="0 0 132 148" class="tumbler ${meter ? 'filling' : 'icon'}" aria-hidden="true">
  <defs>
    <linearGradient id="${key}Steel">
      <stop stop-color="#975b40"/><stop offset=".16" stop-color="#e6b592"/><stop offset=".45" stop-color="#fff1d7"/><stop offset=".73" stop-color="#e4bba3"/><stop offset="1" stop-color="#a26a4a"/>
    </linearGradient>
    <clipPath id="${key}Inside"><path d="M28 45H95L87 130Q62 138 36 130Z"/></clipPath>
  </defs>
  <g stroke="#84452e" stroke-width="3" stroke-linejoin="round">
    <path d="M93 55Q131 48 118 78L95 113H83L86 100L108 71Q111 63 94 66Z" fill="#ffdab5"/>
    <path d="M21 37L30 133Q30 144 91 136L101 37Z" fill="url(#${key}Steel)"/>
    <ellipse cx="61" cy="37" rx="40" ry="8" fill="#fce9cd"/>
    <ellipse cx="61" cy="37" rx="30" ry="4" fill="#ae7763" stroke-width="1.5"/>
    <path d="M64 38L66 7Q70 4 74 7L72 38Z" fill="#e88495" stroke-width="2"/>
    <path d="M23 46Q58 56 99 46" fill="none" stroke-width="1.5"/>
  </g>
  ${
    meter
      ? `<g clip-path="url(#fillInside)">
      <rect x="27" y="50" width="72" height="86" fill="#fff2df"/>
      <g class="liquid"><path fill="#76cde0" d="M25 0Q40 -4 60 0T100 0V95H25Z"/><path d="M25 0Q40 -4 60 0T100 0" fill="none" stroke="#fcffff" stroke-width="3"/>
      <g fill="#dcffff"><circle cx="48" cy="11" r="3"/><circle cx="75" cy="18" r="4"/><circle cx="54" cy="38" r="2"/></g></g>
      <rect class="waterBand" x="24" width="75" fill="#6ec25c66" stroke="#388245" stroke-width="2" stroke-dasharray="5 2"/>
    </g>`
      : `<path d="M60 100C14 73 54 58 60 75C78 55 100 79 60 100" fill="#fa9a97" stroke="#b55948" stroke-width="2"/>`
  }
  <path d="M31 54L37 118" stroke="#ffffff88" stroke-linecap="round" stroke-width="4"/></svg>`
}
