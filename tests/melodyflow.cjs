const assert = require('node:assert/strict')
require('./melodytest.cjs')(async (p, c, snap, a) => {
  const steps = async (str) => {
    for (let act of str.split(' ')) await c(act)
  }
  const text = () => p.locator('dialog').innerText()
  const state = () => p.evaluate(() => s)
  const hit = async (selector) => p.locator(selector).first().click()
  await steps('care feed fold water')
  async function meter() {
    await p.waitForFunction(() => {
      let g = document.querySelector('.goal'),
        x = parseFloat(document.querySelector('.track i').style.left)
      return x > parseFloat(g.style.left) + 1 && x < parseFloat(g.style.left) + parseFloat(g.style.width) - 1
    })
    await p.evaluate(() => document.querySelector('[data-do=stopMeter]').click())
  }
  await meter()
  await steps('home tone choose:2 close bath potty ask:please close home kitchen')
  await snap('kit')
  await steps('bake cook:1')
  await snap('cookie')
  for (let i = 0; i < 16; i++)
    if (await p.locator('[data-do="cookie:' + i + '"]:not(.fixed)').count()) await c('cookie:' + i)
  await c('cook:4')
  await meter()
  await meter()
  await steps('cook:3 cook:2 sprinkle cook:0 freezer share home')
  assert.equal((await state()).freezer, 0)
  console.log('kitchen ok')
  await steps('map preserve park')
  await snap('trail')
  for (let i = 0; i < 6; i++) {
    let clue = await p.locator('#prompt p').textContent()
    let ix = ['backpack', 'cluster', 'brave', 'slowest', 'pair', 'pin'].findIndex((t) => clue.includes(t))
    await c('find:' + ix)
  }
  await c('trail')
  await snap('board')
  let seq = await p.evaluate(() => {
    let cells = $$('.grass button'),
      n = Math.sqrt(cells.length),
      queue = [[0]],
      v = new Set()
    for (let path of queue) {
      let pos = path.at(-1),
        sum = cells.map((b, i) => (b.querySelector('i') && path.includes(i) ? i : 0)).filter(Boolean)
      if (sum.length === 4 && pos === n * n - 1) return path.slice(1)
      let hash = pos + '-' + sum.join('.')
      if (v.has(hash)) continue
      v.add(hash)
      cells.forEach((el, i) => {
        if (
          el.className !== 'wet' &&
          Math.abs((pos % n) - (i % n)) + Math.abs(Math.floor(i / n) - Math.floor(pos / n)) === 1
        )
          queue.push(path.concat(i))
      })
    }
  })
  for (let v of seq) await c('step:' + v)
  await c('shoes')
  await snap('shoe')
  while (await p.locator('.dirt').count()) await hit('.dirt')
  await steps('close home bag swap')
  await hit('[data-do^="give:"]')
  await steps('bag')
  await hit('[data-do^="place:"]')
  await hit('.spot')
  await steps('move:0 return:0')
  console.log('trail, shoes and trading ok')
  await c('crate')
  await snap('den')
  await steps('sweater dino lamb color')
  await snap('color')
  await p.evaluate(() =>
    $$('.coloring [role]').forEach((el, i) => {
      actions.ink(i % 10)
      el.onclick()
    })
  )
  await steps('sign crate tuck home')
  assert(await p.evaluate(() => tone === 0))
  await steps('click')
  for (let j = 0; j < 4; j++) await hit('.clicky')
  await steps('close map ranch lights')
  while (await p.locator('.lights').count()) {
    await c('hintLight')
    await hit('.lit')
  }
  await steps('close home map cafe coffee')
  for (let j = 0; j < 3; j++) {
    let ticket = await p.locator('.order>div:nth-child(2)>div').allTextContents()
    for (let line of ticket) await p.getByRole('button', { name: line.slice(3), exact: true }).click()
  }
  await steps('close home map garden farm plot:0:0 plant:0:0 plot:0:0 close home')
  console.log('crate, lights, clicks, coffee and garden ok')
  await steps('jeff tasks stretch real home')
  console.log((await state()).done)
  await p.reload()
  assert((await state()).done.bake)
  await steps('shop buy:0:15 shop bag close')
  console.log('saved and reloaded')
})
