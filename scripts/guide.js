import { links, automatic, MOVES, feintKicks, followCost, signatureCost, holdFrame, holdTicks } from '../src/combat.js'
import { moveLabel as name, moveArc, titles, commandKeys, signatureKeys } from '../src/moves.js'
import { signatures, powerPercent, staminaLimit } from '../src/signatures.js'
import { supers } from '../src/supers.js'
import { translate } from '../src/i18n.js'

const copy = {
  en: {
    kicks:'Openers and kicks', dodges:'Dodges and ground moves', flips:'Flips and handstands', counters:'Stance counters',
    auto:'Auto', right:'Dodge Armada to the right', power:'Power', stamina:'Stamina', answer:'Counter', seeSuper:'View super',
    damage:'Max combo damage', timing:'Timing', counter:'Counter', demo:'Watch demo', reference:'Reference', from:move=>'From '+move,
    openers:'Opening moves', autoFollow:'Follow-ups · Auto or press early', follow:'Follow-ups', base:'Base damage',
    hold:'Hold for '+holdTicks/60+' s · Dodge window stays the same',
    balance:'Use direction keys to shift your weight. Double-tap a direction to return to Ginga. After a dodge, counters start faster and deal the same damage.',
    change:'Switch moves during wind-up. Use Ginga inputs when standing. For ground kicks, use the starting stance’s inputs.',
    feint:'As the leg rises, release the direction key and press G (1P) or K (2P) to feint. A feint offers no dodge protection.',
    dodge:'After a dodge, hold the direction and press Trick to counter. For Negativa, press Trick with the opposite direction (left or right).',
    notes:{
      ginga:'Switch moves during wind-up or a feint. Use Ginga inputs when standing. For ground kicks from Negativa, Rolê or Queda de Rins, use the starting stance’s inputs.',
      rins:'From elbow support, try Chute de Chão, Corta Capim or Escorpião. Press Trick for Ponte.',
      chuteChao:'The game adapts a forward ground kick into a side kick from Queda de Rins.',
      ponte:'You turn over onto all fours automatically. Press Trick to turn early or Dodge to return to Queda de Rins.',
      leao:'You exit with Rolê automatically. Press Trick to turn early, or switch to Cocorinha or Negativa.',
      negativa:'Release the direction key and press Kick for Rasteira. Kick forward for Pisão de Chão or back for Queixada de Chão.',
      role:'Press Kick to sweep right or back + Kick to sweep left. You can also use Martelo Passando or a high kick in either direction.',
    },
    super:'Super', superTip:'A direction on its own means take a step. The green input has an 8-frame window, takes priority and costs no extra stamina.',
    variants:'Signatures', signatureTip:'Each signature costs '+signatureCost+' stamina. Use it once before returning to Ginga.',
    basics:'Movement and defense', step:'Approach / retreat', circle:'Far side / near side',
    battle:'Battle', training:'Training', strafe:'Step left / right',
    defense:'For high kicks, dodge in the direction of the arrow. For mid kicks, press Dodge with W or ↑ for left, S or ↓ for right. Use Cocorinha against straight or downward kicks and Negativa against low sweeps.',
    costs:'Follow-up −'+followCost+'　Signature −'+signatureCost+'<br>Openers, defense and low movement are free.<br>Ginga restores 15 stamina/s after 0.5 s.',
  },
  'pt-BR': {
    kicks:'Aberturas e chutes', dodges:'Esquivas e jogo de chão', flips:'Acrobacias e bananeiras', counters:'Contra-ataques por posição',
    auto:'Auto', right:'Esquive da Armada pela direita', power:'Força', stamina:'Fôlego', answer:'Resposta', seeSuper:'Ver super',
    damage:'Dano máximo do combo', timing:'Quando usar', counter:'Como evitar', demo:'Ver demonstração', reference:'Referência', from:move=>'A partir de '+move,
    openers:'Golpes iniciais', autoFollow:'Sequências · Espere ou antecipe', follow:'Sequências', base:'Dano base',
    hold:'Mantenha a posição por '+holdTicks/60+' s · A esquiva dura o mesmo tempo',
    balance:'Use as teclas de direção para deslocar o peso. Toque duas vezes na mesma direção para voltar à Ginga. Após uma esquiva bem-sucedida, o contra-ataque sai mais rápido e causa o mesmo dano.',
    change:'Troque de golpe na preparação. Em pé, use os comandos da Ginga. Nos chutes no chão, use os da posição inicial.',
    feint:'Ao levantar a perna, solte a direção e aperte G (1P) ou K (2P) para fintar. A finta não protege como uma esquiva.',
    dodge:'Depois de se esquivar, aperte Acrobacia na mesma direção para contra-atacar. Para entrar na Negativa, aperte Acrobacia com a direção lateral oposta.',
    notes:{
      ginga:'Troque de golpe na preparação ou durante a finta. Em pé, use os comandos da Ginga. Nos chutes que partem da Negativa, do Rolê ou da Queda de Rins, use os comandos da posição inicial.',
      rins:'Com o apoio do cotovelo, faça um Chute de Chão, Corta Capim ou Escorpião. Aperte Acrobacia para fazer a Ponte.',
      chuteChao:'No jogo, o chute frontal no chão vira um chute lateral a partir da Queda de Rins.',
      ponte:'Você vira de barriga para baixo em quatro apoios automaticamente. Aperte Acrobacia para antecipar a virada ou Esquiva para voltar à Queda de Rins.',
      leao:'A saída em Rolê é automática. Aperte Acrobacia para antecipar o giro ou passe para a Cocorinha ou a Negativa.',
      negativa:'Solte a direção e aperte Chute para dar uma Rasteira. Use frente + Chute para Pisão de Chão e trás + Chute para Queixada de Chão.',
      role:'Aperte Chute para dar uma Rasteira à direita ou trás + Chute para varrer à esquerda. Também dá para usar Martelo Passando ou um chute alto para qualquer lado.',
    },
    super:'Super', superTip:'Uma direção sozinha indica um passo. O comando verde tem prioridade por 8 quadros e não gasta fôlego extra.',
    variants:'Golpes únicos', signatureTip:'O golpe único custa '+signatureCost+' de fôlego. Só pode ser usado uma vez antes de voltar à Ginga.',
    basics:'Movimento e defesa', step:'Avançar / recuar', circle:'Fundo / frente da roda',
    battle:'Luta', training:'Treino', strafe:'Esquerda / direita',
    defense:'Nos chutes altos, esquive-se na direção da seta. Nos médios, aperte Esquiva com W ou ↑ para a esquerda e S ou ↓ para a direita. Use Cocorinha contra chutes retos ou de cima para baixo e Negativa contra rasteiras.',
    costs:'Sequência −'+followCost+'　Golpe único −'+signatureCost+'<br>Aberturas, defesas e deslocamentos baixos são grátis.<br>Na Ginga, +15 de fôlego/s após 0,5 s.',
  },
  'zh-CN': {
    kicks:'起手与踢击', dodges:'闪避与地面', flips:'翻转与倒立', counters:'稳姿反击',
    auto:'自动', right:'右闪回旋踢', power:'力量', stamina:'耐力', answer:'应对', seeSuper:'查大招',
    damage:'整套伤害上限', timing:'时机', counter:'反制', demo:'动作示范', reference:'动作参考', from:move=>'从'+move+'接入',
    openers:'起手动作', autoFollow:'可接动作 · 自动或手动提前', follow:'出招后可接', base:'基础伤害',
    hold:'可停留 '+holdTicks/60+' 秒 · 闪避时间不延长',
    balance:'稳姿时按方向键移重心，连点两次同一方向回到 Ginga。闪避成功后反击起手更快，伤害不变。',
    change:'前摇时可改招，站姿用 Ginga 键位，地面踢用原支撑键位。',
    feint:'起腿时松开方向，1P 按 G、2P 按 K 假收。假收本身没有闪避保护。',
    dodge:'闪过来腿后，沿原方向按特技会优先反击。换到另一侧再按左右＋特技可接低姿防守。',
    notes:{
      ginga:'前摇和假收时可改招。站姿按 Ginga 键位，低姿防守、转身或肾跌发起的地面踢按原支撑键位。',
      rins:'肘撑时可接地面侧踢、割草扫腿或蝎式反踢。接桥需要按特技键。',
      chuteChao:'本作将地面前蹬改编为肾跌后的侧踢。',
      ponte:'不按键会翻身到四点支撑。按特技键提前翻身，按闪避键回到肾跌。',
      leao:'不按键会转身退出。按特技键提前转身，也可以改接蹲闪或低姿防守。',
      negativa:'松开方向再踢可扫腿。向前踢是地面蹬踢，向后踢是地面下颌踢。',
      role:'转身后直接踢可向右扫腿，向后踢可向左背扫。也可接过步锤踢或双向高扫。',
    },
    super:'大招', superTip:'单列方向先走一步。绿色末拍限 8 帧，优先于同键派生，不额外消耗耐力。',
    variants:'角色限定', signatureTip:'招牌消耗 '+signatureCost+' 点耐力，每次回到 Ginga 前限用一次',
    basics:'移动与防守', step:'接近 / 后撤', circle:'绕远 / 绕近',
    battle:'对战', training:'练习', strafe:'向左 / 向右绕步',
    defense:'高扫顺着箭头左右闪。中扫向左用 W 或 ↑、向右用 S 或 ↓，同时按闪避。直落蹲闪，低扫用低姿防守。',
    costs:'普通追击 −'+followCost+'　招牌 −'+signatureCost+'<br>起手、防守和低位移动免费。<br>回到 Ginga 半秒后每秒恢复 15 点。',
  },
}

