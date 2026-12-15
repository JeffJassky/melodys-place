'use strict'
const clamp = (n, a, b) => Math.max(a, Math.min(n, b))
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
let currentRound
const setPos = (el, x, y) => {
  el.style.left = x + '%'
  el.style.top = y + '%'
}
function arcade(key, tip, seconds, setup) {
  if (currentRound) currentRound.dispose()
  closePanel()
  unlock()
  if (room !== placeFor(key)) travel(placeFor(key))
  const location = placeFor(key),
    level = skill(key)
  let frame = 0,
    last = 0,
    t = 0,
    paused = false,
    running = false,
    finished = false,
    ended = false
  const root = document.createElement('section')
  root.id = 'arcade'
  root.className = 'game-' + key
  root.innerHTML = `<div class="stagebg ${location}"></div><header>${btn(
    '‹ ' + (atlas[location]?.[0] || 'Kitchen'),
    'leaveGame',
    'exitGame'
  )}<div><h2>${names[key]}</h2><small>${
    route?.keys[route.at] === key ? 'Stop ' + (route.at + 1) + '/3 · ' : ''
  }Level ${level} · Best ${s.best[key] || 0}</small></div>
 <div class="timing"><b class="clockRound">${seconds ? seconds + 's' : '∞'}</b>${btn(
    'Ⅱ',
    'breakGame',
    'round',
    'aria-label="Pause game"'
  )}</div></header>
 <div class="progressStrip"><span class="mission"></span><div><i></i></div><b class="pointsNow"></b></div>
 <div class="arena"></div>
 <footer><div class="guide">${tip}</div><div class="pad"></div></footer>
 <div class="veil"><div class="ready"> ${actor('melody', 'wave')}<div><h2>${
    names[key]
  }</h2><p>${tip}</p><p class="bestTip"></p><div class="wrap">${go(
    seconds ? 'Start · ' + seconds + 's' : 'Play',
    'beginGame'
  )}${seconds ? btn('Untimed', 'practice') : ''}${btn('Back', 'leaveGame', 'link')}</div></div></div></div>`
  $('#game').append(root)
  const arena = $('.arena'),
    pad = $('.pad'),
    veil = $('.veil'),
    guide = $('.guide')
  let total = seconds,
    score = 0,
    signal = new AbortController(),
    feedbackUntil = 0,
    intermission = null
  function listen(el, event, fn) {
    el.addEventListener(event, fn, { signal: signal.signal })
  }
  function render(now) {
    if (ended) return
    let dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    if (running && !paused && !finished && intermission) {
      intermission.left -= dt
      if (intermission.left <= 0) {
        const resume = intermission.resume
        intermission = null
        resume()
      }
    } else if (running && !paused && !finished) {
      t += dt
      if (feedbackUntil && t >= feedbackUntil) {
        feedbackUntil = 0
        guide.textContent = tip
      }
      g.tick(dt, t)
      if (ended) return
      if (total) {
        let remaining = Math.max(0, total - t)
        $('.clockRound').textContent = Math.ceil(remaining) + 's'
        root.classList.toggle('urgent', remaining < 8)
        if (!finished && remaining <= 0) g.loss()
      }
    }
    frame = requestAnimationFrame(render)
  }
  function dispose() {
    if (ended) return
    ended = true
    root.dispatchEvent(new Event('dispose'))
    cancelAnimationFrame(frame)
    signal.abort()
    root.remove()
    currentRound = null
    playing = ''
    mix()
  }
  function exit() {
    if (!finished || !veil.hidden) {
      dispose()
      travel(location)
    }
  }
  function pause() {
    if (!running || finished || paused) return
    paused = true
    g.cancel()
    veil.hidden = false
    veil.innerHTML = `<div class="ready"><div><h2>Paused</h2><p>${tip}</p><div class="wrap">${go(
      'Resume',
      'beginGame'
    )}${btn('Try again', 'retryGame')}${btn('Leave', 'leaveGame')}${
      tone ? btn('End play', 'stopRole') : ''
    }</div></div></div>`
  }
  actions.stopRole = () => {
    dispose()
    actions.soft()
  }
  actions.breakGame = pause
  actions.leaveGame = exit
  actions.retryGame = () => {
    dispose()
    run(key)
  }
  actions.beginGame = () => {
    if (ended || finished) return
    document.activeElement?.blur()
    veil.hidden = true
    paused = false
    last = 0
    if (!running) {
      running = true
      g.start()
    }
    fx('bell')
  }
  actions.practice = () => {
    total = 0
    $('.clockRound').textContent = '∞'
    actions.beginGame()
  }
  function eventPos(e) {
    let r = arena.getBoundingClientRect()
    return {
      x: clamp(((e.clientX - r.x) / r.width) * 100, 0, 100),
      y: clamp(((e.clientY - r.y) / r.height) * 100, 0, 100),
    }
  }
  let g = {
    key,
    level,
    root,
    arena,
    pad,
    listen,
    dispose,
    pause,
    tip,
    get t() {
      return t
    },
    get score() {
      return score
    },
    get active() {
      return !ended && running && !paused && !finished
    },
    get timed() {
      return !!total
    },
    hold(seconds, resume) {
      intermission = { left: seconds, resume }
    },
    get holding() {
      return !!intermission
    },
    tick() {},
    start() {},
    cancel() {},
    down() {},
    move() {},
    up() {},
    press() {},
    release() {},
    objective(text, n, max) {
      $('.mission').textContent = text
      $('.progressStrip i').style.width = clamp((n / max) * 100, 0, 100) + '%'
      $('.pointsNow').textContent = score + ' pts'
    },
    add(n = 10) {
      score = Math.max(0, score + n)
      $('.pointsNow').textContent = score + ' pts'
    },
    say(str, sound = 'star') {
      guide.textContent = str
      feedbackUntil = t + 2
      fx(sound)
    },
    controls(choices) {
      pad.innerHTML = choices.map((x, i) => btn(x, 'padKey:' + i, 'padKey silent')).join('')
    },
    win(msg, bonus = 0, resultOptions = {}) {
      if (finished || ended) return
      finished = true
      g.add(bonus + (total && key !== 'foam' ? Math.ceil(Math.max(0, total - t)) * 2 : 0))
      $('.progressStrip i').style.width = '100%'
      fx('win')
      root.classList.add('victory')
      const result = () => {
        if (ended) return
        dispose()
        finish(key, msg, {
          points: total ? 20 : 12,
          score: Math.max(score, 1),
          action: location,
          label: 'Back to ' + (atlas[location]?.[0] || 'Kitchen'),
          ...resultOptions,
        })
      }
      setTimeout(result, 750)
    },
    loss(msg = 'Time’s up!') {
      finished = true
      fx('miss')
      veil.hidden = false
      veil.innerHTML = `<div class="ready">${actor()}<div><h2>${msg}</h2><p>${
        $('.mission').textContent
      } · ${score} points</p><p>Try again, or take as long as you need.</p><div class="wrap">${go(
        'Retry',
        'retryGame'
      )}${btn('Untimed', 'unlimitedRetry')}${btn('Back', 'leaveGame', 'link')}</div></div></div>`
      actions.unlimitedRetry = () => {
        actions.retryGame()
        actions.practice()
      }
    },
  }
  currentRound = g
  actions.padKey = () => {}
  listen(root, 'click', (e) => {
    let b = e.target.closest('.padKey')
    if (b && g.active && e.detail === 0) g.press(+b.dataset.do.split(':')[1])
  })
  listen(arena, 'pointerdown', (e) => {
    if (!g.active || !e.isPrimary || e.target.closest('button')) return
    arena.setPointerCapture(e.pointerId)
    g.down(eventPos(e), e)
  })
  listen(arena, 'pointermove', (e) => {
    if (g.active && e.isPrimary) g.move(eventPos(e), e)
  })
  listen(arena, 'pointerup', (e) => {
    if (g.active && e.isPrimary) g.up(eventPos(e), e)
  })
  listen(arena, 'pointercancel', () => g.cancel())
  listen(pad, 'pointerdown', (e) => {
    let b = e.target.closest('.padKey')
    if (b && g.active) {
      b.setPointerCapture(e.pointerId)
      g.press(+b.dataset.do.split(':')[1])
    }
  })
  for (let evt of ['pointerup', 'pointercancel'])
    listen(pad, evt, (e) => {
      if (g.active) g.release(e)
    })
  listen(document, 'keydown', (e) => {
    if (e.key === 'Escape') {
      if (finished) {
        if (!veil.hidden) exit()
      } else paused || !running ? exit() : pause()
      return
    }
    if (!g.active || e.repeat) return
    const k = ['a', 's', 'd', 'f', 'g', 'h'].indexOf(e.key.toLowerCase())
    if (
      ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(e.key) ||
      k >= 0 ||
      /^[1-6]$/.test(e.key)
    ) {
      e.preventDefault()
      g.press(k >= 0 ? k : /^[1-6]$/.test(e.key) ? +e.key - 1 : e.key)
    }
  })
  listen(document, 'keyup', (e) => {
    if (g.active) g.release(e)
  })
  listen(document, 'visibilitychange', () => {
    if (document.hidden) pause()
  })
  listen(window, 'blur', pause)
  setup(g)
  $('.bestTip').textContent = $('.mission').textContent
  frame = requestAnimationFrame(render)
}
function fetchBall() {
  arcade(
    'fetch',
    'Drag from the ball toward the dog. The dots show your arc. Release so it lands in the moving ring.',
    50,
    (g) => {
      let p = { x: 15, y: 77 },
        aim = { x: 63, y: 72 },
        start = { ...p },
        flying = false,
        elapsed = 0,
        held = false,
        caught = 0,
        puppy = 74,
        angle = 0,
        goal = 3 + g.level
      g.arena.innerHTML = `<div class="thrower">${actor()}</div><div class="runnerDog running">${hound()}<div class="landing"></div></div><div class="dots">${range(
        15
      )
        .map(() => '<i></i>')
        .join('')}</div><div class="ball"></div>`
      const dog = $('.runnerDog'),
        ball = $('.ball'),
        dots = $$('.dots i')
      function objective() {
        g.objective('Catch ' + caught + ' / ' + goal + ' throws', caught, goal)
      }
      function path(f) {
        return {
          x: start.x + (aim.x - start.x) * f,
          y: start.y - 4 * f * (1 - f) * (20 + (aim.x - start.x) * 0.53),
        }
      }
      function update() {
        setPos(ball, p.x, p.y)
        dots.forEach((el, i) => {
          let v = path((i + 1) / 15)
          setPos(el, v.x, v.y)
        })
      }
      function target(v) {
        aim.x = clamp(v.x, 32, 94)
        update()
      }
      function launch() {
        if (flying) return
        held = false
        flying = true
        elapsed = 0
        $('.dots').hidden = true
        $('.thrower').classList.add('wave')
        fx('jump')
      }
      g.down = (v) => {
        if (!flying) {
          held = true
          if (v.x > 27) target(v)
        }
      }
      g.move = (v) => {
        if (held) target(v)
      }
      g.up = (v) => {
        if (held) {
          target(v)
          launch()
        }
      }
      g.cancel = () => (held = false)
      g.press = (k) => {
        if (k === ' ') launch()
        if (!flying) target({ x: aim.x + (k === 'ArrowLeft' ? -3 : k === 'ArrowRight' ? 3 : 0) })
      }
      g.tick = (dt, t) => {
        angle += dt * (0.82 + g.level * 0.13)
        puppy = 69 + Math.sin(angle) * 20
        dog.style.left = puppy + '%'
        dog.classList.toggle('reverse', Math.cos(angle) < 0)
        if (flying) {
          elapsed += dt
          let f = elapsed / 0.85
          p = path(Math.min(1, f))
          setPos(ball, p.x, p.y)
          ball.style.rotate = f * 640 + 'deg'
          if (f >= 1) {
            let delta = Math.abs(aim.x - puppy)
            if (delta < 11 - g.level * 0.8) {
              caught++
              g.add(Math.round(110 - 5 * delta))
              dog.animate([{ translate: '-50% 0' }, { translate: '-50% -32%' }, { translate: '-50% 0' }], {
                duration: 390,
              })
              g.say(delta < 3 ? 'Perfect catch!' : 'Right in the paws!', 'bark')
              objective()
              if (caught === goal)
                return g.win('You wore that pup right out! He’s flopped on your blanket and he isn’t moving.')
            } else
              g.say(
                aim.x < puppy ? 'A little farther right next throw.' : 'Aim farther left this time.',
                'miss'
              )
            flying = false
            p = { ...start }
            $('.dots').hidden = false
            $('.thrower').classList.remove('wave')
            update()
          }
        }
      }
      update()
      objective()
    }
  )
}
actions.fetch = fetchBall
function race(ride) {
  arcade(
    ride ? 'ride' : 'run',
    ride
      ? 'Steer the wagon into stars and around hay bales. Swipe between lanes or use the arrows.'
      : 'Run the course! Tap to jump fences. Swipe down or press ↓ to duck under striped gates.',
    ride ? 48 : 45,
    (g) => {
      const n = 6 + g.level,
        lanes = [25, 51, 77]
      let y = 1,
        jump = 0,
        duck = 0,
        done = 0,
        streak = 0,
        swipe = null,
        obstacles = [],
        gap = 0
      g.arena.innerHTML = `<div class="raceway">${lanes
        .map((v) => '<i style="top:' + v + '%"></i>')
        .join('')}</div><div class="sprinter running">${
        ride
          ? '<div class="cart">' + actor() + '<span class="wagonHeart">♥</span></div>'
          : actor('biscuit', 'walking') + hound()
      }</div>`
      let player = $('.sprinter')
      function paint() {
        g.objective((ride ? 'Stars ' : 'Gates ') + done + ' / ' + n + ' · Combo ' + streak, done, n)
      }
      function input(v) {
        if (ride) {
          y = clamp(y + v, 0, 2)
          fx('step')
        } else if (v < 0 && jump <= 0) {
          jump = 0.86
          duck = 0
          fx('jump')
        } else if (v > 0 && jump <= 0) {
          duck = 1
          fx('drop')
        }
      }
      g.press = (k) => input(k === 'ArrowDown' || k === 1 ? 1 : -1)
      g.controls(ride ? ['↑ Up', '↓ Down'] : ['↑ Jump', '↓ Duck'])
      g.down = (p) => {
        swipe = p
      }
      g.up = (p) => {
        if (!swipe) return
        let dy = p.y - swipe.y
        if (ride && Math.abs(dy) < 6) y = clamp(Math.round((p.y - 25) / 26), 0, 2)
        else input(dy > 6 ? 1 : -1)
        swipe = null
      }
      g.cancel = () => (swipe = null)
      g.tick = (dt, t) => {
        gap -= dt
        jump = Math.max(0, jump - dt)
        duck = Math.max(0, duck - dt)
        const height = jump ? Math.sin((jump / 0.86) * Math.PI) * 35 : 0
        setPos(player, 20, ride ? lanes[y] : 76 - height)
        player.classList.toggle('ducking', duck > 0)
        player.classList.toggle('airborne', jump > 0)
        if (gap <= 0) {
          const type = ride ? random(3) : random(2),
            o = document.createElement('div')
          o.className = 'obstacle'
          o.innerHTML = ride
            ? lanes
                .map(
                  (v, i) =>
                    `<div class="${i === type ? 'collect' : 'hay'}" style="top:${v}%">${
                      i === type ? '★' : ''
                    }</div>`
                )
                .join('')
            : type
            ? '<div class="ceiling">↓</div>'
            : '<div class="hurdle">↑</div>'
          g.arena.append(o)
          obstacles.push({ x: 110, type, o })
          gap = 2.1 - 0.115 * g.level + Math.random() * 0.55
        }
        for (let item of obstacles) {
          item.x -= dt * (32 + g.level * 3.8 + Math.min(8, t / 5))
          item.o.style.left = item.x + '%'
          if (item.x <= 20 && !item.seen) {
            item.seen = true
            if (ride ? item.type === y : item.type ? duck > 0 : height > 12) {
              done++
              streak++
              g.add(40 + streak * 10)
              g.say(streak > 2 ? 'Look at that streak!' : 'Nice!')
              if (ride)
                $('.cart .actor').animate(
                  [
                    { translate: '-50% 0' },
                    { translate: '-50% -18%', rotate: '7deg' },
                    { translate: '-50% 0' },
                  ],
                  { duration: 360 }
                )
              item.o.classList.add('passed')
            } else {
              streak = 0
              g.say(
                ride
                  ? 'Follow the star.'
                  : item.type
                  ? 'Swipe down for the overhead bar.'
                  : 'Jump a little before the fence.',
                'hit'
              )
              player.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 180, iterations: 3 })
            }
            paint()
            if (done === n)
              return g.win(
                ride
                  ? 'A whole wagon full of starlight! Hold on tight, I’m taking the long way back to the barn.'
                  : 'Look who just beat the puppy around the park!'
              )
          }
          if (item.x < -10) item.o.remove()
        }
        obstacles = obstacles.filter((i) => i.x >= -10)
      }
      paint()
    }
  )
}
actions.run = () => race(false)
actions.ride = () => race(true)
function pouring() {
  arcade(
    'pour',
    'Hold the matching ingredient to pour. Release in the striped band. Too much? Tip some out and try again.',
    50,
    (g) => {
      let ingredients = ['Espresso', 'Almond milk', 'Foam'],
        colors = ['#83402e', '#e6b578', '#fff3da'],
        part = 0,
        round = 0,
        held = -1,
        h = 0,
        targets = [],
        start = 0
      g.arena.innerHTML = `<div class="tapLine"></div><div class="glass"><div class="layers"></div><div class="fillBand"></div></div><div class="ticket"></div>`
      g.controls(ingredients.concat('Tip out'))
      function draw() {
        $('.ticket').innerHTML = `<small>Order ${round + 1} / 2</small><h2>${
          ingredients[part]
        }</h2><b>${Math.round(h)}% / ${targets[part]}%</b>`
        $('.fillBand').style.bottom = targets[part] - margin + '%'
        $('.fillBand').style.height = margin * 2 + '%'
        $('.layers').innerHTML = range(part + 1)
          .map(
            (i) =>
              `<div style="height:${(i === part ? h : targets[i]) - (targets[i - 1] || 0)}%;background:${
                colors[i]
              }"></div>`
          )
          .join('')
        g.objective(
          'Fill to ' + targets[part] + '% · ' + (round * 3 + part) + ' / 6 layers',
          round * 3 + part,
          6
        )
      }
      let margin = 8 - g.level
      function reset() {
        part = 0
        targets = [19 + random(13), 51 + random(14), 85 + random(6)]
        h = start = 0
        draw()
      }
      g.press = (k) => {
        if (!Number.isInteger(k) || k > 3) return
        if (k !== part && k !== 3)
          return g.say('This layer needs ' + ingredients[part].toLowerCase() + '.', 'miss')
        held = k
        $('.tapLine').style.background = colors[part]
        $('.tapLine').hidden = k === 3
        fx('pour')
      }
      g.cancel = () => {
        held = -1
        $('.tapLine').hidden = true
      }
      g.release = () => {
        if (held < 0) return
        g.cancel()
        if (Math.abs(h - targets[part]) <= margin) {
          g.add(Math.round(95 - 5 * Math.abs(h - targets[part])))
          g.say('That layer looks delicious!', 'bell')
          h = start = targets[part]
          part++
          if (part === 3) {
            if (++round === 2) {
              g.objective('Two drinks · 6 / 6 layers', 6, 6)
              return g.win('Two perfect layers of foam. Here, take the one with the extra drizzle.')
            }
            beatBreak('First cup ready!')
            return reset()
          }
        } else g.say(h > targets[part] ? 'Hold Tip out for a moment.' : 'Just a splash more.', 'drop')
        draw()
      }
      let tick = 0
      g.tick = (dt, t) => {
        if (held >= 0) {
          h = clamp(h + (held === 3 ? -22 : 22 + g.level * 4) * dt, start, 100)
          draw()
          if (t > tick) {
            tick = t + 0.2
            fx('pour')
          }
        }
      }
      g.cancel()
      reset()
    }
  )
}
actions.pourGame = pouring
actions.pour = pouring

