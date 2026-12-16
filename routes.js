'use strict'
// Each puzzle has a reproducible opening. Only a successful round advances the shelf.
const stacks = [7, 10, 9, 8, 5, 14, 19, 20, 18, 21, 16, 17, 31, 22, 23, 28]
function puzzle() {
  const stage = s.shelf || 1,
    n = 6,
    nKinds = Math.min(6, 3 + Math.floor(((stage - 1) % 28) / 7))
  const deck = shuffle(stacks, seeded(17871 * stage)).slice(0, nKinds)
  function fill(board, r) {
    for (let i = 0; i < 36; i++) if (board[i] == null) board[i] = Math.floor(r() * nKinds)
  }
  function create() {
    let r = seeded(stage * 6217),
      board = []
    fill(board, r)
    s.tiles = {
      board,
      left: 16 + Math.floor(nKinds / 2),
      goals: [7 + (stage % 7), 5 + (Math.floor(stage / 3) % 7), stage > 6 ? 4 + (stage % 4) : 0],
      score: 0,
      mixes: 2,
    }
  }
  if (!s.tiles) create()
  let sel = [],
    t = s.tiles
  function cluster(i) {
    let q = [i]
    for (let j of q)
      for (let k of [j + 1, j - 1, j + n, j - n])
        if (
          Math.abs((j % n) - (k % n)) + Math.abs(((j / n) | 0) - ((k / n) | 0)) === 1 &&
          t.board[k] === t.board[i] &&
          !q.includes(k)
        )
          q.push(k)
    return q
  }
  function groups() {
    return range(36)
      .map(cluster)
      .filter((q) => q.length >= 2)
  }
  function rescue() {
    if (groups().length) return
    t.board = shuffle(t.board)
    if (!groups().length) t.board[1] = t.board[0]
  }
  function draw(msg = 'Tap a touching group of two or more. Tap it again to pack it.') {
    rescue()
    save()
    modal(
      'Trinket rush · ' + stage,
      '<div class="line"><b>' +
        t.left +
        ' moves</b>' +
        t.goals.map((v, i) => '<b class="quota">' + icon(deck[i]) + ' ' + (v || '✓') + '</b>').join('') +
        '<b>' +
        t.score +
        ' pts</b></div>' +
        '<div class="board rush" style="--n:6">' +
        t.board
          .map((v, i) =>
            btn(
              icon(deck[v]),
              'pack:' + i,
              sel.includes(i) ? 'lit' : '',
              'aria-label="' + items[deck[v]] + ' ' + (i + 1) + '"'
            )
          )
          .join('') +
        '</div>' +
        '<small>' +
        msg +
        '</small>' +
        pile(
          btn('Mix · ' + t.mixes, 'mix', 'pill', t.mixes ? '' : 'disabled'),
          btn('Hint', 'packHint'),
          btn('Save & leave', 'close', 'link')
        )
    )
  }
  actions.mix = () => {
    if (t.mixes > 0) {
      t.mixes--
      sel = []
      t.board = shuffle(t.board)
      draw()
    }
  }
  actions.packHint = () => {
    const value = (g) => g.length * (t.goals[t.board[g[0]]] ? 3 : 1)
    sel = groups().sort((a, b) => value(b) - value(a))[0]
    draw('Try this cluster. Six or more gives you another move.')
  }
  actions.pack = (n1) => {
    let i = +n1
    if (!sel.includes(i)) {
      sel = cluster(i)
      if (sel.length < 2) {
        sel = []
        return draw('Find matching neighbors above, below or beside each other.')
      }
      return draw(
        'Pack ' +
          sel.length +
          ' for ' +
          sel.length ** 2 +
          ' points' +
          (sel.length >= 6 ? ' and an extra move!' : '.')
      )
    }
    let v = t.board[i]
    if (v < 3) t.goals[v] = Math.max(0, t.goals[v] - sel.length)
    t.score += sel.length ** 2
    if (sel.length < 6) t.left--
    sel.forEach((k) => (t.board[k] = null))
    for (let x = 0; x < n; x++) {
      let col = range(n)
        .map((y) => t.board[x + y * n])
        .filter((v) => v != null)
      for (let y = n - 1; y >= 0; y--) t.board[x + y * n] = col.pop()
    }
    fill(t.board, Math.random)
    sel = []
    chime(true)
    if (!t.goals.some(Boolean)) {
      s.shelf = stage + 1
      delete s.tiles
      finish('rush', 'Shelf ' + stage + ' packed. A perfect little display!', {
        points: 18,
        preferred: deck[0],
        score: t.score + t.left * 20,
        label: 'Next shelf',
        action: 'rush',
        extra: btn('My backpack', 'bag'),
      })
    } else if (!t.left) {
      delete s.tiles
      save()
      modal(
        'So close!',
        '<p>Try clearing underneath the pieces you want to bring together. Big groups earn free moves.</p>' +
          go('Try shelf ' + stage + ' again', 'rush')
      )
    } else draw()
  }
  draw()
}
actions.rush = puzzle
let route = null
const dates = [
  ['Mat to mocha', 'stretch', 'coffee', 'dog'],
  ['Do as I say', 'says', 'tidy', 'claw'],
  ['Boots next time', 'park', 'shoes', 'swap'],
  ['Kitchen dance party', 'tidy', 'bake', 'brew'],
  ['That Saturday', 'stretch', 'dog', 'color'],
  ['Christmas at the farm', 'lights', 'color', 'claw'],
  ['St. Pete for two', 'coffee', 'plates', 'color'],
  ['Bag full of whimsy', 'claw', 'rush', 'swap'],
  ['Before your shift', 'water', 'tidy', 'coffee'],
  ['Rainy afternoon', 'brew', 'rush', 'lights'],
  ['Dinner and a show', 'plates', 'bake', 'lights'],
  ['My good helper', 'shoes', 'tidy', 'bake'],
  ['One more side quest', 'park', 'dog', 'claw'],
  ['On my word', 'says', 'stay', 'echo'],
  ['Two cups to go', 'pour', 'foam', 'fetch'],
  ['A walk after dark', 'trek', 'radar', 'shoes'],
  ['Puppy school', 'run', 'stay', 'fetch'],
  ['Our little record', 'echo', 'duet', 'loop'],
  ['Lanterns for two', 'noodle', 'serve', 'ride'],
  ['Farm stand flowers', 'bloom', 'ride', 'lights'],
]
function dateMenu() {
  const order = shuffle(range(dates.length), seeded(s.date * 41)).filter((i) => dates[i].slice(1).every(canPlay))
  if (!order.length) return lead()
  modal(
    'Pick a date',
    jeff(
      'I’ll handle the details. Want to pick the first stop?',
      'Give me your leash. Three stops and a cuddle when we get home.',
      'Such a needy thing. Can’t even pick a date without my help? I’ll take that pink leash.'
    ) +
      (route ? go('Continue · ' + route.title, 'lead') : '') +
      go(tone ? 'Hand Jeff my leash' : 'Surprise me', 'date:' + order[0]) +
      order
        .slice(1, 4)
        .map((i) =>
          tile(
            images[dates[i][1]],
            dates[i][0],
            dates[i]
              .slice(1)
              .map((k) => names[k])
              .join(' · '),
            'date:' + i
          )
        )
        .join('') +
      btn('See all dates · ' + dates.filter((d) => d.slice(1).every(canPlay)).length, 'allDates') +
      '<small>Three stops in one session. New choices each day. Complete the date for 15 bonus points.</small>'
  )
}
function guided() {
  let k = route.keys[route.at]
  let steps = route.keys
    .map(
      (v, i) =>
        '<span class="' +
        (i < route.at ? 'complete' : i === route.at ? 'now' : '') +
        '">' +
        (i <= route.at ? icon(images[v]) : '?') +
        '</span>'
    )
    .join('<b>⟡</b>')
  modal(
    route.title,
    '<div class="chain">' +
      steps +
      '</div>' +
      jeff(
        [
          'I’ve got us. Here’s our first stop.',
          'That’s one down. Come with me.',
          'Last stop. You’re doing so good.',
        ][route.at],
        [
          'That pink collar you picked? Heart charm on, leash clipped. Stay close.',
          'One gentle tug. Back at my side, pet.',
          'Last stop, puppy. Keep that heart charm right where I can see it.',
        ][route.at],
        [
          'Pretty collar. Empty head. Give me the leash, dumb girl. I’ll handle the rest.',
          'I give that leash one tug and you forget what you were about to say. Good pet.',
          'Look at you, all needy for one more order. Here it is, pretty thing.',
        ][route.at]
      ) +
      tile(images[k], names[k], tone ? 'Yes, Sir ♡' : 'Let’s go', k) +
      pile(
        btn(tone ? 'Can I have a hint, Sir?' : 'A hint?', 'guideHint'),
        btn('Tease back', 'brat'),
        btn('Trade this stop', 'reroute'),
        btn('End date', 'endDate', 'link')
      )
  )
}
function routeProgress(k) {
  if (!route || route.keys[route.at] !== k) return ''
  if (++route.at < 3)
    return tile(
      15,
      'Stop ' + route.at + ' complete',
      tone ? 'Tug the leash for your next order' : 'Where to next?',
      'lead'
    )
  let title = route.title
  route = null
  earn(15)
  s.dateCount = (s.dateCount || 0) + 1
  save()
  return (
    tile(15, title + ' ♡', 'All three stops! +15 bonus points · More dates', 'dates') +
    btn(tone ? 'Unclip & cuddle' : 'Cuddle time', 'soft', 'link')
  )
}
Object.assign(actions, {
  dates: dateMenu,
  allDates: () =>
    modal(
      'All our dates',
      dates
        .map(([name, ...steps], i) =>
          tile(images[steps[0]], name, steps.map((k) => names[k]).join(' · '), 'date:' + i)
        )
        .join('')
    ),
  date: (n) => {
    let [title, ...keys] = dates[n]
    route = { title, keys, at: 0 }
    guided()
  },
  endDate: () => {
    route = null
    actions.soft()
  },
  reroute: () => {
    route.keys[route.at] = shuffle(games.filter((k) => !route.keys.includes(k) && canPlay(k)))[0]
    guided()
  },
  guideHint: () => {
    let k = route.keys[route.at]
    let tips = {
      stay: 'Only the word Now counts. Wait for the heart to change color.',
      echo: 'Watch the little counter. Even identical signals count separately.',
      pour: 'Hold until you reach the stripes. If you go past them, hold Tip out.',
      foam: 'Trace a few dots at a time. Lift your finger and start again at any gap.',
      fetch: 'Aim ahead. The pup keeps running while the ball is in the air.',
      trek: 'Hold on a straight stretch to walk to its end. Gather every firefly first.',
      radar: 'Sweep slowly from left to right. Turn when the pings slow down.',
      run: 'As the fence approaches your feet, jump. Duck under the striped gates.',
      duet: 'Play when the note is right over the matching letter.',
      loop: 'Try making a staircase across four rows of keys.',
      noodle: 'Look for two strands that cross. Move a pearl around the other strand.',
      serve: 'Check the ticket again after every catch. The order changes.',
      ride: 'Tap the lane with the next star to go straight there.',
      bloom: 'You can catch glowing berries too. They earn extra points.',
      says: 'Watch for the exact words at the start. If they’re missing, hold still.',
      stretch: 'Say each move to yourself as you watch. You can replay the whole sequence.',
      park: 'Palms first. That box by the roots belongs to the second clue.',
      plates: 'Work across a row. Remember the first spot where you see each dish.',
      dog: 'Start with the job that only sits to the left of others.',
      claw: 'Wait for the claw to swing back toward the prize. Aim for the middle.',
      lights: 'Hint shows one switch on the way to a solution.',
      tidy: 'Slippers count as closet things.',
      coffee: 'Read the ticket from number one down.',
      brew: 'Build the layers in ticket order.',
      eggs: 'Fill the blank slices first. Then use short bursts of heat.',
      pasta: 'Twirl big circles, then tap when you cover the basil.',
      bake: 'Pair up the cookies across each row.',
      shoes: 'You can drag a finger right through the mud.',
      color: 'Pick any page and fill eight shapes with any colors. Sign it to finish.',
      swap: 'Choose what you want first. Then choose a different charm to leave.',
      water: 'Wait for the moving line to reach the green band.',
      rush: 'Think about what will fall when you take a cluster. Groups of six earn a free turn.',
    }
    modal(
      'Of course ♡',
      jeff(tips[k], tips[k] + ' Good pet for asking.') + go('I’m ready', k) + btn('Go back', 'lead')
    )
  },
})

