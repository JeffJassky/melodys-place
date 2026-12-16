'use strict'
const tones = [60, 64, 67, 72],
  keys = ['A', 'S', 'D', 'F']
function keySound(n, delay = 0) {
  voice(midi(tones[n]), 0.46, 0.16, 'triangle', delay)
  voice(midi(tones[n] + 12), 0.27, 0.042, 'sine', delay)
  const el = $$('.padKey')[n]
  el?.animate(
    [
      { translate: '0 4px', filter: 'brightness(1.6)' },
      { translate: '0 0', filter: 'none' },
    ],
    { duration: 230 }
  )
}
function beatGrid(g) {
  g.arena.innerHTML =
    '<div class="lanes">' +
    keys.map((k, i) => '<div class="lane"><span>' + k + '</span></div>').join('') +
    '</div>'
  g.controls(keys)
  playing = 'duet'
  mix()
  let queue = [],
    count = 0,
    combo = 0,
    next = 0.65,
    interval = 0.8 - g.level * 0.061,
    goal = 9 + g.level * 2,
    notes = shuffle([0, 1, 2, 1, 3, 2, 1, 0])
  function update() {
    g.objective('Notes ' + count + ' / ' + goal + ' · Combo ' + combo, count, goal)
  }
  g.press = (n) => {
    if (!Number.isInteger(n) || n > 3) return
    keySound(n)
    let note = queue.find((q) => q.n === n && !q.hit && Math.abs(g.t - q.target) < 0.29)
    if (!note) {
      if (queue.some((q) => !q.hit && Math.abs(g.t - q.target) < 0.29)) combo = 0
      update()
      return
    }
    note.hit = true
    note.el.remove()
    combo++
    count++
    let perfect = Math.abs(note.target - g.t) < 0.12
    g.add((perfect ? 100 : 60) + combo * 3)
    g.say(perfect ? 'Perfect!' : 'In time!', 'bell')
    update()
    if (count === goal) g.win('That was our song! You took the high notes and I got the bass.')
  }
  let i = 0
  g.tick = (dt, t) => {
    if (t >= next) {
      let n = notes[i++ % 8],
        el = document.createElement('b')
      el.textContent = '♫'
      $$('.lane')[n].append(el)
      queue.push({ el, n, target: next + 2 })
      next += interval
      voice(midi([36, 41, 43, 40][Math.floor(i / 4) % 4]), interval, 0.11, 'triangle')
    }
    for (const q of queue) {
      q.el.style.top = 83 - (q.target - t) * 41 + '%'
      if (!q.hit && t > q.target + 0.29) {
        q.hit = true
        q.el.remove()
        combo = 0
        update()
        g.say('Wait for the circles to meet.', 'miss')
      }
    }
    queue = queue.filter((q) => !q.hit)
  }
  update()
}
actions.duet = () =>
  arcade('duet', 'Play A S D F or tap the matching key as each note reaches its ring.', 42, beatGrid)
actions.loop = () =>
  arcade(
    'loop',
    'Switch notes on and off to build an eight-step loop. Use at least four beats and three pitches, then save your track.',
    0,
    (g) => {
      let pattern = (s.loop || range(32).map(() => 0)).slice(),
        step = -1,
        next = 0,
        muted = false
      playing = 'loop'
      mix()
      g.arena.innerHTML =
        '<div class="seq">' +
        range(32)
          .map((i) =>
            btn(
              ['E', 'G', 'C', 'E⁺'][Math.floor(i / 8)],
              'bit:' + i,
              'silent bit',
              'aria-label="Pitch ' + (1 + Math.floor(i / 8)) + ', beat ' + ((i % 8) + 1) + '"'
            )
          )
          .join('') +
        '</div>'
      g.pad.innerHTML = pile(
        btn('Clear', 'clearSeq'),
        btn('Pause beat', 'muteSeq'),
        go('Save track', 'saveSeq')
      )
      const bits = $$('.bit')
      function paint() {
        let notes = new Set(),
          times = new Set()
        bits.forEach((b, i) => {
          b.classList.toggle('enabled', !!pattern[i])
          b.setAttribute('aria-pressed', !!pattern[i])
          if (pattern[i]) {
            notes.add(i >> 3)
            times.add(i % 8)
          }
        })
        g.objective(
          notes.size + ' pitches · ' + times.size + ' beats',
          Math.min(3, notes.size) + Math.min(4, times.size),
          7
        )
        return times.size >= 4 && notes.size >= 3
      }
      actions.bit = (i) => {
        if (g.active) {
          pattern[i] = 1 - pattern[i]
          if (pattern[i]) voice(midi([52, 55, 60, 64][i >> 3]), 0.36, 0.14)
          paint()
        }
      }
      actions.clearSeq = () => {
        pattern.fill(0)
        paint()
      }
      actions.muteSeq = () => {
        muted = !muted
        $('[data-do=muteSeq]').textContent = muted ? 'Play beat' : 'Pause beat'
      }
      actions.saveSeq = () => {
        if (!g.active) return
        if (!paint()) return g.say('Turn on three rows and four columns.', 'miss')
        s.loop = pattern
        g.add(100)
        g.win('Your loop is playing in the living room. Come sit with me.')
      }
      g.tick = (dt, t) => {
        if (t < next || muted) return
        step = (step + 1) % 8
        next = t + 30 / 112
        bits.forEach((b, i) => {
          b.classList.toggle('beat', i % 8 === step)
          if (pattern[i] && i % 8 === step) voice(midi([52, 55, 60, 64][i >> 3]), 0.43, 0.14, 'triangle')
        })
        if (!(step % 2)) voice(130, 0.2, 0.11, 'sine', 0, 46)
      }
      paint()
    }
  )