function paintSurface(g, w = 900, h = 590) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  g.arena.append(canvas)
  const fit = () => {
    const scale = 0.985 * Math.min(g.arena.clientWidth / w, g.arena.clientHeight / h)
    canvas.style.width = w * scale + 'px'
    canvas.style.height = h * scale + 'px'
  }
  fit()
  const observer = new ResizeObserver(fit)
  observer.observe(g.arena)
  g.listen(g.root, 'dispose', () => observer.disconnect())
  const c = canvas.getContext('2d')
  const point = (p) => {
    const a = g.arena.getBoundingClientRect(),
      b = canvas.getBoundingClientRect()
    return {
      x: ((a.left + (p.x * a.width) / 100 - b.left) * w) / b.width,
      y: ((a.top + (p.y * a.height) / 100 - b.top) * h) / b.height,
    }
  }
  const circle = (x, y, r, fill, stroke, width = 3) => {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fillStyle = fill
    c.fill()
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = width
      c.stroke()
    }
  }
  const line = (points, col, size = 5) => {
    c.strokeStyle = col
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.lineWidth = size
    c.beginPath()
    points.forEach((p) => c.lineTo(p.x, p.y))
    c.stroke()
  }
  return { canvas, c, point, circle, line }
}
actions.foam = () =>
  arcade(
    'foam',
    'Trace the dots. Stray foam costs points. The heart is worth 15, the star 20 and the flower 25.',
    60,
    (g) => {
      let { c, point, circle, line } = paintSurface(g, 600, 600)
      const labels = ['Heart', 'Flower', 'Star'],
        worth = [15, 25, 20],
        marks = []
      let accuracy = 0,
        length = 0
      let paths = [],
        strokes = [],
        prev = null,
        round = 0,
        shape = 0,
        coverage = 0
      function draw() {
        c.clearRect(0, 0, 600, 600)
        circle(514, 296, 78, '#fff4da', '#9c5036', 6)
        circle(524, 296, 40, '#daa264', '#b77043', 7)
        circle(274, 300, 265, '#ffe9af', '#9b563f', 5)
        circle(274, 300, 247, '#fff9eb', '#eda46c', 7)
        circle(274, 300, 215, '#ac613a', '#743622', 6)
        for (let i = 0; i < 7; i++) circle(274, 300, 199 - i * 4, 'transparent', '#f2c07839', 3)
        for (const p of paths) if (!p.hit) circle(p.x, p.y, 4, '#ffdb8f')
        for (const stroke of strokes) {
          if (stroke.length < 3) circle(stroke[0].x, stroke[0].y, 11.5, '#fff4d7')
          else line(stroke, '#fff4d7', 23)
        }
        circle(paths[0].x, paths[0].y, 8, '#ff96a2')
        g.objective(
          labels[shape] +
            ' · ' +
            worth[shape] +
            ' pts' +
            ' · ' +
            Math.min(100, Math.round((coverage / done) * 100)) +
            '% covered  ·  ' +
            (round + 1) +
            '/3',
          round + Math.min(1, coverage / done),
          3
        )
      }
      // A design counts as finished once this share of its dots is traced.
      // The meter is scaled so it reads 100% at that point.
      const done = 0.94
      function next() {
        shape = [0, 2, 1][round]
        accuracy = length = 0
        coverage = 0
        prev = null
        strokes = []
        paths = range(88).map((i) => {
          let a = (i * Math.PI) / 44,
            r = shape === 2 ? 147 + 34 * Math.cos(5 * a) : 126 + 39 * Math.cos(6 * a)
          return shape
            ? { x: 274 + r * Math.sin(a), y: 300 - r * Math.cos(a) }
            : {
                x: 274 + 152 * Math.sin(a) ** 3,
                y:
                  280 - 10 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)),
              }
        })
        draw()
      }
      function stroke(v) {
        let p = point(v)
        if (Math.hypot(p.x - 274, p.y - 300) > 215) {
          prev = null
          return
        }
        if (!prev) {
          prev = p
          strokes.push([p])
        }
        if (dist(p, prev) > 62) {
          prev = null
          return
        }
        // Equal distances carry equal weight, independent of pointer event frequency.
        const distance = dist(p, prev),
          samples = Math.max(1, Math.ceil(distance / 4))
        const weight = (distance || (strokes.at(-1).length === 1 ? 5 : 0)) / samples
        for (let n = 1; n <= samples; n++) {
          const sample = {
            x: prev.x + ((p.x - prev.x) * n) / samples,
            y: prev.y + ((p.y - prev.y) * n) / samples,
          }
          let near = Infinity
          for (const z of paths) {
            const d = dist(z, sample)
            if (d < 30 - g.level * 2) z.hit = true
            if (d < near) near = d
          }
          accuracy += weight * clamp(1 - (near - 8) / 27, 0, 1)
          length += weight
        }
        strokes.at(-1).push(p)
        prev = p
        let now = paths.filter((p) => p.hit).length / paths.length
        if (Math.floor(now * 10) > Math.floor(coverage * 10)) fx('pour')
        coverage = now
        draw()
        if (coverage >= done) {
          const ratio = accuracy / Math.max(1, length)
          const points = Math.max(1, Math.round(ratio * worth[shape]))
          const mark = labels[shape] + ' · ' + points + ' / ' + worth[shape]
          marks.push(mark)
          g.add(points)
          drawing = false
          round++
          const card = document.createElement('div')
          card.className = 'cupScore'
          card.innerHTML = '<b>' + mark + '</b><small>' + Math.round(ratio * 100) + '% accuracy</small>'
          g.arena.append(card)
          fx('bell')
          g.hold(1.55, () => {
            card.remove()
            if (round === 3)
              return g.win('Three cups! Your latte art scored ' + g.score + ' out of 60.', 0, {
                points: Math.max(3, Math.round(g.score / 2)),
                extra:
                  '<div class="cupTotals">' + marks.map((mark) => '<b>' + mark + '</b>').join('') + '</div>',
              })
            next()
          })
        }
      }
      let drawing = false
      g.down = (p) => {
        if (g.holding) return
        drawing = true
        stroke(p)
      }
      g.move = (p) => {
        if (drawing) stroke(p)
      }
      g.up = g.cancel = () => {
        prev = null
        drawing = false
      }
      g.controls(['Clear this cup'])
      g.press = (k) => {
        if (k === 0 && !g.holding) next()
      }
      next()
    }
  )
