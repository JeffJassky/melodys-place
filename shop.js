'use strict'
const tiers = [
  ['Common', 10, 3],
  ['Uncommon', 35, 12],
  ['Rare', 110, 38],
  ['Epic', 350, 120],
  ['Legendary', 950, 340],
]
const tierOf = (id) =>
  [78, 79].includes(id)
    ? 4
    : [76, 77].includes(id)
    ? 3
    : [16, 18, 21, 23, 72, 73, 74, 75].includes(id)
    ? 2
    : [5, 9, 13, 19, 20, 25, 31, 68, 69, 70, 71].includes(id)
    ? 1
    : 0
const price = (id) => tiers[tierOf(id)][2],
  cost = (id) => tiers[tierOf(id)][1]
function badge(id) {
  if (!collectibles.includes(id)) return '<span class="grade grade5">♥ Keepsake</span>'
  const n = tierOf(id)
  return `<span class="grade grade${n}">${'★'.repeat(n + 1)} ${tiers[n][0]}</span>`
}
let shelf = -1,
  shelfPage = 0
function shop() {
  shelf = -1
  shelfPage = 0
  screen(
    'whimsy',
    `<div class="storeName">Pip’s Whimsy Shop</div>
    ${btn(face(0) + '<b>Meet Pip</b>', 'meet:0', 'pipShop')}
    <div class="cashDesk">${go('Sell to Pip', 'sell')}${btn('Backpack', 'bag')}${btn(
      'Trinket rush',
      'rush'
    )}${btn('Claw machine', 'claw')}${btn(
      'Blind box · 15',
      'buy:0:15'
    )}${btn('Room lights', 'shopLights')}</div>
    <div class="stock"></div><div class="drawers">${tiers
      .map(([name], n) => btn(name, 'shelf:' + n, 'grade grade' + n))
      .join('')}</div>
    <div class="stockNav"></div>`,
    `<div class="shopShortcuts"></div>`
  )
  refreshShelf()
  const area = $('#world')
  if (area.scrollWidth > area.clientWidth) area.scrollLeft = area.scrollWidth * 0.62 - area.clientWidth / 2
}
function refreshShelf() {
  if (room !== 'whimsy') return
  const daily = shuffle(collectibles, seeded(s.date + 80))
  const selling = shelf === -2
  const list = selling
    ? [...new Set(s.bag)]
        .filter((id) => collectibles.includes(id))
        .sort((a, b) => s.bag.filter((x) => x === b).length - s.bag.filter((x) => x === a).length)
    : shelf < 0
    ? [0, 1, 2, 3, 0, 1, 2, 4].map((tier, i) => daily.filter((id) => tierOf(id) === tier)[+(i >= 4 && i < 7)])
    : collectibles.filter((id) => tierOf(id) === shelf)
  const count = Math.ceil(list.length / 8)
  shelfPage = Math.max(0, Math.min(shelfPage, count - 1))
  const page = list.slice(shelfPage * 8, shelfPage * 8 + 8)
  $('.stock').innerHTML = page
    .map((id, i) => {
      const row = i < 4 ? 0 : 1,
        cols = row ? page.length - 4 : Math.min(4, page.length)
      return btn(
        icon(id) +
          `<span>${itemName(id)}<small>${
            selling
              ? '×' + s.bag.filter((x) => x === id).length + ' · +' + price(id) + ' pts'
              : ownsItem(id)
              ? '✓ Owned'
              : cost(id) + ' pts'
          }</small></span>`,
        (selling ? 'offer:' : 'inspect:') + id,
        'shelved',
        `style="left:${(((i % 4) + 0.5) * 100) / cols}%;top:${row ? 100 : 0}%"`
      )
    })
    .join('')
  $$('.drawers button').forEach((b, i) => b.setAttribute('aria-pressed', i === shelf))
  $('.stockNav').innerHTML =
    (selling
      ? btn('Shop', 'shop') + '<b>' + (list.length ? 'Pick one to sell' : 'No loose trinkets') + '</b>'
      : shelf < 0
      ? '<b>Today’s picks · Choose a drawer to browse</b>'
      : btn('Today’s picks', 'shelf:-1') + '<b>' + tiers[shelf][0] + ' · ' + list.length + ' items</b>') +
    (count > 1 ? btn('More › ' + (shelfPage + 1) + '/' + count, 'nextShelf') : '') +
    btn('Prices', 'values')
  const bar = $('.shopShortcuts')
  if (bar)
    bar.innerHTML =
      '<b>Swipe to explore Pip’s shelves</b>' +
      pile(
        btn('Shop', 'shop'),
        btn('Sell', 'sell'),
        btn('My bag', 'bag'),
        btn('Prices', 'values'),
        count > 1 ? btn('More ›', 'nextShelf') : ''
      )
  $('.stockNav').dataset.count = count
}
actions.shelf = (n) => {
  closePanel()
  shelf = +n
  shelfPage = 0
  refreshShelf()
  fx('page')
}
actions.nextShelf = () => {
  shelfPage = (shelfPage + 1) % Number($('.stockNav').dataset.count)
  refreshShelf()
}
actions.shopLights = () =>
  modal(
    'Room lighting',
    pile(
      ...themeNames.map((t, i) =>
        btn(
          t + (i === s.theme ? ' ✓' : i && !s.owned.includes(i) ? ' · 50' : ''),
          'theme:' + i,
          'pill ' + (i === s.theme ? 'mint' : '')
        )
      )
    )
  )
