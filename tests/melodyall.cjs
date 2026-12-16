const { execFileSync } = require('node:child_process')
for (let name of ['atelier', 'update', 'layout', 'long', 'flow', 'extra', 'check', 'arcade', 'town', 'homes', 'unlock', 'hours', 'goodbye', 'care', 'keepsakes']) {
  console.log('Checking', name)
  execFileSync(process.execPath, [require('path').join(__dirname, 'melody' + name + '.cjs')], {
    stdio: 'inherit',
  })
}
