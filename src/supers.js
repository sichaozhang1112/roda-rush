// Commands use 1P's notation. Each preparatory command has to produce the
// corresponding action, including the steps and cancelled kicks.
export const linkTicks = 18 // 0.3 s of live input at 60 Hz
const moves = [
  { fighter:'Mascote', name:'日蚀', damage:46, keys:'A F A+F G D+F', route:'walk frente armada feint', window:1,
    setup:'迈步、前半月踢、回旋踢假收、反扫', timing:'回旋踢抬腿时假收，换脚前反向扫出。',
    counter:'等收腿后按箭头闪过高扫，或直接退开。', victory:'脚尖画圆，踏回圆心，按胸点头。' },
  { fighter:'Suave', name:'虎尾回马', damage:48, keys:'D A+G S+G S+F', route:'walk lateral tras', window:13,
    setup:'迈步、侧闪、后撤闪、背蹬', timing:'侧闪后退，等后脚着地再蹬。',
    counter:'别追后撤，等背蹬落空再从侧面进场。', victory:'左右晃肩，掸灰，背身回头一笑。' },
  { fighter:'Vizinho', name:'追月', damage:47, keys:'W W+F W+G W+F', route:'walk martelo baixa', window:10,
    setup:'迈步、锤踢、低位追步、侧翻带摔', timing:'贴近站立对手搭手，从身侧翻落到低位，再带对手过顶。',
    counter:'起势时后撤、侧绕或压低。等狼抓空滚落再反击。', victory:'向圈外招手两次，侧耳等一拍，仰头长啸。' },
  { fighter:'Espiã', name:'盲侧', damage:51, keys:'A W+F G A+G', route:'walk martelo feint', window:1,
    setup:'迈步、锤踢抬膝、假收、侧摔', timing:'抬膝假收时横切到对手肩旁，摔中后换位。',
    counter:'看到收膝，向另一侧绕开或压低身位。', victory:'贴地侧走两步，站直捂脸，从一侧探头。' },
  { fighter:'Corujinha', name:'飞身十字固', damage:55, keys:'W W+F G A+H', route:'walk martelo feint', window:1,
    setup:'迈步、锤踢抬膝、假收、腾空横转', timing:'松开方向假收，趁膝盖未落抓正前方 1.4 米内站立的对手。',
    counter:'看到收膝就退开、压低或侧绕，扑空后可反击。', victory:'蹲成一团，左右歪头，突然展翅正视镜头。' },
  { fighter:'Sessenta', name:'第六十拍', damage:52, keys:'S S+F G A+F', route:'walk queixada feint', window:6,
    setup:'迈步、下颌踢、假收停拍、转髋重扫', timing:'等到收腿后半段再转髋，过早按只会收腿。',
    counter:'停顿时抢攻，或等支撑脚转动再闪。', victory:'单掌示意安静，拍出三下节奏，落拍颔首。' },
  { fighter:'Tchua', name:'回声', damage:50, keys:'S+G A+G S+F', route:'tras lateral', window:12,
    setup:'后撤闪、侧闪、回勾邀招', timing:'摆开后张臂等高踢，接到才模仿回击。',
    counter:'假踢骗出张臂，改出中低段或抓投。', victory:'模仿对手收势，双臂重复两次，歪头等待。' },
  { fighter:'Cochilo', name:'再睡五分钟', damage:54, keys:'G S+H G H S+F', route:'cocorinha negativa rins ponte', window:14,
    setup:'蹲闪、后侧低姿、肘撑、桥、蝎尾反踢', timing:'桥翻到狮子之前向后递脚，等中段来招。',
    counter:'桥刚撑起先别踢中段，绕到侧面等翻身。', victory:'抱膝打哈欠，侧卧托腮，刚睡着又惊醒。' },
  { fighter:'Montanha', name:'山崩', damage:58, keys:'W D+F G W+H', route:'walk compasso feint', window:4,
    setup:'迈步、罗盘半月踢、假收、挺髋撞入', timing:'俯身收腿，重心回到双脚时撞入。',
    counter:'看它俯身又站起就直退，髋撞落空收势慢。', victory:'弯腰抱起整座山，举过头顶后松手抖肩。' },
  { fighter:'Boiadeiro', name:'一线破阵', damage:51, keys:'W G W+G W+F', route:'walk cocorinha baixa', window:12,
    setup:'迈步、蹲闪、低位前压、冲撞', timing:'两次压低身体，等前脚蹬出再冲。',
    counter:'压到最低时横移，绕出冲撞线。', victory:'单脚划弧，双手扶正牛仔帽，压帽檐鞠躬。' },
  { fighter:'Reverso', name:'逆潮', damage:50, keys:'D A+F G D+H', route:'walk armada feint', window:1,
    setup:'迈步、回旋踢、假收、反向旋翻', timing:'抬膝收回，趁支撑脚未转正翻身踢回。',
    counter:'等它翻回来，再按箭头闪过高扫。', victory:'反转落回脚印，反向转半圈，摊开双臂。' },
  { fighter:'Luneta', name:'一寸穿云', damage:56, keys:'S S+G G F', route:'walk tras cocorinha', window:17,
    setup:'迈步、后撤闪、蹲低瞄准、前踢', timing:'蹲低后起身时出脚，远端才有满伤，近处只推开。',
    counter:'看到退步蹲下就贴近或横移，离开脚尖距离。', victory:'扶正护目镜，搭手远望，低头看脚边。' },
  { fighter:'Lagartixa', name:'贴地风车', damage:48, keys:'D W+H H F', route:'walk negativa role', window:14,
    setup:'迈步、前侧低姿、转身、两圈全旋', timing:'转身后换掌腾髋，双腿展开同向绕行。首圈 16 点，次圈 32 点。',
    counter:'两圈中段踢都往同一侧闪，1P 向右，2P 向左。也可以退开。', victory:'四点支撑左右各窜一步，定住挥爪。' },
  { fighter:'Foguetinho', name:'三级点火', damage:49, keys:'D W+F W+G A+F', route:'walk parafuso baixa', window:12,
    setup:'迈步、螺旋踢、低位再蹬、跃起换腿', timing:'侧移后迅速按前＋踢，落地后压低重心，第二次蹬地时跃起。',
    counter:'第一跳后侧绕，等第二跳落空再抢落点。', victory:'原地小跳两次，第三跳蹦高，落地只露长耳。' },
  { fighter:'Tapa de gata', name:'猫爪回勾', damage:46, keys:'F S+G S+F', route:'frente tras', window:13,
    setup:'前半月踢、后撤闪、弹回勾踢', timing:'先探一脚，弹开后趁后脚点地回勾。',
    counter:'它退你就停，等勾踢落空再抢攻。', victory:'用手背洗脸两次，坐直举爪招手。' },
  { fighter:'Passarinho', name:'三点水', damage:44, keys:'H H H W+F', route:'au role au', window:22,
    setup:'侧手翻、转身、再侧手翻、点地追踢', timing:'第二次侧翻双脚过顶后，借落地反弹追踢。',
    counter:'两次侧翻都会踢人，趁中间转身时撤开。', victory:'左右交替跳三小步，单腿站立，双肘成翼。' },
  { fighter:'Facão', name:'背鳍破浪', damage:50, keys:'A A+G D+F S+F', route:'walk lateral compasso', window:15,
    setup:'迈步、侧闪、罗盘半月踢、背向低扫', timing:'沿圆弧侧移，手撑地时改背向低扫。',
    counter:'后退让开短扫外沿，别跟着它绕。', victory:'竖掌当背鳍，屈膝划弧，跃出水面。' },
  { fighter:'Ninho', name:'破壳', damage:52, keys:'G W+H G W+F', route:'cocorinha negativa rins', window:15,
    setup:'蹲闪、前侧低姿、肘撑收身、弹起头击', timing:'双腿收拢，趁支撑肘还没抬起向前弹出。',
    counter:'等它落肘就退半步，腾起后它追不上。', victory:'抱头蹲下，突然撑开双臂，再扶正蛋壳帽。' },
  { fighter:'Minha Velha', name:'请坐', damage:55, keys:'S W+G G S+F', route:'walk baixa cocorinha', window:10,
    setup:'迈步、低位闪、蹲闪、借势坐摔', timing:'钻回近身蹲下摊手，等对方追踢中段。',
    counter:'摊手时改用低扫，或等它坐空。', victory:'慢慢坐下，推正眼镜，轻拍两下身边的地面。' },
  { fighter:'Missionária', name:'长弓', damage:48, keys:'A S+G W+F', route:'walk tras', window:13,
    setup:'迈步、后撤闪、跨步正蹬', timing:'横移斜退，后脚点地就沿追击线弹回。',
    counter:'看后脚点地再横移，别沿直线追。', victory:'跨跳转半圈，并脚合掌，向圆心行礼。' },
  { fighter:'Águia', name:'鹰落', damage:54, keys:'D W+F H D+F', route:'walk parafuso au', window:16,
    setup:'迈步、螺旋踢、侧手翻、俯冲劈落', timing:'侧移后按前＋踢接侧翻，双脚过顶时折转升空。',
    counter:'影子停住再绕开，等俯冲扑空抢落点。', victory:'展翼缓转半圈，俯身贴地，再直起身体收翼。' },
  { fighter:'Lampião', name:'空帽计', damage:52, keys:'S+F G W+H', route:'queixada feint', window:1,
    setup:'下颌踢、假收、穿步摔', timing:'抬膝假收时压帽穿步，只摔正面站立的对手。',
    counter:'看到收膝压帽再斜退或进入低姿。', victory:'脱帽行礼，失手落帽，脚背挑回头顶。' },
  { fighter:'Alma', name:'月下换影', damage:46, keys:'S+H H H A+F', route:'negativa role au', window:18,
    setup:'后侧低姿、转身、侧手翻、横旋', timing:'向后侧撑地，借侧翻绕到外弧再旋回正面。',
    counter:'趁沉身走向圆心，避开侧翻，残影无伤。', victory:'单手点地旋一圈，等残影追上，再合掌。' },
  { fighter:'Muralha', name:'城门落闩', damage:56, keys:'G S+G G W+F', route:'cocorinha tras cocorinha', window:11,
    setup:'蹲闪、后撤闪、再蹲闪、合臂抓投', timing:'后撤引人进圈，第二次蹲稳时张臂抓人。',
    counter:'假进身骗出合臂，再从侧面上。', victory:'两脚轮流踏实，双拳胸前相碰，抱臂站定。' },
  { fighter:'Manteiga', name:'黄油溜冰场', damage:45, keys:'D+H G H S+G', route:'rasteira rins ponte', window:14,
    setup:'扫腿、肘撑、桥、后滑反蹬', timing:'落肘起桥，自动翻身前把重心向后送出。',
    counter:'先防低扫，转入桥后留在斜侧。', victory:'向前滑步，四脚打滑，起桥翻坐，摇尾巴。' },
  { fighter:'Boneca', name:'八音盒', damage:48, keys:'W+G H A+F', route:'baixa bananeira', window:12,
    setup:'低位闪、手倒立、换手旋劈', timing:'倒立并腿时转髋，换单手支撑交替劈下。',
    counter:'双腿打开才蹲闪，或离开旋转半径。', victory:'踮脚转圈，单手倒立，斜停在屈腿姿势。' },
  { fighter:'carnaval', name:'压轴大巡游', damage:49, keys:'H G G H A+F', route:'au rins cocorinha macaco', window:11,
    setup:'侧手翻、肘撑、蹲闪、后桥翻、旋踢', timing:'肘撑后收脚蹲下，再翻起腾空旋踢。',
    counter:'肘撑后又蹲下时拉开，尾羽没有判定。', victory:'踩三步，背身停拍，尾羽开扇，回望观众。' },
  { fighter:'Piripiri', name:'辣椒三响', damage:44, keys:'W F F W+F', route:'walk frente presa', window:16,
    setup:'迈步、前半月踢、锁定半月踢、换腿重踢', timing:'前两脚快接，第二脚收住时停一拍再蹬地。',
    counter:'第二脚按箭头侧闪，看到最后蹬地再横移。', victory:'连踩三下，烫脚般弹起，落地抖开红冠。' },
]

