const assert = require('node:assert/strict')
require('./melodytest.cjs')(async (p, c, snap, a) => {
  await p.waitForTimeout(800)
  await snap('daystart')
  await p.keyboard.press('ArrowLeft')
  await p.waitForTimeout(285)
  assert.equal(await p.evaluate(() => $('.player').dataset.motion), 'walk')
  await p.keyboard.press('Shift+ArrowRight')
  await p.waitForTimeout(300)
  assert.equal(await p.evaluate(() => $('.player').dataset.motion), 'run')
  await p.keyboard.press('Space')
  assert.equal(await p.locator('.leap').count(), 1)
  await p.waitForTimeout(800)
  await c('care')
  await c('trick:turn')
  await snap('turn')
  await p.waitForTimeout(1650)
  assert.ok(await p.evaluate(() => $('.player').dataset.motion === 'idle'))
  await c('tone')
  await c('choose:2')
  await c('close')
  await c('leash')
  await c('report')
  await p.evaluate(() => {
    for (let i = 0; i < replies[0][1].split(' ').length; i++) actions.word(i)
  })
  assert.equal(await p.evaluate(() => reports), 1)
  await c('soft')
  await c('home')
  await c('bath')
  await c('potty')
  await c('usePotty')
  await a('fountain')
  await p.evaluate(() => {
    for (let n = 0; n < 20; n++) {
      if (n) actions.fountain()
      for (let j = 0; j < 40 && $('.pipe'); j++) actions.pipeHint()
      if ($('.pipe')) throw Error('pipe layout ' + n)
    }
    if (s.wins.fountain !== 20) throw Error('puzzle reward')
  })
  await a('home')
  await c('shop')
  await c('sell')
  const before = await p.evaluate(() => [s.balance, s.bag.length])
  await c('offer:10')
  await c('sold:10')
  assert.deepEqual(await p.evaluate(() => [s.balance, s.bag.length]), [before[0] + 3, before[1] - 1])
  await a('home')
  await c('map')
  await c('neighbors')
  assert.equal(await p.locator('.palTile').count(), 8)
  await a('garden')
  await c('meet:7')
  await p.evaluate(() => {
    award(jobFor(7))
    actions.meet(7)
  })
  const points = await p.evaluate(() => s.balance)
  await c('claim:7')
  assert.equal(await p.locator('.reveal').count(), 0)
  assert.equal(await p.evaluate(() => s.balance), points + 11)
  const count = await p.evaluate(() => s.bag.length)
  await a('claim:7')
  assert.equal(await p.evaluate(() => s.bag.length), count)
  await p.reload()
  assert.ok(await p.evaluate(() => s.pals.includes(7) && s.wins.fountain >= 20))
  await a('studio')
  await p.waitForTimeout(700)
  await snap('jeffday')
  await c('time')
  await c('previewLight')
  await p.waitForTimeout(3000)
  assert.equal(
    await p.evaluate(() => getComputedStyle($('.scene'), '::before').opacity),
    await p.evaluate(() => (worldMinutes() >= 1230 || worldMinutes() < 360 ? '0' : '1'))
  )
  await snap('jeffnight')
  await a('kitchen')
  await snap('newcounter')
  await c('dinner')
  await c('eggs')
  await c('beginGame')
  await c('padKey:0')
  await snap('cookeggs')
  await c('leaveGame')
  console.log('Motion, session dialogue, 20 plumbing boards, sale, daily gift, light preview and save passed')
  await p.evaluate(() => {
    s.sound = false
    mix()
    let next = 0,
      clock = 0,
      cbs = new Map()
    window.requestAnimationFrame = (fn) => {
      cbs.set(++next, fn)
      return next
    }
    window.cancelAnimationFrame = (n) => cbs.delete(n)
    window.advance = () => {
      clock += 40
      let q = [...cbs.values()]
      cbs.clear()
      q.forEach((fn) => fn(clock))
    }
  })
  for (let k of ['eggs', 'pasta']) {
    let result = await p.evaluate((k) => {
      run(k)
      actions.beginGame()
      advance()
      let g = currentRound
      if (k === 'pasta') {
        let c = $('.arena canvas').getBoundingClientRect(),
          a = $('.arena').getBoundingClientRect()
        for (let i = 0; i <= 250; i++) {
          let angle = i / 10,
            v = {
              x: ((c.left - a.left + ((360 + 180 * Math.sin(angle)) * c.width) / 720) * 100) / a.width,
              y: ((c.top - a.top + ((317 + 180 * Math.cos(angle)) * c.height) / 620) * 100) / a.height,
            }
          if (!i) g.down(v)
          else g.move(v)
        }
        g.up()
        if ($('.padKey').textContent !== 'Drop!') throw Error('twirl input')
      }
      let hold = false
      for (let i = 0; g.active && i < 1550; i++) {
        advance()
        if (!g.active) break
        if (k === 'pasta') {
          if (!(i % 4)) g.press(0)
        } else if ($('.padKey').textContent === 'Heat') {
          let t = parseInt($('.mission').textContent.split('·')[1])
          if (!hold && t < 51) {
            g.press(0)
            hold = true
          }
          if (hold && t > 60) {
            g.release()
            hold = false
          }
        } else if (i % 8 === 0) g.press(0)
      }
      return [g.score, g.root.classList.contains('victory'), $('.mission').textContent]
    }, k)
    console.log(k, result)
    assert.ok(result[1])
    await p.waitForFunction(() => !currentRound, null, { polling: 50 })
    assert.ok(await p.evaluate((k) => s.wins[k] === 1 && !!readSave(JSON.stringify(s)), k))
  }
})
