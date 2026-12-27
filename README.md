# Roda Rush

[在线游玩](https://sichaozhang1112.github.io/roda-rush/) · [双人按键表](https://sichaozhang1112.github.io/roda-rush/controls.html) · [下载离线版](https://github.com/sichaozhang1112/roda-rush/releases/latest)

Roda Rush 是一款 3D 卡波耶拉格斗游戏，支持人机对战和同键盘双人对战。使用支持 WebGL 2 的桌面浏览器游玩。离线版把游戏、模型、音乐和贴图打包在一个 HTML 文件里，下载后直接打开即可。

[![Roda Rush 实战画面](preview.jpg)](https://sichaozhang1112.github.io/roda-rush/)

## 操作

选人机或本地双人对战。A / D 选择 1P，← / → 选择对手，也可以点击头像。按 Enter 开战。双方都可选 Mascote、Suave、Vizinho、Espiã、Corujinha，五人共用同一套动作。每回合 60 秒，先赢两回合获胜，平局加赛。

| 操作 | 1P | 2P |
| --- | --- | --- |
| 接近 / 后撤 | D / A | ← / → |
| 绕向远侧 / 近侧 | W / S | ↑ / ↓ |
| 踢击 | F | J |
| 闪避 | G | K |
| 特技 | H | L |

停下输入时会持续做 Ginga。出招时看画面下方的下一招提示。按 Tab 暂停并打开[双人按键表](controls.png)，按 Esc 暂停或返回，M 开关声音。按键表中的动作名链接到 [Capoeira Hub](https://www.capoeirahub.cn/#actions)，查看外部示范需要联网。

- 前半月踢起手，F 后接 W+F 转回旋踢，接 F 转锁定半月踢。回旋踢起手可用 W+F → F → W+F 三连击。
- 搓螺旋踢时，1P 先按 S，迅速转向 D 并按 F。2P 从 ↓ 转向 ← 并按 J。输入间隔约 0.23 秒以内。
- 闪避派生要求确实避开对方的攻击。近身蹲闪成功后，1P 可用 H → G → H 接后桥翻、肾跌、桥。可提前输入下一招，无需蓄气。
- H → G → H 是另一条不需要先闪避的路线，依次做侧手翻、肾跌、桥。

## 动作与实现

[10 秒无声对战实录](preview.mp4) 展示了绕行和连续派生。游戏使用 Three.js 实时渲染，角色在圆形场地的两个地面轴上移动，镜头跟随双方连线旋转。进攻起手锁定方向。按每秒 60 步计算距离、攻击宽度、命中帧和闪避窗口。判定是游戏近似，伤害、时机和按键均为本作设定。

[Ginga](https://www.capoeirahub.cn/#action/ginga) 按站点三维示范的 70 帧循环和支撑脚节奏编排，移动时维持步法。其余 19 个动作由 Capoeira Hub 的公开三维骨架轨迹适配，来源编号、朝向与取帧记录在 [import-moves.js](import-moves.js)。每段取双侧肩、肘、腕、髋、膝、踝、脚尖的位置，按角色比例和游戏接触帧调整。倒地、受击与胜利是游戏反馈动画。

## 构建与发布

在本目录运行 `npm ci` 安装依赖，`npm test` 执行测试，`npm run build` 生成 `docs/index.html` 和 `docs/controls.html`，并同步上一级的单文件游戏 `roda-rush.html`。根目录的 `index.html` 是构建模板。构建读取已适配的 [moves.json](assets/moves.json)，不依赖网络或原型录像。仅当重新适配骨架时，需要将 `https://www.capoeirahub.cn/assets/skeleton/{id}.json` 对应文件按编号放在同一个目录，再执行 `node import-moves.js 目录路径`。

首版为 `v0.0.1`。版本号来自 `package.json`，构建时写入游戏标题和主菜单。发布补丁时运行 `npm version patch --no-git-tag-version`，测试后重新构建，将源码与 `docs/` 一起提交到 `main`。GitHub Pages 从 `main` 的 `/docs` 目录发布。用对应的 `vX.Y.Z` 标签创建 GitHub Release 并附上该次构建的离线 HTML。

## 美术与声音

[实战截图](preview.jpg) 在离线 Chrome 中直接截取。[主标题](logo.svg) 由 SVG 路径绘制。两幅背景用内置 ImageGen 生成，打包时使用 WebP。以下是原始提示词。

### [对阵图](assets/faceoff.webp)

Use case: stylized-concept. Ultra wide 16:9 horizontal full-bleed key art illustration for an ORIGINAL premium Brazilian capoeira arcade fighting game. Absolutely NO words, NO typography, NO logo, NO interface, no frame. Dynamic low-angle medium closeup face-off, TWO original adult anthropomorphic big-cat capoeira fighters glaring into each other's eyes from opposite left and right edges, showing muscular shoulders and upper torsos and raised guarding hands, powerful lean angled profiles. Their expressive snarling heads are large. Leave a wide empty vertical gap of glowing bright warm yellow sunset sky down the center 36 percent for a logo that will be added later, with NO marks in the middle. LEFT third only: a fierce black panther man, very dark indigo-black fur and feline muzzle, prominent pointed cat ears, glowing golden yellow eyes, long flowing vivid turquoise cloth headband with ribbons, turquoise sleeveless sports tank top with bright gold piping, wrapped teal forearms. He faces RIGHT. RIGHT third only: an orange Bengal tiger man, graphical black tiger stripes, small round feline ears, white cheeks and white chin, bright amber eyes, no headband, open bright vermillion-red sleeveless martial arts vest with gold piping, red forearm wraps. He faces LEFT. Both bare fur paws, powerful capoeira guards, shoulders forward. Breathtaking high-end Japanese 1990s arcade fighter promotional poster illustration with contemporary graphic street art, bold black dry brush ink contour, aggressive sharp angular edges, expressive beautiful hand-drawn anime cel shading, streaking aqua paint spray and splashes on left and hot red on right, accent screenprint halftone textures. Golden sunlight rim light. Tiny distant hazy silhouettes of palms and colorful Brazilian seaside city down low, tropical coral and golden sky, radiating speed lines at edges. Extreme visual punch, tightly art directed. NO human characters, NO writing or symbols at all. Landscape.

### [海湾](assets/bahia.webp)

Use case: stylized-concept. 16:9 very wide cinematic full bleed hand-painted BACKGROUND PLATE of a tropical Brazilian coastal arcade game stage. Unobstructed view across the sparkling bay of Salvador Bahia from an elevated hill, seen straight ahead at the distant horizon. Rich golden late afternoon sunrise, luminous yellow sun exactly centered horizontally just above the sea, soft peach and pink layered clouds in a turquoise blue sky overhead, golden sun path across turquoise water, some tiny white fishing boats. A luscious panorama, the sky takes up the upper 53%, distant water and receding atmospheric green coastal headlands in the center. Lush palm fronds, a few wires with strings of tiny triangular multicoloured festival bunting, Portuguese colonial facades in sunny faded colorful blues and yellows with terracotta roofs framing the very FAR LEFT and FAR RIGHT edges only, with small distant historic churches and houses along the sloped coast. Across the bottom quarter, layers of receding town rooftops in shadow, cobalt blue and warm purple. Leave the middle 60 percent beautifully open airy luminous with water and sky. No arena or pavement, no pavement or ground plane, no close foreground, no people, no characters, just the scenic view. No text, no logo. Lavish 1990s Japanese fighting game stage art, high-end 2D anime feature film environment painting, confident graphic outline, exquisite detail in architectural forms, distinct painterly shapes of light, cel shading, soft atmospheric haze, vibrant and sunlit. Clear readability, perfected composition. NOT photo, NOT pixel art.

### [配乐](assets/roda.mp3)

使用 Sound 生成原创器乐素材，处理成 32 秒循环。击打和挥踢音效使用 Web Audio 实时合成。Three.js 和 Anton 字体的许可随 HTML 一起提供。
