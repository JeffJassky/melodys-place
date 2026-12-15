const assert = require('node:assert/strict')
// Every game has one home, an in-scene button there, and is never launched from another place without a trip.
require('./melodytest.cjs')(async (p) => {
  await p.waitForTimeout(500)
  const result = await p.evaluate(() => {
    const keys = [...new Set([...games, 'fountain', 'farm', 'swap', 'roll', 'water', 'brush', 'tuck', 'click', 'tidy'])]
    const leave = () => {
      if (currentRound) run('leaveGame')
      if (panel.open) closePanel()
    }
    const out = { noHome: [], wrongRoom: [], noButton: [], leaks: [] }
    const open = (id) => run(roomAction[id] || id)
    for (const k of keys) {
      const id = homeOf(k)
      if (!id) {
        out.noHome.push(k)
        continue
      }
      // Starting from the bedroom lands in the game's home, or stays put where it is also allowed.
      run('home')
      run(k)
      if (room !== id && !alsoPlayedIn[k]?.includes('home') && !(k === 'park' && room === 'park'))
        out.wrongRoom.push(k + '→' + room)
      leave()
      // The home scene has a button for it. Copycat colors opens from inside the sketchbook.
      if (k === 'match') continue
      const spot = k === 'brush' ? 'crate' : id
      open(spot)
      if (!document.querySelector(`#world [data-do="${k}"], #prompt [data-do="${k}"]`)) out.noButton.push(k)
    }
    // A neighbor met away from their place points there instead of launching games.
    run('home')
    residents.forEach((r, i) => {
      if (!r || i === 0) return
      run('meet:' + i)
      for (const k of r[3]) if (panel.querySelector(`[data-do="${k}"]`)) out.leaks.push(r[0] + ':' + k)
      closePanel()
    })
    // The backpack offers no games outside their place.
    run('bag')
    for (const k of ['rush', 'claw']) if (panel.querySelector(`[data-do="${k}"]`)) out.leaks.push('bag:' + k)
    closePanel()
    // The scene's host delivers the win line.
    run('cafe')
    finish('pour', 'Host line.', { score: 5 })
    out.host = panel.querySelector('.msg.local b')?.textContent
    out.jeffToo = panel.querySelectorAll('.msg').length
    return out
  })
  assert.deepEqual(result.noHome, [], 'games without a home')
  assert.deepEqual(result.wrongRoom, [], 'games opened in the wrong room')
  assert.deepEqual(result.noButton, [], 'games without an in-scene button')
  assert.deepEqual(result.leaks, [], 'games offered outside their place')
  assert.equal(result.host, 'Maple')
  assert.equal(result.jeffToo, 1)
  // Roll one up: grind, three pinches released in the band, then a centered twist.
  const rolled = await p.evaluate(async () => {
    document.querySelector('.reveal .keep')?.click()
    run('home')
    run('roll')
    const st = actions.roll.state
    while (st().stage === 0) run('rollGrind')
    const until = (ok, act) =>
      new Promise((done) => {
        const iv = setInterval(() => {
          if (!ok(st())) return
          clearInterval(iv)
          act()
          done()
        }, 5)
      })
    for (let i = 0; i < 3; i++) {
      document.querySelector('#rollHold').onpointerdown(new Event('pointerdown'))
      await until(
        (q) => q.fill >= q.lo + 3,
        () => document.querySelector('#rollHold').onpointerup()
      )
    }
    await until(
      (q) => q.stage === 2 && Math.abs(q.pos - 50) < 4,
      () => run('rollTwist')
    )
    return { room, wins: s.wins.roll, who: panel.querySelector('.msg b')?.textContent }
  })
  assert.deepEqual(rolled, { room: 'studio', wins: 1, who: 'Jeff' })
  console.log('homes ok')
})
