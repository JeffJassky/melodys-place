'use strict'

// Keep the room mounted so leaving a lesson restores the same view and scroll position.
function foreground(id, classes, title, markup) {
  closePanel()
  $('#goodbye')?.classList.remove('show')
  const layer = document.createElement('section')
  layer.id = id
  layer.className = classes
  layer.setAttribute('aria-label', title)
  layer.innerHTML = markup
  const behind = $$('#game > :not(#fx):not([inert])')
  const previous = document.activeElement
  behind.forEach((el) => (el.inert = true))
  $('#game').append(layer)
  function escape(e) {
    if (e.key === 'Escape') {
      e.preventDefault()
      if (id === 'welcome') actions.tourDone()
      else closePanel()
    }
  }
  document.addEventListener('keydown', escape)
  cleanup = () => {
    document.removeEventListener('keydown', escape)
    layer.onExit?.()
    layer.remove()
    behind.forEach((el) => (el.inert = false))
    if (previous?.isConnected) previous.focus({ preventScroll: true })
  }
  return layer
}
function ritual(scene, title, markup, hint) {
  const layer = foreground(
    'lesson',
    'ritual ' + scene,
    title,
    '<header>' +
      btn('‹ Back', 'close', 'pill') +
      '<div><h2>' +
      title +
      '</h2><span>' +
      hint +
      '</span></div>' +
      (tone ? btn('Pause', 'soft', 'pill') : '') +
      '</header>' +
      markup
  )
  layer.querySelector('button').focus({ preventScroll: true })
  return layer
}

const tourStops = [
  [
    '.pet.player',
    'Hi, Melody! You’re Biscuit.',
    'You’re the calf in the pink bow. Tap the floor to walk, double-tap to run, or tap Biscuit for snacks and cuddles.',
    'Try a jump',
  ],
  [
    '#trip .journeyCount',
    'A note from Jeff',
    'Tap here to see today’s three little goals. Do them in any order. Finish all three for 25 extra Good Girl Points and a journal entry.',
    'Find the bathroom',
  ],
  [
    '#side [data-do="bath"]',
    'Get ready with Biscuit',
    'Brush teeth at the sink, wash hair in the tub and comb those curls by the mirror. You start in Sweet mode. Play style lets you change how Jeff talks to you.',
    'Where can we go?',
  ],
  [
    '#dock [data-do="map"]',
    'Take a little outing',
    'Start with the window garden or Jeff’s place. Tap objects to play. A lock tells you how to open a place. The clock shows when the shops are open.',
    'What can I collect?',
  ],
  [
    '#dock [data-do="bag"]',
    'A pocketful of treasures',
    'Wins earn points and sometimes trinkets. Open your backpack to decorate your room. Pip will buy your extras when his shop opens.',
    'Find the journal',
  ],
  [
    '#side [data-do="album"]',
    'A day worth keeping',
    'Seven journal entries earn a pin. Outing games earn magnets for the kitchen fridge. Ready for your first little goal?',
    'Open Jeff’s note',
  ],
]
actions.tour = (step = 0) => {
  if (room !== 'home' || !+step) home()
  const i = +step,
    last = i === tourStops.length - 1
  const [selector, heading, text, next] = tourStops[i]
  const layer = foreground(
    'welcome',
    '',
    'Welcome tour',
    `<div class="tourSpot"></div>
    <article aria-live="polite"><div class="tourBand"><b>MELODY’S PLACE　♡　${i + 1} / ${
      tourStops.length
    }</b>${btn(last ? 'Finish' : 'Skip tour', 'tourDone', 'link')}</div>
    <h2>${heading}</h2><p>${text}</p><footer>${i ? btn('‹ Back', 'tour:' + (i - 1), 'link') : ''}
    ${go(next, last ? 'tourDone:tasks' : 'tour:' + (i + 1))}</footer></article>`
  )
  const box = layer.querySelector('article')
  const spot = layer.querySelector('.tourSpot')
  const target = $(selector)
  function place() {
    const rect = target.getBoundingClientRect()
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2
    spot.style.cssText = `left:${rect.x - 7}px;top:${rect.y - 7}px;width:${rect.width + 14}px;height:${
      rect.height + 14
    }px`
    box.style.left = Math.max(10, Math.min(innerWidth - box.offsetWidth - 10, x - box.offsetWidth / 2)) + 'px'
    if (rect.top > box.offsetHeight + 30)
      box.style.top = Math.max(12, rect.top - box.offsetHeight - 24) + 'px'
    else if (innerHeight - rect.bottom > box.offsetHeight + 30) box.style.top = rect.bottom + 22 + 'px'
    else if (innerWidth < 500) {
      box.style.top = (y > innerHeight / 2 ? 9 : innerHeight - box.offsetHeight - 9) + 'px'
    } else {
      box.style.left = (x < innerWidth / 2 ? innerWidth - box.offsetWidth - 12 : 12) + 'px'
      box.style.top =
        Math.max(10, Math.min(innerHeight - box.offsetHeight - 10, y - box.offsetHeight / 2)) + 'px'
    }
  }
  const observer = new ResizeObserver(place)
  observer.observe(box)
  observer.observe(target)
  window.addEventListener('resize', place)
  layer.onExit = () => {
    observer.disconnect()
    window.removeEventListener('resize', place)
  }
  place()
  const advance = box.querySelector('.primary')
  advance.focus({ preventScroll: true })
  spot.onclick = () => advance.click()
  if (!i)
    advance.onclick = (e) => {
      e.stopPropagation()
      advance.disabled = true
      $('.scene').trick('jump')
      const wait = setTimeout(() => actions.tour(1), 780)
      const exit = layer.onExit
      layer.onExit = () => {
        clearTimeout(wait)
        exit()
      }
    }
}
actions.tourDone = (next) => {
  s.introduced = true
  save()
  closePanel()
  if (next) run(next)
}

