import { links, automatic, MOVES, feintKicks, followCost, signatureCost, holdFrame, holdTicks } from '../src/combat.js'
import { moveLabel as name, moveArc, titles, commandKeys, signatureKeys } from '../src/moves.js'
import { signatures, powerPercent, staminaLimit } from '../src/signatures.js'
import { supers } from '../src/supers.js'

const counters = ['pisao','queixadaChao','passando','rasteiraCostas','chuteChao','cortaCapim','escorpiao']
const groups = [
  ['起手与踢击', ['ginga','frente','martelo','queixada','armada','compasso','parafuso','presa','pulada','rasteira']],
  ['闪避与地面', ['cocorinha','lateral','tras','baixa','negativa','rins','ponte','leao','role']],
  ['翻转与倒立', ['au','batido','costas','bananeira','macaco']],
  ['稳姿反击', counters],
]
const demos = {
  ginga:'ginga', frente:'meia-lua-frente', martelo:'martelo', queixada:'queixada', armada:'armada',
  compasso:'meia-lua-compasso', parafuso:'parafuso', presa:'meia-lua-presa', pulada:'armada-pulada',
  cocorinha:'cocorinha', lateral:'esquiva', tras:'baixa', baixa:'baixa-de-frente', negativa:'negative-role',
  au:'au', batido:'au-batido', costas:'au-de-costas', bananeira:'bananeira', macaco:'macaco',
  rins:'queda-de-rins', ponte:'ponte', role:'role', rasteira:'rasteira',
  pisao:'negativa-pisao-de-chao', queixadaChao:'queixada-de-chao-meio-role', passando:'martelo-passando',
  rasteiraCostas:'rasteira-de-costas', chuteChao:'bencao-de-chao-meio-role', cortaCapim:'corta-capim', escorpiao:'escorpiao',
}
const demo = (slug, label) => `<a class="demo" href="https://www.capoeirahub.cn/#action/${slug}" target="_blank" rel="noopener">${label} ↗</a>`
const keys = pair => pair.map(k => `<kbd>${k}</kbd>`).join('')

function branch(source, command, target) {
  const move = MOVES[target]
  const tag = automatic[source]?.move === target ? '<b class="auto">自动</b>' : `<small>${moveArc(move)}</small>`
  return `<a class="branch" data-command="${command}" data-next="${target}" href="#move-${target}">
    <span>${name(target)}</span>${tag}${keys(commandKeys[command])}</a>`
}

function variant(p, source) {
  const right = p.trigger === 'armada'
  const chord = [0,1].map(i => right && (i===0) !== (source==='baixa') ? '—' : signatureKeys(p,i).split(' › ').at(-1))
  const condition = right ? (source==='baixa'?'1P':'2P')+' 右闪回旋踢' : p.condition
  return `<div class="variant" data-fighter="${p.name}" hidden>
    <div><strong>${p.name}</strong><small>力量 ${p.power} · ${powerPercent[p.power]}%　耐力 ${p.stamina} · ${staminaLimit(p.stamina)}</small></div>
    <div><a data-next="${p.to}" href="#move-${p.to}">${condition} · ${name(p.to)} ›</a>${keys(chord)}</div>
    <p>${p.effect}</p><p>应对　${p.answer}　<a class="super-link" href="#move-ginga" data-next="ginga">查大招 ›</a></p></div>`
}

function superCard(move) {
  const routes = move.keys.map((sequence,i) => {
    const steps = sequence.split(' › ')
    const last = steps.pop()
    return `<kbd hidden>${i+1}P　${steps.join(' › ')} › <mark>${last}</mark></kbd>`
  })
  return `<div class="super-card" data-fighter="${move.fighter}" hidden>
    <div><strong>${move.name}</strong>${move.fighter}<small>整套伤害上限 ${move.damage}</small></div>
    <div class="super-keys">${routes.join('')}</div>
    <p>${move.setup}</p><p>时机　${move.timing}</p><p>反制　${move.counter}</p></div>`
}

