const assert = require('node:assert/strict')
// Places open one at a time, stay open, and nothing asks for a game in a closed place.
require('./melodytest.cjs')(async (p) => {
  await p.waitForTimeout(500)
  const r = await p.evaluate(() => {
    window.OPEN_ALL = false
    window.ALWAYS_OPEN = true
    const out = {}
    const start = () => {
      s = fresh()
      unlocksReady = true
      newlyOpen.length = 0
      run('home')
    }
    start()
    out.startOpen = [...s.open]
    // Every way in is gated and shows the host's note instead of moving.
    out.gated = ['cafe', 'dogs', 'market', 'preserve', 'ranch', 'shop', 'sell', 'fetch', 'rush', 'swap', 'plates'].filter(
      (a) => {
        run('home')
        run(a)
        const ok = room === 'home' && panel.classList.contains('lockNote')
        closePanel()
        return !ok
      }
    )
    // Nothing on offer needs a closed place.
    const asked = [...today(), ...available(), phaseJob()]
    out.askedLocked = asked.filter((k) => !canPlay(k))
    run('everything')
    out.taskLocked = [...panel.querySelectorAll('.taskgrid [data-do]')].map((b) => b.dataset.do).filter((k) => !canPlay(k))
    run('dates')
    out.dateLocked = [...panel.querySelectorAll('[data-do^="date:"]')]
      .map((b) => +b.dataset.do.split(':')[1])
      .filter((i) => !dates[i].slice(1).every(canPlay))
    run('neighbors')
    out.neighbors = [...panel.querySelectorAll('[data-do^="meet:"]')].map((b) => residents[b.dataset.do.split(':')[1]][0])
    closePanel()
    // The sketchbook still opens at home while the farm is closed.
    run('color')
    out.colorRoom = room
    closePanel()
    run('map')
    out.fog = document.querySelectorAll('.fog').length
    out.locks = document.querySelectorAll('.dest.shut').length
    // Walk the chain.
    const step = (change) => {
      change()
      renderHUD()
      return [...s.open]
    }
    out.chain = [
      step(() => (s.total = 30)),
      step(() => s.album.push({ day: s.date, task: 'eggs' })),
      step(() => (s.wins.says = 5)),
      step(() => (s.wins.pasta = 1)),
      step(() => s.bag.push(12)),
      step(() => {
        s.wins.farm = 1
        for (const k of ['duet', 'loop', 'stay', 'echo', 'bloom', 'fountain']) s.wins[k] = 1
      }),
    ]
    out.announced = [...newlyOpen]
    // Selling the shoes later does not close the trail.
    s.bag = s.bag.filter((i) => i !== 12)
    renderHUD()
    out.stillOpen = isOpen('preserve')
    run('fetch')
    out.fetchRoom = room
    if (currentRound) run('leaveGame')
    // An older save keeps places it already won games in, and nothing else.
    const old = fresh()
    delete old.open
    old.wins.pour = 2
    out.migrated = readSave(JSON.stringify(old)).open
    out.saved = readSave(JSON.stringify(s)).open.length
    return out
  })
  assert.deepEqual(r.startOpen, [])
  assert.deepEqual(r.gated, [], 'ways into closed places')
  assert.deepEqual(r.askedLocked, [])
  assert.deepEqual(r.taskLocked, [])
  assert.deepEqual(r.dateLocked, [])
  assert.deepEqual(r.neighbors, ['Honey', 'Crumb'])
  assert.equal(r.colorRoom, 'home')
  assert.equal(r.fog, 5)
  assert.equal(r.locks, 5)
  assert.deepEqual(
    r.chain.map((c) => c.at(-1)),
    ['whimsy', 'cafe', 'dogs', 'market', 'preserve', 'ranch']
  )
  assert.deepEqual(
    r.chain.map((c) => c.length),
    [1, 2, 3, 4, 5, 6]
  )
  assert.equal(r.announced.length, 6)
  assert.equal(r.stillOpen, true)
  assert.equal(r.fetchRoom, 'dogs')
  assert.deepEqual(r.migrated, ['cafe'])
  assert.equal(r.saved, 6)
  console.log('unlocks ok')
})