actions.radar = () =>
  arcade(
    'radar',
    'Move the compass around the woods. Follow the quicker pings, then tap or release to dig when the ring turns gold.',
    52,
    (g) => {
      const goal = 2 + g.level
      let target = { x: 24, y: 42 },
        p = { x: 50, y: 60 },
        count = 0,
        next = 0,
        moving = false
      g.arena.innerHTML = '<div class="scanner"><i></i><b>✦</b></div><div class="signal"></div>'
      function hide() {
        target = { x: 10 + random(81), y: 16 + random(70) }
        g.objective('Find hidden caches · ' + count + '/' + goal, count, goal)
      }
      function detect() {
        if (g.holding) return
        let d = dist(target, p),
          r = 13 - g.level * 0.9
        $('.scanner').classList.toggle('found', d < r)
        setPos($('.scanner'), p.x, p.y)
        $('.signal').textContent = d < r ? 'Dig here!' : d < 21 ? 'Hot!' : d < 38 ? 'Warmer…' : 'Cold'
        if (g.t > next) {
          voice(880 - 6 * Math.min(100, d), 0.19, 0.057)
          next = g.t + 0.12 + Math.min(0.85, d / 70)
        }
      }
      function dig() {
        if (dist(p, target) < 13 - g.level * 0.9) {
          g.add(95)
          count++
          moving = false
          g.objective('Find hidden caches · ' + count + '/' + goal, count, goal)
          const pop = document.createElement('div')
          pop.className = 'cachePop'
          pop.innerHTML = icon(4) + '<b>+95</b><span>✦</span><span>✦</span>'
          setPos(pop, clamp(p.x, 12, 88), clamp(p.y, 26, 77))
          g.arena.append(pop)
          $('.scanner').hidden = true
          $('.signal').textContent = 'Cache found!'
          fx('dig')
          g.hold(0.78, () => {
            pop.remove()
            if (count === goal) {
              s.dirty = true
              return g.win('Every cache found! I tucked a tiny heart into the last logbook for you.')
            }
            $('.scanner').hidden = false
            hide()
            detect()
          })
        } else g.say('Keep moving until the ring turns gold.', 'drop')
      }
      g.down = (v) => {
        if (g.holding) return
        moving = true
        p = v
        detect()
      }
      g.move = (v) => {
        if (g.holding) return
        p = v
        detect()
      }
      g.up = () => {
        if (moving) dig()
        moving = false
      }
      g.cancel = () => (moving = false)
      g.tick = detect
      g.press = (k) => {
        if (g.holding) return
        if (k === ' ') return dig()
        p.x = clamp(p.x + ({ ArrowLeft: -6, ArrowRight: 6 }[k] || 0), 0, 100)
        p.y = clamp(p.y + ({ ArrowUp: -6, ArrowDown: 6 }[k] || 0), 0, 100)
      }
      hide()
    }
  )
