const assert = require('node:assert/strict')
// Opening hours close a place for now without locking it, and nothing asks for a game behind a closed door.
require('./melodytest.cjs')(async (p) => {
  await p.waitForTimeout(500)
  const r = await p.evaluate(() => {
    window.OPEN_ALL = false
    s = fresh()
    s.open = Object.keys(locks)
    unlocksReady = true
    let minutes = 0
    worldMinutes = () => minutes
    const at = (h) => {
      minutes = h * 60
      return Object.keys(hours).filter((id) => inHours(id))
    }
    const out = {}
    out.open = { 2: at(2), 4.5: at(4.5), 8: at(8), 13: at(13), 19: at(19), 22: at(22), 0.5: at(0.5) }
    out.always = ['preserve', 'garden', 'studio', 'kitchen', 'home'].every((id) => at(2) && inHours(id))
    // 2 am: closed places show the host's hours note and do not move her.
    at(2)
    run('home')
    out.blocked = ['cafe', 'market', 'dogs', 'ranch', 'shop', 'pour', 'plates', 'fetch', 'rush', 'ride'].filter((a) => {
      run('home')
      run(a)
      const ok = room === 'home' && panel.classList.contains('hoursNote')
      closePanel()
      return !ok
    })
    out.through = ['preserve', 'garden', 'studio'].filter((a) => {
      run(a)
      return room !== a
    })
    run('home')
    out.asked = [...today(), ...available(), phaseJob()].filter((k) => !canPlay(k))
    run('dates')
    out.dates = [...panel.querySelectorAll('[data-do^="date:"]')]
      .map((b) => +b.dataset.do.split(':')[1])
      .filter((i) => !dates[i].slice(1).every(canPlay))
    closePanel()
    run('map')
    out.asleep = document.querySelectorAll('.dest.asleep').length
    out.shut = document.querySelectorAll('.dest.shut').length
    // A closed place is still unlocked.
    out.stillUnlocked = Object.keys(locks).every(isOpen)
    // The day's pick moves on if its place closes before it is played, and stays once played.
    at(10)
    s.pick = { day: s.date, k: 'pour' }
    out.pickOpen = today()[1]
    at(20)
    out.pickClosed = today()[1]
    s.pick = { day: s.date, k: 'pour' }
    s.done.pour = true
    out.pickDone = today()[1]
    // Already inside at closing time: she can keep playing until she leaves.
    at(17)
    run('home')
    run('cafe')
    at(19)
    run('coffee')
    out.stayed = room === 'cafe' && !panel.classList.contains('hoursNote')
    closePanel()
    run('home')
    run('cafe')
    out.leftAndBlocked = room === 'home' && panel.classList.contains('hoursNote')
    out.noteText = panel.innerText
    // The map redraws by itself when a door opens or closes while it is on screen.
    closePanel()
    at(20)
    run('map')
    updateTime()
    const before = document.querySelectorAll('.dest.asleep').length
    at(23)
    updateTime()
    out.redraw = [before, document.querySelectorAll('.dest.asleep').length]
    return out
  })
  assert.deepEqual(r.open, {
    2: [],
    4.5: ['ranch'],
    8: ['cafe', 'ranch', 'dogs'],
    13: ['whimsy', 'cafe', 'market', 'ranch', 'dogs'],
    19: ['whimsy', 'market', 'ranch', 'dogs'],
    22: ['market', 'ranch'],
    0.5: ['ranch'],
  })
  assert.ok(r.always)
  assert.deepEqual(r.blocked, [], 'ways into closed places')
  assert.deepEqual(r.through, [], 'always-open places')
  assert.deepEqual(r.asked, [])
  assert.deepEqual(r.dates, [])
  assert.equal(r.asleep, 4)
  assert.equal(r.shut, 0)
  assert.ok(r.stillUnlocked)
  assert.equal(r.pickOpen, 'pour')
  assert.notEqual(r.pickClosed, 'pour')
  assert.equal(r.pickDone, 'pour')
  assert.ok(r.stayed)
  assert.ok(r.leftAndBlocked)
  assert.match(r.noteText, /5 am to 6 pm/)
  assert.deepEqual(r.redraw, [1, 2])
  console.log('hours ok')
})
