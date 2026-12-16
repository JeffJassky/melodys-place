const assert = require('node:assert/strict')
require('./melodytest.cjs')(async (p, c, snap, a) => {
  const current = () => p.evaluate(() => room)
  await snap('welcome')
  await c('tour:1')
  for (let i = 2; i <= 5; i++) await c('tour:' + i)
  await c('tourDone:tasks')
  assert.equal(await p.locator('#heading').innerText(), 'Jeff’s note')
  await p.reload()
  assert.equal(await p.locator('#welcome').count(), 0)
  assert(
    await p.evaluate(() => {
      const v = structuredClone(s)
      delete v.introduced
      return readSave(JSON.stringify(v)).introduced
    })
  )
  await c('settings')
  await c('tour')
  await c('tourDone')
  assert.deepEqual(await p.evaluate(() => {
    const old = structuredClone(s)
    old.need = [55, 13, 59]
    return readSave(JSON.stringify(old)).need
  }), [55, 13, 59, 80])
  await c('care')
  assert.deepEqual(await p.locator('#panel meter').evaluateAll(ms => ms.map(m => m.value)), [65, 60, 70, 80])
  await snap('caremeters')
  await c('feed')
  assert.equal(await p.evaluate(() => s.need[3]), 68)
  await p.evaluate(() => {
    award('water')
    for (let i = 0; i < 5; i++) award('fetch')
  })
  assert.equal(await p.locator('#side .needsBreak').count(), 1)
  await p.setViewportSize({ width: 390, height: 844 })
  await c('care')
  assert.equal(await p.locator('#panel meter').last().evaluate(m => m.value), 25)
  await snap('carephone')
  await c('potty')
  assert.equal(await current(), 'bath')
  await c('close')
  await p.setViewportSize({ width: 1366, height: 768 })
  await snap('bath')
  assert.deepEqual(
    await p.evaluate(() => {
      const r = $('.bath').getBoundingClientRect()
      return [
        [20, 25],
        [20, 49],
        [45, 58],
        [66, 40],
        [76, 59],
      ].map(
        ([x, y]) =>
          document
            .elementFromPoint(r.left + (r.width * x) / 100, r.top + (r.height * y) / 100)
            ?.closest('button')?.dataset.do
      )
    }),
    ['comb', 'brush', 'potty', 'wash', 'shoes']
  )
  await c('potty')
  await c('usePotty')
  assert.equal(await current(), 'bath')
  await p.reload()
  assert.equal(await p.evaluate(() => s.need[3]), 100)
  assert.equal(await p.locator('#side .needsBreak').count(), 0)
  await c('bath')
  await c('brush')
  assert.equal(await p.locator('#panel').getAttribute('data-bg'), 'bath')
  for (let i = 0; i < 8; i++) await p.locator('.foam').first().click()
  assert.equal(await p.evaluate(() => s.wins.brush), 1)
  await a('bath')
  await c('wash')
  await snap('wash')
  for (let i = 0; i < 12; i++) await p.locator('.suds').first().click()
  await p.waitForFunction(() => s.wins.wash === 1)
  await c('comb')
  await snap('comb')
  const start = await p.locator('.root').boundingBox(),
    end = await p.locator('.tip').boundingBox()
  await p.mouse.move(start.x + start.width / 2, start.y + start.height / 2)
  await p.mouse.down()
  await p.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 10 })
  await p.mouse.up()
  assert.equal(await p.locator('.shine').count(), 1)
  for (let i = 0; i < 4; i++) {
    await p.locator('.root').click()
    await p.locator('.tip').click()
  }
  await p.waitForFunction(() => s.wins.comb === 1)
  await a('home')
  await c('tone')
  await c('choose:1')
  await c('close')
  await c('bath')
  await c('potty')
  await c('ask:tell')
  await c('usePotty')
  await a('choose:2')
  await a('bath')
  await p.evaluate(() => {
    const before = JSON.stringify(s)
    const rand = Math.random
    try {
      for (const [r, expected] of [
        [0, 'Yes,'],
        [0.55, 'No,'],
        [0.95, '3 minutes'],
      ]) {
        Math.random = () => r
        run('potty')
        if (panel.querySelector('[data-do="ask:please"]').textContent !== 'Can your dumb girl use the potty?')
          throw Error('Request wording')
        run('ask:please')
        if (!panel.textContent.includes(expected)) throw Error('Reply ' + panel.innerText)
        if (r !== 0) {
          if (panel.querySelector('[data-do="usePotty"]') || /skip roleplay/i.test(panel.innerText))
            throw Error('Skip button after a no or wait')
          if (!panel.querySelector('[data-do="soft"]')) throw Error('Missing stop control')
          if (r === 0.55) {
            if (!panel.querySelector('[data-do="ask:please"]')) throw Error('Missing retry')
            Math.random = () => 0
            run('ask:please')
            if (!panel.querySelector('[data-do="usePotty"]')) throw Error('Missing grant after retry')
            run('usePotty')
            continue
          }
        }
        if (r === 0.95) {
          if (!$('#pottyClock')) throw Error('missing timer')
          run('close')
          run('potty')
          if (!$('#pottyClock')) throw Error('lost timer')
          pottyUntil = Date.now() - 100
          run('potty')
          if (!panel.innerText.includes('Yes,')) throw Error('no permission')
        }
        run('usePotty')
      }
    } finally {
      Math.random = rand
    }
    if (before !== JSON.stringify(s)) throw Error('saved roleplay')
  })
  console.log('tour, bathroom and grooming OK')
  await a('soft')
  await a('stretch')
  assert.equal(await p.locator('dialog[open]').count(), 0)
  await p.waitForSelector('.poses .lit')
  await snap('mat')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('.ritual').count(), 0)
  await a('farm')
  for (let i = 0; i < 2; i++) {
    await c('plot:' + i + ':0')
    await c('plant:' + i + ':' + (3 + i))
    await c('plot:' + i + ':0')
  }
  await snap('seeded')
  await p.reload()
  assert.deepEqual(await p.evaluate(() => s.garden.slice(0, 2).map((p) => p.type)), [3, 4])
  await p.evaluate(() => {
    for (let i = 0; i < 5; i++) growCrops()
    run('farm')
  })
  for (let i = 0; i < 2; i++) {
    await c('plot:' + i + ':1')
    await a('farm')
  }
  assert(await p.evaluate(() => [67, 80].every(ownsItem)))
  await p.evaluate(() => {
    window.OPEN_ALL = true
    for (let id of locations) for (let [k] of atlas[id][3]) s.wins[k] = 1
    s.album = range(7).map((i) => ({ day: day() - i, task: 'fetch' }))
    run('kitchen')
  })
  await snap('fridgeroom')
  assert.equal(await p.locator('.doorMagnets .enamel').count(), 30)
  await c('passport')
  assert.equal(await p.locator('.magnet .enamel').count(), 30)
  await snap('magnets')
  await c('album')
  await c('album:0')
  assert.equal(await p.locator('.pinSpot .special').count(), 1)
  await snap('chapter')
  await p.setViewportSize({ width: 390, height: 844 })
  await snap('chapterphone')
  await a('home')
  await c('bath')
  await snap('bathphone')
  await a('home')
  await a('tour')
  await snap('welcomephone')
  await c('tourDone')
  await a('stretch')
  await p.waitForSelector('.poses .lit')
  await snap('matphone')
  await c('close')
  await p.setViewportSize({ width: 320, height: 568 })
  await a('tour')
  const separate = await p.evaluate(() => {
    let a = $('.tourSpot').getBoundingClientRect(),
      b = $('#welcome article').getBoundingClientRect()
    return a.top >= b.bottom
  })
  assert(separate, 'tour covers Biscuit')
  await c('tourDone')
  await a('album')
  assert(await p.evaluate(() => !panel.open && $('.journal').scrollWidth <= innerWidth + 1))
  console.log('mat, harvest, magnets, journal, phone OK')
}, true)