const stations = [
  ['comb', 'Hair brushies', 20, 26, 19, 29],
  ['brush', 'Tooth brushies', 20, 53, 29, 21],
  ['potty', 'Potty', 45.5, 54, 13, 27],
  ['wash', 'Wash hair', 65, 36, 14, 29],
  ['shoes', 'Scrub shoes', 78, 61, 30, 20],
]
actions.bath = () => {
  screen(
    'bath',
    stations
      .map(([id, label, x, y, w, h]) =>
        btn(label, id, 'station', `style="left:${x}%;top:${y}%;--area:${w}cqw;--span:${h}cqh"`)
      )
      .join(''),
    '<div class="jumps">' + stations.map(([id, label]) => btn(label, id)).join('') + '</div>'
  )
  cast()
}

// Only Biscuit’s care level is saved. Replies and timers stay in this session.
function pottyReply(answer) {
  const waiting = answer === 'wait'
  const minutes = Math.ceil((pottyUntil - Date.now()) / 60000)
  const line = waiting
    ? 'In ' + minutes + (minutes === 1 ? ' minute' : ' minutes') + ', sweetheart. Watch for my nod.'
    : answer === 'no'
    ? 'No, not this turn, my cheeky girl. You can ask me again or call a pause.'
    : tone === 1
    ? 'Thanks for telling me, pet. I’ll be right here.'
    : 'Yes, you may. I like how you asked, good girl.'
  modal(
    'From Jeff',
    pottyMeter() + jeff(line) +
      (waiting ? '<h3 id="pottyClock"></h3>' : '') +
      (waiting
        ? go('Play while I wait', 'close')
        : answer === 'no'
        ? go('Ask again', 'ask:please')
        : go('Use the potty', 'usePotty')) +
      '<small>Only Biscuit is playing. Always go when you need to.</small>'
  )
  if (waiting) {
    function tick() {
      const seconds = Math.ceil((pottyUntil - Date.now()) / 1000)
      if (seconds <= 0) {
        pottyUntil = 0
        chime()
        return pottyReply('yes')
      }
      $('#pottyClock').textContent =
        Math.floor(seconds / 60) + 'm ' + String(seconds % 60).padStart(2, '0') + 's'
    }
    const timer = setInterval(tick, 250)
    cleanup = () => clearInterval(timer)
    tick()
  }
}
actions.potty = () => {
  if (tone === 2 && pottyUntil) return pottyReply('wait')
  if (!tone)
    return modal('Potty break', pottyMeter() + go('Use the potty', 'usePotty'))
  modal(
    'Potty break',
    pottyMeter() + jeff('', 'Tell me when you’re going, pet.', 'What do we say first, dumb girl?') +
      (tone === 1
        ? go('Tell Jeff · I’m going potty', 'ask:tell')
        : go('Can your dumb girl use the potty?', 'ask:please')) +
      '<small>In-game dialogue only. Nothing is sent. Go whenever you need to.</small>'
  )
}
actions.ask = () => {
  if (tone === 2 && pottyUntil) return pottyReply('wait')
  if (tone !== 2) return pottyReply('yes')
  const answer = ['yes', 'yes', 'yes', 'no', 'wait', 'wait'][random(6)]
  if (answer === 'wait') pottyUntil = Date.now() + (random(3) + 1) * 60000
  pottyReply(answer)
}
actions.usePotty = () => {
  if (!panel.open || !panel.querySelector('[data-do="usePotty"]')) return
  pottyUntil = 0
  s.need[3] = 100
  save()
  closePanel()
  fx('ripple')
  toast('Biscuit’s all comfy ♡ Potty 100 / 100')
  $('.scene').trick('jump')
}

