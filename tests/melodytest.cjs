const { chromium } = require('playwright')
async function test(run, tour = false) {
  let browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    let p = await browser.newPage({ viewport: { width: 1366, height: 768 }, hasTouch: true }),
      errs = []
    p.on('pageerror', (e) => {
      errs.push(e.message)
      console.error(e)
    })
    p.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text())
    })
    p.setDefaultTimeout(5000)
    // Older checks assume every place is open. The unlock check turns this off itself.
    if (!tour) await p.addInitScript(() => (window.OPEN_ALL = true))
    if (!tour) await p.addLocatorHandler(p.locator('#welcome [data-do="tourDone"]'), async b => b.click())
    await p.context().setOffline(true)
    await p.goto(
      require('url').pathToFileURL(require('path').resolve(__dirname, '../../Melodys-Place.html')).href
    )
    await p.evaluate(() => document.fonts.ready)
    if (!tour && await p.locator('#welcome').count()) await p.evaluate(() => run('tourDone'))
    const snap = async (n) => {
      await p.waitForTimeout(255)
      if (process.env.SNAPSHOTS)
        await p.screenshot({
          path: require('path').join(process.env.SNAPSHOTS, 'mel' + n + '.jpg'),
          quality: 80,
        })
    }
    let click = async (a) => {
        if (await p.locator('.reveal .keep').count()) await p.locator('.reveal .keep').click()
        return ((await p.locator('dialog').isVisible()) ? p.locator('dialog') : p)
          .locator('[data-do="' + a + '"]:visible')
          .last()
          .click()
      },
      sim = (a) => p.evaluate((a) => run(a), a)
    await run(p, click, snap, sim)
    if (errs.length) throw Error(errs.join(', '))
  } finally {
    await browser.close()
  }
}
module.exports = test
