'use strict'
actions.dinner = () =>
  modal(
    'Crumb’s recipe book',
    '<div class="introduction">' +
      face(8) +
      '<p>I saved the sunny window seat. What are we making?</p></div>' +
      tile(
        25,
        'Spaghetti & meatballs',
        'Twirl the pasta, then drop the meatballs onto basil targets.',
        'pasta'
      ) +
      tile(28, 'Frittata', 'Scatter toppings around the pan, then keep the heat just right.', 'eggs') +
      tile(26, 'Table for two', 'Match dishes at Miso Moon.', 'plates')
  )
function supper(g) {
  const kit = paintSurface(g, 720, 620),
    { c, circle } = kit
  function plate(filling) {
    c.clearRect(0, 0, 720, 620)
    circle(360, 343, 263, '#66332149')
    circle(360, 326, 263, '#f6ba81', '#723c27', 8)
    circle(360, 317, 258, '#fff9e8', '#ffc897', 7)
    circle(360, 317, 219, filling, '#80bda5', 8)
    for (let i = 0; i < 32; i++) {
      let v = (i * Math.PI) / 16
      circle(360 + 238 * Math.cos(v), 317 + 238 * Math.sin(v), 7, i % 2 ? '#ff9a91' : '#f4c464')
    }
  }
  function label(text) {
    c.fillStyle = '#fff5da'
    c.beginPath()
    c.roundRect(103, 3, 514, 56, 22)
    c.fill()
    c.textAlign = 'center'
    c.fillStyle = '#873929'
    c.font = 'bold 29px Nunito'
    c.fillText(text, 360, 40)
  }
  function greens(x, y) {
    c.fillStyle = '#449644'
    for (let d of [-1, 1]) {
      c.beginPath()
      c.ellipse(x + d * 10, y, 9, 18, d * 0.84, 0, 7)
      c.fill()
    }
  }
  return { ...kit, plate, label, greens }
}
actions.pasta = () =>
  arcade(
    'pasta',
    'Draw big circles in the plate to wind the spaghetti. Then press Space or tap when the moving meatball covers each basil leaf.',
    60,
    (g) => {
      const { c, point, line, circle, plate, label, greens } = supper(g)
      let winding = 0,
        prev,
        twirls = 2 + g.level,
        drag = false,
        count = 0,
        x = 360,
        y = 0,
        err = 0,
        next = 0
      const order = shuffle([0, 1, 2, 3, 4]),
        target = () => [219, 290, 360, 430, 501][order[count]],
        heights = [331, 231, 410, 312, 258]
      const balls = []
      function meat(x, y) {
        circle(x + 4, y + 8, 34, '#68311765')
        circle(x, y, 32, '#9c4927', '#612716', 5)
        circle(x - 4, y - 5, 25, '#ba5931')
        for (let a = 0; a < 7; a++)
          circle(x + 17 * Math.sin(a * 3), y + 15 * Math.cos(a), 4, a % 2 ? '#e88b48' : '#87411e')
      }
      function paint() {
        plate('#e77542')
        for (let j = 0; j < 21; j++) {
          const n = range(Math.floor(42 * clamp((winding / twirls) * 21 - j, 0, 1)) + 1).map((i) => {
            let a = i * 0.16 + j * 0.3,
              r = 188 - j * 7 + 9 * Math.cos(i * 0.56 + j)
            return { x: 360 + r * Math.cos(a), y: 317 + r * Math.sin(a) }
          })
          line(n, '#bd5c24', 13)
          line(n, j % 2 ? '#ffdc76' : '#ffed9f', 8)
        }
        if (winding < twirls) {
          label('Twirl • ' + Math.floor(winding) + ' / ' + twirls + ' turns')
          let a = winding * Math.PI * 2 - Math.PI / 2
          circle(360 + 164 * Math.cos(a), 317 + 164 * Math.sin(a), 19, 'white', '#b04148', 4)
        } else {
          for (let b of balls) meat(b.x, b.y)
          if (count < 5) {
            y = heights[order[count]]
            line(
              [
                { x: 151, y },
                { x: 569, y },
              ],
              '#fff9',
              4
            )
            circle(target(), y, 42, '#d4ffbd99', '#417743', 5)
            greens(target(), y)
            meat(x, y)
          }
          label('Meatballs • ' + count + ' / 5')
        }
        g.objective(
          winding < twirls
            ? 'Twirl ' + Math.floor(winding) + ' / ' + twirls
            : 'Drop on basil · ' + count + '/5',
          winding + count,
          twirls + 5
        )
      }
      function wind(amount) {
        winding = Math.min(twirls, winding + amount)
        if (winding === twirls) {
          g.add(100)
          g.controls(['Drop!'])
          beatBreak('Now add meatballs')
          next = g.t + 0.9
        }
      }
      function drop() {
        if (g.t < next || !g.active) return
        if (winding < twirls) return wind(0.25)
        if (Math.abs(x - target()) < 56 - g.level * 4) {
          g.add(100 - Math.round(Math.abs(x - target())))
          balls.push({ x: target(), y })
          count++
          fx('bell')
          next = g.t + 0.36
          if (count === 5) {
            paint()
            s.food++
            g.win(
              'A plate for two and a berry for Biscuit. You even got the basil right.',
              Math.max(0, 75 - err * 5)
            )
          }
        } else {
          err++
          g.say('Wait until the meatball passes over the green ring.', 'miss')
        }
      }
      g.controls(['Twirl ¼'])
      g.press = (k) => {
        if (k === ' ' || k === 0) drop()
      }
      g.down = (v) => {
        if (winding === twirls) return drop()
        drag = true
        g.move(v)
      }
      g.move = (v) => {
        if (!drag || winding === twirls) return
        const p = point(v),
          a = Math.atan2(p.y - 317, p.x - 360)
        if (Math.hypot(p.x - 360, p.y - 317) < 60) {
          prev = null
          return
        }
        if (prev != null) wind(Math.abs(Math.atan2(Math.sin(a - prev), Math.cos(a - prev))) / (Math.PI * 2))
        prev = a
      }
      g.up = g.cancel = () => {
        drag = false
        prev = null
      }
      g.tick = (_, t) => {
        x = 360 + 194 * Math.sin(t * (1.24 + 0.11 * g.level))
        paint()
      }
      paint()
    }
  )
