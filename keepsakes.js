'use strict'

// A layout saves only a permutation of these 30 permanent slots. Ownership always
// comes from the original win history, including pre-garden saves.
const magnetKeys = charmKeys.filter((key) => key !== 'journal')
const magnetPlace = (key) => (key.startsWith('place-') ? key.slice(6) : placeFor(key))
const hasMagnet = (key) => {
  if (!key.startsWith('place-')) return stamped(key)
  const id = magnetPlace(key)
  return stamps(id) === atlas[id][3].length
}
const magnetName = (key) => {
  const [name, , , gamesHere] = atlas[magnetPlace(key)]
  return gamesHere.find(([k]) => k === key)?.[1] || name + ' keepsake'
}
const magnetOrder = () => s.magnetOrder || range(magnetKeys.length)
const tilt = (i) => 'rotate:' + [-8, 5, -3, 8, -6, 3, 5, -9, 7, -4, 6, -5, -2][i % 13] + 'deg'
function kitchenMagnets() {
  return magnetOrder()
    .map((n, i) =>
      hasMagnet(magnetKeys[n])
        ? `<span style="grid-area:${1 + Math.floor(i / 6)}/${1 + (i % 6)};${tilt(n)}">${enamel(
            magnetKeys[n]
          )}</span>`
        : ''
    )
    .join('')
}

function gallery(title, kind, html) {
  const view = foreground(
    'keepsakes',
    'keepsakes ' + kind,
    title,
    `<div class="painting">${html}</div>` + btn('‹ Back', 'close', 'back exitView')
  )
  view.querySelector('.exitView').focus({ preventScroll: true })
  return view
}

// A fridge link always opens the named outing, even for games also playable at home.
actions.magnetGame = (key) => {
  const id = magnetPlace(key)
  if (room !== id) {
    run(id)
    if (room !== id) return
  }
  run(key)
}
actions.icebox = () => {
  if (room !== 'kitchen') kitchen()
  freezer()
}

