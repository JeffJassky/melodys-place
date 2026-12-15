function park() {
  let idx = 0,
    route = [1, 2, ...shuffle([0, 3, 4]), 5]
  const steps = [
    [
      1,
      44,
      21,
      26,
      'Pack up',
      'Find the backpack that always has trinkets in it.',
      'Coloring stuff, blankie, trinkets. All packed.',
    ],
    [
      40,
      19,
      21,
      39,
      'Palm trail',
      'Your clue is a cluster of palms. Check the trail.',
      'Flooded! Save that cache for rain boots. I’ve got a detour.',
    ],
    [
      13,
      9,
      20,
      39,
      'Club',
      'Go be brave. Sign up at the nature center.',
      'Twenty miles for a shirt. We start with one.',
    ],
    [22, 49, 13, 16, 'Tortoise', 'Find the slowest hiker at the preserve.', 'A sulcata! You found my bonus.'],
    [
      63,
      57,
      11,
      14,
      'Flowers',
      'Pick the little pair you liked better than any leaf.',
      'Twin flowers. Good choice.',
    ],
    [
      78,
      30,
      22,
      41,
      'Cache',
      'New pin, different spot. Look low, between tree roots.',
      'The green box! Now guide Biscuit to it.',
    ],
  ]
  function draw(note = '') {
    screen(
      'park',
      steps.map(([x, y, w, h, t], i) => hot(x, y, w, h, t, 'find:' + i)).join('') +
        '<img src="' +
        cowArt +
        '" alt="Biscuit" class="trailcow" style="left:' +
        [46, 44, 27, 19, 39, 59][idx] +
        '%">',
      '<small>Jeff’s side quest · ' +
        (idx + 1) +
        ' / 6</small><p>' +
        steps[route[idx]][5] +
        '</p>' +
        (note ? '<small>' + note + '</small>' : '')
    )
  }
  actions.find = (n) => {
    if (+n !== route[idx]) return toast('Look again ♡ ' + steps[route[idx]][5])
    if (idx === 0) {
      s.dirty = true
      save()
    }
    let note = steps[route[idx++]][6]
    burst()
    if (idx === 6) {
      $('#prompt').innerHTML =
        '<div class="bar"><p>' + note + '</p>' + go('Follow the trail', 'trail') + '</div>'
      $$('.hot').forEach((b) => (b.disabled = true))
      return
    }
    draw(note)
  }
  draw()
}
function trail() {
  let n = 4 + Math.floor(skill('park') / 2),
    end = n * n - 1
  let route = shuffle([...range(n - 1).map(() => 1), ...range(n - 1).map(() => n)]),
    safe = [0]
  for (let dx of route) safe.push(safe.at(-1) + dx)
  let mud = shuffle(range(n * n).filter((i) => !safe.includes(i))).slice(0, n + 1)
  let stars = shuffle(safe.slice(1, -1)).slice(0, 3),
    path = [0],
    moves = 0
  function draw() {
    let pos = path.at(-1),
      count = stars.filter((i) => path.includes(i)).length
    modal(
      'The green box',
      '<p>Move one square at a time. Pick up all three charms and reach the box. Steer around water.</p>' +
        '<div class="board grass" style="--n:' +
        n +
        '">' +
        range(n * n)
          .map((i) =>
            btn(
              pos === i
                ? '<img src="' + cowArt + '" alt="">'
                : mud.includes(i)
                ? '≈'
                : i === end
                ? icon(4)
                : path.includes(i)
                ? '·'
                : stars.includes(i)
                ? icon(10)
                : '',
              'step:' + i,
              mud.includes(i) ? 'wet' : path.includes(i) ? 'walked' : '',
              `aria-label="Trail square ${i + 1}"`
            )
          )
          .join('') +
        '</div><p>' +
        count +
        '/3 charms · ' +
        moves +
        ' steps</p>' +
        btn('Restart trail', 'restart', 'link')
    )
  }
  actions.restart = () => {
    path = [0]
    moves = 0
    draw()
  }
  actions.step = (n1) => {
    let i = +n1,
      p = path.at(-1)
    if (
      mud.includes(i) ||
      Math.abs((i % n) - (p % n)) + Math.abs(Math.floor(i / n) - Math.floor(p / n)) !== 1
    )
      return
    path.push(i)
    moves++
    if (i === end && stars.every((j) => path.includes(j))) {
      s.miles++
      s.dirty = true
      finish(
        'park',
        'You found the box! ' +
          (s.miles % 20
            ? 'Walking club · ' + (s.miles % 20) + ' / 20 miles.'
            : 'Twenty more miles for the walking club!'),
        {
          points: 20,
          score: Math.max(10, 200 - 5 * (moves - 2 * n + 2)),
          action: 'shoes',
          label: tripLabel('shoes'),
          extra: pile(btn('Trade trinkets', 'swap'), btn('Another trail', 'trail')),
        }
      )
    } else draw()
  }
  draw()
}
const hotItems = [
  ['Fridge', 0, 19, 17, 48],
  ['Cookie jar', 26, 36, 6, 12],
  ['Mixer', 71, 29, 10, 19],
  ['Oven', 80, 45, 19, 22],
  ['Pot', 81, 29, 14, 15],
  ['Mugs', 18, 15, 11, 21],
]
function kitchen() {
  screen(
    'kitchen',
    hotItems
      .map(([t, x, y, w, h], i) =>
        hot(x, y, w, h, t, ['passport', 'bake', 'eggs', 'bake', 'pasta', 'brew'][i])
      )
      .join('') +
      '<div class="doorMagnets" aria-hidden="true">' +
      range(stampCount())
        .map((i) => '<i style="--hue:' + ((i * 47) % 360) + '"></i>')
        .join('') +
      '</div>' +
      '<div class="counter">' +
      [
        [16, 'Fridge magnets', 'passport'],
        [28, 'Bake together', 'bake'],
        [13, 'Cookie latte', 'brew'],
        [25, 'Dinner for two', 'dinner'],
        [31, 'Freezer', 'freezer'],
        [null, 'Fill the Stanley', 'water'],
      ]
        .map(([i, t, a]) => btn((a === 'water' ? tumbler() : icon(i)) + '<span>' + t + '</span>', a))
        .join('') +
      '</div>'
  )
  $('.kitchen').insertAdjacentHTML('beforeend', localButton(8))
}
function bake() {
  kitchen()
  let step = 0,
    errs = 0
  let steps = [
    [1, 'Get the cookies from the strawberry cookie jar.'],
    [4, 'Find the pink pot for butter and brown sugar.'],
    [3, 'Toffee’s bubbling! Tap the oven to bake the tray.'],
    [2, 'White chocolate, then cookie butter. Find the mixer for our swirl.'],
    [0, 'Crumbles on top. Find the freezer and save my piece.'],
  ]
  function guide() {
    $('#prompt').innerHTML =
      '<div class="bar"><small>Cutie Crack · ' +
      (step + 1) +
      ' / 5</small><p>' +
      steps[step][1] +
      '</p><small id="cookHint">Tap the object in the kitchen.</small></div>'
  }
  $('.counter').remove()
  $('.resident')?.remove()
  $$('.hot').forEach((el, i) => (el.dataset.do = 'cook:' + i))
  actions.cook = (n) => {
    if (+n !== steps[step][0]) {
      $('#cookHint').textContent = 'Almost! Look for the ' + hotItems[steps[step][0]][0].toLowerCase() + '.'
      errs++
      return
    }
    function next() {
      closePanel()
      step++
      if (step === 5) {
        s.freezer = (s.freezer || 0) + 1
        return finish(
          'bake',
          'One bag for your friends, one with my name on it. And that perfect snap! Good helper.',
          { points: 20, action: 'freezer', label: 'Visit the freezer', score: Math.max(50, 500 - errs * 10) }
        )
      }
      guide()
      beatBreak('Step ' + step + ' complete!')
      burst()
    }
    if (step === 0) cookiePuzzle(next)
    else if (step === 1)
      meterGame('bake', 'Bubbly toffee', 'Tap when the toffee reaches the green band.', 2, next)
    else if (step === 3) {
      modal(
        'Dance break!',
        jeff('You know what this step needs. A little kitchen dance, then sprinkle those crumbs.') +
          '<img src="' +
          cowArt +
          '" class="calf dance" alt="Dancing Biscuit">' +
          go('Sprinkle!', 'sprinkle')
      )
      actions.sprinkle = next
    } else next()
  }
  guide()
}
function cookiePuzzle(done) {
  let n = skill('bake') >= 3 ? 6 : 4,
    N = n * 4,
    slots = range(N).map(() => 0),
    squares = shuffle(range(N / 2)).slice(0, Math.min(skill('bake'), 4))
  squares.forEach((j) => {
    let i = j * 2
    slots[i] = slots[i + 1] = -1
  })
  let selected = -1,
    id = 0
  function draw(msg = 'Pick two neighboring spaces for each cookie.') {
    modal(
      'As few gaps as possible',
      jeff('You liked this part. Fit all the cookies on the tray.') +
        '<div class="board tray" style="--n:' +
        n +
        '">' +
        slots
          .map((v, i) =>
            btn(
              v ? icon(28) : '',
              'cookie:' + i,
              i === selected ? 'lit' : v < 0 ? 'fixed' : '',
              'aria-label="Tray space ' + (i + 1) + '"'
            )
          )
          .join('') +
        '</div><p>' +
        msg +
        '</p><small>Tap a placed cookie to lift it. Dark pairs are already baked.</small>'
    )
  }
  actions.cookie = (v) => {
    let i = +v,
      val = slots[i]
    if (val < 0) return
    if (val) {
      slots = slots.map((c) => (c === val ? 0 : c))
      selected = -1
    } else if (selected < 0) selected = i
    else if (
      Math.abs(selected - i) === n ||
      (Math.abs(selected - i) === 1 && Math.floor(selected / n) === Math.floor(i / n))
    ) {
      slots[selected] = slots[i] = ++id
      selected = -1
    } else {
      selected = i
      return draw('Try the square beside or below the one you picked.')
    }
    if (slots.every(Boolean)) done()
    else draw()
  }
  draw()
}
function freezer() {
  modal(
    'With my name on it',
    icon(28).replace('class="icon', 'class="icon hero') +
      '<p>' +
      (s.freezer || 0) +
      ' bags of Cutie Crack saved for Jeff</p>' +
      pile(go('Bake a batch', 'bake'), s.freezer ? btn('Share one on our date', 'share') : '')
  )
}
function coffee(k = 'coffee') {
  let brew = k === 'brew',
    level = skill(k),
    round = 0,
    mistakes = 0,
    total = brew ? 2 : 3
  let names = ['Espresso', 'Ice', 'Almond milk', 'Cookie butter', 'Cocoa', 'Foam', 'Crumble'],
    colors = ['#79402a', '#b6e2ef', '#fff6d2', '#d38b46', '#a46043', '#fff', '#c79562']
  let recipe = [],
    cup = [],
    prev = ''
  function order() {
    let extra = shuffle([2, 3, 4, 5, 6]).slice(0, Math.min(5, 1 + level))
    if (brew && !extra.includes(3)) extra[0] = 3
    recipe = shuffle([0, 1, ...extra])
    cup = []
    prev = ''
    draw()
  }
  function draw() {
    modal(
      brew ? 'Cookie butter cloud' : 'Bean Bug',
      '<small>' +
        (brew ? 'At-home latte lab' : 'Bean Bug · Drive-through') +
        ' · ' +
        (round + 1) +
        ' / ' +
        total +
        '</small>' +
        '<div class="order"><div class="cup">' +
        cup
          .map((i) => '<div style="background:' + colors[i] + ';height:' + 97 / recipe.length + '%"></div>')
          .join('') +
        '</div><div><h3>Build bottom to top</h3>' +
        recipe
          .map(
            (v, i) =>
              '<div class="' + (i < cup.length ? 'done' : '') + '">' + (i + 1) + '. ' + names[v] + '</div>'
          )
          .join('') +
        '</div></div>' +
        pile(...names.map((t, i) => btn(t, 'recipePour:' + i))) +
        '<small>' +
        (prev || 'Tap the ingredients in ticket order.') +
        '</small>'
    )
  }
  actions.recipePour = (v) => {
    if (+v !== recipe[cup.length]) {
      mistakes++
      prev = 'Check line ' + (cup.length + 1) + ' again.'
      draw()
      return
    }
    cup.push(+v)
    prev = ''
    if (cup.length !== recipe.length) return draw()
    chime(true)
    if (++round < total) {
      order()
      return beatBreak('Drink ' + round + ' served!')
    }
    finish(
      k,
      brew
        ? 'You figured out a cloud latte for home. I’ll do the dishes.'
        : 'Three coffees through the window, and not a drop spilled. You’re hired!',
      {
        score: Math.max(25, total * 100 - mistakes * 10),
      }
    )
  }
  order()
}
function plates() {
  let count = Math.min(8, 3 + skill('plates')),
    deck = shuffle([...range(count), ...range(count)]),
    imgs = [24, 25, 26, 27, 13, 31, 28, 7],
    picked = [],
    found = [],
    turns = 0,
    waiting = false
  modal(
    'Miso Moon · Table for two',
    jeff('Find the pairs and we’ll split every plate. After dinner, a walk?') +
      '<div class="board cards" style="--n:4">' +
      deck.map((v, i) => btn('♡', 'flip:' + i, 'card', 'aria-label="Plate ' + (i + 1) + '"')).join('') +
      '</div><p id="score">Find ' +
      count +
      ' pairs · 0 turns</p>'
  )
  let cards = $$('.card')
  actions.flip = (n) => {
    let i = +n
    if (waiting || found.includes(i) || picked.includes(i)) return
    cards[i].innerHTML = icon(imgs[deck[i]])
    cards[i].classList.add('open')
    picked.push(i)
    if (picked.length === 2) {
      turns++
      let [a, b] = picked
      if (deck[a] === deck[b]) {
        found.push(a, b)
        picked = []
        chime(true)
        cards[a].classList.add('match')
        cards[b].classList.add('match')
      } else {
        waiting = true
        let t = setTimeout(() => {
          for (let v of picked) {
            cards[v].innerHTML = '♡'
            cards[v].classList.remove('open')
          }
          picked = []
          waiting = false
        }, 820)
        cleanup = () => clearTimeout(t)
      }
      $('#score').textContent = found.length / 2 + ' / ' + count + ' pairs · ' + turns + ' turns'
      if (found.length === deck.length)
        finish('plates', 'Every plate has a match. Take a mochi for the walk back, on the house.', {
          score: Math.max(20, count * 100 - 15 * (turns - count)),
        })
    }
  }
}
function dog() {
  let n = Math.min(5, 2 + skill('dog')),
    dogs = shuffle(['Waffles', 'Pickle', 'Noodle', 'Bean', 'Peanut', 'Biscuit Jr.']).slice(0, n)
  let jobs = shuffle([
      'mayor',
      'sock thief',
      'private eye',
      'yoga coach',
      'latte critic',
      'park ranger',
      'drama queen',
      'pool shark',
    ]).slice(0, n),
    answer = shuffle(range(n)),
    order = shuffle(range(n)),
    chosen = range(n).map(() => null),
    active = 0
  let clues = order
    .slice(1)
    .map(
      (d, i) =>
        'The ' +
        jobs[answer[order[i]]] +
        ' sits ' +
        (order[i] < d ? 'left' : 'right') +
        ' of the ' +
        jobs[answer[d]] +
        '.'
    )
  function draw(note = 'Pick a pup, then give them a job.') {
    modal(
      'Stories in the grass',
      jeff('Lie down next to me. I’ll make up their backstories, you tell me who’s who.') +
        '<div class="dogs">' +
        dogs
          .map((d, i) =>
            btn(
              '<span style="filter:hue-rotate(' +
                i * 75 +
                'deg)">' +
                icon(14) +
                '</span><b>' +
                d +
                '</b><small>' +
                (jobs[chosen[i]] || '?') +
                '</small>',
              'pup:' + i,
              'pup ' + (active === i ? 'lit' : '')
            )
          )
          .join('') +
        '</div>' +
        '<div class="clues">' +
        clues.map((c) => '<p>' + c + '</p>').join('') +
        '</div>' +
        pile(...jobs.map((j, i) => btn(j, 'job:' + i, 'pill ' + (chosen.includes(i) ? 'mint' : '')))) +
        '<small>' +
        note +
        '</small>' +
        go('Tell our story', 'verifyDog'),
      true
    )
  }
  // Adjacent comparisons in a random ordering may leave multiple valid stories.
  actions.pup = (i) => {
    active = +i
    draw()
  }
  actions.job = (i) => {
    chosen = chosen.map((x) => (x === +i ? null : x))
    chosen[active] = +i
    active = Math.max(0, chosen.indexOf(null))
    draw()
  }
  actions.verifyDog = () => {
    if (chosen.includes(null)) return draw('Every pup needs a job.')
    let wrong = order
      .slice(1)
      .findIndex((d, i) => order[i] < d !== chosen.indexOf(answer[order[i]]) < chosen.indexOf(answer[d]))
    if (wrong >= 0) return draw('Check clue ' + (wrong + 1) + ' again.')
    let who = chosen.indexOf(0)
    finish(
      'dog',
      dogs[who] +
        ', the ' +
        jobs[0] +
        ', just ' +
        shuffle([
          'hired a squirrel as an accountant.',
          'declared the entire park a belly-rub zone.',
          'stole your spot on the blanket.',
          'faked a limp to get carried to the car.',
        ])[0] +
        ' Come solve another one with me tomorrow!',
      { score: n * 100 }
    )
  }
  draw()
}
function lights() {
  let n = skill('lights') < 3 ? 3 : 4,
    board = range(n * n).map(() => true),
    moves = 0,
    used = []
  function flip(i) {
    for (let j of range(n * n))
      if (Math.abs((j % n) - (i % n)) + Math.abs(Math.floor(j / n) - Math.floor(i / n)) <= 1)
        board[j] = !board[j]
    used = used.includes(i) ? used.filter((x) => x !== i) : [...used, i]
  }
  for (let i of shuffle(range(n * n)).slice(0, skill('lights') + 2)) flip(i)
  if (board.every(Boolean)) flip(0)
  let start = used.slice()
  function draw(h = -1) {
    modal(
      'Cloverbell Farm hayride',
      '<p>Light up the hayride. Each switch flips its own light and the neighbors above, below, left and right.</p><div class="board lights" style="--n:' +
        n +
        '">' +
        board
          .map((v, i) =>
            btn(
              '✦',
              'light:' + i,
              (v ? 'on ' : '') + (h === i ? 'lit' : ''),
              'aria-label="Bulb ' + (i + 1) + ' ' + (v ? 'on' : 'off') + '"'
            )
          )
          .join('') +
        '</div><p>' +
        moves +
        ' switches</p>' +
        pile(btn('Hint', 'hintLight'), btn('Start over', 'restartLight'))
    )
  }
  actions.light = (i) => {
    flip(+i)
    moves++
    if (board.every(Boolean))
      finish('lights', 'Every bulb lit! The whole barn is glowing. Grab a hay bale, the warm ones are by the door.', {
        score: Math.max(25, 500 - 10 * moves),
        label: 'Open sketchbook',
        action: 'color',
      })
    else draw()
  }
  actions.hintLight = () => draw(used[0])
  actions.restartLight = () => {
    board.fill(true)
    used = []
    start.forEach(flip)
    moves = 0
    draw()
  }
  draw()
}
Object.assign(actions, {
  map: () => outingMap(),
  park,
  trail,
  kitchen,
  bake,
  freezer,
  plates,
  dog,
  lights,
  coffee: () => coffee(),
  brew: () => coffee('brew'),
  share: () => {
    if (s.freezer) {
      s.freezer--
      s.food++
      save()
    }
    modal(
      'One for each of us',
      jeff('The perfect snap. I saved the last corner piece for you. Biscuit gets a strawberry too.') +
        go('Take it to Biscuit', 'home')
    )
  },
  cozyLegacy: () =>
    modal(
      'Cloverbell Farm Christmas',
      jeff('Which page should we color together?') +
        tile(18, 'Biscuit’s sketchbook', 'Pick a picture and make it yours', 'color') +
        tile(21, 'Hayride lights', 'Light a path through the farm', 'lights') +
        tile(5, 'One more prize', 'Catch a stuffie on the way home', 'claw')
    ),
})