actions.values = () =>
  modal(
    'Pip’s price guide',
    tiers
      .map(
        ([name, buy, sell], i) =>
          `<div class="valueRow"><span class="grade grade${i}">${name}</span> Buy ${buy} · Sell ${sell}</div>`
      )
      .join('') +
      '<p>Blind boxes hold a missing common or uncommon trinket. A well-played game can find any rarity.</p>' +
      go('Back to the shop', 'close')
  )
actions.inspect = (v) => {
  const id = +v,
    diff = cost(id) - s.balance
  modal(
    itemName(id),
    `<div class="lookAt">${itemIcon(id)}${badge(id)}<b>Buy ${cost(id)} · Sell ${price(id)} pts</b></div>` +
      (ownsItem(id)
        ? '<p>Already yours · ' + (s.bag.includes(id) ? 'In your backpack' : 'On display') + '</p>'
        : diff > 0
        ? '<p>Save ' + diff + ' more points to buy this one.</p>'
        : '<p>You’ll have ' + -diff + ' points left.</p>') +
      pile(
        !ownsItem(id) && diff <= 0 ? go('Buy for ' + cost(id), 'buy:' + id) : '',
        s.bag.includes(id) ? go('Sell one', 'offer:' + id) : btn('Sell to Pip', 'sell'),
        btn('Keep browsing', 'close')
      )
  )
}
actions.buy = (v) => {
  let id = +v
  if (id && (!collectibles.includes(id) || ownsItem(id))) return
  const amount = id ? cost(id) : 15
  if (s.balance < amount)
    return modal(
      'Save up a few more',
      '<p>You need ' +
        (amount - s.balance) +
        ' more points.</p>' +
        pile(go('Play for points', 'map'), btn('Sell to Pip', 'sell'))
    )
  if (!id) {
    const pool = collectibles.filter((n) => !ownsItem(n) && tierOf(n) < 2)
    if (!pool.length)
      return modal(
        'No surprises left',
        '<p>You have every common and uncommon trinket. You kept your points!</p>' +
          go('Back to the shop', 'close')
      )
    id = shuffle(pool)[0]
  }
  s.balance -= amount
  addItem(id)
  dealt()
  save()
  renderHUD()
  refreshShelf()
  modal(
    'In your backpack!',
    '<h3>' +
      itemName(id) +
      '</h3><p>' +
      s.balance +
      ' points left</p>' +
      pile(
        go('Display it', 'place:' + id),
        btn('Keep shopping', room === 'whimsy' ? 'close' : 'shop'),
        btn('Today’s picks', 'shop')
      )
  )
  reveal(id, 'A new find!', 0)
}
