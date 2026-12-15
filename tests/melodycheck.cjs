const assert = require('node:assert/strict')
require('./melodytest.cjs')(async (p, c, snap, a) => {
  await snap('final')
  for (let t of [0, 1, 2]) {
    if (t) {
      await c('tone')
      await c('choose:' + t)
      await c('close')
      await c('leash')
      await c('says')
    } else await a('says')
    while (await p.locator('.call').count()) {
      let txt = await p.locator('.call h3').textContent()
      let word = t ? 'Sir says ' : 'Jeff says '
      if (!txt.startsWith(word)) await c('obey:-1')
      else
        await p
          .getByRole('button', { name: txt.slice(word.length, -1), exact: true })
          .or(
            p
              .locator('dialog button')
              .filter({ hasText: new RegExp('^' + txt.slice(word.length, -1) + '$', 'i') })
          )
          .click()
      await p.waitForFunction(() => !document.querySelector('.call[data-playing]'))
    }
    await c('close')
    await c('home')
    if (t) {
      await c('leash')
      await c('soft')
      await c('home')
    }
  }
  console.log('all cue sets ok')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.reload()
  await snap('phone')
  await c('map')
  await c('pan:1')
  await p.waitForTimeout(700)
  await snap('phonemap')
  await c('preserve')
  await c('park')
  await c('pan:-1')
  await p.waitForTimeout(600)
  await c('find:1')
  await snap('phonepark')
  await c('home')
  await c('crate')
  await c('pan:-1')
  await p.waitForTimeout(600)
  await c('sweater')
  await snap('phonecrate')
  await c('home')
  await c('pan:-1')
  await p.waitForTimeout(500)
  await c('pan:-1')
  await p.waitForTimeout(500)
  await snap('phoneleft')
  await p.setViewportSize({ width: 900, height: 700 })
  await p.reload()
  await snap('tablet')
  await p.setViewportSize({ width: 852, height: 393 })
  await p.reload()
  await snap('land')
})
