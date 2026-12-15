'use strict'
const pageNames = [
  'Berry sweet',
  'Rainbow dino',
  'Teacup nap',
  'Pumpkin pickup',
  'Park pal',
  'Toadstool cottage',
  'Turtle cove',
  'Stocking surprise',
]
const paints = [
  ['Rose', '#ee5876'],
  ['Blush', '#ffb8bd'],
  ['Peach', '#ffc79b'],
  ['Tangerine', '#fd9048'],
  ['Honey', '#f5bc32'],
  ['Lemon', '#ffea86'],
  ['Pistachio', '#c6df83'],
  ['Meadow', '#81bd66'],
  ['Fern', '#34866a'],
  ['Mint', '#acf0cf'],
  ['Lagoon', '#44b8b5'],
  ['Ocean', '#2d849e'],
  ['Sky', '#a1dcfa'],
  ['Blueberry', '#608dec'],
  ['Midnight', '#494f86'],
  ['Lilac', '#c6adf7'],
  ['Plum', '#8a58ad'],
  ['Raspberry', '#b93b74'],
  ['Cream', '#fff1c7'],
  ['Biscuit', '#e3a767'],
  ['Cinnamon', '#c87944'],
  ['Cocoa', '#87472e'],
  ['Pewter', '#a6a9be'],
  ['Slate', '#535867'],
]
const paper = '#fffdfa'
function sheet(page, colors, active = false) {
  const { paint, glare } = drawings[page]
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${
    active ? 'coloring' : 'miniPage'
  }" viewBox="0 0 644 644" fill-rule="evenodd" aria-label="${pageNames[page]}">
    <rect width="644" height="644" fill="#492d30"/>
    ${paint
      .map(
        (d, i) =>
          `<path ${
            active ? 'tabindex="0" role="button" aria-label="' + (i ? 'Shape ' + i : 'Background') + '"' : ''
          } fill="${paints[colors[i]]?.[1] || paper}" d="${d}"/>`
      )
      .join('')}
    <path pointer-events="none" fill="#fff" d="${glare}"/></svg>`
}
function pageFile(page, colors) {
  const pic = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 644 692" width="1288" height="1384"><rect width="644" height="692" fill="${paper}"/>${sheet(
    page,
    colors
  ).replace(
    'class="miniPage"',
    'width="644" height="644"'
  )}<text x="614" text-anchor="end" y="674" font-family="Georgia,serif" font-style="italic" font-size="24" fill="#ab4559">Melody ♡</text></svg>`
  return `<a class="link" download="${
    pageNames[page]
  }.svg" href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(pic)}">Download signed picture</a>`
}
actions.sketches = () => {
  modal(
    'Choose a page',
    '<p>Each picture saves as you go. Pick one to keep coloring.</p><div class="sketchGrid">' +
      pageNames
        .map((name, i) => {
          const colors = s.colors.pages?.[i] || []
          const count = colors.filter((n) => n != null).length
          return btn(
            sheet(i, colors) +
              '<b>' +
              name +
              '</b><small>' +
              (s.colors.signed?.[i] ? '♥ Signed · ' : '') +
              (count ? count + ' / ' + drawings[i].paint.length : 'New page') +
              '</small>',
            'color:' + i,
            'item'
          )
        })
        .join('') +
      '</div>' +
      btn('Back to my page', 'color') +
      (s.colors.page?.length ? earlierPicture() : ''),
    true
  )
}
function color(page = s.colors.open ?? 0) {
  page = Number(page)
  const state = s.colors
  state.open = page
  state.pages ??= []
  state.signed ??= []
  let colors = state.pages[page]?.slice() || [],
    picked = state.ink ?? 0
  const history = []
  const flip = (n) => 'color:' + ((page + n + drawings.length) % drawings.length)
  modal(
    'Biscuit’s sketchbook',
    `<div class="artDesk"><div class="paperSide">
    <div class="pageTurn">${btn('‹', flip(-1), 'round', 'aria-label="Previous picture"')}${btn(
      pageNames[page] + ' · ' + (page + 1) + ' / ' + pageNames.length,
      'sketches',
      'link'
    )}${btn('›', flip(1), 'round', 'aria-label="Next picture"')}</div>
    <div class="artPaper">${sheet(page, colors, true)}</div></div>
    <div class="paints">
    <div class="pageTurn">${btn('All pages', 'sketches')}${btn('Zoom in', 'artZoom')}</div>
    ${btn('Play Copycat colors', 'match:' + page, 'pill mint')}
    <p>Pick a color and tap a shape.</p>
    <div class="paintSet">${paints
      .map(([name, c], i) =>
        btn('', 'ink:' + i, 'swatch', `style="background:${c}" aria-label="${name}" title="${name}"`)
      )
      .join('')}</div>
    <b id="paintName"></b>
    <div class="paintTools">${btn('Undo', 'undo')}${btn('Eraser', 'ink:-1')}${btn('Clear', 'fresh')}</div>
    <small id="patches" aria-live="polite"></small>
    ${go('Sign Melody ♡', 'sign')}<div class="signedArt"></div>
    </div></div>`,
    true
  )
  const paths = $$('.coloring [role]'),
    count = () => colors.filter((n) => n != null).length
  function refresh() {
    paths.forEach((path, i) => path.setAttribute('fill', paints[colors[i]]?.[1] || paper))
    state.pages[page] = colors
    save()
    const already =
      state.signed[page] &&
      paths.every(
        (_, i) => state.signed[page][i] === colors[i] || (colors[i] == null && state.signed[page][i] == null)
      )
    $('#patches').textContent =
      count() +
      ' of ' +
      paths.length +
      ' colored · ' +
      (already ? 'Signed ♡' : count() < 8 ? 'Fill ' + (8 - count()) + ' more to sign' : 'Ready to sign')
    $('[data-do=sign]').disabled = count() < 8 || !!already
    $('[data-do=undo]').disabled = !history.length
    $('[data-do=fresh]').disabled = !count()
    $('.signedArt').innerHTML = state.signed[page] ? pageFile(page, state.signed[page]) : ''
  }
  paths.forEach((el, i) => {
    el.onclick = () => {
      const next = picked < 0 ? null : picked
      if ((colors[i] ?? null) === next) return
      history.push(colors.slice())
      if (history.length > 100) history.shift()
      colors[i] = next
      fx('drop')
      refresh()
    }
    el.onkeydown = (e) => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault()
        el.onclick()
      }
    }
  })
  actions.artZoom = () => {
    const zoom = $('.artPaper').classList.toggle('zoom')
    $('[data-do=artZoom]').textContent = zoom ? 'Fit page' : 'Zoom in'
  }
  actions.ink = (n) => {
    picked = +n
    if (picked >= 0) state.ink = picked
    $$('#panel [data-do^="ink:"]').forEach((b) =>
      b.setAttribute('aria-pressed', +b.dataset.do.split(':')[1] === picked)
    )
    $('#paintName').textContent = paints[picked]?.[0] || 'Eraser'
  }
  actions.undo = () => {
    if (history.length) {
      colors = history.pop()
      refresh()
    }
  }
  actions.fresh = () => {
    history.push(colors.slice())
    colors = []
    refresh()
  }
  actions.sign = () => {
    if ($('[data-do=sign]').disabled) return
    state.signed[page] = colors.slice()
    finish('color', 'Signed Melody ♡. Your picture is saved in your sketchbook.', {
      extra: pageFile(page, colors) + pile(btn('Next picture', flip(1)), btn('All pages', 'sketches')),
      score: Math.round((100 * count()) / paths.length),
      action: room === 'crate' ? 'crate' : room === 'home' ? 'home' : 'ranch',
      label: 'Back to ' + roomName(room === 'crate' || room === 'home' ? room : 'ranch'),
    })
  }
  actions.ink(picked)
  refresh()
}

