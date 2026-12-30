# Roda Rush

[English](README.md) · **简体中文** · [Português (Brasil)](README.pt-BR.md)

[在线游玩](https://sichaozhang1112.github.io/roda-rush/) · [双人按键表](https://sichaozhang1112.github.io/roda-rush/controls.html) · [下载离线版](https://github.com/sichaozhang1112/roda-rush/releases/latest)

Roda Rush 是一款 3D 卡波耶拉格斗游戏，支持人机对战、本地双人对战、单人练习和双人分屏练习。使用支持 WebGL 2 的桌面浏览器游玩。离线版把游戏、模型、音乐和贴图打包在一个 HTML 文件里，下载后直接打开即可。

游戏首次打开时默认使用英文。在首页可直接选择 **EN**（英文）、**PT-BR**（巴西葡语）或 **中**（简体中文）。浏览器允许本地存储时会记住你的选择。

[![Roda Rush 早期版本实战画面](media/preview.jpg)](https://sichaozhang1112.github.io/roda-rush/)

## 操作

**手柄（v0.8.0）**　连接手柄，点击游戏页面，再在每只手柄上按一下按钮。浏览器需将手柄识别为标准布局。单手柄默认控制 1P。双人对战和双人练习支持两只手柄，也可以一人用手柄，另一人用对应位置的键盘按键。选角时按 Y / △ 换边。使用中的手柄断开会自动暂停。

左摇杆或十字键用于菜单导航和移动。A / × 确认或踢击，B / ○ 返回或闪避，X / □ 使用特技。踢击和特技同时按可使出招牌技。选角时用 LB / RB（L1 / R1）切换场地，人机对战时按 Y / △ 切换难度。Menu / Options 暂停或继续。

在主菜单选择对战或练习模式。1P 用 A / D 选择角色，W / S 换行。2P 可用方向键选择。也可以点击头像。按 Enter 开始。对战每回合 60 秒，先赢两回合获胜，平局加赛。

**对战和练习**都采用第三人称视角，镜头从自己身后跟拍，始终朝向对手或假人。双人模式左右分屏，左屏跟随 1P，右屏跟随 2P。双人对战时两人同场交手，双人练习时各自面对一个假人。

选角时点击底部场地缩略图，或按数字键 1–4 切换并实时预览。1 是原来的巴伊亚海湾，2 是里约月夜，3 是伊瓜苏晨雾，4 是奥林达灯节。切换回合、重赛或重置练习会保留场地。暂停后点「重选角色」可更换场地。

人机对战时，点击难度或按 5、6、7 选择。重赛和下一回合沿用当前难度。三档的伤害、耐力、动作和停留规则相同。电脑根据已经做出的动作来回应。

| 难度 | 主动决策间隔 | 对练节奏 |
| --- | --- | --- |
| 5 慢练（默认） | 约 1–2 秒 | 多做 Ginga，通常出 1–2 招，给你时间读招 |
| 6 标准 | 约 0.5–1 秒 | 试探距离，抓踢空和换脚的破绽，常接 2–3 招 |
| 7 高手 | 约 0.2–0.5 秒 | 变换节奏和扫向，用假踢诱招，闪过后可延迟反击 |

电脑每次出招，从起势到首次能命中的时间称为前摇。**慢练的前摇为 0.8 秒，标准为 0.6 秒**。看到对手头顶的「蓄势」时，先看清高度和方向。攻击生效前约 0.3 秒，提示会变色并显示「现在闪」，这时再按防守键。高手、玩家自己的出招和双人对战保持原有节奏。

28 位角色共用基础动作，每人有自己的力量、耐力、招牌衔接、大招与胜利庆祝。选角区按 10、10、8 排列。左右依次切换，上下沿同一列换行，自动跳过空位。

| 编号 | 角色 |
| --- | --- |
| 01–10 | Mascote、Suave、Vizinho、Espiã、Corujinha、Sessenta、Tchua、Cochilo、Montanha、Boiadeiro |
| 11–20 | Reverso、Luneta、Lagartixa、Foguetinho、Tapa de gata、Passarinho、Facão、Ninho、Minha Velha、Missionária |
| 21–28 | Águia、Lampião、Alma、Muralha、Manteiga、Boneca、carnaval、Piripiri |

![Roda Rush 角色图鉴](media/roster.jpg)

| 操作 | 1P | 2P |
| --- | --- | --- |
| 接近 / 后撤 | W / S | ↑ / ↓ |
| 向左 / 向右侧移 | A / D | ← / → |
| 向左 / 向右侧闪 | A+G / D+G | ←+K / →+K |
| 低位闪 / 后撤闪 | W+G / S+G | ↑+K / ↓+K |
| 踢击 | F | J |
| 蹲闪 | G | K |
| 特技 | H | L |

所有模式的走位、闪避、踢击和大招都用同一套方向键。从 Ginga 开始，1P 按 W 接近对手，W+F 出锤踢，A+G 向自己左侧闪。2P 对应用 ↑、↑+J、←+K。

对战和练习中，每次可以接招时，至少有 **0.3 秒（18 个有效帧）** 输入下一步。可以立即按键，原本更长的衔接时间保持不变。

按 Tab 暂停并打开招式表，按 Esc 暂停或返回，N 切换配乐，M 开关声音。选当前动作查看所有下一招，点下一招可以继续查。黄底「自动」代表不按键也会衔接，按所列键可以提前进入该动作。表中的动作示范链接到 [Capoeira Hub](https://www.capoeirahub.cn/#actions)，查看示范需要联网。

主菜单和[公共招式图](media/controls.png)只列全员可用的动作。主动打开招式表时，人机对战和单人练习只显示 1P 的专属招式，双人对战和双人练习显示两人所选角色的招式。左侧的 1P、2P 标记指出该角色能在哪个动作里使用招牌。「摇摆步 · 大招」列出大招的姿势、末拍按键和对手的应对方法。[独立按键表](https://sichaozhang1112.github.io/roda-rush/controls.html)可以选定使用中的角色，清空选择就只显示公共动作。

## 大招与庆祝

每人一条大招路径。从 Ginga 开始，照招式表逐步走位和换招。单列的方向键要先走一步，方向相同可以按住再加动作键。假收时松开方向，起腿初段按 G 或 K。在 18 个有效帧内按最后一组键。练习室下方有绿色「末拍」提示。F+H 和 J+L 仍用于原来的招牌。

受击、换到其他动作或收回 Ginga 都会中断这次输入。前段照常消耗耐力，末拍不额外扣除。整套伤害上限包含前面已经打出的伤害。对方能在 24 至 30 帧的起势中退开、绕行或反制。命中或落空后，收招回到 Ginga 就可以再试，没有次数限制和额外冷却。

以 Corujinha 的飞身十字固为例，1P 先按 W 接近对手，按住 W 加 F 抬膝，松开两键按 G 假收，在收膝时按 A+H。2P 对应用 ↑、↑+J、K、→+L。只抓正前方约 1.4 米内站立的对手。抓空会独自滚落，抓中会横转倒悬、背部先落地，整套最多 55 点。

Vizinho 的「追月」用 W › W+F › W+G › W+F（2P 用 ↑ › ↑+J › ↑+K › ↑+J）。低位追步后贴近站立的对手，狼先沉肩转髋，从对手身侧翻落到低位，再带对手过顶。对手落地时才结算剩余伤害，连同起手锤踢最多 47 点。起势时后撤、绕出正面或压低身体都能让狼抓空。

Lagartixa 的「贴地风车」用 D › W+H › H › F（2P 用 ← › ↑+L › L › J）。从 Negativa 接 Rolê，随后换掌支撑、腾髋分腿，连续全旋两圈。两次中段踢扫向相同，每圈约 0.93 秒。第一圈 16 点，第二圈 32 点。1P 可以用 D+G 向右侧闪，2P 用 ←+K 向左侧闪，也可以趁两圈之间退开。

每回合胜者会做 2.4 秒专属庆祝，击倒和时间到判胜都会触发。平局没有庆祝。

## 力量、耐力与招牌

所有角色起始生命为 100。力量 1 至 5 档分别把完整命中伤害乘以 88%、94%、100%、106%、112% 后四舍五入。擦中伤害不受力量影响。耐力 1 至 5 档的上限分别为 60、70、80、90、100。

起手、假踢、步法和基础防守免费，普通追击每段耗 10 点。耐力不足时仍可防守、维持低姿，或回到 Ginga 再起脚。回到 Ginga 半秒后每秒恢复 15 点，移动中也能恢复。前进时 Ginga 节奏稍快，后撤时稍慢。

满足选角页所示条件后，1P 同按 F+H，2P 同按 J+L。Suave 还需同时按 A 或 D（2P 用 ← 或 →）选择侧闪方向。招牌消耗 20 点，不另收普通追击的费用，回到 Ginga 前限用一次。招牌改变落点、节奏或攻击范围，对方仍能闪避。力量和时机数值为本作试打设定。

## 读招与反击

走动或停下时，角色都在做 Ginga。先用进退和绕步试探距离。对手双脚收回、换手护脸时，头顶会短暂出现「破绽」。这时起腿，踢中就能打出完整伤害。也可以诱使对方踢空，趁他收腿时出手。对方站稳守住时贸然起腿，只能擦中，伤害约为四分之一。

起腿时看对方头顶的高度和箭头，进度条走满时来腿进入命中窗口。箭头表示你需要按的方向，• 表示不按方向直接蹲闪。例如对方中段横扫时，1P 用 A+G 向左闪、D+G 向右闪，2P 对应用 ←+K、→+K。人机和双人对战保留高度、防守方向和破绽，只有练习室会自动显示操作按键和派生列表。距离和踢击宽度仍然有效，提前走出攻击范围能避免受伤，但不会触发闪避反击。

| 来招与防守提示 | 1P | 2P |
| --- | --- | --- |
| 高段 ↑ / ↓ | W+G / S+G | ↑+K / ↓+K |
| 中段 ← / → | A+G / D+G | ←+K / →+K |
| 中段蹲闪 • | G | K |
| 低段 Negativa ↑ / ↓ | W+H / S+H | ↑+L / ↓+L |

### 防守反击

28 个角色共用下表。先进入左列姿势，稳住后任选一招。每格按「1P / 2P」排列，招名后的箭头按「1P 防守 / 2P 防守」排列。例如锤踢「中 ←/→」表示防守时 1P 按 A+G，2P 按 →+K。• 表示蹲闪。防守姿势也可以主动做，实战中只有确实闪过来腿并及时回应才会缩短反击起手，伤害不变。也可以先移重心，等对手靠近再按普通速度出招。

| 当前姿势 | F / J | W+F / ↑+J | S+F / ↓+J | A+F / →+J | D+F / ←+J | D+H / ←+L | H / L |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 蹲闪 | 前半月踢 高 ↑/↓ | 锤踢 中 ←/→ | 下颌踢 高 ↑/↓ | — | 罗盘半月踢 高 ↓/↑ | 扫腿 低 ↑/↓ | 后桥翻 中 • |
| 侧闪 | 前半月踢 高 ↑/↓ | 锤踢 中 ←/→ | 下颌踢 高 ↑/↓ | 回旋踢 高 ↑/↓ | 罗盘半月踢 高 ↓/↑ | — | 击打式侧手翻 中 • |
| 后撤闪 | 前半月踢 高 ↑/↓ | 锤踢 中 ←/→ | 下颌踢 高 ↑/↓ | 回旋踢 高 ↑/↓ | 罗盘半月踢 高 ↓/↑ | — | 背向侧手翻 中 →/← |
| 低位闪 | 锁定半月踢 中 ←/→ | 锤踢 中 ←/→ | — | 回旋踢 高 ↑/↓ | 罗盘半月踢 高 ↓/↑ | 扫腿 低 ↑/↓ | 手倒立 中 • |
| Negativa | 扫腿 低 ↑/↓ | 地面蹬踢 中 • | 地面下颌踢 中 →/← | — | 罗盘半月踢 高 ↓/↑ | — | 转身 Rolê |
| Rolê | 扫腿 低 ↑/↓ | 过步锤踢 中 →/← | 背向扫腿 低 ↓/↑ | 回旋踢 高 ↑/↓ | 罗盘半月踢 高 ↓/↑ | — | 侧手翻 中 • |
| 肾跌 QDR | 地面侧踢 中 • | — | — | 蝎式反踢 高 ↓/↑ | 割草扫腿 低 ↑/↓ | — | 桥 |

「—」表示没有额外的方向派生。在 Negativa 中松开方向再按踢击才能扫腿。Negativa 中按 G / K 进肾跌，Rolê 和肾跌中按 G / K 蹲闪。完整换姿与角色限定路线可按 Tab 查阅。若走完大招前置，同一组按键只在末拍的 18 帧内优先发动大招，错过末拍后仍可按表反击。

### 前摇和假收时改招

普通攻击在首次进入命中判定前，可以直接改成另一种攻击、闪避或特技。站姿按 Ginga 起手键位，从 Negativa、Rolê 或肾跌起腿时按原支撑的派生键位。命中窗口一开，即使踢空也要依照收势衔接。侧手翻以第一腿为界，大招发动后不能中途撤销。

例如 1P 起锤踢后，前摇时按 S+G 可直接改后撤闪。也可以松开方向按 G 假收，再按 A+F 改回旋踢、按 H 改侧手翻或按 G 蹲闪。2P 对应 ↑+J 起锤踢、↓+K 后撤闪、K 假收、→+J 回旋踢、L 侧手翻、K 蹲闪。

「可改招」会替换尚未生效的动作，「可接」会继续已经做出的动作。换招会中断原大招路径，指定的假收除外。起手换招仍免费，普通追击换一脚只付一次 10 点，改为防守或假收会退回该段费用，假收后再接攻击会重新计费。已用招牌的 20 点不退。

## 连续换招

下一步取决于当前的支撑姿势，动作数没有上限。在支撑稳住时输入下一招。踢空、擦中或没遇到来腿也能换招。实战一次只记下一步，受击会打断动作。

练习室下方列出当前能接的全部按键和对应招式，随姿势、耐力和命中情况更新。例如前半月踢后按 F 接锁定半月踢，按 H 接肾跌。看到对方起腿时，黄底会优先标出当前姿势能做的对应闪避。按 Tab 可暂停查阅其他动作的派生。

蹲闪、侧闪、低位闪、后撤闪、Negativa、Rolê、肾跌都会在身体稳住后自动保持 2 秒，无需按住按键。练习室用进度条表示剩余停留时间。所有模式都可以按原节奏直接衔接，也可以等到最后一刻再接。

稳姿时按方向键移动重心，松开后回中。用 A / D 或 ← / → 左右倾身，W / S 或 ↑ / ↓ 前倾或后移。重心影响上身与来腿的距离和角度，脚仍留在原位，低扫仍能扫到。想提前起身就连点两次同一方向，回到 Ginga 走位。无输入时会自然收势。

停留期间，对手和回合计时继续，闪避保护、快速反击、招牌条件和大招的 18 帧末拍不会延长。主动假人也会照常来攻。

连续动作和连续命中分开计算。踢中或闪过来腿可以更快地接下一招，踢空则要多等一拍。连续命中三次后仍可接招，下一脚恢复正常起腿速度，给对手闪避、绕出或反击的时间。

- 方向键配合踢击时，选择与 Ginga 起手相同的按键。部分姿势会改变按键的结果，请看招式表的当前动作。例如肾跌中按特技接桥，低姿防守中按特技接转身。
- 六种基础踢技在起腿初段可以松开方向、按 G 或 K 收腿做假动作。收腿本身没有闪避保护。
- 搓螺旋踢时，1P 先按 D，迅速转向 W 并按 F。2P 从 ← 转向 ↑ 并按 J。第二步要在 0.3 秒内按下。
- 高段或中段闪避成功后，按 H（2P 按 L）反击。近身蹲闪成功后，1P 可用 H → G → H 接后桥翻、肾跌、桥。
- H → G 从侧手翻落到肾跌（Queda de Rins，QDR）。此时按 G 蹲闪，W+G 接低位闪，S+H 或 W+H 转入 Negativa，再按 G 可以回到 QDR。肾跌时不能直接出站立踢。
- QDR 中按 H 接桥（Ponte／蜘蛛）。松手会自动翻身到胸口朝地、双手双脚支撑的狮子（Leão），再接 Rolê 转出。狮子中可以改接 Negativa。Rolê 中按 A+F 接回旋踢，D+F 接罗盘半月踢，H 接侧手翻，G 接蹲闪。
- Negativa 手撑稳后按 H 接 Rolê，或按 F 接 Rasteira 扫腿，扫过再按 H 也能转出。直接出扫腿用 D+H。2P 用 J、K、L 代替 F、G、H。左右侧闪按自己画面的方向，部分踢击和特技的左右键则是镜像的。例如直接出扫腿时，2P 用 ←+L。

## 练习室

单人练习室选一个角色。双人练习室在同一场地主题下左右分屏，各自选择角色并面对自己的假人。两边独立走位、出招和计分，没有倒计时或击倒结算。顶部记录每人的单次伤害、最近一组连招的伤害和最高连击数。

| 操作 | 1P 左屏或单人 | 2P 右屏 |
| --- | --- | --- |
| 移动和出招 | WASD、F / G / H | 方向键、J / K / L |
| 下一套连招 | Q | P |
| 上一套连招 | Shift+Q | Shift+P |
| 切换静止或主动假人 | T | I |
| 重置本侧 | R | O |

切换假人会重新开始本侧练习，自由练习中重置会保留当前假人类型。也可以点击各自计分栏下的按钮。Tab 查招和 Esc 暂停会同时停住两边，暂停菜单可以一起重置或重选角色。

- **静止假人**固定在原位，受击回弹。首个动作刚启动、尚未推进到下一帧时可预存整组连招。进入前摇后可按练习提示改招。试试 A+F 命中后接 F，再接 A+F，三次连续命中共造成 32 点伤害。
- **主动假人**会靠近，轮流用罗盘半月踢、前半月踢、锤踢、侧手翻和扫腿，使用对战判定。每招都有 **1 秒前摇**，在「防守反击」连招练习中也一样。第一招是高扫，1P 看到 ↓，2P 看到 ↑。1P 用 S+G 后撤闪，再按 H 接背向侧手翻。2P 用 ↑+K 低位闪，再按 L 接手倒立。

### 连招练习

下拉菜单分为六组，共有 19 套公共练习和当前角色的 1 套大招。按 Q（1P）或 P（2P）顺序切换，按住 Shift 再按同一键可反向切换，首尾循环。也可以直接点选。按 R（1P）或 O（2P）重置本侧并回到静止假人的自由练习。两边独立选招、计分和重试。完成或出错后自动重练。

**前四组用静止假人。** 按顺序做出指定动作即可，无需命中。左右按自己的视角判断。可以先练「左右侧闪」，再试「四向连闪」。

| 分组 | 套路 | 动作顺序 |
| --- | --- | --- |
| 纯躲闪 | 左右侧闪 | 左闪 → 右闪 |
|  | 进退闪避 | 低位闪 → 后撤闪 |
|  | 蹲闪接低姿 | 蹲闪 → 低姿防守 → 低位闪 |
|  | 四向连闪 | 右闪 → 后撤闪 → 左闪 → 低位闪 |
| 踢击组合 | 半月接回旋 | 前半月踢 → 回旋踢 |
|  | 下颌接罗盘 | 下颌踢 → 锁定半月踢 → 罗盘半月踢 |
|  | 三连踢 | 回旋踢 → 前半月踢 → 回旋踢 |
|  | 锤踢接低扫 | 锤踢 → 罗盘半月踢 → 扫腿 |
| 地面与翻转 | 侧翻接转身 | 侧手翻 → 转身 |
|  | 侧闪反击 | 侧闪 → 击打式侧手翻 |
|  | 地面衔接 | 低姿防守 → 转身 → 过步锤踢 |
|  | 倒立扫腿 | 低位闪 → 手倒立 → 转身 → 扫腿 |
| 假收变招 | 假收接锤踢 | 前半月踢 → 假收 → 锤踢 |
|  | 假收反击 | 锤踢 → 假收 → 后撤闪 → 背向侧手翻 |

练习「假收反击」时，1P 按 W+F 后松开 W，单点 G 并松开，再按 S+G，最后按 H。2P 对应 ↑+J、松开 ↑、单点 K 并松开、↓+K、L。

**防守反击**有 5 种来招，每次只练一种。先在「蓄势」阶段看清来招。假人头顶显示「现在闪」时，下方会同步提示「现在按」，这时按亮起的组合键防守。成功闪过来腿后松开方向键，再按下一键。反击命中才算通过。

| 假人来招 | 1P 防守 → 反击 | 2P 防守 → 反击 |
| --- | --- | --- |
| 罗盘半月踢 | S+G → H | ↑+K → L |
| 前半月踢 | W+G → H | ↓+K → L |
| 锤踢 | A+G → H | →+K → L |
| 侧手翻 | G → H | K → L |
| 扫腿 | W+H → F | ↓+L → J |

**角色大招**用静止假人练习。按当前角色的专属路线出招，看到绿色末拍提示后，在 18 帧（0.3 秒）内输入最后一组键。成功发动大招即可，无需命中。

分组参考了 [Capoeira Bay Area](https://www.capoeirabayarea.com/instructional-videos) 的分课顺序和 [Capoeira Fundo da Mata](https://capoeiraknoxville.org/sequencias-de-mestre-bimba/) 对 Mestre Bimba 双人攻防套路的拆解。游戏根据现有招式和判定重新编排了练习。

![早期版本的练习室三连踢](media/training.jpg)

## 动作与实现

早期版本的[10 秒无声对战实录](media/preview.mp4) 展示了绕行和连续派生。游戏使用 Three.js 实时渲染，角色在圆形场地的两个地面轴上移动，镜头跟随双方连线旋转。进攻起手锁定方向。按每秒 60 步计算距离、攻击宽度、命中帧和闪避窗口。判定是游戏近似，伤害、时机和按键均为本作设定。

[Ginga](https://www.capoeirahub.cn/#action/ginga) 按站点三维示范的 70 帧循环和支撑脚节奏编排，移动时维持步法。29 段动作使用 Capoeira Hub 的公开三维骨架轨迹。[Negativa 和 Rolê](https://www.capoeirahub.cn/#action/negative-role) 取自同一段动作，在换手支撑时衔接。[Rasteira](https://www.capoeirahub.cn/#action/rasteira) 保留贴地扫腿的轨迹。狮子由程序根据桥式和 Rolê 编排，翻身时以同侧手脚为支点。来源编号、朝向与取帧记录在 [import-moves.js](scripts/import-moves.js)。每段取双侧肩、肘、腕、髋、膝、踝、脚尖的位置，按角色比例和游戏接触帧调整。倒地、受击与胜利是游戏反馈动画。

| 新动作 | Hub 三维参考与取帧 | 游戏适配 |
| --- | --- | --- |
| 地面蹬踢 | [213 · Negativa + Pisão de Chão](https://www.capoeirahub.cn/#action/negativa-pisao-de-chao) 29–74 | 保留蹬腿，调整到中段，锁定支撑掌和脚 |
| 地面下颌踢 | [211 · Queixada de Chão + Meio Rolê](https://www.capoeirahub.cn/#action/queixada-de-chao-meio-role) 56–80 | 镜像扫向，调整落手与高度 |
| 过步锤踢 | [194 · Martelo Passando](https://www.capoeirahub.cn/#action/martelo-passando) 23–59 | 用 Rolê 起身过渡到过步抬膝 |
| 背向扫腿 | [214 · Rasteira de Costas](https://www.capoeirahub.cn/#action/rasteira-de-costas) 40–71 | 镜像为向左贴地扫 |
| 地面侧踢 | [209 · Benção de Chão + Meio Rolê](https://www.capoeirahub.cn/#action/bencao-de-chao-meio-role) 20–49 | 游戏改编，地面前蹬的伸膝轨迹接在 [26 · 肾跌](https://www.capoeirahub.cn/#action/queda-de-rins) 的肘撑上 |
| 割草扫腿 | [47 · Corta Capim](https://www.capoeirahub.cn/#action/corta-capim) 19–40 | 保留低扫弧线，换成肘撑发力 |
| 蝎式反踢 | [216 · Escorpião](https://www.capoeirahub.cn/#action/escorpiao) 45–73 | 从肘撑勾腿至高段，收回低位 |

## 构建与发布

在本目录运行 `npm ci` 安装依赖，`npm test` 执行测试，`npm run build` 生成 `docs/index.html` 和 `docs/controls.html`。在主工作树中构建还会同步上一级的 `roda-rush.html`。在通过 `git worktree` 新建的工作树中，构建只写入 `docs/` 目录，直接打开单文件 `docs/index.html` 即可离线游玩。`src/` 是游戏源码与页面模板，`assets/` 存放动作、图像和音乐，`tests/` 存放测试，`scripts/` 存放构建与动作导入工具，`media/` 存放说明图和预览视频。构建读取已适配的 [moves.json](assets/motion/moves.json)，不依赖网络或原型录像。仅当重新适配骨架时，需要将 `https://www.capoeirahub.cn/assets/skeleton/{id}.json` 对应文件按编号放在同一个目录，再执行 `node scripts/import-moves.js 目录路径`。

首版为 `v0.0.1`。版本号采用 `a.b.c`，从 `package.json` 读取，构建时写入游戏标题和主菜单。每批变更按最高级别升一次，升级位右侧全部清零。

| 改动 | 升位规则 | npm 参数 |
| --- | --- | --- |
| 超级无敌大改动 | a 加一 | major |
| 新功能 | b 加一 | minor |
| 在原有基础上修改 | c 加一 | patch |

从 `v0.0.9` 升为 `v0.1.0` 时，新增稳姿停留、重心移动、实时派生提示和三档电脑难度。`v0.1.1` 调整派生提示，使用 `npm version patch --no-git-tag-version`。`v0.2.0` 新增双人分屏练习室，实战隐藏按键提示。`v0.3.0` 新增七姿势方向反击、地面踢和前摇改招，使用 `npm version minor --no-git-tag-version` 同步更新版本和锁文件。`v0.4.0` 在首页增加语言选择，游戏、招式表和 README 支持英文、简体中文和巴西葡语。`v0.5.0` 新增第三人称对战镜头和双人对战分屏。`v0.5.1` 将对战中的走位和重心移动方向调整为以各自镜头为准。`v0.5.2` 将单人和双人练习室改为第三人称视角，统一对战和练习的招式方向，箭头改为提示防守按键方向。`v0.6.0` 在单人和双人练习室加入连招练习，提供五套基础连招和当前角色的大招。`v0.6.1` 为「假收反击」加入松键提示和慢放。`v0.6.2` 取消这套练习的单独慢放，对战和练习的连招输入窗口统一为至少 0.3 秒。`v0.7.0` 将练习分成六组，新增九套静态套路和五套需要实际命中的防守反击。

`v0.7.1` 修正了应对锤踢的闪避方向。`v0.7.2` 延长了主动假人以及慢练、标准电脑的攻击前摇，增加变色提示，方便判断闪避时机。

测试后重新构建，将源码与 `docs/` 一起提交到 `main`。GitHub Pages 从 `main` 的 `/docs` 目录发布。用对应的 `vX.Y.Z` 标签创建 GitHub Release 并附上该次构建的离线 HTML。

## 美术与声音

[实战截图](media/preview.jpg) 在离线 Chrome 中直接截取。[主标题](assets/images/logo.svg) 由 SVG 路径绘制。场地使用 WebP 背景和实时渲染的圆场。[里约月夜](assets/images/rio.webp) 配波浪拼砖，[伊瓜苏晨雾](assets/images/iguacu.webp) 配叶纹木台，[奥林达灯节](assets/images/olinda.webp) 配太阳纹花砖。

四处场地都有五位乐手，演奏三把 berimbau、一面 pandeiro 和一面 atabaque。十六位观众会拍手、举拳，随命中和闪避欢呼。[欢呼声](assets/audio/cheer.wav) 跟随暂停和静音。以下是原版对阵图和海湾背景的 ImageGen 提示词。

### [对阵图](assets/images/faceoff.webp)

Use case: stylized-concept. Ultra wide 16:9 horizontal full-bleed key art illustration for an ORIGINAL premium Brazilian capoeira arcade fighting game. Absolutely NO words, NO typography, NO logo, NO interface, no frame. Dynamic low-angle medium closeup face-off, TWO original adult anthropomorphic big-cat capoeira fighters glaring into each other's eyes from opposite left and right edges, showing muscular shoulders and upper torsos and raised guarding hands, powerful lean angled profiles. Their expressive snarling heads are large. Leave a wide empty vertical gap of glowing bright warm yellow sunset sky down the center 36 percent for a logo that will be added later, with NO marks in the middle. LEFT third only: a fierce black panther man, very dark indigo-black fur and feline muzzle, prominent pointed cat ears, glowing golden yellow eyes, long flowing vivid turquoise cloth headband with ribbons, turquoise sleeveless sports tank top with bright gold piping, wrapped teal forearms. He faces RIGHT. RIGHT third only: an orange Bengal tiger man, graphical black tiger stripes, small round feline ears, white cheeks and white chin, bright amber eyes, no headband, open bright vermillion-red sleeveless martial arts vest with gold piping, red forearm wraps. He faces LEFT. Both bare fur paws, powerful capoeira guards, shoulders forward. Breathtaking high-end Japanese 1990s arcade fighter promotional poster illustration with contemporary graphic street art, bold black dry brush ink contour, aggressive sharp angular edges, expressive beautiful hand-drawn anime cel shading, streaking aqua paint spray and splashes on left and hot red on right, accent screenprint halftone textures. Golden sunlight rim light. Tiny distant hazy silhouettes of palms and colorful Brazilian seaside city down low, tropical coral and golden sky, radiating speed lines at edges. Extreme visual punch, tightly art directed. NO human characters, NO writing or symbols at all. Landscape.

### [海湾](assets/images/bahia.webp)

Use case: stylized-concept. 16:9 very wide cinematic full bleed hand-painted BACKGROUND PLATE of a tropical Brazilian coastal arcade game stage. Unobstructed view across the sparkling bay of Salvador Bahia from an elevated hill, seen straight ahead at the distant horizon. Rich golden late afternoon sunrise, luminous yellow sun exactly centered horizontally just above the sea, soft peach and pink layered clouds in a turquoise blue sky overhead, golden sun path across turquoise water, some tiny white fishing boats. A luscious panorama, the sky takes up the upper 53%, distant water and receding atmospheric green coastal headlands in the center. Lush palm fronds, a few wires with strings of tiny triangular multicoloured festival bunting, Portuguese colonial facades in sunny faded colorful blues and yellows with terracotta roofs framing the very FAR LEFT and FAR RIGHT edges only, with small distant historic churches and houses along the sloped coast. Across the bottom quarter, layers of receding town rooftops in shadow, cobalt blue and warm purple. Leave the middle 60 percent beautifully open airy luminous with water and sky. No arena or pavement, no pavement or ground plane, no close foreground, no people, no characters, just the scenic view. No text, no logo. Lavish 1990s Japanese fighting game stage art, high-end 2D anime feature film environment painting, confident graphic outline, exquisite detail in architectural forms, distinct painterly shapes of light, cel shading, soft atmospheric haze, vibrant and sunlit. Clear readability, perfected composition. NOT photo, NOT pixel art.

### 配乐

两首均为 Sound 创作的 32 秒原创循环器乐曲。演奏风格参考 [Capoeira Hub 节奏页](https://www.capoeirahub.cn/#rhythms)。训练默认播放 [Volta do Sol](assets/audio/volta.mp3)，对战默认播放 [Maré Alta](assets/audio/mare.mp3)。可以按 N 或点击菜单右上角的曲名切换。手动选曲将覆盖当前游戏会话的默认选择。

击打和挥踢音效使用 Web Audio 实时合成。Three.js 和 Anton 字体的许可随 HTML 一起提供。
