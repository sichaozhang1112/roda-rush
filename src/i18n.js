import { signatureText } from './signature-text.js'
import { routeText } from './practice-routes.js'
import { superText } from './super-text.js'

// Chinese source text maps to English and Brazilian Portuguese.
const text = {
  ...signatureText,
  ...superText,
  ...routeText,
  '手柄已连接 · A / × 确认':['Gamepad connected · A / × OK','Controle conectado · A / × OK'],
  '手柄':['Pad','Controle'],
  'A/× 踢　B/○ 闪　X/□ 特技':['A/× Kick · B/○ Dodge · X/□ Trick','A/× Chute · B/○ Esquiva · X/□ Truque'],
  '　Y/△ 换边':[' · Y/△ Swap',' · Y/△ Trocar'],
  '语言':['Language','Idioma'],
  '选择游戏模式':['Choose a game mode','Escolha o modo de jogo'],
  '人机对战':['Solo Battle','Luta solo'],
  '双人对战':['Duo Battle','Luta em dupla'],
  '单人练习室':['Solo Training','Treino solo'],
  '双人练习室':['Duo Training','Treino em dupla'],
  '招式表':['Move List','Lista de golpes'],
  '全部派生':['All moves','Golpes'],
  '切换配乐 · N':['Next track · N','Próxima faixa · N'],
  '开启声音':['Unmute','Ativar som'],
  '静音':['Mute','Silenciar'],
  '全屏':['Fullscreen','Tela cheia'],
  '无法初始化 3D 场景，请使用支持 WebGL 2 的浏览器并开启硬件加速。':[
    'Could not start the 3D scene. Use a browser with WebGL 2 and enable hardware acceleration.',
    'Não foi possível iniciar a cena 3D. Use um navegador com WebGL 2 e ative a aceleração de hardware.'],

  '返回':['Back','Voltar'],
  '双人练习室 · 各练各的假人':['Duo Training · One dummy each','Treino em dupla · Um boneco por jogador'],
  '单人练习室 · 选择角色和场地':['Solo Training · Pick a fighter and stage','Treino solo · Escolha lutador e cenário'],
  '选择角色和场地':['Choose fighters and stage','Escolha os lutadores e o cenário'],
  '力量':['Power','Força'],
  '耐力':['Stamina','Fôlego'],
  '玩家一':['Player 1','Jogador 1'],
  '对手':['Opponent','Adversário'],
  '选择':['Select','Escolher'],
  '换行':['Row','Linha'],
  '切换假人':['Dummy','Boneco'],
  '查招':['Moves','Golpes'],
  '电脑难度':['CPU difficulty','Dificuldade da CPU'],
  '慢练':['Easy','Fácil'],
  '标准':['Normal','Normal'],
  '高手':['Expert','Expert'],
  '留出读招时间':['Slow pace','Ritmo lento'],
  '减少连续进攻':['Short combos','Combos curtos'],
  '会试探距离':['Tests range','Testa a distância'],
  '也会主动抓破绽':['Finds openings','Explora brechas'],
  '更多假动作':['More feints','Mais fintas'],
  '换向和延迟反击':['Late counters','Muda o ritmo'],
  '选择场地':['Choose a stage','Escolha o cenário'],
  '场地':['Stage','Cenário'],
  '巴伊亚海湾':['Bahia Bay','Baía da Bahia'],
  '里约月夜':['Rio Moonlight','Luar no Rio'],
  '伊瓜苏晨雾':['Iguaçu Mist','Névoa em Iguaçu'],
  '奥林达灯节':['Olinda Lights','Luzes de Olinda'],
  '练习':['Train','Treinar'],
  '开战':['Fight','Lutar'],

  '暂停':['Paused','Pausa'],
  '暂停游戏':['Pause','Pausar'],
  '回合':['Round','Rodada'],
  '胜利':['WINS!','VENCEU!'],
  '开始':['FIGHT!','LUTEM!'],
  '平局':['DRAW','EMPATE'],
  '时间到':['TIME!','TEMPO!'],
  '连击':['HITS!','ACERTOS!'],
  '继续练习':['Resume training','Continuar treino'],
  '继续对战':['Resume fight','Continuar luta'],
  '再来一局':['Rematch','Revanche'],
  '重新对战':['Restart fight','Reiniciar luta'],
  '重选角色':['Change fighters','Trocar lutadores'],
  '返回主菜单':['Main menu','Menu principal'],
  '重置双方练习':['Reset both sides','Reiniciar os dois lados'],
  '重置练习':['Reset training','Reiniciar treino'],
  '重置':['Reset','Reiniciar'],

  '练习室':['Training','Treino'],
  '1P 练习':['1P training','Treino 1P'],
  '2P 练习':['2P training','Treino 2P'],
  '防守反击':['Defense and counters','Defesa e contra-ataque'],
  '角色大招':['Fighter super','Super do personagem'],
  '应对':['Against','Contra'],
  '等来招起势':['Watch the attack','Espere o ataque'],
  '未闪过':['Dodge missed','Esquiva falhou'],
  '未命中':['Missed','Errou'],
  '下一套':['Next sequence','Próxima sequência'],
  '上一套':['Previous sequence','Sequência anterior'],
  '连招练习':['Sequence training','Treino de sequências'],
  '自由练习':['Free training','Treino livre'],
  '迈步':['Step','Passo'],
  '侧闪反击':['Dodge counter','Esquiva e contra-ataque'],
  '三连踢':['Triple kick','Chute triplo'],
  '地面衔接':['Ground flow','Jogo de chão'],
  '假收反击':['Feint counter','Finta e contra-ataque'],
  '倒立扫腿':['Handstand sweep','Rasteira da bananeira'],
  '已完成':['Clears','Acertos'],
  '蓄势':['Loading','Preparando'],
  '现在闪':['Dodge now','Esquive já'],
  '现在按':['Press now','Aperte agora'],
  '稍等':['Wait','Aguarde'],
  '已输入':['Queued','Na fila'],
  '末拍快按':['Final beat!','Último toque!'],
  '按早了':['Too early','Muito cedo'],
  '按晚了':['Too late','Muito tarde'],
  '松开方向':['Release direction','Solte a direção'],
  '松开':['Release','Solte'],
  '再按':['Then press','Depois aperte'],
  '按键错误':['Wrong input','Comando errado'],
  '连招成功':['Sequence complete','Sequência completa'],
  '单次伤害':['Damage','Dano'],
  '连招伤害':['Combo','Combo'],
  '最高连击':['Best combo','Recorde'],
  '让假人出招':['Start attacks','Ativar ataques'],
  '换静止假人':['Stop attacks','Parar ataques'],
  '主动出招 · 练习反击':['Attacking dummy · Practice counters','Boneco ativo · Treine contra-ataques'],
  '静止假人 · 自由连招':['Static dummy · Practice combos','Boneco parado · Treine combos'],
  '看清来腿，顺势闪避后接特技':['Dodge with the arrow, then press Trick.','Esquive na direção da seta e use Acrobacia.'],
  '闪避后可直接接特技':['Try a Dodge followed by a Trick.','Tente uma Esquiva seguida de Acrobacia.'],
  '训练假人':['Sparring dummy','Boneco ativo'],
  '假人':['Dummy','Boneco'],
  '踢':['Kick','Chute'],
  '闪':['Dodge','Esquiva'],
  '技':['Trick','Acrobacia'],

  '抓取成功':['Grab landed','Agarrou'],
  '被抓取':['Grabbed','Agarrado'],
  '反击':['Counter','Contra-ataque'],
  '等来招':['Wait for a kick','Aguarde o chute'],
  '被闪过':['Dodged','Evitado'],
  '大招':['Super','Super'],
  '假收':['Feint','Finta'],
  '准备':['Ready','Prepare'],
  '收膝':['Retract','Recolha o joelho'],
  '自动':['Auto','Auto'],
  '等诱招结束':['Wait out the bait','Espere a isca passar'],
  '后退或蹲闪':['Back up or duck','Recue ou agache'],
  '贴近或绕步':['Close in or circle','Aproxime-se ou circule'],
  '闪避':['Dodge','Esquiva'],
  '假动作':['Feint','Finta'],
  '对方起脚':['Incoming kick','Chute a caminho'],
  '擦中':['Graze','De raspão'],
  '选出腿方向':['Pick a direction','Escolha o lado'],
  '可改招':['Switch move','Trocar golpe'],
  '可接':['Follow-up','Continuar'],
  '末拍':['Final','Final'],
  '招牌':['Signature','Golpe único'],
  '接招':['Next','Próximo'],
  '破绽':['OPEN','BRECHA'],
  '抓投':['Grab','Agarre'],
  '诱招':['Bait','Isca'],
  '蹲闪':['Duck','Agache'],
  '等高踢':['High kicks','Chutes altos'],
  '等中踢':['Mid kicks','Chutes médios'],
  '高段':['High','Alto'],
  '中段':['Mid','Médio'],
  '低段':['Low','Baixo'],

  '双人招式表':['Two-player move list','Lista de golpes para dois jogadores'],
  '选当前动作查派生，点下一招继续查':['Pick a move, then follow its links.','Escolha um golpe e siga as opções.'],
  '＋ 同时按　› 依次按　按键 / 二选一　防守箭头 1P / 2P':['+ together　› in sequence　/ either key　Defense arrows 1P / 2P','+ juntos　› em sequência　/ uma tecla ou outra　Setas de defesa 1P / 2P'],
  '「自动」无需按键，按所列键可提前衔接。其余动作停手后回到 Ginga。':[
    'Auto moves start on their own. Press the keys to start early. Other moves end in Ginga.',
    'Golpes com “Auto” saem sozinhos. Use as teclas para antecipá-los. Os demais voltam à Ginga.'],
  '踢击 F / J　闪避 G / K　特技 H / L':['Kick F / J　Dodge G / K　Trick H / L','Chute F / J　Esquiva G / K　Acrobacia H / L'],
  '使用角色':['Fighter','Lutador'],
  '仅公共动作':['Shared moves only','Só golpes comuns'],
  '练习室 · 1P 按 T 切换假人，R 重置。分屏时 2P 按 I 切换假人，O 重置。N 切换配乐，M 静音。':[
    'Training · 1P switches the dummy with T and resets with R. In split screen, 2P uses I and O. N changes tracks. M toggles sound.',
    'Treino · 1P alterna o boneco com T e reinicia com R. Na tela dividida, 2P usa I e O. N muda a música. M liga ou desliga o som.'],
  'Capoeira Hub 动作库':['Capoeira Hub move library','Biblioteca de movimentos do Capoeira Hub'],
}