actions.trek = () =>
  arcade(
    'trek',
    'Guide Biscuit with arrows or hold on the path to walk. Gather the golden fireflies, then reach the flag. Stay on the paths.',
    85,
    (g) => {
      const { c, point, circle, line } = paintSurface(g, 840, 600),
        w = 7 + g.level,
        h = 5 + Math.floor(g.level / 2),
        count = w * h
      const at = (i) => ({ x: 60 + ((i % w) * 720) / (w - 1), y: 60 + (Math.floor(i / w) * 480) / (h - 1) })
      let links = range(count).map(() => []),
        seen = new Set([0]),
        stack = [0]
      while (stack.length) {
        const i = stack.at(-1),
          options = shuffle([i - w, i + w, i - 1, i + 1]).filter(
            (j) => j >= 0 && j < count && !seen.has(j) && Math.abs((i % w) - (j % w)) <= 1
          )
        if (!options.length) {
          stack.pop()
          continue
        }
        let j = options[0]
        seen.add(j)
        links[i].push(j)
        links[j].push(i)
        stack.push(j)
      }
      let fire = shuffle(range(count - 2).map((i) => i + 1)).slice(0, 2 + g.level),
        goal = fire.length,
        here = 0,
        p = at(0),
        path = [],
        moves = 0
      const canvas = $('.arena canvas')
      const marker = document.createElement('div')
      marker.className = 'hiker'
      marker.innerHTML = actor()
      g.arena.append(marker)
      function draw(t) {
        c.clearRect(0, 0, 840, 600)
        for (let i = 0; i < count; i++) for (let j of links[i]) if (j > i) line([at(i), at(j)], '#895329', 49)
        for (let i = 0; i < count; i++) for (let j of links[i]) if (j > i) line([at(i), at(j)], '#ffdf93', 39)
        for (let i of fire) {
          let a = at(i)
          circle(a.x, a.y, 22 + 5 * Math.sin(t * 4 + i), '#fff76585')
          circle(a.x, a.y, 12, '#fff920', '#cb6c0c', 4)
          circle(a.x - 2, a.y - 3, 4, 'white')
        }
        c.fillStyle = fire.length ? '#ae6056' : '#379848'
        c.font = 'bold 53px sans-serif'
        c.fillText('⚑', 754, 548)
        let r = canvas.getBoundingClientRect(),
          a = g.arena.getBoundingClientRect()
        marker.style.cssText =
          'width:' +
          r.width * 0.069 +
          'px;left:' +
          (r.x - a.x + (p.x * r.width) / 840) +
          'px;top:' +
          (r.y - a.y + (p.y * r.height) / 600) +
          'px'
        marker.classList.toggle('walking', !!path.length)
      }
      function objective() {
        g.objective(
          'Fireflies ' + (goal - fire.length) + ' / ' + goal + ' · ' + moves + ' steps',
          goal - fire.length,
          goal
        )
      }
      function walk(v) {
        const a = point(v),
          origin = path[0] ?? here
        // Choose a short visible straight stretch rather than auto-solving the maze.
        let track = [],
          i = origin
        while (true) {
          let j = links[i].find(
            (j) => dist(at(j), a) < dist(at(i), a) - 1 && (!track.length || j - i === track[0] - origin)
          )
          if (j == null) break
          track.push(j)
          i = j
        }
        path = path.length ? [origin, ...track] : track
      }
      g.down = walk
      g.move = (v, e) => {
        if (e.buttons) walk(v)
      }
      g.press = (k) => {
        let n = here + ({ ArrowUp: -w, ArrowDown: w, ArrowLeft: -1, ArrowRight: 1 }[k] || 0)
        if (!path.length && links[here].includes(n)) path.push(n)
      }
      g.tick = (dt, t) => {
        if (path.length) {
          const q = at(path[0]),
            d = dist(q, p)
          if (d <= dt * 390) {
            p = q
            here = path.shift()
            moves++
            fx('step')
            if (fire.includes(here)) {
              fire = fire.filter((i) => i !== here)
              g.add(90)
              g.say(fire.length ? 'Got one!' : 'Now head for the green flag.')
            }
            objective()
            if (here === count - 1 && !fire.length) {
              s.miles++
              s.dirty = true
              return g.win(
                'A whole constellation in your pocket. Another mile for the walking club!',
                Math.max(0, 250 - moves)
              )
            }
          } else {
            p.x += ((q.x - p.x) * dt * 390) / d
            p.y += ((q.y - p.y) * dt * 390) / d
          }
        }
        draw(t)
      }
      objective()
      draw(0)
    }
  )
