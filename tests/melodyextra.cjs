const assert = require('node:assert/strict')
require('./melodytest.cjs')(async (p, c, snap, a) => {
  await a('home')
  await a('stretch')
  for (let r = 0; r < 3; r++) {
    await p.evaluate(() => {
      window.moves = []
      window.log = new MutationObserver((list) => {
        for (let m of list) if (m.target.classList.contains('lit')) window.moves.push(m.target.dataset.do)
      })
      window.log.observe(document.querySelector('.poses'), { attributes: true, subtree: true })
    })
    await p.waitForFunction(() => document.querySelector('.poses button:not([disabled])'), null, {
      timeout: 8000,
    })
    let m = await p.evaluate(() => {
      log.disconnect()
      return moves
    })
    for (let v of m) await c(v)
  }
  assert(await p.evaluate(() => s.wins.stretch === 1))
  console.log('stretch ok')
  await a('plates')
  await a('plates')
  for (let i = 0; i < 4; i++) {
    await p.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms))
      let cards = () => [...document.querySelectorAll('.card:not(.match)')]
      let target = cards()[0]
      for (let next of cards().slice(1)) {
        target.click()
        next.click()
        if (!target.isConnected || target.classList.contains('match')) return
        await wait(900)
      }
    })
  }
  assert(await p.evaluate(() => s.wins.plates === 1))
  console.log('plates ok')
  await a('dog')
  await snap('dog')
  await p.evaluate(() => {
    let buttons = [...document.querySelectorAll('[data-do^="job:"]')].map((b) => b.textContent)
    let combos = [
      [0, 1, 2],
      [0, 2, 1],
      [1, 2, 0],
      [1, 0, 2],
      [2, 1, 0],
      [2, 0, 1],
    ]
    for (let order of combos) {
      for (let i = 0; i < 3; i++) {
        actions.pup(i)
        actions.job(order[i])
      }
      actions.verifyDog()
      if (s.done.dog) return
    }
  })
  assert(await p.evaluate(() => s.done.dog))
  await a('tidy')
  await p.evaluate(() => {
    for (let i = 0; i < 6; i++) {
      document.querySelector('.heap .item').click()
      let name = document.querySelector('.item.picked').getAttribute('aria-label')
      let id = +Object.keys(items).find((k) => items[k] === name)
      actions.sort(
        [
          [17, 22, 12, 23],
          [7, 28, 13, 31],
          [5, 8, 9, 19],
        ].findIndex((arr) => arr.includes(id))
      )
    }
  })
  assert(await p.evaluate(() => s.done.tidy))
  console.log('dog/room ok')
  await a('claw')
  await snap('claw')
  await p.waitForFunction(
    () =>
      Math.abs(
        parseFloat(document.querySelector('#claw').style.left) -
          12.5 -
          25 * [...document.querySelectorAll('.prizes span')].indexOf(document.querySelector('.target'))
      ) < 6
  )
  await p.evaluate(() => document.querySelector('[data-do="drop"]').click())
  await p.waitForTimeout(800)
  assert(await p.evaluate(() => s.done.claw))
  console.log('claw ok')
})