const mirror = { A:'→', D:'←', W:'↑', S:'↓', F:'J', G:'K', H:'L' }
export const supers = Object.fromEntries(moves.map(move => {
  const commands = move.keys.split(' ')
  const first = commands.join(' › ')
  const keys = [first, first.replace(/[ADWSFGH]/g, key => mirror[key])]
  const route = move.route.split(' ')
  const source = route.at(-1) === 'feint' ? route.at(-2) : route.at(-1)
  return [move.fighter, { ...move, keys, commands, route, source }]
}))

const buttons = { kick:'F', dodge:'G', trick:'H' }
function command(f, { button, dir = 0, depth = 0 }) {
  if (dir && depth) return ''
  const side = dir * f.face
  const direction = side > 0 ? 'W' : side < 0 ? 'S' : depth > 0 ? 'D' : depth < 0 ? 'A' : ''
  if (!button) return direction
  return direction ? direction+'+'+buttons[button] : buttons[button]
}

export function resetRoute(f) {
  f.routeStep = f.routeDamage = f.stepLife = 0
}

export function trackStep(f, input) {
  const move = supers[f.profile.name]
  if (move.route[0] !== 'walk') return
  if (input.waiting) return
  const key = command(f, input)
  if (key === move.commands[0]) {
    f.routeDamage = 0
    f.routeStep = 1
    f.stepLife = linkTicks
  } else if (f.routeStep) {
    // Allow a short pause or moving the fingers to the next chord.
    if (--f.stepLife <= 0 || (key && !move.commands[1].startsWith(key+'+'))) resetRoute(f)
  }
}