actions.match = (id = random(drawings.length)) => {
  const page = +id,
    size = drawings[page].paint.length,
    level = skill('match')
  const options = shuffle([
    [0, 19, 1, 12, 4, 8, 15],
    [1, 5, 7, 10, 14, 16, 20],
    [2, 3, 6, 15, 13, 17, 21],
  ])[0].slice(0, Math.min(7, level + 3))
  const goal = Math.min(size - 1, 5 + level * 2)
  // Favor large shapes, so even the first game works with a fingertip.
  const candidates = range(size - 1)
    .map((i) => i + 1)
    .sort((a, b) => drawings[page].paint[b].length - drawings[page].paint[a].length)
  const missing = shuffle(candidates.slice(0, goal + 6)).slice(0, goal)
  const target = range(size).map((i) => (i === 0 ? 18 : options[random(options.length)]))
  const actual = target.map((v, i) => (missing.includes(i) ? null : v))
  let selected = options[0],
    errors = 0,
    left = goal
  modal(
    'Copycat colors',
    `<div class="copyGame"><p>Fill the white shapes to match the picture. A wrong color costs one point.</p>
  <div class="copies"><div><b>Match this</b>${sheet(page, target)}</div><div><b>Your picture</b>${sheet(
      page,
      actual,
      true
    )}</div></div>
  <div class="copySwatches">${options
    .map((i) =>
      btn('', 'chooseInk:' + i, 'swatch', `style="background:${paints[i][1]}" aria-label="${paints[i][0]}"`)
    )
    .join('')}</div>
  <b id="copyStatus" aria-live="polite"></b>
  <div class="wrap">${btn('Hint', 'copyHint')}${btn(
      'Other picture',
      'match:' + ((page + 1) % drawings.length)
    )}${btn('Free color', 'color:' + page)}</div></div>`,
    true
  )
  const paths = $$('.copies .coloring [role]'),
    example = $$('.copies .miniPage path')
  const top = goal * 3
  function feedback(msg) {
    $('#copyStatus').textContent =
      msg +
      ' · ' +
      (goal - left) +
      ' / ' +
      goal +
      ' matched · ' +
      Math.max(1, top - errors) +
      ' / ' +
      top +
      ' pts'
  }
  actions.chooseInk = (n) => {
    selected = +n
    $$('.copySwatches button').forEach((b, i) => b.setAttribute('aria-pressed', selected === options[i]))
    feedback(paints[selected][0])
  }
  actions.copyHint = () => {
    const i = missing.find((i) => actual[i] == null)
    if (i == null) return
    actions.chooseInk(target[i])
    for (const path of [paths[i], example[i]])
      path.animate([{ fill: '#ee5876' }, { fill: '#fff' }], { duration: 450, iterations: 3 })
    feedback('Try ' + paints[selected][0])
  }
  paths.forEach((el, i) => {
    if (actual[i] != null) {
      el.removeAttribute('tabindex')
      el.removeAttribute('role')
      return
    }
    el.onclick = () => {
      if (actual[i] != null || !left) return
      if (target[i] !== selected) {
        errors++
        fx('miss')
        el.animate([{ fill: paints[selected][1] }, { fill: paper }], 350)
        feedback('Check the example')
        return
      }
      actual[i] = selected
      el.setAttribute('fill', paints[selected][1])
      el.removeAttribute('tabindex')
      el.removeAttribute('role')
      left--
      fx('bell')
      feedback(left ? 'Nice match!' : 'Picture perfect!')
      if (!left) {
        const timer = setTimeout(
          () =>
            finish(
              'match',
              pageNames[page] + ' matched! ' + Math.max(1, top - errors) + ' out of ' + top + ' points.',
              {
                score: Math.max(1, top - errors),
                points: Math.max(3, top - errors),
                label: 'Next picture',
                action: 'match:' + ((page + 1) % drawings.length),
                extra: btn('Open sketchbook', 'color:' + page),
              }
            ),
          850
        )
        cleanup = () => clearTimeout(timer)
      }
    }
    el.onkeydown = (e) => {
      if ([' ', 'Enter'].includes(e.key)) {
        e.preventDefault()
        el.onclick()
      }
    }
  })
  actions.chooseInk(selected)
}

