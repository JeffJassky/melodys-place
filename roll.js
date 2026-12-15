'use strict'
// Roll one up lives at Jeff's place. Grind, pack the cone in three pinches, then twist the tip.
names.roll = 'Roll one up'
images.roll = 16
actions.roll = () => {
  const level = skill('roll'),
    need = 6 + level,
    lo = 68 + level * 2,
    hi = 92,
    speed = 52 + level * 7,
    twistBand = 11 - level
  let stage = 0,
    turns = 0,
    pinch = 0,
    fill = 0,
    holding = false,
    miss = 0,
    score = 0,
    pos = 0,
    frame,
    last = performance.now(),
    t0 = last
  modal(
    'Roll one up',
    '<div class="rollGame"><p id="rollTip"></p><div id="rollStage"></div><small id="rollInfo"></small></div>'
  )
  const tip = (text) => ($('#rollTip').textContent = text)
  const steps = () =>
    ['Grind', 'Pack', 'Twist'].map((n, i) => '<b class="' + (i === stage ? 'now' : '') + '">' + n + '</b>').join(' · ')
  const cone = () =>
    '<div class="coneWrap"><div class="cone' +
    (stage === 2 ? ' full' : '') +
    '"><i style="height:' +
    (stage === 2 ? 88 : pinch * 29) +
    '%"></i></div></div>'
  function draw() {
    $('#rollInfo').innerHTML = steps()
    if (stage === 0) {
      $('#rollStage').innerHTML =
        '<div class="grinder" style="rotate:' +
        turns * 45 +
        'deg"></div><p>' +
        turns +
        ' / ' +
        need +
        ' twists</p>' +
        go('Twist the grinder', 'rollGrind')
    } else if (stage === 1) {
      $('#rollStage').innerHTML =
        cone() +
        '<p>Pinch ' +
        (pinch + 1) +
        ' of 3</p><div class="track"><div class="goal" style="left:' +
        lo +
        '%;width:' +
        (hi - lo) +
        '%"></div><i></i></div><button class="pill primary" id="rollHold">Hold to fill</button>'
      const hold = $('#rollHold')
      const start = (e) => {
        e.preventDefault()
        holding = true
        last = performance.now()
      }
      hold.onpointerdown = start
      hold.onpointerup = hold.onpointerleave = hold.onpointercancel = release
      hold.onkeydown = (e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) start(e)
      }
      hold.onkeyup = (e) => {
        if (e.key === ' ' || e.key === 'Enter') release()
      }
      hold.onclick = (e) => e.preventDefault()
    } else {
      $('#rollStage').innerHTML =
        cone() +
        '<div class="track"><div class="goal" style="left:' +
        (50 - twistBand) +
        '%;width:' +
        twistBand * 2 +
        '%"></div><i></i></div>' +
        go('Twist the tip', 'rollTwist')
    }
  }
  function release() {
    if (!holding) return
    holding = false
    const amount = fill
    fill = 0
    if (amount >= lo && amount <= hi) {
      score += 100 - Math.round(Math.abs(amount - (lo + hi) / 2) * 3)
      pinch++
      chime(true)
      if (pinch === 3) {
        stage = 2
        t0 = performance.now()
        tip('Packed all the way down. Now twist the tip shut when the marker is in the middle.')
      } else tip('Tamped down nice and even. Next pinch.')
      draw()
    } else {
      miss++
      tip('A little light. Keep holding until the marker reaches the green band.')
    }
  }
  function tick(t) {
    const dt = Math.min(0.05, (t - last) / 1000)
    last = t
    if (stage === 1) {
      if (holding) {
        fill += speed * dt
        if (fill >= 100) {
          holding = false
          fill = 0
          miss++
          fx('click')
          tip('Too much, it spilled over the top. Try that pinch again.')
        }
      }
      const mark = $('.rollGame .track i')
      if (mark) mark.style.left = fill + '%'
    } else if (stage === 2) {
      pos = 50 - 48 * Math.cos((t - t0) * (0.0022 + level * 0.0003))
      const mark = $('.rollGame .track i')
      if (mark) mark.style.left = pos + '%'
    }
    frame = requestAnimationFrame(tick)
  }
  actions.rollGrind = () => {
    if (stage) return
    turns++
    if (turns >= need) {
      stage = 1
      tip('Nice and fluffy. Hold to fill the cone, and let go in the green band.')
    }
    draw()
  }
  actions.rollTwist = () => {
    if (stage !== 2) return
    const diff = Math.abs(pos - 50)
    if (diff > twistBand) {
      miss++
      return tip('Not quite centered. Wait for the marker to cross the middle.')
    }
    score += 100 - Math.round(diff * 4)
    finish('roll', 'A perfect cone, packed even all the way down. Come sit with me, you earned the first puff.', {
      points: 15,
      score: Math.max(20, score - miss * 15),
      pet: 'Rolled just the way I like it. Good pet. Now come sit at my feet.',
      extra: pile(btn('Roll another', 'roll')),
    })
  }
  // Test hook and keyboard-free fallback: the current state, read-only.
  actions.roll.state = () => ({ stage, turns, need, pinch, fill, lo, hi, pos, twistBand })
  tip('Twist the grinder until the flower is ready.')
  draw()
  frame = requestAnimationFrame(tick)
  cleanup = () => cancelAnimationFrame(frame)
}