actions.passport = (preferred) => {
  const local = atlas[room]?.[3].map(([k]) => k) || []
  let selected = magnetKeys.includes(preferred)
    ? preferred
    : local.find((k) => !hasMagnet(k)) || local[0] || magnetKeys.find(hasMagnet) || 'duet'
  let moving = false
  const trophies = locations.filter((id) => hasMagnet('place-' + id)).length
  const view = gallery(
    'Fridge magnets',
    'fridgeView',
    `
    <div class="fridgeTitle"><h2>Fridge magnets</h2><b>${stampCount()} / ${stampTotal} games　·　${trophies} / ${
      locations.length
    } sets</b></div>
    <div class="fridgeDoor" role="group" aria-label="Magnet collection"></div>
    <aside class="magnetNote" aria-live="polite"></aside>
    <div class="fridgeLinks">${
      btn(room === 'kitchen' ? 'Freezer' : 'Kitchen freezer', 'icebox', 'back') +
      btn('Daily journal', 'album', 'back')
    }</div>`
  )
  const door = view.querySelector('.fridgeDoor')
  const note = view.querySelector('.magnetNote')
  function layout() {
    door.innerHTML = magnetOrder()
      .map((n) => {
        const key = magnetKeys[n],
          got = hasMagnet(key)
        return `<button class="magnet ${got ? 'earned' : 'missingMagnet'}" data-magnet="${key}" style="${tilt(
          n
        )}" aria-label="${magnetName(key)} · ${got ? 'collected' : 'to collect'}" title="${magnetName(
          key
        )}">${enamel(key)}</button>`
      })
      .join('')
    const miniature = $('.kitchen .doorMagnets')
    if (miniature) miniature.innerHTML = kitchenMagnets()
  }
  function describe() {
    const id = magnetPlace(selected)
    const [place, , , list] = atlas[id]
    const got = hasMagnet(selected),
      set = selected.startsWith('place-')
    const unlocked = isOpen(id),
      closed = unlocked && !inHours(id) && room !== id
    const title = set ? place : magnetName(selected)
    const next = list.find(([k]) => !stamped(k))
    const instructions = !unlocked
      ? locks[id].goal
      : closed
      ? hours[id].label || hoursLabel(id)
      : set
      ? got
        ? 'Set complete! You earned 30 bonus points.'
        : 'Win every game here for this keepsake and 30 bonus points.'
      : got
      ? 'On your fridge! Drag to swap spots or choose Move.'
      : 'Tap any magnet to preview it. Win its game to keep it.'
    const target = !unlocked || closed ? id : set ? next?.[0] || id : selected
    const action = target === id ? id : 'magnetGame:' + target
    const visit = !unlocked
      ? 'How to unlock'
      : closed
      ? 'See opening hours'
      : target === id
      ? 'Visit ' + place
      : set
      ? (room === id ? '' : 'Go play · ') + magnetName(target) + ' ›'
      : room === id
      ? got
        ? 'Play again'
        : 'Play now'
      : 'Play at ' + place + ' ›'
    for (const b of door.children) {
      b.setAttribute('aria-pressed', String(b.dataset.magnet === selected))
      b.classList.toggle('related', magnetPlace(b.dataset.magnet) === id)
    }
    door.classList.toggle('rearrange', moving)
    note.innerHTML = `<div class="sample">${enamel(selected)}</div>
      <div class="magnetText"><small>${set ? 'Place keepsake' : place} · ${stamps(id)}/${list.length}</small>
      <h2>${title}</h2>
      <div class="setLine">${[...list.map(([k]) => k), 'place-' + id]
        .map(
          (key) =>
            `<button class="${
              hasMagnet(key) ? 'found' : ''
            }" data-pick="${key}" aria-label="Inspect ${magnetName(key)}" aria-pressed="${
              key === selected
            }">${enamel(key)}</button>`
        )
        .join('')}</div>
      <p>${
        moving ? 'Tap another spot on the door to swap.' : (closed ? 'Closed now · ' : '') + instructions
      }</p></div>
      <div class="noteActions">${moving ? '' : go(visit, action)}${
      got ? '<button class="link" data-move-magnet>' + (moving ? 'Cancel' : 'Move') + '</button>' : ''
    }</div>`
  }
  function select(key) {
    selected = key
    moving = false
    describe()
    fx('page')
  }
  note.onclick = (e) => {
    const b = e.target.closest('[data-pick]')
    if (b) select(b.dataset.pick)
    if (e.target.closest('[data-move-magnet]')) {
      moving = !moving
      describe()
      door.querySelector('[aria-pressed=true]').focus({ preventScroll: true })
    }
  }
  function swapTo(key, dest) {
    if (dest !== key && hasMagnet(key)) {
      const order = magnetOrder().slice()
      const from = order.indexOf(magnetKeys.indexOf(key))
      const to = order.indexOf(magnetKeys.indexOf(dest))
      ;[order[from], order[to]] = [order[to], order[from]]
      s.magnetOrder = order
      save()
      layout()
      chime()
    }
    select(key)
    door.querySelector('[aria-pressed=true]').focus({ preventScroll: true })
  }
  let drag = null
  door.onclick = (e) => {
    const key = e.target.closest('.magnet')?.dataset.magnet
    if (!key) return
    if (moving) swapTo(selected, key)
    else select(key)
  }
  door.onpointerdown = (e) => {
    const el = e.target.closest('.earned')
    if (!el || moving || !e.isPrimary || e.button !== 0) return
    drag = { el, id: e.pointerId, x: e.clientX, y: e.clientY }
    el.setPointerCapture(e.pointerId)
  }
  door.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y
    if (!drag.active && Math.hypot(x, y) < 7) return
    drag.active = true
    drag.el.classList.add('lifted')
    drag.el.style.translate = `${x}px ${y}px`
    const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.magnet')
    door.querySelector('.dropHere')?.classList.remove('dropHere')
    over?.classList.add('dropHere')
  }
  function release(e) {
    if (drag?.id !== e.pointerId) return
    const { el, active } = drag
    drag = null
    if (!active) return
    const over = door.querySelector('.dropHere')
    over?.classList.remove('dropHere')
    el.classList.remove('lifted')
    el.style.translate = ''
    if (over && e.type === 'pointerup') swapTo(el.dataset.magnet, over.dataset.magnet)
  }
  door.onpointerup = door.onpointercancel = door.onlostpointercapture = release
  view.refreshHours = describe
  layout()
  describe()
}

// Chapters are projected onto fixed pages. Statistics stay in their own index.
actions.album = (which) => {
  const latest = Math.floor(s.album.length / 7)
  const page = which == null ? latest : clamp(+which, 0, latest)
  const ch = page % 12,
    entries = s.album.slice(page * 7, page * 7 + 7),
    full = entries.length === 7
  const caption = full
    ? 'Chapter pin earned'
    : 'Finish Jeff’s note to add a sticker. Collect seven for the chapter pin.'
  const view = gallery(
    'Daily journal',
    'journalView',
    `<div class="journal">
    <section class="memoryLeaf">
      <small>Volume ${Math.floor(page / 12) + 1}　·　Chapter ${ch + 1}</small>
      <h2>${chapters[ch]}</h2>
      <div class="chapterArt" aria-hidden="true">${itemIcon(40 + ch)}</div>
      <p>${memories[ch]}</p>
      <div class="signature">♡ Jeff</div>
    </section>
    <section class="stickerLeaf">
      <small>Daily journal</small><h2>${entries.length} of 7 days</h2>
      <div class="days">${range(7)
        .map((i) => {
          const entry = entries[i]
          if (!entry) return `<span class="day">${i + 1}</span>`
          return `<button class="day done" data-entry="${i}" aria-label="Day ${i + 1} · ${
            names[entry.task]
          }" style="${tilt(i)}">${enamel(entry.task) || icon(images[entry.task])}</button>`
        })
        .join('')}<span class="pinSpot ${full ? 'pinned' : ''}" aria-label="Chapter pin">${
      full ? itemIcon(40 + ch) : '♡'
    }</span></div>
      <p aria-live="polite" class="dayDetail">${caption}</p>
      <div class="journalActions">${
        go('Jeff’s note', 'tasks') + btn('Records', 'records:' + page, 'pill')
      }</div>
    </section>
    <div class="pageLinks">${page ? btn('‹ Previous', 'album:' + (page - 1), 'back') : ''}${
      page < latest ? btn('Next ›', 'album:' + (page + 1), 'back', 'data-direction="next"') : ''
    }</div>
    <div class="bookLinks">${
      btn('Chapters', 'chapters:' + page, 'back') +
      btn('Collection', 'collection', 'back') +
      btn('Magnets', 'passport', 'back')
    }</div>
  </div>`
  )
  const detail = view.querySelector('.dayDetail')
  for (const b of view.querySelectorAll('.day.done')) {
    b.onclick = () => {
      const entry = entries[b.dataset.entry]
      const date = new Date(entry.day * 86400000).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      })
      detail.textContent = date + ' · ' + names[entry.task]
      for (const day of view.querySelectorAll('.day.done'))
        day.setAttribute('aria-pressed', String(day === b))
      fx('page')
    }
  }
}

// The contents and score pages use the same spread, with bounded rows on each leaf.
function indexSpread(page, kind, number) {
  const scores = kind === 'records'
  const latest = Math.floor(s.album.length / 7)
  const size = scores ? 10 : 12
  const count = scores ? games.length : latest + 1
  const last = Math.floor((count - 1) / size)
  const spread = clamp(number == null ? (scores ? 0 : Math.floor(page / 12)) : +number, 0, last)
  const start = spread * size
  const previous = spread ? btn('‹ Previous', kind + ':' + page + ':' + (spread - 1), 'back') : ''
  const next =
    spread < last
      ? btn('Next ›', kind + ':' + page + ':' + (spread + 1), 'back', 'data-direction="next"')
      : ''
  const heading = scores ? 'Game records' : 'Chapters'
  function row(i) {
    if (!scores) {
      const ch = i % 12
      return btn(
        itemIcon(40 + ch) +
          '<span>' +
          chapters[ch] +
          '</span><b>' +
          Math.min(7, s.album.length - i * 7) +
          '/7</b>',
        'album:' + i,
        'indexRow'
      )
    }
    const k = games[i]
    const best =
      (s.best[k] || '—') + (k === 'foam' ? '/60' + (s.legacyFoam ? ' · Old ' + s.legacyFoam : '') : '')
    const destination = homeOf(k)
    return btn(
      (enamel(k) || icon(images[k])) +
        '<span>' +
        mark(destination) +
        names[k] +
        '<small>Lv. ' +
        skill(k) +
        ' · ' +
        (s.wins[k] || 0) +
        ' wins · Best ' +
        best +
        '</small></span><b>›</b>',
      k,
      'indexRow',
      'title="' + tripLabel(k).replace(/<[^>]*>/g, '') + '"'
    )
  }
  const rows = range(Math.min(size, count - start)).map((i) => row(start + i))
  const split = Math.ceil(rows.length / 2)
  const left = scores ? 'Page ' + (spread + 1) + ' of ' + (last + 1) : 'Volume ' + (spread + 1)
  const right = scores ? s.total + ' points earned' : s.album.length + ' journal entries'
  const note = scores
    ? s.miles + ' trail miles · ' + (s.dateCount || 0) + ' dates · Level up every 3 wins'
    : 'A keepsake pin for every seven days'
  gallery(
    heading,
    'journalView',
    `<div class="journal indexSpread ${kind}Index">
    <section class="indexLeaf"><small>${left}</small><h2>${heading}</h2><div>${rows
      .slice(0, split)
      .join('')}</div></section>
    <section class="indexLeaf"><small>${right}</small><div>${rows
      .slice(split)
      .join('')}</div><p>${note}</p></section>
    <div class="pageLinks">${previous + next}</div>
    <div class="bookLinks">${
      btn('My journal', 'album:' + page, 'back') +
      btn(scores ? 'Chapters' : 'Records', (scores ? 'chapters:' : 'records:') + page, 'back')
    }</div>
  </div>`
  )
}
actions.records = (page = 0, number) => indexSpread(+page, 'records', number)
actions.chapters = (page = Math.floor(s.album.length / 7), number) => indexSpread(+page, 'chapters', number)