actions.wash = () => groom(true)
actions.comb = () => groom(false)
function groom(wash) {
  const stage = ritual(
    'salon ' + (wash ? 'washing' : 'brushing'),
    wash ? 'Wash Biscuit’s hair' : 'Hair brushies',
    '<div class="mane"><i class="coat"></i>' +
      (wash ? '<div class="tubEdge"><i></i><i></i><i></i><i></i><i></i></div>' : '') +
      '<div class="locks"></div></div>' +
      '<div class="groomGuide"><strong id="stepText" aria-live="polite"></strong><progress></progress></div>',
    wash ? 'Rub the bubbles, then rinse away the suds.' : 'Follow each arrow from root to tip.'
  )
  const locks = stage.querySelector('.locks'),
    bar = stage.querySelector('progress')
  const spots = shuffle(
    wash
      ? [
          [24, 28],
          [43, 20],
          [62, 22],
          [77, 34],
          [40, 39],
          [58, 41],
        ]
      : [
          [36, 16, -13, 26],
          [51, 14, -2, 28],
          [64, 20, 14, 23],
          [33, 33, -19, 18],
          [59, 30, 8, 17],
        ]
  )
  let phase = 0,
    count = 0,
    errors = 0,
    timer,
    drag = null
  const total = wash ? spots.length * 2 : spots.length
  bar.max = total
  stage.onExit = () => clearTimeout(timer)
  function guide(text) {
    bar.value = count
    $('#stepText').textContent = text + ' · ' + count + ' / ' + total
  }
  function advance() {
    count++
    if (count === total) {
      stage.classList.add('gleam')
      guide(wash ? 'Squeaky clean!' : 'Every curl in place!')
      fx('ripple')
      timer = setTimeout(
        () =>
          finish(
            wash ? 'wash' : 'comb',
            wash
              ? 'That bow smells like strawberries again.'
              : 'Soft all the way to the tips. Look at that shine!',
            {
              score: Math.max(10, total * 10 - errors * 2),
              ...(wash ? { action: 'comb', label: 'Brush her hair' } : {}),
            }
          ),
        900
      )
    } else if (wash && count === spots.length) {
      phase = 1
      stage.classList.add('rinse')
      fx('ripple')
      lather()
    } else if (!wash) brushLock()
    else guide(phase ? 'Rinse the drops' : 'Rub or tap the bubbles')
  }
  function lather() {
    guide(phase ? 'Rinse the drops' : 'Rub or tap the bubbles')
    locks.innerHTML = spots
      .map(
        ([x, y], i) =>
          `<button class="suds" aria-label="${phase ? 'Rinse' : 'Lather'} lock ${
            i + 1
          }" style="left:${x}%;top:${y}%">${phase ? '💧' : '✦'}</button>`
      )
      .join('')
  }
  function rub(el) {
    if (!el?.matches('button.suds') || !locks.contains(el)) return
    el.disabled = true
    el.className = phase ? 'washed' : 'soapy'
    el.textContent = ''
    fx(phase ? 'drop' : 'click')
    advance()
  }
  if (wash) {
    lather()
    locks.onclick = (e) => {
      if (!e.detail) rub(e.target)
    }
    locks.onpointerdown = (e) => {
      if (e.isPrimary) rub(e.target)
    }
    locks.onpointermove = (e) => {
      if (e.buttons && e.isPrimary) rub(document.elementFromPoint(e.clientX, e.clientY))
    }
    return
  }
  function brushLock() {
    const [x, y, dx, dy] = spots[count]
    guide('Swipe down the curl or tap both ends')
    locks.innerHTML = `<div class="strand" style="left:${x}%;top:${y}%;height:${Math.hypot(
      dx,
      dy
    )}%;rotate:${Math.atan2(-dx, dy)}rad">
      <button class="root" aria-label="Start brushing">↓</button><button class="tip" aria-label="Brush to tip">★</button></div>`
    const root = locks.querySelector('.root'),
      tip = locks.querySelector('.tip')
    function start() {
      root.classList.add('active')
      guide('Follow the arrow to the star')
    }
    function end() {
      if (!root.isConnected) return
      if (!root.classList.contains('active')) {
        guide('Start at the arrow')
        return
      }
      drag = null
      chime()
      locks.parentNode.insertAdjacentHTML(
        'beforeend',
        `<i class="shine" style="left:${x + dx}%;top:${y + dy}%">✦</i>`
      )
      locks.innerHTML = ''
      advance()
    }
    root.onclick = start
    tip.onclick = end
    root.onpointerdown = (e) => {
      root.setPointerCapture(e.pointerId)
      start()
      drag = e.pointerId
    }
    root.onpointermove = (e) => {
      if (drag !== e.pointerId) return
      const box = tip.getBoundingClientRect()
      const distance = Math.hypot(e.clientX - box.x - box.width / 2, e.clientY - box.y - box.height / 2)
      if (distance < box.width * 0.57) end()
    }
    root.onpointerup = (e) => {
      if (
        drag === e.pointerId &&
        Math.hypot(e.offsetX - root.offsetWidth / 2, e.offsetY - root.offsetHeight / 2) > root.offsetWidth
      ) {
        errors++
        guide('A little closer to the star')
      }
      drag = null
    }
    root.onpointercancel = () => (drag = null)
  }
  brushLock()
}
if (!s.introduced) actions.tour()
