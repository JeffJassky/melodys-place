const assert = require('node:assert/strict')
// The neighbor who hosts a place says goodbye when she leaves it, and only then.
require('./melodytest.cjs')(async (p) => {
  await p.waitForTimeout(500)
  const r = await p.evaluate(() => {
    const out = { said: {}, sizes: {} }
    const bubble = () => document.querySelector('#goodbye')
    for (const [action, host] of [
      ['shop', 0],
      ['dogs', 1],
      ['cafe', 2],
      ['park', 3],
      ['market', 5],
      ['ranch', 6],
      ['garden', 7],
    ]) {
      run(action)
      run('home')
      out.said[host] = bubble().className === 'show' && bubble().innerText.startsWith(residents[host][0])
      out.sizes[host] = [goodbyes[host].bye.length, goodbyes[host].did.length]
    }
    // Moving between the park and the trail keeps the same host, so no goodbye.
    run('park')
    bubble().className = ''
    run('preserve')
    out.sameHost = bubble().className
    // Leaving a place with no neighbor says nothing.
    run('home')
    bubble().className = ''
    run('map')
    out.noHost = bubble().className
    // A game won during the visit is mentioned by name.
    run('cafe')
    visitWins = ['foam']
    const random = Math.random
    Math.random = () => 0.1
    run('map')
    Math.random = random
    out.did = bubble().innerText
    out.cleared = visitWins.length
    // Every line with a placeholder is filled in before it is shown.
    out.unfilled = Object.values(goodbyes)
      .flatMap((g) => [...g.bye, ...g.did, ...(g.wish || [])])
      .filter((line) => /\{(?!game\}|item\})/.test(line)).length
    return out
  })
  for (const host of [0, 1, 2, 3, 5, 6, 7]) {
    assert.ok(r.said[host], 'host ' + host + ' says goodbye')
    assert.ok(r.sizes[host][0] >= 12 && r.sizes[host][1] >= 4, 'host ' + host + ' has a library')
  }
  assert.equal(r.sameHost, '')
  assert.equal(r.noHost, '')
  assert.match(r.did, /Foam art/)
  assert.equal(r.cleared, 0)
  assert.equal(r.unfilled, 0)
  console.log('goodbye ok')
})