actions.eggs = () =>
  arcade(
    'eggs',
    'Drop a topping into each empty wedge as the pan spins. Then hold Heat and release to keep the thermometer in the green band.',
    55,
    (g) => {
      const { c, circle, plate, label, greens } = supper(g)
      let n = 5 + g.level,
        placed = new Set(),
        temp = 20,
        hold = false,
        time = 0,
        start = 0
      const slice = (Math.PI * 2) / n
      function current() {
        return Math.floor(((g.t - start) * (0.36 + 0.045 * g.level)) / slice) % n
      }
      function paint() {
        plate('#f8b93d')
        const rot = (g.t - start) * (0.36 + 0.045 * g.level)
        for (let i = 0; i < n; i++) {
          let a = Math.PI * 1.5 - rot + i * slice
          c.beginPath()
          c.moveTo(360, 317)
          c.arc(360, 317, 207, a, a + slice)
          c.closePath()
          c.fillStyle = placed.has(i) ? '#ee9b38' : '#ffe292'
          c.fill()
          c.strokeStyle = '#e48b31'
          c.lineWidth = 4
          c.stroke()
          if (placed.has(i)) {
            let x = 360 + Math.cos(a + slice / 2) * 139,
              y = 317 + Math.sin(a + slice / 2) * 139
            circle(x, y, 27, '#d64b33', '#992d26', 4)
            circle(x, y, 19, '#fc7f54')
            greens(x - 17, y + 16)
            circle(x + 8, y + 3, 5, '#ffdfa6')
          }
        }
        if (placed.size < n) {
          label('Top each slice • ' + placed.size + ' / ' + n)
          c.fillStyle = '#e84e67'
          c.beginPath()
          c.moveTo(324, 65)
          c.lineTo(396, 65)
          c.lineTo(360, 144)
          c.fill()
          g.objective('Tap on an empty slice · ' + placed.size + '/' + n, placed.size, n + 6)
        } else {
          label('Golden center • ' + time.toFixed(1) + ' / 6s')
          c.fillStyle = '#793c2d'
          c.fillRect(65, 284, 590, 67)
          c.fillStyle = '#80cf6b'
          c.fillRect(65 + 5.9 * 43, 284, 5.9 * 24, 67)
          circle(65 + 5.9 * temp, 317, 20, '#fff9d8', '#9d3726', 5)
          g.objective('Hold Heat, release to cool · ' + Math.round(temp) + '°', n + time, n + 6)
        }
      }
      function input() {
        if (placed.size === n) {
          hold = true
          return
        }
        let j = current()
        if (placed.has(j)) return g.say('That one has tomato already. Wait for an empty slice.', 'miss')
        placed.add(j)
        g.add(50)
        fx('drop')
        if (placed.size === n) {
          g.controls(['Heat'])
          beatBreak('Time to cook!')
          g.say('Hold the button or Space. Let go to cool.', 'ripple')
        }
      }
      g.controls(['Add topping'])
      g.down = input
      g.press = (k) => {
        if (k === 0 || k === ' ') input()
      }
      g.cancel = g.up = g.release = () => (hold = false)
      g.tick = (dt, t) => {
        if (placed.size === n) {
          temp = clamp(temp + (hold ? 33 + g.level * 4 : -19 - g.level * 2) * dt, 0, 100)
          if (temp >= 43 && temp <= 67) time = Math.min(6, time + dt)
          if (time >= 6) {
            s.food++
            g.win('A golden frittata and a berry for Biscuit. Slide over, I want the crispy edge.', 200)
          }
        }
        paint()
      }
      paint()
    }
  )