// Signed indices mirror a drawing for the second half of a turn.
// Frames 0–15 live on tricks.webp. Frames 16–31 are on the locomotion sheet.
const tricks = {
  Wave: [0, 1, 2, 3, 2, 3, 2, 1, 0],
  'Look up': [4, 5, 6, 7, 7, 7, 6, 5, 4],
  Clap: [8, 9, 10, 11, 9, 8, 9, 10, 11, 11, 9, 8],
  Spin: [0, 17, 12, 13, 14, 15, -14, -13, 12, 17, 0],
  Heel: [14, 20, 21, 22, 23, 13, 12, 17, 0, 0],
  Paw: [0, 1, 2, 3, 3, 3, 2, 1, 0],
  Hop: [0, 17, 18, 30, 30, 30, 18, 17, 31],
  Sit: [12, 12, 17, 17, 0, 0, 0, 0, 0],
  Wait: [0, 0, 0, 0, 0, 0, 0, 0, 0],
}
tricks['Eyes up'] = tricks['Look up']
function performer(host) {
  const body = host.querySelector('.calfSprite'),
    sprite = body.querySelector('.pose')
  let move, start, duration, prev
  function frame(t) {
    if (!move) return
    const progress = clamp((t - start) / duration, 0, 1)
    if (progress === 1) {
      sprite.removeAttribute('style')
      delete body.dataset.move
      delete body.dataset.sheet
      move = null
      return
    }
    const frames = tricks[move],
      i = Math.floor(progress * frames.length)
    if (i === prev) return
    prev = i
    const index = frames[i],
      id = Math.abs(index) % 16
    body.dataset.sheet = Math.abs(index) < 16 ? 'tricks' : 'travel'
    sprite.style.backgroundPosition = ((id % 4) * 100) / 3 + '% ' + ((id >> 2) * 100) / 3 + '%'
    sprite.style.transform = index < 0 ? 'scaleX(-1)' : 'none'
    const lift =
      move === 'Hop'
        ? -20 * Math.sin(progress * Math.PI)
        : move === 'Spin'
        ? -6 * Math.sin(progress * Math.PI)
        : 0
    const x = move === 'Heel' ? -28 * (1 - Math.min(1, progress * 1.5)) : 0
    sprite.style.translate = x + '% ' + lift + '%'
  }
  return {
    frame,
    play(label, t, seconds) {
      body.dataset.move = move = label
      start = t
      duration = seconds
      prev = -1
      frame(t)
    },
  }
}
function instruction(g) {
  g.arena.innerHTML =
    '<div class="conversation"><div class="you">' +
    actor() +
    '</div><div class="speech" aria-live="polite"></div></div>'
  const msg = g.arena.querySelector('.speech')
  const biscuit = performer(g.arena)
  function say(text, move = 'Wait', length = 0.64) {
    msg.innerHTML = text
    biscuit.play(move, g.t, length)
  }
  say.frame = biscuit.frame
  return say
}
actions.stay = () =>
  arcade(
    'stay',
    'Wait through the fake cues. Tap the heart or press Space only when Jeff says “Now”. A miss gives you another cue.',
    38,
    (g) => {
      const say = instruction(g),
        goal = 4 + g.level
      let phase = 'wait',
        until = 0,
        count = 0,
        next = 0,
        attempt = 0
      g.controls(['♡'])
      const heart = $('.padKey')
      function progress() {
        g.objective('On cue · ' + count + ' / ' + goal, count, goal)
      }
      function reset() {
        phase = 'wait'
        until = g.t + 1.5 + Math.random() * 1.55
        next = g.t + 0.62
        heart.classList.remove('yes')
        say(
          [
            'Wait for my word.',
            'Stay, pet. Eyes on me.',
            'Pretty, empty-headed thing. One word. Even you can hold on to that.',
          ][tone]
        )
      }
      function miss(message) {
        phase = 'rest'
        until = g.t + 0.8
        heart.classList.remove('yes')
        say(message)
        fx('miss')
      }
      g.start = reset
      g.press = (k) => {
        if ((k !== 0 && k !== ' ') || phase === 'rest') return
        if (phase !== 'go')
          return miss(
            tone === 2 ? 'Can’t hold still, dumb girl? Wait until I say “Now”.' : 'Almost! Wait for “Now”.'
          )
        let delta = g.t - attempt
        count++
        g.add(Math.round(70 + Math.max(0, 80 - delta * 90)))
        progress()
        fx('star')
        say(
          ['There you go!', 'That’s my good pet.', 'There’s my obedient little toy.'][tone] +
            '<small>' +
            Math.round(delta * 1000) +
            ' ms</small>',
          'Clap'
        )
        phase = 'rest'
        until = count === goal && g.timed ? Math.min(37.94, g.t + 0.92) : g.t + 0.92
        heart.classList.remove('yes')
      }
      g.tick = (dt, t) => {
        say.frame(t)
        if (t >= until) {
          if (count === goal)
            return g.win('You caught the cue every time that counted. Come here, good girl.')
          if (phase === 'rest') reset()
          else if (phase === 'wait') {
            phase = 'go'
            attempt = t
            until = t + 1.68 - g.level * 0.149
            say('Now!', 'Look up', 0.6)
            fx('bell')
            heart.classList.add('yes')
          } else miss('Next one’s yours.')
        } else if (phase === 'wait' && t > next) {
          say(shuffle(['Not yet…', 'Almost…', 'Ready?', 'On three?', 'One…', 'Two…'])[0], 'Look up', 0.55)
          next = t + 0.63
          fx('step')
        }
      }
      progress()
    }
  )
