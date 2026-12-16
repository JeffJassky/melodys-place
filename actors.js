'use strict'
function hound() {
  return `<svg class="hound" viewBox="0 0 160 110" fill="#fff4dc" stroke="#653926" stroke-width="3.3" stroke-linejoin="round">
 <path class="wag" d="M38 62Q0 55 7 26Q15 17 21 37L46 49Z"/>
 <g class="paws"><path d="M40 68l-9 30q21 9 20-3l9-22M87 71l8 28q25 1 11-10l-6-23Z"/></g>
 <path d="M35 50Q58 43 89 48L112 36Q127 89 82 85Q13 93 35 50Z"/>
 <path d="M37 50Q67 37 62 62Q46 80 28 65Z" fill="#a85e35"/>
 <g class="paws second"><path d="M48 70L41 98q22 6 20-3l-4-3 7-20M81 75l-3 24q28 2 15-8l5-16"/></g>
 <path d="M88 54l19 13-16 12Z" fill="#f65a70"/>
 <g class="doghead"><path d="M89 40q-5-36 32-32q28 2 24 30q24 22-17 27q-41 3-39-25Z"/>
 <path fill="#cd783b" d="M121 8q-13 41 24 30Q147 12 121 8Z"/>
 <circle cx="111" cy="35" r="4" fill="#412828"/><circle cx="135" cy="33" r="4" fill="#412828"/><ellipse cx="132" cy="44" rx="6" ry="4" fill="#412828"/>
 <path d="M121 51q-2 27 12 3Z" fill="#f78185"/><path fill="#b76334" class="flop" d="M100 18Q78 6 63 34Q56 52 77 53Q96 52 100 18Z"/></g></svg>`
}
function actor(who = 'biscuit', pose = '', outfit = s.outfit || 0) {
  return '<span class="actor calfSprite ' + pose + ' accessory' + outfit + '"><i class="pose"></i></span>'
}
function cast() {
  const scene = $('.scene'),
    home = room === 'home'
  if (!home)
    scene.insertAdjacentHTML(
      'beforeend',
      btn(
        actor() + '<span>Biscuit · You</span>',
        'profile',
        'walker player',
        'aria-label="Biscuit, your character"'
      )
    )
  const hero = scene.querySelector('.player')
  let last = 0,
    finish,
    jump,
    turn
  function state(name) {
    hero.dataset.motion = name
  }
  function sit() {
    clearTimeout(finish)
    clearTimeout(turn)
    hero.style.left = (100 * hero.offsetLeft) / scene.clientWidth + '%'
    hero.style.transition = 'none'
    state('sit')
    finish = setTimeout(() => state('idle'), 610)
  }
  function walk(to, run = false) {
    let now = performance.now(),
      start = (hero.offsetLeft / scene.clientWidth) * 100
    run = run || (last > 0 && now - last < 380)
    last = now
    const friend = scene.querySelector('.resident')
    if (friend) {
      let x = (100 * friend.offsetLeft) / scene.clientWidth
      if (Math.abs(to - x) < 14) to = x + (to > start ? 16 : -16)
    }
    to = clamp(to, 9, 91)
    let time = Math.max(350, Math.abs(to - start) * (run ? 19 : 48))
    clearTimeout(turn)
    clearTimeout(finish)
    hero.style.setProperty('--dir', start > to ? -1 : 1)
    hero.style.transition = 'none'
    hero.style.left = start + '%'
    state('stand')
    turn = setTimeout(() => {
      state(run ? 'run' : 'walk')
      hero.style.transition = 'left ' + time + 'ms linear'
      hero.style.left = to + '%'
      finish = setTimeout(sit, time + 15)
    }, 170)
  }
  function trick(name) {
    if (name === 'jump') {
      clearTimeout(jump)
      hero.classList.remove('leap')
      void hero.offsetWidth
      hero.classList.add('leap')
      jump = setTimeout(() => hero.classList.remove('leap'), 710)
      fx('jump')
      return
    }
    sit()
    if (name === 'crouch') {
      clearTimeout(finish)
      state('crouch')
      return
    }
    if (name === 'turn') {
      state('turn')
      clearTimeout(finish)
      finish = setTimeout(sit, 1080)
    }
    fx('moo')
  }
  scene.addEventListener('click', (e) => {
    if (e.target === scene && e.clientY > scene.getBoundingClientRect().top + scene.clientHeight * 0.45) {
      walk((e.offsetX / scene.clientWidth) * 100, e.detail > 1)
      fx('step')
    }
  })
  scene.walk = walk
  scene.trick = trick
  scene.rise = () => hero.dataset.motion === 'crouch' && sit()
}
actions.trick = (name) => {
  closePanel()
  if (!$('.scene')?.trick) home()
  $('.scene').trick(name)
}
document.addEventListener('keydown', (e) => {
  if (panel.open || $('.ritual, #welcome, #keepsakes') || $('#arcade') || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 't', 's'].includes(e.key) || e.repeat)
    return
  let scene = $('.scene'),
    p = $('.player')
  if (!scene?.walk || !p || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === ' ' && document.activeElement?.matches('button:focus-visible')) return
  e.preventDefault()
  if (e.key === 'ArrowUp') scene.trick('jump')
  else if (e.key === 'ArrowDown') scene.trick('crouch')
  else if (e.key.startsWith('Arrow'))
    scene.walk(
      (100 * p.offsetLeft) / scene.clientWidth + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 33 : 14),
      e.shiftKey
    )
  else scene.trick(e.key === ' ' ? 'jump' : e.key === 't' ? 'turn' : 'sit')
})
document.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowDown') $('.scene')?.rise?.()
})
