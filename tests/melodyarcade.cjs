const assert = require('node:assert/strict')
require('./melodytest.cjs')(async (p, c, snap, a) => {
  await c('time')
  await c('fast')
  await snap('time')
  assert.ok(await p.evaluate(() => $('.phaseCard').innerText.includes('Morning')))
  await c('close')
  await snap('sunrise')
  const audio = await p.evaluate(async () => {
    const measure = (node) => {
      let a = ctx.createAnalyser()
      node.connect(a)
      let buf = new Float32Array(a.fftSize)
      return () => {
        a.getFloatTimeDomainData(buf)
        return Math.max(...buf)
      }
    }
    let sound = measure(musicBus),
      click = measure(effectBus),
      peak = 0,
      hit = 0
    fx('bell')
    for (let i = 0; i < 25; i++) {
      await new Promise((r) => setTimeout(r, 40))
      peak = Math.max(peak, sound())
      hit = Math.max(hit, click())
    }
    return [peak, hit]
  })
  console.log('music and effects peaks', audio)
  assert.ok(audio.every((n) => n > 0.001))
  await c('settings')
  await p.locator('[data-mix="music"]').focus()
  await p.keyboard.press('Home')
  await p.waitForTimeout(550)
  assert.ok(await p.evaluate(() => s.music === 0 && musicBus.gain.value < 0.001))
  await c('close')
  assert.deepEqual(
    await p.evaluate(() => {
      let out = []
      s.garden[0] = { type: 0, water: Date.now(), turns: 0 }
      for (let hour of [8, 13, 18, 23]) {
        s.fast = Date.now() - (hour - 7) * 75000
        updateTime()
        out.push([phase(), requestBonus(phaseJob()), requestBonus(phaseJob())])
      }
      if (cropLeft(s.garden[0]) < 1790000) throw Error('clock changed plant timer')
      save()
      return out
    }),
    ['Morning', 'Afternoon', 'Sunset', 'Night'].map((x) => [x, 15, 0])
  )
  await c('map')
  await c('studio')
  await c('loop')
  await c('beginGame')
  for (let n of [0, 9, 18, 27]) await c('bit:' + n)
  assert.equal(await p.locator('.enabled.bit').count(), 4)
  await c('saveSeq')
  await p.waitForSelector('dialog[open]')
  await p.reload()
  assert.ok(
    await p.evaluate(
      () => s.loop?.reduce((a, b) => a + b) === 4 && s.requests.length === 4 && s.wins.loop === 1
    )
  )
  await p.setViewportSize({ width: 390, height: 844 })
  await a('cafe')
  await c('foam')
  await c('beginGame')
  let cup = await p.locator('canvas').boundingBox()
  assert(Math.abs(cup.width - cup.height) < 1)
  await p.touchscreen.tap(cup.x + (cup.width * 274) / 600, cup.y + (cup.height * 230) / 600)
  assert.ok(!/· 0%/.test(await p.locator('.mission').innerText()))
  await snap('mobfoam')
  await c('leaveGame')
  await a('studio')
  await c('stay')
  await c('beginGame')
  await p.keyboard.press('Space')
  assert.ok((await p.locator('.speech').innerText()).includes('Almost'))
  await p.keyboard.press('Escape')
  let t = await p.evaluate(() => currentRound.t)
  await p.waitForTimeout(100)
  assert.equal(await p.evaluate(() => currentRound.t), t)
  await c('beginGame')
  await snap('mobstay')
  await c('leaveGame')
  await a('cafe')
  await c('pour')
  await c('beginGame')
  let key = await p.locator('.padKey').first().boundingBox()
  await p.mouse.move(key.x + 10, key.y + 10)
  await p.mouse.down()
  await p.waitForTimeout(360)
  await p.mouse.up()
  assert.ok(parseInt(await p.locator('.ticket b').innerText()) > 0)
  await snap('mobpour')
  await c('leaveGame')
  await p.setViewportSize({ width: 1366, height: 768 })
  console.log('Clock, audio, loop save, touch drawing, keyboard, pointer, pause OK')

  await c('profile')
  await c('wardrobe')
  await snap('outfits')
  await c('crate')
  await c('sweater')
  await c('wear:1')
  await p.reload()
  assert.ok(await p.evaluate(() => s.outfit === 1 && room === 'home'))
  await snap('sweaterhome')
  await a('studio')
  await snap('finalstudio')
  await a('stay')
  await c('beginGame')
  await snap('finalstay')
  await c('leaveGame')
  await p.setViewportSize({ width: 390, height: 844 })
  for (let k of ['studio', 'dogs', 'cafe', 'market', 'preserve', 'ranch', 'garden', 'map']) {
    await a(k)
    assert.ok(!(await p.locator('#pan').innerText()).includes('undefined'))
    if (k === 'studio') await snap('finalphone')
  }
  await p.setViewportSize({ width: 1366, height: 768 })
  await a('home')

  // Advance the arcade's animation frames without waiting for a whole round.
  await p.evaluate(() => {
    s.sound = false
    mix()
    let callbacks = new Map(),
      id = 0,
      time = 0
    window.requestAnimationFrame = (fn) => {
      callbacks.set(++id, fn)
      return id
    }
    window.cancelAnimationFrame = (id) => callbacks.delete(id)
    window.step = (n = 1) => {
      while (n--) {
        time += 40
        let q = [...callbacks.values()]
        callbacks.clear()
        q.forEach((fn) => fn(time))
      }
    }
    actions.stay()
    actions.beginGame()
    step(1000)
    if (!$('.veil').textContent.includes('Time’s up')) throw Error('timeout')
    actions.unlimitedRetry()
    step(1000)
    if (!currentRound.active || currentRound.timed) throw Error('untimed mode')
    actions.leaveGame()
  })
  for (const k of [
    'stay',
    'echo',
    'duet',
    'fetch',
    'run',
    'ride',
    'pour',
    'bloom',
    'serve',
    'radar',
    'foam',
    'noodle',
    'trek',
  ]) {
    const result = await p.evaluate((k) => {
      let at = {}
      const proto = CanvasRenderingContext2D.prototype,
        label = proto.fillText

      proto.fillText = function (t, x, y, ...args) {
        if (k === 'noodle') at[t] = { x: x + 9, y: y - 11 }
        return label.call(this, t, x, y, ...args)
      }
      run(k)
      actions.beginGame()
      step()
      let g = currentRound
      let cv = $('.arena canvas')
      let point = (x, y) => {
        let a = g.arena.getBoundingClientRect(),
          b = cv.getBoundingClientRect()
        return {
          x: (100 * (b.x - a.x + (x * b.width) / cv.width)) / a.width,
          y: (100 * (b.y - a.y + (y * b.height) / cv.height)) / a.height,
        }
      }
      let seq = [],
        last = ''
      if (k === 'noodle') {
        for (let i = 0; i < 5 && g.active; i++) {
          // Put the numbered beads in clockwise order on a smaller ring.
          g.down(point(at[i + 1].x, at[i + 1].y))
          g.move(
            point(370 + 126 * Math.cos((2 * Math.PI * i) / 5), 280 + 126 * Math.sin((2 * Math.PI * i) / 5))
          )
          g.up()
        }
      }
      if (k === 'trek') {
        let c = cv.getContext('2d'),
          seen = new Set(),
          route = [],
          exit
        let xy = (i) => [60 + ((i % 8) * 720) / 7, 60 + Math.floor(i / 8) * 120]
        function walk(i, anc) {
          seen.add(i)
          if (i === 39) exit = anc
          let [x, y] = xy(i)
          for (let j of [i + 1, i - 1, i + 8, i - 8]) {
            if (j < 0 || j >= 40 || seen.has(j)) continue
            let [u, v] = xy(j)
            if (Math.abs(x - u) > 110) continue
            if (c.getImageData((x + u) / 2, (y + v) / 2, 1, 1).data[0] < 235) continue
            route.push(j - i)
            walk(j, anc.concat(j - i))
            route.push(i - j)
          }
        }
        walk(0, [])
        if (!exit || seen.size !== 40) throw Error('maze connectivity ' + seen.size)
        for (let n of route.concat(exit)) {
          if (!g.active) break
          g.press({ 1: 'ArrowRight', '-1': 'ArrowLeft', 8: 'ArrowDown', '-8': 'ArrowUp' }[n])
          step(9)
        }
      }
      if (k === 'foam') {
        for (let j = 0; j < 3; j++) {
          let pixels = cv.getContext('2d').getImageData(0, 0, 600, 600).data
          for (let y = 0; y < 600 && g.active; y += 4)
            for (let x = 0; x < 600 && g.active; x += 4) {
              let i = (y * 600 + x) * 4
              if (pixels[i] === 255 && pixels[i + 1] === 219 && pixels[i + 2] === 143) {
                g.down(point(x, y))
                g.up()
              }
              if (!$('.mission').textContent.endsWith(j + 1 + '/3')) break
            }
          step(46)
        }
      }
      if (k === 'radar') {
        for (let n = 0; n < 3 && g.active; n++) {
          scan: for (let x = 8; x < 99; x += 9)
            for (let y = 9; y < 95; y += 9) {
              g.move({ x, y })
              if ($('.scanner.found')) {
                g.press(' ')
                step(22)
                break scan
              }
            }
        }
      }
      if (k === 'pour') {
        for (let i = 0; i < 6 && g.active; i++) {
          g.press(i % 3)
          for (let n = 0; n < 100; n++) {
            step()
            let [v, goal] = $('.ticket b').textContent.match(/\d+/g).map(Number)
            if (v >= goal) break
          }
          g.release()
        }
      }
      for (let i = 0; i < 2400 && g.active; i++) {
        step()
        if (!g.active) break
        if (k === 'stay' && $('.padKey.yes')) g.press(0)
        if (k === 'echo') {
          let text = $('.speech').textContent
          if (text !== last) {
            last = text
            if ($('.speech small')) seq.push($$('.padKey').findIndex((b) => text.startsWith(b.textContent)))
            if (text.includes('Your turn')) {
              seq.forEach((n) => g.press(n))
              seq = []
            }
          }
        }
        if (k === 'duet')
          $$('.lane').forEach((b, n) => {
            if ([...b.querySelectorAll('b')].some((x) => parseFloat(x.style.top) > 82)) g.press(n)
          })
        if (k === 'fetch' && i % 25 === 0) {
          let v = { x: 69 + 20 * Math.sin((g.t + 0.86) * 0.95), y: 77 }
          g.down(v)
          g.up(v)
        }
        if (k === 'run' || k === 'ride')
          for (let o of $$('.obstacle')) {
            if (parseFloat(o.style.left) < 35 && !o.dataset.seen) {
              o.dataset.seen = '1'
              if (k === 'run') g.press(o.querySelector('.ceiling') ? 1 : 0)
              else {
                let p = { y: parseFloat(o.querySelector('.collect').style.top) }
                g.down(p)
                g.up(p)
              }
            }
          }
        if (k === 'serve' || k === 'bloom') {
          let first = $$('.falling')
            .filter((o) => o.innerHTML === $('.orderSlip i').outerHTML && parseFloat(o.style.top) < 86)
            .sort((a, b) => parseFloat(b.style.top) - parseFloat(a.style.top))[0]
          if (first) g.move({ x: parseFloat(first.style.left) })
        }
      }
      proto.fillText = label
      return [g.root.classList.contains('victory'), g.score, $('.mission').textContent, g.t]
    }, k)
    console.log(k, result)
    assert.ok(result[0], k)
    assert.ok(result[1] > 0)
    await p.waitForFunction(() => !currentRound, null, { polling: 50 })
    assert.ok(await p.evaluate((k) => s.wins[k] === 1 && s.best[k] > 0 && panel.open, k))
  }
  await p.evaluate(() => {
    readSave(JSON.stringify(s))
    if (stampTotal !== 23 || (!outfits()[2][1] && stamps('studio') === 5)) throw Error('stamp count')
    let before = s.total
    finish('says', 'test')
    if (!outfits()[2][1] || s.total - before !== 40 || !s.bag.includes(16)) throw Error('studio rewards')
    finish('coffee', 'test')
    if (!outfits()[4][1]) throw Error('café rewards')
    for (let id of locations) {
      visit(id)
      for (let [k] of atlas[id][3]) if (!s.wins[k]) finish(k, 'test')
    }
    if (stampCount() !== stampTotal || s.bag.some((i) => itemName(i).includes('undefined')))
      throw Error('passport')
    readSave(JSON.stringify(s))
    home()
    actions.choose(1)
    actions.jeff()
    const link = $$('#panel .tile').find((b) => b.textContent.includes('On my word'))
    link.click()
    for (let [i, k] of ['says', 'stay', 'echo'].entries()) {
      if (route.at !== i || route.keys[i] !== k) throw Error('guided cue progression')
      actions.guideHint()
      if (panel.textContent.includes('undefined')) throw Error('guided hint')
      visit('studio')
      finish(k, 'test')
      if (i < 2 && !$('.sitefoot').textContent.includes('Stop ' + (i + 2))) throw Error('map stop')
    }
    if (route || s.dateCount !== 1 || $('.sitefoot').textContent.includes('Date ·'))
      throw Error('guided reward')
  })
})