function chapter(source) {
  const neutral = source === 'ginga'
  const move = MOVES[source]
  const origin = counters.includes(source) && Object.keys(holdFrame).find(key=>Object.values(links[key]).includes(source))
  const input = origin && Object.keys(links[origin]).find(key=>links[origin][key] === source)
  const manual = Object.keys(commandKeys).map(key => {
    const next = neutral ? key : links[source][key]
    return next ? branch(source,key,next) : ''
  }).join('')
  const special = signatures.filter(p => p.from === source || (p.trigger === 'armada' && source === 'tras'))
  const hold = holdFrame[source]
  const heading = neutral ? '起手动作' : automatic[source] ? '可接动作 · 自动或手动提前' :
    hold ? '可停留 '+holdTicks/60+' 秒 · 闪避时间不延长' : '出招后可接'
  const counterNote = '闪过来腿后，沿原方向按特技会优先反击。换到另一侧再按左右＋特技可接低姿防守。'
  const note = {
    ginga:'前摇和假收时可改招。站姿按 Ginga 键位，低姿防守、转身或肾跌发起的地面踢按原支撑键位。',
    rins:'肘撑时可接地面侧踢、割草扫腿或蝎式反踢。接桥需要按特技键。',
    chuteChao:'本作将地面前蹬改编为肾跌后的侧踢。',
    ponte:'不按键会翻身到四点支撑。按特技键提前翻身，按闪避键回到肾跌。',
    leao:'不按键会转身退出。按特技键提前转身，也可以改接蹲闪或低姿防守。',
    negativa:'松开方向再踢可扫腿。向前踢是地面蹬踢，向后踢是地面下颌踢。',
    tras:counterNote, baixa:counterNote, lateral:counterNote,
    role:'转身后直接踢可向右扫腿，向后踢可向左背扫。也可接过步锤踢或双向高扫。',
  }[source] || (feintKicks.includes(source) ? '起腿时松开方向，1P 按 G、2P 按 K 假收。假收本身没有闪避保护。' : '')
  const change = move?.damage ? '前摇时可改招，站姿用 Ginga 键位，地面踢用原支撑键位。' : ''
  const title = neutral ? 'Ginga' : titles[source].split(' · ')[0]
  return `<div class="chapter" id="move-${source}" data-source="${source}">
    <h3>${name(source)} <span>${title}</span>${demos[source] ? demo(demos[source], origin?'动作参考':'动作示范') : ''}</h3>
    ${origin ? `<div class="basics"><div><a data-next="${origin}" href="#move-${origin}">从${name(origin)}接入 ›</a>${keys(commandKeys[input])}</div></div>` : ''}
    ${neutral ? `<div class="supers" hidden>
      <h4>大招 <span>单列方向先走一步。绿色末拍限 8 帧，优先于同键派生，不额外消耗耐力。</span></h4>
      <div>${Object.values(supers).map(superCard).join('')}</div></div>` : ''}
    <div class="row-title"><strong>${heading}${move?.damage?'　·　'+moveArc(move)+'　基础伤害 '+move.damage:''}</strong><span>1P</span><span>2P</span></div>
    <div class="branches">${manual}</div>
    ${note || hold || change ? `<p class="guide-note">${hold?'稳姿时按方向键移重心，连点两次同一方向回到 Ginga。闪避成功后反击起手更快，伤害不变。':''}${change}${note}</p>` : ''}
    ${special.length ? `<h4 hidden>角色限定 <span>招牌消耗 ${signatureCost} 点耐力，每次回到 Ginga 前限用一次</span></h4>
    <div class="variants" hidden>${special.map(p=>variant(p,source)).join('')}</div>` : ''}
    ${neutral ? `<h4>移动与防守</h4><div class="basics">
    <div>${demo('passada-para-tras','接近 / 后撤')}${keys(['D / A','← / →'])}</div>
    <div>${demo('deslocamento-lateral-de-ginga','绕远 / 绕近')}${keys(['W / S','↑ / ↓'])}</div>
    <p>高扫顺着箭头左右闪。中扫向左用 W 或 ↑、向右用 S 或 ↓，同时按闪避。直落蹲闪，低扫用低姿防守。</p></div>` : ''}
  </div>`
}

export function renderGuide() {
  const index = groups.map(([group,moves]) => `<h4>${group}</h4><div>${moves.map(m=>
    `<a href="#move-${m}" data-view="${m}">${name(m)}${m==='ginga'?'<span hidden> · 大招</span>':''}</a>`).join('')}</div>`).join('')
  return `<article class="move-guide"><div class="move-index">${index}
    <p>普通追击 −${followCost}　招牌 −${signatureCost}<br>起手、防守和低位移动免费。<br>回到 Ginga 半秒后每秒恢复 15 点。</p>
    </div><div class="move-pages">${groups.flatMap(([,moves])=>moves).map(chapter).join('')}</div></article>`.replace(/^ +$/gm,'')
}