export let language = 'en'

export function setLanguage(lang) {
  language = ['en','pt-BR','zh-CN'].includes(lang) ? lang : 'en'
}

export function translate(key, lang = language) {
  if (lang === 'zh-CN') return key
  return text[key][lang === 'pt-BR' ? 1 : 0]
}

export function labelControl(node) {
  const label = translate(node.dataset.label)
  node.setAttribute('aria-label',label)
  if (node.tagName === 'BUTTON') {
    const key = node.getAttribute('aria-keyshortcuts')
    node.title = key ? label+' · '+key : label
  }
}

export function initLanguages(onChange) {
  const buttons = document.querySelectorAll('#languages button')
  const preference = 'roda-rush.language'

  function apply(lang) {
    setLanguage(lang)
    document.documentElement.lang = language
    for (const button of buttons) button.setAttribute('aria-pressed',button.lang===language)
    for (const node of document.querySelectorAll('[data-text]')) node.textContent = translate(node.dataset.text)
    for (const node of document.querySelectorAll('[data-label]')) labelControl(node)
    for (const node of document.querySelectorAll('[data-tip]')) node.title = translate(node.dataset.tip)
    onChange(language)
  }

  // Local storage can be unavailable when opening the offline HTML file.
  let saved
  try { saved = localStorage.getItem(preference) } catch {}
  apply(saved)
  for (const button of buttons) {
    button.onclick = () => {
      apply(button.lang)
      try { localStorage.setItem(preference,language) } catch {}
    }
  }
}