function catchGame(flowers) {
  const k = flowers ? 'bloom' : 'serve'
  arcade(
    k,
    flowers
      ? 'Move your basket to catch blooms. Dodge the muddy shoes and grab glowing berries for a bonus.'
      : 'Slide the steamer to catch only the dish on the ticket. The next order appears after each catch.',
    54,
    (g) => {
      const pool = flowers ? [10, 12, 7] : [24, 25, 26, 27],
        goal = 6 + g.level,
        fall = []
      let x = 50,
        dest = 50,
        n = 0,
        order = flowers ? 10 : 26,
        gap = 0,
        spawn = 0,
        chain = 0
      g.arena.innerHTML = '<div class="orderSlip"></div><div class="catcher"><i></i></div>'
      function show() {
        $('.orderSlip').innerHTML =
          icon(order) + (flowers ? 'Flowers' : ['Egg rolls', 'Noodles', 'Dumplings', 'Roti'][order - 24])
        g.objective((flowers ? 'Bouquet ' : 'Orders ') + n + '/' + goal + ' · Combo ' + chain, n, goal)
      }
      g.down = g.move = (v) => (dest = v.x)
      g.press = (k) => {
        dest += k === 'ArrowLeft' ? -16 : k === 'ArrowRight' ? 16 : 0
      }
      g.tick = (dt, t) => {
        dest = clamp(dest, 8, 92)
        x += clamp(dest - x, -dt * 155, dt * 155)
        setPos($('.catcher'), x, 87)
        if ((gap -= dt) < 0) {
          const id = spawn++ % 2 === 0 ? order : shuffle(pool)[0],
            el = document.createElement('div')
          el.className = 'falling'
          el.innerHTML = icon(id)
          g.arena.append(el)
          fall.push({ el, x: 10 + random(81), y: -12, v: 24 + g.level * 3 + random(5), id })
          gap = 0.8 - g.level * 0.05
        }
        for (let i = fall.length - 1; i >= 0; i--) {
          let o = fall[i]
          o.y += dt * o.v
          setPos(o.el, o.x, o.y)
          if (o.y >= 79 && o.y < 86 && Math.abs(o.x - x) < 12) {
            if (o.id === order) {
              n++
              chain++
              g.add(50 + 5 * chain)
              if (!flowers) order = shuffle(pool.filter((id) => id !== order))[0]
              g.say(chain > 2 ? 'A perfect streak!' : 'Caught!')
              show()
              if (n === goal) {
                return g.win(
                  flowers
                    ? 'A whole basket of flowers! Take them home for your windowsill.'
                    : 'Every order delivered. Pull up a chair, I saved you a seat.'
                )
              }
            } else if (flowers && o.id === 7) {
              g.add(20)
              fx('bell')
            } else {
              chain = 0
              g.say(flowers ? 'Watch the muddy shoes.' : 'Check the new ticket.', 'miss')
              show()
            }
            o.y = 110
          }
          if (o.y >= 110) {
            o.el.remove()
            fall.splice(i, 1)
          }
        }
      }
      show()
    }
  )
}
actions.bloom = () => catchGame(true)
actions.serve = () => catchGame(false)
actions.noodle = () =>
  arcade(
    'noodle',
    'Drag the pearls to untangle the noodles. Every strand turns mint when nothing crosses it.',
    65,
    (g) => {
      const { point, circle, line, c } = paintSurface(g, 740, 560),
        n = g.level + 4
      const spots = range(n).map((i) => ({
        x: 370 + 235 * Math.cos((2 * Math.PI * i) / n),
        y: 280 + 215 * Math.sin((2 * Math.PI * i) / n),
      }))
      let nodes = shuffle(spots),
        grab = -1,
        moves = 0,
        crossings = 0
      function turn(a, b, c) {
        return (c.y - a.y) * (b.x - a.x) - (b.y - a.y) * (c.x - a.x)
      }
      function draw() {
        c.clearRect(0, 0, 740, 560)
        let bad = new Set()
        crossings = 0
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++) {
            if (j === i + 1 || (i === 0 && j === n - 1)) continue
            let a = nodes[i],
              b = nodes[(i + 1) % n],
              d = nodes[j],
              e = nodes[(j + 1) % n]
            if (turn(a, b, d) * turn(a, b, e) < 0 && turn(d, e, a) * turn(d, e, b) < 0) {
              bad.add(i)
              bad.add(j)
              crossings++
            }
          }
        nodes.forEach((p, i) => {
          let pair = [p, nodes[(i + 1) % n]]
          line(pair, '#72342d', 18)
          line(pair, bad.has(i) ? '#ff776a' : '#7cd9a1', 12)
        })
        nodes.forEach((p, i) => {
          circle(p.x, p.y, i === grab ? 37 : 32, '#ffe4a6', '#883b34', 5)
          circle(p.x - 10, p.y - 12, 7, 'white')
          c.fillStyle = '#713e34'
          c.font = 'bold 29px Nunito'
          c.fillText(i + 1, p.x - 9, p.y + 11)
        })
        g.objective(crossings + ' crossings · ' + moves + ' moves', n, Math.max(n, n + crossings))
      }
      draw()
      if (!crossings) {
        nodes = spots.slice()
        ;[nodes[0], nodes[2]] = [nodes[2], nodes[0]]
        draw()
      }
      g.down = (v) => {
        grab = nodes.findIndex((p) => dist(p, point(v)) < 50)
        draw()
      }
      g.move = (v) => {
        if (grab < 0) return
        let p = point(v)
        nodes[grab] = { x: clamp(p.x, 35, 705), y: clamp(p.y, 35, 525) }
        draw()
      }
      g.up = () => {
        if (grab < 0) return
        grab = -1
        moves++
        draw()
        if (!crossings && nodes.every((p, i) => nodes.every((q, j) => i === j || dist(p, q) > 54))) {
          g.add(Math.max(30, 400 - 8 * moves))
          g.win('A perfect loop. You made untangling dinner look easy.')
        } else
          g.say(crossings ? 'Try moving a pearl outside the crossing.' : 'Separate the pearls a bit.', 'step')
      }
      g.cancel = () => (grab = -1)
    }
  )