// Older saves keep a downloadable copy of the original single-page drawing.
function earlierPicture() {
  let palette = [
      '#945839',
      '#dfae78',
      '#ee5876',
      '#ffb4bc',
      '#ffdb63',
      '#77b987',
      '#70c7c0',
      '#9ccbf8',
      '#aa8ed4',
      '#f9eed2',
    ],
    colors = s.colors.page
  let parts = [
    'M34 81Q47 20 111 36Q166 20 183 81Z',
    'M51 53Q19 21 23 68Q24 92 53 90Z',
    'M145 53Q186 21 179 68Q177 92 150 90Z',
    'M48 132Q17 177 49 215Q90 231 150 211Q175 169 148 128Z',
    'M51 63Q83 35 139 57Q186 99 147 141Q108 166 56 141Q19 112 51 63Z',
    'M47 77Q33 52 64 53Q51 23 94 38Q126 17 135 46Q168 51 145 82L122 74L103 88L84 73L68 87Z',
    'M62 126C54 101 147 99 140 128C135 156 65 155 62 126Z',
    'M47 211Q15 191 41 178Q67 169 76 208Z',
    'M147 211Q182 194 157 177Q127 170 122 206Z',
    'M205 124Q172 161 184 206Q259 238 339 209L371 163Q328 195 316 143Z',
    'M202 94Q183 57 214 50Q231 45 242 65Q266 42 283 67Q309 74 307 105L281 150L197 140Z',
    'M189 95Q217 107 285 92Q349 75 347 110Q379 146 326 153L207 151Q146 140 189 95Z',
    'M187 150Q258 167 311 147Q324 156 301 173Q233 180 183 164Z',
    'M200 169L249 175L237 222L202 214Z',
    'M266 173L305 169L316 208L277 216Z',
    'M144 164H205V211Q175 229 144 211Z',
    'M143 165Q171 148 206 165Q172 180 143 165Z',
    'M204 49Q228 1 281 23Q314 25 315 53L290 42L277 60Z',
    'M200 40Q242 28 290 53L286 69Q237 49 196 60Z',
  ]
  let sizes = [6, 8, 10, 12],
    marks = range(sizes[Math.min(3, skill('color') - 1)]).map((i) => {
      let x = 20 + i * 31,
        y = 251
      return 'M' + x + ' ' + y + 'q-17 -12 -9 -18q6 -5 9 2q5 -7 11 -1q6 5 -11 17Z'
    })
  parts = parts.concat(marks)
  const picture =
    '<svg xmlns="http://www.w3.org/2000/svg" width="772" height="520" viewBox="0 0 386 260" stroke="#663d34" stroke-linejoin="round" stroke-width="3.5">' +
    parts
      .map(
        (d, i) =>
          '<path tabindex="0" role="button" aria-label="Paint patch ' +
          (i + 1) +
          '" d="' +
          d +
          '" fill="' +
          (palette[colors[i]] || '#fffdf5') +
          '"/>'
      )
      .join('') +
    '<g fill="#53342b" stroke="none" pointer-events="none">' +
    [
      [67, 97],
      [126, 97],
      [88, 126],
      [115, 126],
      [217, 75],
      [264, 76],
      [311, 113],
      [328, 108],
    ]
      .map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 4 < 2 ? 6 : 3) + '"/>')
      .join('') +
    '</g><path d="M201 128Q235 145 310 127 M169 151q-9 -9 0 -14m12 10q8 -8 1 -15" fill="none" pointer-events="none"/></svg>'
  return (
    '<a class="link" href="data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(picture) +
    '" download="Earlier-drawing.svg">Download my earlier drawing</a>'
  )
}
