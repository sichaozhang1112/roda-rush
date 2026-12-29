// Each step is a command. Its resulting move depends on the preceding posture.
export const groups = [
  ['纯躲闪', [
    ['左右侧闪','左闪','右闪'],
    ['进退闪避','baixa','tras'],
    ['蹲闪接低姿','cocorinha','negativa','baixa'],
    ['四向连闪','右闪','tras','左闪','baixa'],
  ]],
  ['踢击组合', [
    ['半月接回旋','frente','armada'],
    ['下颌接罗盘','queixada','frente','compasso'],
    ['三连踢','armada','frente','armada'],
    ['锤踢接低扫','martelo','compasso','rasteira'],
  ]],
  ['地面与翻转', [
    ['侧翻接转身','au','au'],
    ['侧闪反击','lateral','au'],
    ['地面衔接','negativa','au','martelo'],
    ['倒立扫腿','baixa','au','au','frente'],
  ]],
  ['假收变招', [
    ['假收接锤踢','frente','feint','martelo'],
    ['假收反击','martelo','feint','tras','au'],
  ]],
]

export const routeText = {
  '纯躲闪':['Dodges','Esquivas'],
  '踢击组合':['Kick combinations','Sequências de chutes'],
  '地面与翻转':['Ground moves and flips','Chão e acrobacias'],
  '假收变招':['Feints','Fintas'],
  '左闪':['Dodge left','Esquiva à esquerda'],
  '右闪':['Dodge right','Esquiva à direita'],
  '左右侧闪':['Left then right','Esquerda e direita'],
  '进退闪避':['In and out','Avanço e recuo'],
  '蹲闪接低姿':['Duck to Negativa','Cocorinha e Negativa'],
  '四向连闪':['Four-way dodge','Quatro direções'],
  '半月接回旋':['Frente to Armada','Frente e Armada'],
  '下颌接罗盘':['Queixada to Compasso','Queixada e Compasso'],
  '锤踢接低扫':['Martelo to sweep','Martelo e Rasteira'],
  '侧翻接转身':['Aú to Rolê','Aú com Rolê'],
  '假收接锤踢':['Feint to Martelo','Finta e Martelo'],
}