actions.leash = () =>
  modal(
    'Pink leash',
    jeff(
      'What do you feel like?',
      'Come here, pet. Pick one, or let me take over.',
      'Your favorite color and the heart charm you asked for. What does my dumb girl want?'
    ) +
      (tone === 2 ? go('Report to Sir', 'report') : '') +
      tile(15, 'Jeff says', 'Listen for the right cue', 'says') +
      tile(
        1,
        route ? 'Continue our date' : 'Take the lead',
        'Three stops, one at a time',
        route ? 'lead' : 'dates'
      ) +
      pile(btn('Tease back', 'brat'), btn('Change style', 'tone'), btn('Unclip', 'soft'))
  )
actions.says = () => {
  const cues = tone ? ['Heel', 'Eyes up', 'Paw', 'Sit', 'Spin'] : ['Clap', 'Wave', 'Look up', 'Spin', 'Hop']
  const prefix = tone ? 'Sir says' : 'Jeff says'
  const level = skill('says'),
    rounds = 5 + level
  let step = 0,
    miss = 0,
    call = '',
    answer,
    ok = '',
    last = -1
  function draw() {
    const options = cues.slice(0, Math.min(5, level + 2))
    let n = shuffle(range(options.length).filter((v) => v !== last))[0]
    last = n
    const bait = tone
      ? ['Be a good pet and', 'Jeff says', 'Pretty please,', 'I want you to']
      : ['Pretty please,', 'Biscuit says', 'I want you to', 'Melody says']
    let real = step === 0 || random(10) > 3
    call = (real ? prefix : shuffle(bait)[0]) + ' ' + options[n].toLowerCase() + '.'
    answer = real ? n : -1
    modal(
      tone ? 'On the pink leash' : 'Jeff says',
      jeff(
        'Only follow orders that start with “Jeff says”. Otherwise hold still.',
        'Only move when you see “Sir says”. Otherwise hold still.',
        'Can’t think straight in that collar? One rule, dumb girl. Only move for “Sir says”. Otherwise hold still.'
      ) +
        '<small>Round ' +
        (step + 1) +
        ' of ' +
        rounds +
        ' · In-game buttons only</small><div class="call">' +
        actor() +
        '<h3>' +
        call +
        '</h3></div>' +
        pile(...options.map((c, i) => btn(c, 'obey:' + i)), go('Hold still', 'obey:-1')) +
        '<small id="obeyTip">' +
        ok +
        '</small>' +
        btn('Tease back', 'push', 'link')
    )
  }
  actions.push = () => {
    $('#obeyTip').textContent = tone
      ? 'A tug back? Cute. Now read the first two words again, pet.'
      : 'Oh, you’re playing it that way? Read the first two words again.'
  }
  actions.obey = (n) => {
    if ($('.call').dataset.playing) return
    if (+n !== answer) {
      miss++
      $('#obeyTip').textContent =
        answer === -1
          ? tone === 2
            ? 'That desperate to obey? Read it again, dumb girl. I didn’t say “Sir says”.'
            : 'I didn’t say “' + prefix + '”. Hold still for this one.'
          : tone === 2
          ? 'Five little words and I still have to spell it out for you? Try that order again.'
          : 'That one counts. Try the move I asked for.'
      return
    }
    ok = answer === -1 ? 'Caught me! You waited.' : tone ? 'Good pet. Stay close.' : 'You got it!'
    chime(true)
    $('#obeyTip').textContent = ok
    const stage = $('.call')
    stage.dataset.playing = 'true'
    $$('[data-do^="obey:"]').forEach((b) => (b.disabled = true))
    const player = performer(stage),
      start = performance.now()
    player.play(answer === -1 ? 'Wait' : cues[answer], 0, 0.72)
    let handle
    function perform(now) {
      const t = (now - start) / 1000
      player.frame(t)
      if (t < 0.78) handle = requestAnimationFrame(perform)
      else advance()
    }
    handle = requestAnimationFrame(perform)
    cleanup = () => cancelAnimationFrame(handle)
  }
  function advance() {
    if (++step === rounds)
      return finish('says', 'You caught my tricks. I like having you right here.', {
        score: Math.max(20, rounds * 50 - 10 * miss),
        pet: 'Good pet. Even when I tried to trick you, you listened. Come closer.',
        mean: 'Even my favorite empty-headed toy knows when to obey. Good girl. Come here for a kiss.',
      })
    draw()
  }
  draw()
}