const counters = ['pisao','queixadaChao','passando','rasteiraCostas','chuteChao','cortaCapim','escorpiao']
const groups = [
  ['kicks', ['ginga','frente','martelo','queixada','armada','compasso','parafuso','presa','pulada','rasteira']],
  ['dodges', ['cocorinha','lateral','tras','baixa','negativa','rins','ponte','leao','role']],
  ['flips', ['au','batido','costas','bananeira','macaco']],
  ['counters', counters],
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

function branch(source, command, target, lang) {
  const move = MOVES[target]
  const tag = automatic[source]?.move === target ? `<b class="auto">${copy[lang].auto}</b>` : `<small>${moveArc(move,lang)}</small>`
  return `<a class="branch" data-command="${command}" data-next="${target}" href="#move-${target}">
    <span>${name(target,lang)}</span>${tag}${keys(commandKeys[command])}</a>`
}

function variant(p, source, lang) {
  const text = copy[lang]
  const right = p.trigger === 'armada'
  const chord = [0,1].map(i => right && (i===0) !== (source==='baixa') ? '—' : signatureKeys(p,i).split(' › ').at(-1))
  const condition = right ? (source==='baixa'?'1P':'2P')+' '+text.right : translate(p.condition,lang)
  return `<div class="variant" data-fighter="${p.name}" hidden>
    <div><strong>${p.name}</strong><small>${text.power} ${p.power} · ${powerPercent[p.power]}%　${text.stamina} ${p.stamina} · ${staminaLimit(p.stamina)}</small></div>
    <div><a data-next="${p.to}" href="#move-${p.to}">${condition} · ${name(p.to,lang)} ›</a>${keys(chord)}</div>
    <p>${translate(p.effect,lang)}</p><p>${text.answer}　${translate(p.answer,lang)}　<a class="super-link" href="#move-ginga" data-next="ginga">${text.seeSuper} ›</a></p></div>`
}

function superCard(move, lang) {
  const text = copy[lang]
  const routes = move.keys.map((sequence,i) => {
    const steps = sequence.split(' › ')
    const last = steps.pop()
    return `<kbd hidden>${i+1}P　${steps.join(' › ')} › <mark>${last}</mark></kbd>`
  })
  return `<div class="super-card" data-fighter="${move.fighter}" hidden>
    <div><strong>${translate(move.name,lang)}</strong>${move.fighter}<small>${text.damage} ${move.damage}</small></div>
    <div class="super-keys">${routes.join('')}</div>
    <p>${translate(move.setup,lang)}</p><p>${text.timing}　${translate(move.timing,lang)}</p><p>${text.counter}　${translate(move.counter,lang)}</p></div>`
}

function chapter(source, lang) {
  const text = copy[lang]
  const neutral = source === 'ginga'
  const move = MOVES[source]
  const origin = counters.includes(source) && Object.keys(holdFrame).find(key=>Object.values(links[key]).includes(source))
  const input = origin && Object.keys(links[origin]).find(key=>links[origin][key] === source)
  const manual = Object.keys(commandKeys).map(key => {
    const next = neutral ? key : links[source][key]
    return next ? branch(source,key,next,lang) : ''
  }).join('')
  const special = signatures.filter(p => p.from === source || (p.trigger === 'armada' && source === 'tras'))
  const hold = holdFrame[source]
  const heading = neutral ? text.openers : automatic[source] ? text.autoFollow : hold ? text.hold : text.follow
  const note = [
    hold && text.balance,
    move?.damage && text.change,
    ['tras','baixa','lateral'].includes(source) && text.dodge,
    feintKicks.includes(source) && text.feint,
    text.notes[source],
  ].filter(Boolean).join(lang==='zh-CN'?'':' ')
  const label = name(source,lang)
  const title = neutral ? 'Ginga' : titles[source].split(' · ')[0]
  return `<div class="chapter" id="move-${source}" data-source="${source}">
    <h3>${label}${label===title?'':` <span>${title}</span>`}${demos[source] ? demo(demos[source], origin?text.reference:text.demo) : ''}</h3>
    ${origin ? `<div class="basics"><div><a data-next="${origin}" href="#move-${origin}">${text.from(name(origin,lang))} ›</a>${keys(commandKeys[input])}</div></div>` : ''}
    ${neutral ? `<div class="supers" hidden>
      <h4>${text.super} <span>${text.superTip}</span></h4>
      <div>${Object.values(supers).map(move=>superCard(move,lang)).join('')}</div></div>` : ''}
    <div class="row-title"><strong>${heading}${move?.damage?'　·　'+moveArc(move,lang)+'　'+text.base+' '+move.damage:''}</strong><span>1P</span><span>2P</span></div>
    <div class="branches">${manual}</div>
    ${note ? `<p class="guide-note">${note}</p>` : ''}
    ${special.length ? `<h4 hidden>${text.variants} <span>${text.signatureTip}</span></h4>
    <div class="variants" hidden>${special.map(p=>variant(p,source,lang)).join('')}</div>` : ''}
    ${neutral ? `<h4>${text.basics}</h4><div class="basics">
    <div>${demo('deslocamento-lateral-de-ginga',text.battle+' · '+text.strafe)}${keys(['A / D','← / →'])}</div>
    <div>${demo('passada-para-tras',text.battle+' · '+text.step)}${keys(['W / S','↑ / ↓'])}</div>
    <div>${demo('deslocamento-lateral-de-ginga',text.training+' · '+text.circle)}${keys(['W / S','↑ / ↓'])}</div>
    <div>${demo('passada-para-tras',text.training+' · '+text.step)}${keys(['D / A','← / →'])}</div>
    <p>${text.defense}</p></div>` : ''}
  </div>`
}

export function renderGuide(lang='en') {
  const text = copy[lang]
  const index = groups.map(([group,moves]) => `<h4>${text[group]}</h4><div>${moves.map(m=>
    `<a href="#move-${m}" data-view="${m}">${name(m,lang)}${m==='ginga'?`<span hidden> · ${text.super}</span>`:''}</a>`).join('')}</div>`).join('')
  return `<article class="move-guide"><div class="move-index">${index}
    <p>${text.costs}</p>
    </div><div class="move-pages">${groups.flatMap(([,moves])=>moves).map(source=>chapter(source,lang)).join('')}</div></article>`.replace(/^ +$/gm,'')
}