function claw() {
  let prizes = shuffle([5, 9, 19, 8, 14, 18, 20, 21]).slice(0, 4),
    goal = random(4),
    x = 50,
    frame,
    level = skill('claw'),
    t0 = performance.now(),
    miss = 0
  modal(
    'One more try ♡',
    '<p>Catch the ' +
      itemName(prizes[goal]) +
      '. Tap when the claw is over it.</p><div class="machine"><div id="claw"><svg viewBox="0 0 72 76" fill="#fba7b4" stroke="#864041" stroke-width="3" stroke-linejoin="round"><path d="M32 15L5 40L14 68L24 56L18 43L36 29L54 43L48 56L58 68L67 40L40 15Z"/><circle fill="#ffe7a4" cx="36" cy="18" r="14"/><path fill="#e24c72" stroke="none" d="M36 26Q22 15 30 12Q34 11 36 15Q42 8 44 15Q46 19 36 26"/></svg></div><div class="prizes">' +
      prizes
        .map((p, i) => '<span class="' + (i === goal ? 'target' : '') + '">' + icon(p) + '</span>')
        .join('') +
      '</div></div>' +
      go('Drop the claw', 'drop') +
      '<small id="tip">' +
      (prizes[goal] === 5
        ? 'That’s who we’re asking to work a job?'
        : 'Aim for the prize in the pink ring.') +
      '</small>'
  )
  let el = $('#claw')
  function tick(t) {
    x = 50 - 45 * Math.cos((t - t0) * (0.0016 + level * 0.00028))
    el.style.left = x + '%'
    frame = requestAnimationFrame(tick)
  }
  tick(t0)
  cleanup = () => cancelAnimationFrame(frame)
  actions.drop = () => {
    if (el.classList.contains('down')) return
    cancelAnimationFrame(frame)
    el.classList.add('down')
    let t = setTimeout(() => {
      let diff = Math.abs(x - (12.5 + goal * 25))
      if (diff < 10 + Math.min(4, miss)) {
        finish('claw', 'A clean catch! You lined up the claw perfectly.', {
          score: Math.max(10, 200 - Math.round(diff * 6) - miss * 5),
          preferred: prizes[goal],
          action: 'bag',
          label: 'My trinkets',
        })
      } else {
        miss++
        $('#tip').textContent =
          'A little more to the ' + (x < 12.5 + goal * 25 ? 'right' : 'left') + '. Try again!'
        el.classList.remove('down')
        t0 = performance.now()
        tick(t0)
      }
    }, 520)
    cleanup = () => {
      clearTimeout(t)
      cancelAnimationFrame(frame)
    }
  }
}
function tidy() {
  const places = [
      ['Closet', 'Shoes', [17, 22, 12, 23]],
      ['Kitchen', 'Snacks and mugs', [7, 28, 13, 31]],
      ['Hammock', 'Stuffies', [5, 8, 9, 19]],
    ],
    level = skill('tidy'),
    heap = shuffle(places.flatMap((place) => place[2])).slice(0, 5 + level),
    total = heap.length
  let held = -1,
    misses = 0,
    left = total,
    dragged = false
  modal(
    'A little at a time',
    jeff(
      'Pick up one thing and give it a home. No need to do the whole room at once.',
      'Make some space to play, pet. One thing at a time.',
      'You don’t have to think about the whole room, dumb girl. Just the one thing I put in front of you.'
    ) +
      '<div class="sorting tidyGame"><div class="zones">' +
      places
        .map(
          ([name, kind], i) =>
            `<button class="zone" data-do="sort:${i}"><b>${name}</b><small>${kind}</small><span class="put"></span></button>`
        )
        .join('') +
      '</div><p id="tidyHand"></p><div class="heap">' +
      heap
        .map((id, i) =>
          btn(
            icon(id),
            'thing:' + i,
            'item',
            `data-i="${i}" aria-label="${itemName(id)}" style="--tilt:${((i * 37) % 21) - 10}deg"`
          )
        )
        .join('') +
      '</div><small>Tap something to pick it up, then tap where it goes. Or drag it there.</small></div>'
  )
  const all = (q) => [...document.querySelectorAll(q)]
  const say = (text) => ($('#tidyHand').textContent = text)
  const zoneAt = (e) =>
    document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.classList && n.classList.contains('zone'))
  function hold(i) {
    held = i
    for (const el of all('.heap .item')) el.classList.toggle('picked', +el.dataset.i === i)
    $('.tidyGame').classList.toggle('holding', i >= 0)
    say(
      i < 0
        ? left + ' of ' + total + ' left on the floor.'
        : 'Holding the ' + itemName(heap[i]) + '. Where does it go?'
    )
  }
  function put(z) {
    if (held < 0) return say('Pick something up from the pile first.')
    const zone = all('.tidyGame .zone')[z]
    if (!places[z][2].includes(heap[held])) {
      misses++
      zone.classList.toggle('nope', false)
      void zone.offsetWidth
      zone.classList.toggle('nope', true)
      return say(
        'Not the ' + places[z][0].toLowerCase() + '. Try somewhere else for the ' + itemName(heap[held]) + '.'
      )
    }
    zone.querySelector('.put').insertAdjacentHTML('beforeend', icon(heap[held]))
    const gone = $('.heap .item[data-i="' + held + '"]')
    gone.parentNode.removeChild(gone)
    left--
    chime(false)
    if (!left)
      return finish('tidy', 'See how quick that was? You gave every single thing a home.', {
        score: Math.max(10, total * 20 - misses * 5),
      })
    hold(-1)
  }
  actions.thing = (i) => {
    if (dragged) return
    hold(held === +i ? -1 : +i)
  }
  actions.sort = (i) => put(+i)
  // Dragging: the item follows the pointer and drops on whichever place is under it.
  for (const el of all('.heap .item')) {
    let start = null
    el.onpointerdown = (e) => {
      start = { x: e.clientX, y: e.clientY }
      if (el.setPointerCapture) el.setPointerCapture(e.pointerId)
    }
    el.onpointermove = (e) => {
      if (!start) return
      const dx = e.clientX - start.x,
        dy = e.clientY - start.y
      if (!dragged && Math.hypot(dx, dy) < 9) return
      if (!dragged) {
        dragged = true
        hold(+el.dataset.i)
        el.classList.add('dragging')
      }
      el.style.translate = dx + 'px ' + dy + 'px'
      const over = zoneAt(e)
      for (const z of all('.tidyGame .zone')) z.classList.toggle('over', z === over)
    }
    el.onpointerup = el.onpointercancel = (e) => {
      if (!start) return
      start = null
      if (!dragged) return
      el.classList.toggle('dragging', false)
      el.style.translate = ''
      const over = zoneAt(e)
      for (const z of all('.tidyGame .zone')) z.classList.toggle('over', false)
      if (over) put(all('.tidyGame .zone').indexOf(over))
      // The click that follows a drag must not put the item back down.
      setTimeout(() => (dragged = false), 0)
    }
  }
  hold(-1)
}
function crate() {
  tone = 0
  route = null
  screen(
    'crate',
    hot(2, 72, 26, 26, 'Sweatshirt', 'sweater') +
      hot(58, 80, 32, 18, 'Color', 'color') +
      hot(25, 29, 15, 34, 'Dino', 'dino') +
      hot(59, 36, 14, 29, 'Lamb', 'lamb') +
      hot(39, 37, 20, 32, 'Blanket', 'tuck') +
      hot(18, 25, 7, 17, 'Lights', 'dim') +
      hot(80, 31, 17, 45, 'Leave', 'home') +
      hot(4, 24, 11, 14, 'Clickies', 'click') +
      '<div id="quiet"><h3>Little space</h3><p>Pick a stuffie, my sweatshirt or the blanket.</p>' +
      btn('Wait with me', 'wait', 'link') +
      btn('Brushies', 'brush', 'link') +
      '</div>'
  )
}
function comfort(title, msg) {
  $('#quiet').innerHTML =
    '<h3>' +
    title +
    '</h3><p>' +
    msg +
    '</p>' +
    pile(btn('Wait with me', 'wait', 'link'), btn('Tuck in', 'tuck', 'link'))
  burst()
}
function waitWithMe() {
  clearInterval(timer)
  let t = 60
  function update() {
    if (room !== 'crate' || !$('#quiet')) return clearInterval(timer)
    $('#quiet').innerHTML =
      '<h3>I’m here, Melody ♡</h3><p>' +
      (t ? 'No words needed. · ' + t + 's' : 'Take all the time you want.') +
      '</p>' +
      btn('Ready', 'ready', 'link')
    if (!t--) clearInterval(timer)
  }
  update()
  timer = setInterval(update, 1000)
}
Object.assign(actions, {
  claw,
  stuffies: () =>
    modal(
      'Your stuffies',
      jeff(
        'Every one of them needs a cuddle. Pip’s claw machine has more waiting.',
        'Pick one to hold, pet. Pip’s claw machine has more waiting.'
      ) + pile(go('Cuddle in little space', 'crate'), btn(tripLabel('claw'), 'claw'))
    ),
  tidy,
  crate,
  color,
  wait: waitWithMe,
  ready: () => {
    clearInterval(timer)
    crate()
  },
  sweater: () => {
    clearInterval(timer)
    $('.crate').classList.add('dim')
    if (!s.closet.includes(1)) {
      s.closet.push(1)
      save()
    }
    comfort(
      'Jeff’s sweatshirt',
      'My sweatshirt, big enough to disappear into. Pull those long sleeves over your hands. Warm, soft, and like I’m right there with you.'
    )
    $('#quiet').insertAdjacentHTML('beforeend', btn('Wear the charm', 'wear:1', 'link'))
  },
  dim: () => $('.crate').classList.toggle('dim'),
  lamb: () => {
    clearInterval(timer)
    comfort(
      'Just look at that face',
      'That’s who they’re asking to work a job? Absolutely not. She’s booked for snuggles.'
    )
  },
  dino: () => {
    clearInterval(timer)
    comfort('Brachiosaurus', 'From the bracelet on our first date to a long-necked cuddle buddy.')
  },
  tuck: () => {
    clearInterval(timer)
    if (room !== 'crate') crate()
    $('.crate').classList.add('dim')
    add(2, 30)
    if (!s.done.tuck) award('tuck')
    save()
    $('#quiet').innerHTML =
      '<h3>Sleepy and shy ♡</h3><p>Blankie up. Lights down. You did good today. Sleep tight, Melody.</p>' +
      btn('Stay a minute', 'wait', 'link')
  },
})