export function trackAction(f, input, action) {
  const move = supers[f.profile.name]
  const i = f.routeStep || 0
  const first = i === (move.route[0] === 'walk' ? 1 : 0)
  const ginga = f.action === 'idle' || f.action === 'walk'
  const key = action === 'parafuso' && input?.dir*f.face > 0 && input.depth > 0 ? 'W+F' : command(f,input || {})
  if (!input?.button || input.button === 'signature' || ginga !== first ||
      action !== move.route[i] || key !== move.commands[i]) {
    return resetRoute(f)
  }
  if (first) f.routeDamage = 0
  f.routeStep = i + 1
}

export function trackFeint(f) {
  // Retraction starts at 1 on the input tick. Delayed finishers must
  // retain their entire final window before the fighter returns to Ginga.
  f.retractEnd = 1 + linkTicks
  const move = supers[f.profile.name]
  if (!f.feint || move.route[f.routeStep] !== 'feint' || f.action !== move.source) return resetRoute(f)
  f.routeStep++
  f.retractEnd = move.window + linkTicks
}

// Normal wind-ups add one tick per clip frame through frame 12 at most.
// Count real simulation ticks so slower miss recovery never widens the window.
const windup = { au:12, compasso:12, presa:11, bananeira:12, macaco:11 }
export function superWindow(f) {
  const move = supers[f.profile.name]
  if (f.routeStep !== move.route.length || f.action !== move.source || f.pending?.length) return false
  const feint = move.route.at(-1) === 'feint'
  if (feint !== !!f.feint) return false
  const extra = f.quick || f.practice ? 0 : windup[f.action] || 0
  const frame = feint ? f.retract : f.elapsed - extra
  return frame >= move.window && frame < move.window + linkTicks
}

export function superInput(f, input) {
  return superWindow(f) && command(f,input) === supers[f.profile.name].commands.at(-1)
}

// Check the final chord at key-down, before the normal grace period for
// F+H / J+L can carry it into or out of the final window.
export function finalChord(f, input) {
  const move = supers[f.profile.name]
  return f.routeStep === move.route.length && input?.button && command(f,input) === move.commands.at(-1)
}
