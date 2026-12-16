const assert = require('node:assert/strict')
require('./melodytest.cjs')(async (p, c, snap, a) => {
  const order = () => p.locator('.fridgeDoor .magnet').evaluateAll((all) => all.map((b) => b.dataset.magnet))
  const mag = (k) => p.locator('[data-magnet="' + k + '"]')
  const count = (selector) => p.locator(selector).count()
  await c('passport')
  assert.equal(await count('dialog[open]'), 0)
  assert.equal(await count('.magnet.earned'), 0)
  assert.equal((await order()).length, 30)
  const original = await order()
  await p.evaluate(() => {
    window.OPEN_ALL = false
  })
  await mag('fetch').click()
  assert.match(await p.locator('.magnetNote').innerText(), /Win 5 games/)
  await c('dogs')
  assert.equal(await count('dialog.lockNote'), 1)
  await c('close')
  await p.evaluate(() => {
    window.OPEN_ALL = true
    run('kitchen')
    s.wins.fetch = 1
    s.wins.duet = 1
    s.wins.foam = 1
    s.legacyGarden = true
    save()
    run('passport')
  })
  assert.equal(await count('.magnet.earned'), 4)
  const center = async (el) => {
    let box = await el.boundingBox()
    return [box.x + box.width / 2, box.y + box.height / 2]
  }
  await p.mouse.move(...(await center(mag('duet'))))
  await p.mouse.down()
  await p.mouse.move(...(await center(mag('pour'))), { steps: 12 })
  await p.mouse.up()
  let expected = original.map((k) => (k === 'duet' ? 'pour' : k === 'pour' ? 'duet' : k))
  assert.deepEqual(await order(), expected)
  assert.equal(await count('.doorMagnets .enamel'), 4)
  await p.reload()
  await c('passport')
  assert.deepEqual(await order(), expected)
  await mag('foam').tap()
  await p.locator('[data-move-magnet]').tap()
  await mag('duet').tap()
  expected = expected.map((k) => (k === 'duet' ? 'foam' : k === 'foam' ? 'duet' : k))
  assert.deepEqual(await order(), expected)
  assert(
    await p.evaluate(() => {
      const before = structuredClone(s)
      const valid = readSave(JSON.stringify(before))
      if (valid.magnetOrder.join() !== s.magnetOrder.join()) return false
      delete before.magnetOrder
      if (readSave(JSON.stringify(before)).magnetOrder) return false
      for (const invalid of [null, [1, 2], range(30).fill(0), [...range(29), 30]]) {
        try {
          readSave(JSON.stringify({ ...before, magnetOrder: invalid }))
          return false
        } catch {}
      }
      return true
    })
  )
  await p.keyboard.press('Escape')
  assert.equal(await count('#game > [inert]'), 0)
  await a('passport:duet')
  await c('magnetGame:duet')
  assert.equal(await p.evaluate(() => room), 'studio')
  assert.equal(await count('#arcade'), 1)
  await c('leaveGame')
  await p.evaluate(() => {
    for (const key of magnetKeys.slice(0, 23)) s.wins[key] = 1
    s.album = range(84).map((i) => ({ day: day() - 83 + i, task: magnetKeys[i % 23] }))
    run('kitchen')
  })
  assert.equal(await count('.doorMagnets .enamel'), 30)
  await c('passport')
  assert.equal(await count('.magnet.earned'), 30)
  await mag('place-studio').click()
  assert.match(await p.locator('.magnetText').innerText(), /Set complete/)
  await snap('allmagnets')
  await c('album')
  await c('album:11')
  assert.equal(await count('.day.done'), 7)
  await p.locator('.day.done').first().click()
  assert.match(await p.locator('.dayDetail').innerText(), /\d{4}/)
  await c('records:11')
  await c('records:11:1')
  assert.equal(await count('.recordsIndex .indexRow'), 10)
  await c('chapters:11')
  assert.equal(await count('.chaptersIndex .indexRow'), 12)
  await c('album:11')
  assert.match(await p.locator('.memoryLeaf').innerText(), /One more hayride/)
  for (const [width, height] of [
    [320, 568],
    [376, 600],
    [390, 844],
    [430, 932],
    [768, 1024],
    [844, 390],
    [900, 700],
    [1366, 768],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height })
    const failures = await p.evaluate(() => {
      let errors = []
      function check(sel) {
        for (const el of $$(sel)) {
          let r = el.getBoundingClientRect()
          if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)
            errors.push([sel, el.className, 'clipped'])
          if (
            el.tagName === 'BUTTON' &&
            document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button') !== el
          )
            errors.push([el.outerHTML.slice(0, 65), 'blocked'])
        }
      }
      run('passport')
      check('#keepsakes button,.fridgeDoor,.magnetNote')
      if (panel.open || $('.fridgeDoor').scrollHeight > $('.fridgeDoor').clientHeight + 12)
        errors.push('fridge overflow')
      for (let n = 0; n < 12; n++) {
        run('album:' + n)
        check('#keepsakes button,.memoryLeaf,.stickerLeaf')
        if (
          panel.open ||
          $('.memoryLeaf').scrollHeight > $('.memoryLeaf').clientHeight + 1 ||
          $('.stickerLeaf').scrollHeight > $('.stickerLeaf').clientHeight + 1
        )
          errors.push(['book overflow', n])
      }
      for (const action of ['chapters:0', 'records:0:0', 'records:0:1', 'records:0:2', 'records:0:3']) {
        run(action)
        check('#keepsakes button,.indexLeaf')
        if (panel.open) errors.push('index dialog')
      }
      return errors
    })
    assert.deepEqual(failures, [], width + ' x ' + height + ' ' + JSON.stringify(failures.slice(0, 3)))
  }
  console.log('Full fridge and journal, pointer and tap swaps, saves, lock and travel, 9 layouts OK')
})
