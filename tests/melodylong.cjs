const assert = require('node:assert/strict')
require('./melodytest.cjs')(async (p, c, snap, a) => {
  const result = async () =>
    p.evaluate(() => ({ total: s.total, album: s.album.length, seen: s.seen.length, day: s.date }))
  let output = await p.evaluate(() => {
    let clock = Date
    let days = []
    for (let i = 0; i < 84; i++) {
      let t = +new clock(2027, 0, i + 5, 12)
      window.Date = class extends clock {
        constructor(...args) {
          super(...(args.length ? args : [t]))
        }
        static now() {
          return t
        }
      }
      rollover()
      if (available().length === 0) throw Error('Empty task')
      let list = today()
      list.forEach((k) => award(k))
      award(list[1])
      if (s.album.length !== i + 1) throw Error('Bad stamp count ' + i)
      days.push(list[1])
    }
    window.Date = clock
    return { pins: s.seen.filter((n) => n >= 40), days: [...new Set(days)], chapters: s.album.length }
  })
  console.log(output)
  assert.equal(output.pins.length, 12)
  assert.equal(output.days.length, 29)
  assert(
    await p.evaluate(() =>
      range(400).every((i) => {
        const start = 29 * i
        return (
          new Set(range(29).map((n) => featured(start + n))).size === 29 &&
          featured(start + 28) !== featured(start + 29)
        )
      })
    )
  )
  console.log('400 rotation cycles checked')
  await p.reload()
  let old = await result()
  let dl = p.waitForEvent('download')
  await c('settings')
  await c('backup')
  let save = await dl
  let file = await save.path()
  await p.evaluate(() => localStorage.clear())
  await p.reload()
  await c('settings')
  let chooser = p.waitForEvent('filechooser')
  await c('restore')
  await (await chooser).setFiles(file)
  await c('loadNow')
  assert.deepEqual(await result(), old)
  console.log('full restore ok')
  await p.evaluate(() => localStorage.clear())
  await p.reload()
  await c('tone')
  await c('choose:2')
  await p.locator('dialog [data-do^="date:"]').first().click()
  await snap('lead')
  await p.evaluate(() => {
    for (let i = 0; i < dates.length; i++) {
      actions.date(i)
      for (let k of route.keys) {
        finish(k, 'test')
        if (route) actions.lead()
      }
      if (route !== null || s.dateCount !== i + 1) throw Error('date ' + i)
    }
  })
  await a('crate')
  assert(await p.evaluate(() => tone === 0 && route === null))
  console.log('All reward routes and little space ok')
  await a('home')
  await c('shop')
  await c('rush')
  await snap('rush')
  await c('packHint')
  await p.locator('.rush .lit').first().click()
  let before = await p.evaluate(() => s.tiles)
  await p.reload()
  await c('shop')
  await c('rush')
  assert.deepEqual(await p.evaluate(() => s.tiles), before)
  let won = await p.evaluate(() => {
    for (let j = 0; j < 125 && s.tiles; j++) {
      actions.packHint()
      document.querySelector('.rush .lit').click()
    }
    return s.shelf
  })
  console.log('puzzle resumed, shelf', won)
  assert(won === 2)
  await p.setViewportSize({ width: 390, height: 844 })
  for (let k of [
    'home',
    'map',
    'crate',
    'kitchen',
    'rush',
    'dog',
    'stretch',
    'color',
    'plates',
    'lights',
    'tasks',
    'settings',
    'shop',
    'tone',
    'bag',
    'claw',
    'album',
    'park',
    'bake',
    'click',
  ]) {
    await a(k)
    if (['crate', 'map', 'rush', 'tasks'].includes(k)) await snap('mobile' + k)
    let layout = await p.evaluate(() => {
      let d = document.querySelector('dialog')
      return d.open && d.scrollWidth > d.clientWidth + 1 ? [d.scrollWidth, d.clientWidth] : false
    })
    if (layout) console.error('mobile overflow', k, layout)
  }
  console.log('mobile checks done')
})
