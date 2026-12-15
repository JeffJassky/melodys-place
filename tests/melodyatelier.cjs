const assert = require('node:assert/strict')
require('./melodytest.cjs')(async (p, c, snap, a) => {
  await p.evaluate(() => {
    s.balance = s.total = 1000
    s.fast = Date.now()
    daylight()
  })
  await p.evaluate(() => {
    const old = structuredClone(s)
    delete old.legacyFoam
    old.best.foam = 418
    old.colors.page = [0, 1, 2, 3]
    s = readSave(JSON.stringify(old))
    if (s.legacyFoam !== 418 || s.best.foam || !earlierPicture().includes('Earlier-drawing'))
      throw Error('Previous save')
  })
  await c('shop')
  assert.equal(await p.locator('dialog[open]').count(), 0)
  assert.equal(await p.locator('.stock button').count(), 8)
  await snap('boutique')
  const all = await p.evaluate(() => {
    const seen = new Set()
    for (let t = 0; t < 5; t++) {
      actions.shelf(t)
      for (let i = 0; i < Number($('.stockNav').dataset.count); i++) {
        for (let b of $$('.shelved')) {
          const id = Number(b.dataset.do.split(':')[1])
          if (tierOf(id) !== t || price(id) >= cost(id)) throw Error('Shelf ' + t)
          seen.add(id)
        }
        if ($('.stockNav').dataset.count > 1) actions.nextShelf()
      }
    }
    return seen.size
  })
  assert.equal(all, 35)
  await c('inspect:79')
  await c('buy:79')
  assert.equal(await p.evaluate(() => s.balance), 50)
  assert.equal(await p.locator('.reveal .grade4').count(), 1)
  await snap('moon')
  await c('close')
  await c('bag')
  assert.equal(await p.locator('[data-do="place:79"] .grade4').count(), 1)
  await c('close')
  await c('sell')
  await c('offer:79')
  await c('sold:79')
  assert.deepEqual(await p.evaluate(() => [s.balance, s.seen.includes(79), ownsItem(79)]), [390, true, false])
  await a('farm')
  for (let i = 0; i < 3; i++) {
    await c('plot:' + i + ':0')
    await c('plant:' + i + ':' + i)
    await c('plot:' + i + ':0')
  }
  assert.equal(await p.locator('.bed progress').count(), 3)
  await p.evaluate(() => {
    const before = s.garden.map(cropLeft)
    award('color')
    updateTime()
    s.garden.forEach((p, i) => {
      if (Math.abs(cropLeft(p) - Math.max(0, before[i] - 1800000)) > 1000) throw Error('Wrong time')
    })
  })
  await snap('crops')
  await c('plot:0:1')
  assert.equal(await p.evaluate(() => s.food), 6)
  await a('color:0')
  assert.equal(await p.locator('.paintSet .swatch').count(), 24)
  await c('sketches')
  assert.equal(await p.locator('.sketchGrid .item').count(), 8)
  await snap('book')
  await c('color:0')
  await c('ink:23')
  await p.locator('.coloring [role]').nth(1).press('Enter')
  await c('color:1')
  await p.evaluate(() => {
    actions.ink(5)
    $$('.coloring [role]')
      .slice(1, 9)
      .forEach((p) => p.onclick())
    actions.undo()
    if (!$('[data-do=sign]').disabled) throw Error('Undo')
    $$('.coloring [role]')[8].onclick()
  })
  await c('sign')
  const signed = await p.locator('a[download]').getAttribute('href')
  assert.ok(decodeURIComponent(signed).includes('Melody ♡'))
  await p.reload()
  assert.deepEqual(
    await p.evaluate(() => [s.colors.pages[0][1], s.colors.signed[1][1], s.colors.open]),
    [23, 5, 1]
  )
  await a('color:0')
  await snap('art')
  await c('match:0')
  await snap('copycat')
  await p.evaluate(() => {
    const paths = $$('.copies .coloring path')
    const ref = $$('.copies .miniPage path')
    let error = false
    paths.forEach((el, i) => {
      if (!el.hasAttribute('role')) return
      const right = paints.findIndex((p) => p[1] === ref[i].getAttribute('fill'))
      if (!error) {
        const wrong = $$('.copySwatches button').find((b) => b.dataset.do !== 'chooseInk:' + right)
        wrong.click()
        el.onclick()
        error = true
      }
      actions.chooseInk(right)
      el.onclick()
    })
  })
  await p.waitForFunction(() => s.wins.match === 1)
  assert.equal(await p.evaluate(() => s.best.match), 20)
  await a('ride')
  await c('beginGame')
  const rider = await p.locator('.cart .pose').boundingBox()
  assert.ok(rider.width > 80 && rider.height > 80)
  await snap('wagon')
  await c('leaveGame')
  await a('radar')
  await c('beginGame')
  const time = await p.evaluate(() => {
    const g = currentRound
    for (let x = 10; x <= 95; x += 7)
      for (let y = 10; y <= 92; y += 7) {
        g.move({ x, y })
        if ($('.scanner.found')) {
          g.press(' ')
          g.press(' ')
          return g.t
        }
      }
  })
  assert.equal(await p.evaluate(() => currentRound.score), 95)
  await snap('dig')
  assert.ok(await p.evaluate((t) => $('.cachePop') && t === currentRound.t, time))
  await p.waitForFunction(() => !$('.cachePop'))
  await c('leaveGame')
  await a('foam')
  await c('beginGame')
  const marks = []
  for (let j = 0; j < 3; j++) {
    marks.push(
      await p.evaluate((j) => {
        const g = currentRound,
          canvas = $('.arena canvas')
        const area = g.arena.getBoundingClientRect(),
          box = canvas.getBoundingClientRect()
        const point = (x, y) => ({
          x: ((box.x - area.x + (x / 600) * box.width) / area.width) * 100,
          y: ((box.y - area.y + (y / 600) * box.height) / area.height) * 100,
        })
        const pixels = canvas.getContext('2d').getImageData(0, 0, 600, 600).data
        if (j === 2)
          for (let n = 0; n < 120; n++) {
            g.down(point(274, 300))
            g.up()
          }
        for (let y = 0; y < 600 && !g.holding; y += 3)
          for (let x = 0; x < 600 && !g.holding; x += 3) {
            const i = (y * 600 + x) * 4
            if (pixels[i] === 255 && pixels[i + 1] === 219 && pixels[i + 2] === 143) {
              g.down(point(x, y))
              g.up()
            }
          }
        return g.score
      }, j)
    )
    await snap('foam' + j)
    await p.waitForFunction(() => !currentRound?.holding)
  }
  console.log('Cumulative foam scores', marks)
  assert.ok(marks[0] === 15 && marks[1] === 35 && marks[2] < 60 && marks[2] > 35)
  await p.waitForFunction(() => s.wins.foam === 1)
  assert.equal(await p.evaluate(() => s.best.foam), marks[2])
})