actions.echo = () =>
  arcade(
    'echo',
    'Watch Biscuit follow the cues. On your turn, repeat the moves with the buttons or A S D F.',
    0,
    (g) => {
      const say = instruction(g)
      const labels = tone ? ['Heel', 'Eyes up', 'Paw', 'Spin'] : ['Wave', 'Look up', 'Clap', 'Spin']
      const seq = [random(4), random(4)]
      const pending = []
      const tempo = 1.06 - g.level * 0.062
      let index,
        phase,
        next,
        round = 0,
        highlighted
      g.controls(labels)
      const pads = [...g.pad.querySelectorAll('.padKey')]
      function cue(n, demo) {
        keySound(n)
        highlighted = pads[n]
        highlighted.classList.add('lit')
        const length = demo ? tempo : 0.61
        const counter = demo
          ? '<small>' + index + ' / ' + seq.length + '</small>'
          : '<span class="doneCues">' + '♥ '.repeat(index) + '♡ '.repeat(seq.length - index) + '</span>'
        say(labels[n] + counter, labels[n], length * 0.91)
        next = g.t + length
      }
      function start() {
        index = 0
        phase = 'watch'
        next = g.t + 0.95
        say(['Watch Biscuit.', 'Watch closely, pet.', 'I’ll call the moves. Pay attention.'][tone])
        g.objective('Round ' + (round + 1) + ' / 3 · ' + seq.length + ' cues', round, 3)
      }
      g.start = start
      g.tick = () => {
        say.frame(g.t)
        if (g.t < next) return
        highlighted?.classList.remove('lit')
        highlighted = null
        if (phase === 'rest') return start()
        if (phase === 'watch') {
          if (index < seq.length) return cue(seq[index++], true)
          phase = 'repeat'
          index = 0
          g.objective('Round ' + (round + 1) + ' / 3 · Your turn', round, 3)
          say('Your turn ♡')
          return
        }
        if (index === seq.length) {
          g.add(80)
          if (++round === 3)
            return g.win('You followed every signal. Good girl, I love having your attention.')
          beatBreak('Round ' + round + ' complete!')
          seq.push(random(4))
          if (g.level >= 3 && round === 1) seq.push(random(4))
          phase = 'rest'
          say('Nicely done!', 'Hop')
          next = g.t + 1
          return
        }
        if (!pending.length) return
        const n = pending.shift()
        if (seq[index] !== n) {
          pending.length = 0
          say('Once more together.')
          fx('miss')
          phase = 'rest'
          next = g.t + 1
          return
        }
        index++
        cue(n, false)
      }
      // A fast series of taps still plays every response, including the last one.
      g.press = (n) => {
        if (
          phase === 'repeat' &&
          Number.isInteger(n) &&
          n >= 0 &&
          n < 4 &&
          pending.length + index < seq.length
        )
          pending.push(n)
      }
    }
  )
rollover()
home()
