const assert = require('node:assert/strict')
require('./melodytest.cjs')(async (p, c, snap, a) => {
  await a('garden')
  assert.equal(await p.locator('.scene [data-do="water"]').count(), 0)
  await c('fountain')
  assert.equal(await p.locator('#heading').innerText(), 'Water the garden')
  assert.equal(await p.locator('.pipe').count(), 12)
  await c('close')
  await a('kitchen')
  await c('water')
  assert.equal(await p.locator('#panel').getAttribute('data-bg'), 'kitchen')
  const height = await p.locator('.liquid').getAttribute('transform')
  await p.waitForTimeout(180)
  assert.notEqual(await p.locator('.liquid').getAttribute('transform'), height)
  await c('close')
  await a('studio')
  assert.equal(await p.locator('.resident').count(), 0)
  await c('echo')
  await c('beginGame')
  await p.waitForSelector('.speech small')
  assert.ok(
    await p.evaluate(() => {
      const label = $('.padKey.lit').innerText
      return (
        $('.speech').textContent.startsWith(label) &&
        $('.conversation .actor').dataset.move === label &&
        $('.conversation .actor').offsetWidth > 200 &&
        $('.conversation .actor').offsetWidth < 360 &&
        $$('.conversation .actor').length === 1
      )
    })
  )
  await snap('sequence')
  await c('leaveGame')
  const results = await p.evaluate(() => {
    const old = fresh()
    delete old.legacyGarden
    old.wins.water = 1
    s = readSave(JSON.stringify(old))
    if (stamps('garden') !== 1 || !stamped('fountain')) throw Error('Lost an old stamp')
    s = fresh()
    s.wins.water = 1
    s = readSave(JSON.stringify(s))
    if (stamps('garden') || placeFor('water') !== 'kitchen') throw Error('New water stamp')
    const rng = Math.random
    Math.random = seeded(7312)
    let drops = 0
    for (let i = 0; i < 10000; i++) {
      const k = games[i % games.length]
      if (drawLoot(k, i % 2, 23)) {
        drops++
        s.bag.pop()
      }
    }
    s = fresh()
    s.decor.push({ id: 23, x: 1, y: 1 })
    const initial = s.bag.length
    for (let i = 0; i < 210; i++) drawLoot(games[i % games.length], true, 23)
    const extras = s.bag.slice(initial)
    if (
      new Set(extras).size !== extras.length ||
      extras.includes(23) ||
      extras.some((id) => fresh().bag.includes(id))
    )
      throw Error('Duplicate or missing collectible')
    s = fresh()
    s.sound = false
    Math.random = () => 0.2
    finish('echo', 'Record without a prize', { score: 100 })
    if ($('.reveal')) throw Error('First win bypass')
    let rolls = [0.19, 0.88]
    Math.random = () => rolls.shift() ?? 0.19
    finish('echo', 'Second record', { score: 110, preferred: 23 })
    Math.random = rng
    return { drops, extras: extras.length }
  })
  console.log(results)
  assert.ok(results.drops > 1850 && results.drops < 2150)
  assert.ok(results.extras > 15 && results.extras <= 31)
  await p.waitForTimeout(2600)
  assert.equal(await p.locator('#prizeName').innerText(), 'Rain boots')
  assert.equal(await p.locator('.starburst').evaluate((el) => getComputedStyle(el).opacity), '0')
  await p.keyboard.press('Escape')
  await p.locator('.podium').click()
  await snap('prize')
  await p.locator('.reveal .keep').click()
  assert.equal(await p.locator('.reveal').count(), 0)
  await p.evaluate(() => run('home'))
  await p.reload()
  assert.equal(await p.evaluate(() => s.bag.filter((i) => i === 23).length), 1)
})
