import { language, translate } from './i18n.js'

export const titles = {
  idle:'Ginga',walk:'Ginga',frente:'Meia Lua de Frente',martelo:'Martelo',queixada:'Queixada',
  armada:'Armada',compasso:'Meia Lua de Compasso',parafuso:'Parafuso',cocorinha:'Cocorinha',
  lateral:'Esquiva lateral',tras:'Esquiva para trás',baixa:'Esquiva baixa',au:'Aú',
  presa:'Meia Lua Presa',pulada:'Armada Pulada',batido:'Aú Batido',costas:'Aú de Costas',
  bananeira:'Bananeira',macaco:'Macaco',rins:'Queda de Rins',ponte:'Ponte · 桥',
  negativa:'Negativa',role:'Rolê',rasteira:'Rasteira',leao:'Leão · 狮子',
  pisao:'Pisão de Chão',queixadaChao:'Queixada de Chão',passando:'Martelo Passando',
  rasteiraCostas:'Rasteira de Costas',chuteChao:'Chute de Chão',cortaCapim:'Corta Capim',escorpiao:'Escorpião'
}

export const moveNames = {
  ginga:'摇摆步', frente:'前半月踢', martelo:'锤踢', queixada:'下颌踢', armada:'回旋踢',
  compasso:'罗盘半月踢', parafuso:'螺旋踢', presa:'锁定半月踢', pulada:'跳跃回旋踢',
  cocorinha:'蹲闪', lateral:'侧闪', tras:'后撤闪', baixa:'低位闪', negativa:'低姿防守',
  au:'侧手翻', batido:'击打式侧手翻', costas:'背向侧手翻', bananeira:'手倒立',
  macaco:'后桥翻', rins:'肾跌', ponte:'桥', leao:'狮子', role:'转身', rasteira:'扫腿',
  pisao:'地面蹬踢', queixadaChao:'地面下颌踢', passando:'过步锤踢', rasteiraCostas:'背向扫腿',
  chuteChao:'地面侧踢', cortaCapim:'割草扫腿', escorpiao:'蝎式反踢',
}

// Longer names are written out in the chapter heading and the live move banner.
const shortNames = {
  ginga:'Ginga', frente:'M. L. de Frente', compasso:'Compasso', presa:'M. L. Presa',
  lateral:'Lateral', tras:'Para trás', baixa:'Baixa', rins:'QDR', ponte:'Ponte', leao:'Leão',
  passando:'M. Passando', rasteiraCostas:'Rast. de Costas',
}
export function moveTitle(key) {
  const title = titles[key] || ''
  return language==='zh-CN' ? title : title.split(' · ')[0]
}

export function moveLabel(key, lang = language) {
  if (lang !== 'zh-CN') return shortNames[key] || titles[key]
  return key === 'rins' ? '肾跌 QDR' : key === 'role' ? '转身 Rolê' : moveNames[key]
}

const heights = { high:'高段', mid:'中段', low:'低段' }
export function defenseArrow(move, face) {
  if (!move.sweep) return '•'
  const positive = move.sweep*face > 0
  return move.height==='mid' ? (positive?'→':'←') : (positive?'↑':'↓')
}

export function moveArc(move, lang = language, face) {
  if (!move.damage) return ''
  const height = heights[move.height]
  const arrow = defenseArrow(move,face || 1)
  const directions = !face && move.sweep ? arrow+'/'+defenseArrow(move,-1) : arrow
  return (lang==='zh-CN' ? height[0] : translate(height,lang))+' '+directions
}

// These are command names. Their destinations depend on the current posture.
export const commandKeys = {
  frente:['F','J'], martelo:['W+F','↑+J'], queixada:['S+F','↓+J'],
  armada:['A+F','→+J'], compasso:['D+F','←+J'], parafuso:['D › W+F','← › ↑+J'],
  cocorinha:['G','K'], lateral:['A/D+G','←/→+K'], tras:['S+G','↓+K'], baixa:['W+G','↑+K'],
  au:['H','L'], negativa:['W/S+H','↑/↓+L'], rasteira:['D+H','←+L'],
}

// Lateral lists left first. Negativa lists forward first.
export function defenseKey(command, i, side) {
  const key = commandKeys[command][i]
  if (!key.includes('/')) return key
  const [directions, button] = key.split('+')
  const local = i ? -side : side
  const first = command==='lateral' ? local<0 : local>0
  return directions.split('/')[first ? 0 : 1]+'+'+button
}

export function signatureKeys(profile, i) {
  const chord = i ? 'J+L' : 'F+H'
  const dodge = commandKeys.cocorinha[i], trick = commandKeys.au[i]
  let start = commandKeys[profile.from]?.[i]
  switch (profile.trigger) {
    case 'armada': start = i ? commandKeys.tras[i] : commandKeys.baixa[i]; break
    case 'feint': start += ' › '+dodge; break
    case 'negativaEvade':
    case 'roleEvade': start = defenseKey('negativa',i,1)+' › '+trick; break
    case 'bananeira': start = commandKeys.baixa[i]+' › '+trick; break
    case 'auHit': start = trick+' › '+dodge; break
  }
  return start+' › '+(profile.name==='Suave' ? (i?'←/→+':'A/D+') : '')+chord
}
