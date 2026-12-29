import { renderGuide } from '../scripts/guide.js'
import { initLanguages, translate } from './i18n.js'

// The guide is shared by the game and the standalone sheet. Never reveal
// another fighter's condition or the other player's chord by default.
export function showSignatures(players) {
  const supers = document.querySelector('.supers')
  supers.hidden = document.querySelector('[data-view="ginga"] span').hidden = !players.some(Boolean)
  for (const card of supers.querySelectorAll('.super-card')) {
    const fighter = card.dataset.fighter
    card.hidden = !players.includes(fighter)
    card.style.order = players.indexOf(fighter)
    card.querySelectorAll('kbd').forEach((key,i) => key.hidden = players[i] !== fighter)
  }
  for (const group of document.querySelectorAll('.variants')) {
    const source = group.closest('.chapter').dataset.source
    const active = new Set()
    for (const row of group.children) {
      const fighter = row.dataset.fighter
      const eligible = []
      row.querySelectorAll('kbd').forEach((key,i) => {
        key.hidden = players[i] !== fighter || key.textContent === '—'
        if (!key.hidden) {
          active.add(i)
          eligible.push((i+1)+'P')
        }
      })
      row.hidden = !eligible.length
      row.querySelector('strong').textContent = eligible.join(' / ')+' '+fighter
    }
    group.hidden = group.previousElementSibling.hidden = !active.size
    const entry = document.querySelector(`[data-view="${source}"]`)
    entry.dataset.players = [...active].sort().map(i=>(i+1)+'P').join('/')
  }
}

const selectors = [...document.querySelectorAll('.guide-players select')]

initLanguages(lang => {
  document.querySelector('.move-guide').outerHTML = renderGuide(lang)
  if (selectors.length) {
    document.title = 'Roda Rush · '+translate('双人招式表')
    showSignatures(selectors.map(s=>s.value))
  }
})

for (const select of selectors) {
  select.onchange = () => {
    showSignatures(selectors.map(s=>s.value))
    if (!select.value) return
    const row = [...document.querySelectorAll('.variant:not([hidden])')].find(v =>
      v.dataset.fighter === select.value && !v.querySelectorAll('kbd')[selectors.indexOf(select)].hidden)
    row?.closest('.chapter').scrollIntoView({block:'nearest'})
  }
}
