const assert = require('node:assert/strict')
require('./melodytest.cjs')(async (p, c, snap, a) => {
  await p.evaluate(() => {
    s.sound = false
  })
  for (let [width, height] of [
    [390, 844],
    [320, 568],
    [900, 700],
    [1366, 768],
    [852, 393],
  ]) {
    await p.setViewportSize({ width, height })
    assert.deepEqual(
      await p.evaluate(() => {
        let bad = []
        for (let k of Object.keys(additions)) {
          run(k)
          let b = $('.ready'),
            a = $('.arena').getBoundingClientRect()
          if (b.scrollWidth > b.clientWidth + 2) bad.push([k, 'start', b.scrollWidth - b.clientWidth])
          actions.beginGame()
          for (let el of $$(
            '#arcade .progressStrip,#arcade header,#arcade footer,.seq,.conversation .actor,.conversation .speech,.pad,.glass,.ticket'
          )) {
            let r = el.getBoundingClientRect()
            if (
              r.left < 0 ||
              r.right > innerWidth + 1 ||
              r.bottom > innerHeight + 1 ||
              el.scrollWidth > el.clientWidth + 2
            )
              bad.push([k, el.className, 'overflow', Math.round(r.right), Math.round(r.bottom)])
            else if (el.closest('.arena') && (r.top < a.top || r.bottom > a.bottom))
              bad.push([k, el.className, 'clip', Math.round(r.top - a.top), Math.round(r.bottom - a.bottom)])
          }
          currentRound.dispose()
        }
        return bad
      }),
      [],
      'layout at ' + width
    )
  }
})
