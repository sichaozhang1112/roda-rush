# Roda Rush

**English** · [简体中文](README.zh-CN.md) · [Português (Brasil)](README.pt-BR.md)

[Play online](https://sichaozhang1112.github.io/roda-rush/) · [Two-player Move List](https://sichaozhang1112.github.io/roda-rush/controls.html) · [Download the offline game](https://github.com/sichaozhang1112/roda-rush/releases/latest)

Roda Rush is a 3D capoeira fighting game. Fight the CPU, challenge a friend locally, or train solo or in split screen. Use a desktop browser that supports WebGL 2. The offline edition packs the game, models, music and textures into a single HTML file. Download it and open it in your browser.

The game starts in English. On the title screen, choose **EN** (English), **PT-BR** (Brazilian Portuguese) or **中** (Simplified Chinese). Your browser remembers your choice when local storage is available.

[![A match in an earlier version of Roda Rush](media/preview.jpg)](https://sichaozhang1112.github.io/roda-rush/)

## Controls

**Gamepads (v0.8.0)** — Connect a controller, focus the game and press a button on each pad. The browser must report a standard gamepad layout. One pad controls 1P by default. In Duo Battle and Duo Training, use two pads or a pad and the other player’s keyboard keys. Press Y / △ at fighter selection to swap sides. Disconnecting an active pad pauses play.

Use the left stick or D-pad to navigate and move. A / × confirms or kicks, B / ○ goes back or dodges, and X / □ performs a trick. Press kick and trick together for a Signature. At fighter selection, LB / RB (L1 / R1) change stages and Y / △ cycles CPU difficulty in Solo Battle. Menu / Options pauses or resumes.

Choose **Solo Battle** to fight the CPU or **Duo Battle** to face a friend locally. For practice, choose **Solo Training** or **Duo Training**. On the fighter selection screen, 1P uses A / D to browse fighters and W / S to change rows. 2P uses the arrow keys. You can also click a portrait. Press Enter to start. Rounds last 60 seconds. The first player to win two rounds takes the match. A draw adds another round.

**Battle and training** use a third-person camera that follows your fighter from behind and keeps the opponent or dummy in view. Both duo modes split the screen, with 1P on the left and 2P on the right. In Duo Battle you face each other. In Duo Training you each face your own dummy.

Click a stage thumbnail at the bottom of the selection screen or press 1–4 for a live preview. Choose 1 for the original Bahia Bay, 2 for Rio by moonlight, 3 for the morning mist at Iguaçu or 4 for Olinda’s lantern festival. The stage stays the same between rounds, on rematches and when you reset training. To change it, pause and return to fighter selection.

In **Solo Battle**, click a difficulty or press 5, 6 or 7. Your choice carries over to the next round and to rematches. All three levels use the same damage, stamina, moves and stance timing. The CPU reacts to moves you’ve already started.

| Difficulty | Time between CPU decisions | What to expect |
| --- | --- | --- |
| 5 Easy (default) | About 1–2 seconds | Spends more time in Ginga and usually plays 1–2 moves at a time, giving you time to read them |
| 6 Normal | About 0.5–1 second | Tests your range, punishes missed kicks and changes of footing, and often links 2–3 moves |
| 7 Expert | About 0.2–0.5 seconds | Varies the rhythm and sweep direction, baits you with feints and sometimes delays a counter after dodging |

The CPU’s wind-up lasts **0.8 seconds on Easy** and **0.6 seconds on Normal**, measured from the start of each attack to its first active frame. While **Loading** appears over your opponent, read the height and direction. The cue changes color and shows **Dodge now** about 0.3 seconds before the attack can hit. Expert, player-controlled attacks and Duo Battle keep their usual timing.

All 28 fighters share the basic moves. Each has their own Power, Stamina, Signature follow-up, Super and victory celebration. The roster has three rows of 10, 10 and 8. Move left or right to cycle through the fighters, or up and down to stay in the same column and skip empty slots.

| Slots | Fighters |
| --- | --- |
| 01–10 | Mascote, Suave, Vizinho, Espiã, Corujinha, Sessenta, Tchua, Cochilo, Montanha, Boiadeiro |
| 11–20 | Reverso, Luneta, Lagartixa, Foguetinho, Tapa de gata, Passarinho, Facão, Ninho, Minha Velha, Missionária |
| 21–28 | Águia, Lampião, Alma, Muralha, Manteiga, Boneca, carnaval, Piripiri |

![Roda Rush roster](media/roster.jpg)

| Action | 1P | 2P |
| --- | --- | --- |
| Approach / retreat | W / S | ↑ / ↓ |
| Sidestep left / right | A / D | ← / → |
| Dodge left / right | A+G / D+G | ←+K / →+K |
| Esquiva baixa / Esquiva para trás | W+G / S+G | ↑+K / ↓+K |
| Kick | F | J |
| Duck (Cocorinha) | G | K |
| Trick | H | L |

Movement, dodges, kicks and Supers use the same directions in every mode. From Ginga, 1P presses W to move forward, W+F for Martelo and A+G to dodge to their left. For 2P, use ↑, ↑+J and ←+K.

In battle and training, each follow-up window lasts at least **0.3 seconds (18 frames)**. You can press the next command as soon as the window opens. Longer windows keep their original duration.

Press **Tab** to pause and open the Move List, **Esc** to pause or go back, **N** to switch tracks and **M** to mute or unmute. Select your current move to see every follow-up, then click any follow-up to keep exploring. A yellow **Auto** label means the transition happens on its own. Press the listed keys to start it early. The demos link to [Capoeira Hub](https://www.capoeirahub.cn/#actions) and require an internet connection.

The Move List on the title screen and the [shared moves chart](media/controls.png) show moves available to everyone. During a match or training session, the Move List also shows fighter-specific moves for 1P in Solo Battle and Solo Training, or for both players in Duo Battle and Duo Training. The 1P and 2P markers on the left indicate which moves can lead into a Signature. The Ginga page lists each Super’s setup, final input and ways to counter it. In the [standalone Move List](https://sichaozhang1112.github.io/roda-rush/controls.html), choose the fighters you’re using or clear both selections to see only shared moves.

## Supers and celebrations

Each fighter has one Super sequence. Start in Ginga and follow the steps in the Move List. A direction on its own means you need to take a step first. If the next move uses that direction, keep holding it and add the action key. To feint, release the direction and press G or K as the kick starts. Enter the final combination within the 18-frame window. In training, watch for the green cue at the bottom of the screen. F+H and J+L still trigger Signatures.

Taking a hit, switching to another move or returning to Ginga breaks the sequence. The setup costs the usual stamina. The final input costs nothing extra. The damage cap includes any damage already dealt during the setup. Your opponent has 24 to 30 frames during startup to back away, circle or counter. Hit or miss, you can try again as soon as you return to Ginga. There’s no limit on attempts or extra cooldown.

To perform **Corujinha’s Flying Armbar** as 1P, hold W to step forward and add F to lift the knee. Release both keys, press G to feint, then press A+H as the knee pulls back. For 2P, use ↑ › ↑+J › K › →+L. The grab catches a standing opponent directly ahead within about 1.4 meters. On a miss, Corujinha rolls away alone. On a catch, Corujinha spins sideways, hangs upside down and lands on their back. The full sequence deals up to 55 damage.

**Vizinho’s Moon Chase** uses W › W+F › W+G › W+F for 1P and ↑ › ↑+J › ↑+K › ↑+J for 2P. A low step brings the wolf close to a standing opponent. Vizinho drops a shoulder, turns at the hips, flips down beside the opponent and throws them overhead. The remaining damage lands when the opponent hits the ground, for up to 47 damage including the opening Martelo. Back away, circle out of the wolf’s path or duck low during startup to make the grab miss.

**Lagartixa’s Low Windmill** uses D › W+H › H › F for 1P and ← › ↑+L › L › J for 2P. Chain Negativa into Rolê, then switch hands, lift the hips and spread the legs for two full spins. Both kicks sweep in the same direction at mid height. Each spin takes about 0.93 seconds. The first deals 16 damage and the second deals 32. Dodge right with D+G as 1P or left with ←+K as 2P, or back away between spins.

The winner of each round performs a unique 2.4-second celebration after a knockout or a win on time. Drawn rounds end without a celebration.

## Power, Stamina and Signatures

Every fighter starts with 100 health. Power levels 1 through 5 scale clean hits to 88%, 94%, 100%, 106% and 112% of base damage, rounded to the nearest whole point. Power has no effect on grazing hits. Stamina levels 1 through 5 give you a maximum of 60, 70, 80, 90 or 100 points.

Openers, feints, footwork and basic defense are free. Each regular follow-up costs 10 stamina. When you run low, you can still defend, stay low or return to Ginga for a fresh opener. Half a second after you return to Ginga, you start recovering 15 points per second, even while moving. The rhythm of Ginga speeds up a little as you advance and slows as you retreat.

Once you meet the condition shown on the fighter selection screen, press F+H together for 1P or J+L for 2P. For Suave, also hold A or D (← or → for 2P) to choose a side for the dodge. A Signature costs 20 stamina in total, including the follow-up. You can use it once before returning to Ginga. Signatures change where you land, your timing or your attack range. Opponents can still dodge them. Power values and timing are game-specific tuning choices.

## Reading attacks and countering

Your fighter keeps the rhythm of Ginga whether moving or standing still. Step in and out and circle to test your range. Watch for the opening indicator that briefly appears above your opponent’s head as they bring their feet together and switch their guard. Start a kick then to deal full damage on contact. You can also bait a miss and attack while they pull their leg back. Kicking into a settled guard deals only a grazing hit, about a quarter of the usual damage.

Watch the height and arrow above the attacker’s head. When the bar fills, the kick can hit. The arrow tells you which direction to press. A dot (•) means duck without pressing a direction. Against a mid-height sweep, 1P uses A+G to dodge left or D+G to dodge right. For 2P, use ←+K or →+K. Matches show attack height, dodge direction and openings. Training also shows the keys and available follow-ups automatically. Range and attack width still count. Stepping out of reach early avoids damage without triggering a dodge counter.

| Attack and defense cue | 1P | 2P |
| --- | --- | --- |
| High ↑ / ↓ | W+G / S+G | ↑+K / ↓+K |
| Mid ← / → | A+G / D+G | ←+K / →+K |
| Mid (Cocorinha) • | G | K |
| Low (Negativa) ↑ / ↓ | W+H / S+H | ↑+L / ↓+L |

### Defensive counters

All 28 fighters share these options. Enter a stance in the left column, let your weight settle, then pick a follow-up. Each input column lists the keys for 1P / 2P. Arrows after each move show the defense input for 1P / 2P. For example, Martelo mid ←/→ means 1P dodges with A+G and 2P with →+K. A dot (•) means Cocorinha. You can enter a defensive stance at any time. To speed up a counter, dodge an incoming kick and respond quickly. Damage stays the same. You can also shift your weight, wait for the opponent to approach and attack at normal speed.

| Stance | F / J | W+F / ↑+J | S+F / ↓+J | A+F / →+J | D+F / ←+J | D+H / ←+L | H / L |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cocorinha | Meia Lua de Frente high ↑/↓ | Martelo mid ←/→ | Queixada high ↑/↓ | — | Meia Lua de Compasso high ↓/↑ | Rasteira low ↑/↓ | Macaco mid • |
| Esquiva lateral | Meia Lua de Frente high ↑/↓ | Martelo mid ←/→ | Queixada high ↑/↓ | Armada high ↑/↓ | Meia Lua de Compasso high ↓/↑ | — | Aú Batido mid • |
| Esquiva para trás | Meia Lua de Frente high ↑/↓ | Martelo mid ←/→ | Queixada high ↑/↓ | Armada high ↑/↓ | Meia Lua de Compasso high ↓/↑ | — | Aú de Costas mid →/← |
| Esquiva baixa | Meia Lua Presa mid ←/→ | Martelo mid ←/→ | — | Armada high ↑/↓ | Meia Lua de Compasso high ↓/↑ | Rasteira low ↑/↓ | Bananeira mid • |
| Negativa | Rasteira low ↑/↓ | Pisão de Chão mid • | Queixada de Chão mid →/← | — | Meia Lua de Compasso high ↓/↑ | — | Rolê |
| Rolê | Rasteira low ↑/↓ | Martelo Passando mid →/← | Rasteira de Costas low ↓/↑ | Armada high ↑/↓ | Meia Lua de Compasso high ↓/↑ | — | Aú mid • |
| Queda de Rins | Chute de Chão mid • | — | — | Escorpião high ↓/↑ | Corta Capim low ↑/↓ | — | Ponte |

A dash (—) means there’s no extra follow-up for that direction. In Negativa, release the direction before pressing Kick to sweep. Press G / K in Negativa to enter Queda de Rins (QDR), or in Rolê or QDR to duck into Cocorinha. Press Tab for all stance transitions and fighter-specific sequences. If you’ve completed a Super setup, the Super takes priority over a counter with the same input only during the final 18 frames. After that window closes, you can still use the counters above.

### Changing moves during a wind-up or feint

Before a regular attack reaches its first active frame, you can switch directly to another attack, dodge or trick. When standing, use the Ginga inputs. If the attack started from Negativa, Rolê or QDR, use the follow-ups for that stance. Once the attack becomes active, follow its recovery options even if it misses. For an Aú, the first kick sets the cutoff. Once a Super starts, it can’t be canceled.

For example, 1P can start a Martelo with W+F, then press S+G during the wind-up to switch directly to Esquiva para trás. Or release the direction and press G to feint, then A+F for Armada, H for Aú or G for Cocorinha. For 2P, use ↑+J for Martelo, ↓+K for Esquiva para trás, K to feint, →+J for Armada, L for Aú or K for Cocorinha.

Changing a move replaces an attack before it becomes active. A follow-up continues a move you’ve already performed. Switching breaks the current Super sequence unless it calls for that feint. Changing an opener is free. Switching one regular follow-up kick for another costs 10 stamina in total. Switching to defense or a feint refunds that cost, and attacking again after a feint costs stamina again. The 20 points spent on a Signature are never refunded.

## Chaining moves

Your current stance determines your next options. There’s no limit on the length of a sequence. Enter the next move as your weight settles. You can keep going after a miss, a graze or a dodge with no incoming attack. In a match, you can queue one move at a time. Taking a hit interrupts your move.

In training, the bottom panel shows every available input and its resulting move. The list updates with your stance, stamina and whether the last move landed. For example, after Meia Lua de Frente, press F for Meia Lua Presa or H for QDR. When an opponent starts a kick, a yellow highlight points to the matching dodge if your stance allows it. Press Tab to pause and check follow-ups from other moves.

Cocorinha, Esquiva lateral, Esquiva baixa, Esquiva para trás, Negativa, Rolê and QDR each hold for 2 seconds once your weight settles. You can release the keys. In training, a bar shows how much time remains. In every mode you can keep moving at the usual rhythm or wait until the last moment.

While holding a stance, press a direction to shift your weight and release it to return to center. Use A / D or ← / → to lean left or right, and W / S or ↑ / ↓ to lean forward or back. Leaning changes the distance and angle between your upper body and an incoming kick. Your feet stay planted and low sweeps can still catch them. Double-tap the same direction to return to Ginga early and move again. With no input, your fighter recovers naturally.

During a hold, the opponent keeps moving and the round clock keeps running. A hold doesn’t extend dodge protection, the quick counter window, Signature eligibility or the 18-frame final input for a Super. An active dummy keeps attacking too.

The game tracks move sequences and consecutive hits separately. Landing a kick or dodging one lets you follow up sooner. A miss makes you wait an extra beat. You can still chain moves after three consecutive hits, but the next kick starts at normal speed to give your opponent time to dodge, circle away or counter.

- For directional kicks, use the same inputs as in Ginga. The outcome depends on the current stance. Check that stance in the Move List. For example, Trick leads from QDR to Ponte and from Negativa to Rolê.
- To feint any of the six basic kicks, release the direction and press G or K as the leg starts to rise. Pulling the leg back offers no dodge protection.
- For Parafuso, 1P presses D, then quickly switches to W and presses F. For 2P, switch from ← to ↑ and press J. Enter the second command within 0.3 seconds.
- After dodging a high or mid kick, press H (L for 2P) to counter. After ducking a kick at close range with Cocorinha, 1P can use H → G → H to chain Macaco, QDR and Ponte.
- H → G takes you from Aú to Queda de Rins (QDR). From there, G leads to Cocorinha, W+G to Esquiva baixa and S+H or W+H to Negativa. Press G in Negativa to return to QDR. You can’t go straight from QDR into a standing kick.
- In QDR, press H for Ponte, the bridge or “spider.” Release the keys to roll automatically into Leão, facing the ground on both hands and feet, then turn out through Rolê. You can also switch from Leão to Negativa. From Rolê, use A+F for Armada, D+F for Meia Lua de Compasso, H for Aú or G for Cocorinha.
- Once your hand is planted in Negativa, press H for Rolê or F for a Rasteira sweep. You can still turn out with H after the sweep. For a direct Rasteira, use D+H. For 2P, use J, K and L in place of F, G and H. Side dodges follow your own left and right. Some kicks and tricks use mirrored directions. For example, 2P starts Rasteira with ←+L.

## Training

Choose one fighter for Solo Training. In Duo Training, both players share a stage theme. Each player picks a fighter and faces a separate dummy on their half of the screen. Movement, attacks and scoring are independent. There’s no countdown or knockout. The top panel tracks each player’s last hit damage, most recent combo damage and highest hit count.

| Action | 1P left or solo | 2P right |
| --- | --- | --- |
| Move and attack | WASD, F / G / H | Arrow keys, J / K / L |
| Next sequence | Q | P |
| Previous sequence | Shift+Q | Shift+P |
| Switch between stationary and active dummies | T | I |
| Reset your side | R | O |

Switching dummies restarts training on your side. In free training, resetting keeps your current dummy type. You can also use the buttons below your scores. Tab opens the Move List and Esc pauses the game. Either key stops play on both sides. The pause menu lets you reset both sides together or pick new fighters.

- **Stationary dummy.** The dummy stays in place and springs back after a hit. You can queue an entire combo as the first move starts, before the frame advances. Once the wind-up begins, use the training prompts to change moves. Try landing A+F, then F, then A+F for three hits and 32 total damage.
- **Active dummy.** The dummy closes in and cycles through Meia Lua de Compasso, Meia Lua de Frente, Martelo, Aú and Rasteira using the same hit detection as a match. Each attack has a **1-second wind-up**, including in the Defense and counters sequences. The first kick is high, with a ↓ cue for 1P and ↑ for 2P. For 1P, use S+G for Esquiva para trás, then H for Aú de Costas. For 2P, use ↑+K for Esquiva baixa, then L for Bananeira.

### Sequence training

The dropdown has six groups with 19 shared sequences and one Super for your fighter. Press Q (1P) or P (2P) to cycle forward. Hold Shift with the same key to cycle backward. Both directions wrap around. Press R (1P) or O (2P) to reset your side and return to free training with a stationary dummy. Each player chooses, scores and retries independently. A clear or mistake restarts the sequence automatically.

**The first four groups use a stationary dummy.** Perform the moves in order. Hits are optional. Read left and right from your own camera. Try Left then right before Four-way dodge.

| Group | Sequence | Moves in order |
| --- | --- | --- |
| Dodges | Left then right | Dodge left → Dodge right |
|  | In and out | Esquiva baixa → Esquiva para trás |
|  | Duck to Negativa | Cocorinha → Negativa → Esquiva baixa |
|  | Four-way dodge | Dodge right → Esquiva para trás → Dodge left → Esquiva baixa |
| Kick combinations | Frente to Armada | Meia Lua de Frente → Armada |
|  | Queixada to Compasso | Queixada → Meia Lua Presa → Meia Lua de Compasso |
|  | Triple kick | Armada → Meia Lua de Frente → Armada |
|  | Martelo to sweep | Martelo → Meia Lua de Compasso → Rasteira |
| Ground moves and flips | Aú to Rolê | Aú → Rolê |
|  | Dodge counter | Esquiva lateral → Aú Batido |
|  | Ground flow | Negativa → Rolê → Martelo Passando |
|  | Handstand sweep | Esquiva baixa → Bananeira → Rolê → Rasteira |
| Feints | Feint to Martelo | Meia Lua de Frente → Feint → Martelo |
|  | Feint counter | Martelo → Feint → Esquiva para trás → Aú de Costas |

To practice Feint counter as 1P, press W+F, release W, tap and release G, then press S+G and finish with H. For 2P, press ↑+J, release ↑, tap and release K, then press ↓+K and finish with L.

The **Defense and counters** group includes five attacks. Pick one to practice against the active dummy. Read the attack during **Loading**. When **Dodge now** appears above the dummy, follow the **Press now** prompt below. Once you dodge the incoming attack, release the direction key and press the next key. The counter must land to clear the sequence.

| Incoming attack | 1P defense → counter | 2P defense → counter |
| --- | --- | --- |
| Meia Lua de Compasso | S+G → H | ↑+K → L |
| Meia Lua de Frente | W+G → H | ↓+K → L |
| Martelo | A+G → H | →+K → L |
| Aú | G → H | K → L |
| Rasteira | W+H → F | ↓+L → J |

**Fighter super** uses a stationary dummy. Follow your fighter’s sequence and enter the final command within 18 frames (0.3 seconds) of the green cue. Launching the Super counts even if it misses.

The groups draw on the lesson order at [Capoeira Bay Area](https://www.capoeirabayarea.com/instructional-videos) and the breakdown of Mestre Bimba’s partner sequences at [Capoeira Fundo da Mata](https://capoeiraknoxville.org/sequencias-de-mestre-bimba/). The exercises adapt these ideas to the game’s moves and hit detection.

![Earlier version · Three kicks in training](media/training.jpg)

## Motion and implementation

This [10-second silent clip](media/preview.mp4) from an earlier version shows circling and chained moves. Three.js renders the game in real time. Fighters move on two axes across a circular stage, and the camera rotates to follow the line between them. Each attack locks its direction at startup. The simulation checks distance, attack width, active frames and dodge windows 60 times per second. Hit detection approximates contact for gameplay. Damage, timing and controls are specific to this game.

[Ginga](https://www.capoeirahub.cn/#action/ginga) follows the 70-frame loop and weight shifts of the site’s 3D demo, keeping the footwork going during movement. The game uses 29 motion clips from Capoeira Hub’s public 3D skeleton tracks. [Negativa and Rolê](https://www.capoeirahub.cn/#action/negative-role) come from a single recording, joined as the supporting hand changes. [Rasteira](https://www.capoeirahub.cn/#action/rasteira) keeps the original sweep close to the floor. Leão is animated procedurally from Ponte and Rolê, pivoting on the hand and foot on the same side. [import-moves.js](scripts/import-moves.js) records the source IDs, orientation corrections and frame selections. Each clip uses the positions of both shoulders, elbows, wrists, hips, knees, ankles and toes, adjusted to the fighter’s proportions and the game’s contact frames. The game adds animations for knockdowns, hits and victories.

| New move | Hub 3D reference and frames | In-game adaptation |
| --- | --- | --- |
| Pisão de Chão | [213 · Negativa + Pisão de Chão](https://www.capoeirahub.cn/#action/negativa-pisao-de-chao) 29–74 | Keeps the pushing kick at mid height and anchors the supporting hand and foot |
| Queixada de Chão | [211 · Queixada de Chão + Meio Rolê](https://www.capoeirahub.cn/#action/queixada-de-chao-meio-role) 56–80 | Mirrors the sweep and adjusts hand placement and height |
| Martelo Passando | [194 · Martelo Passando](https://www.capoeirahub.cn/#action/martelo-passando) 23–59 | Rises from Rolê into the step and knee lift |
| Rasteira de Costas | [214 · Rasteira de Costas](https://www.capoeirahub.cn/#action/rasteira-de-costas) 40–71 | Mirrors the low sweep to the left |
| Chute de Chão | [209 · Benção de Chão + Meio Rolê](https://www.capoeirahub.cn/#action/bencao-de-chao-meio-role) 20–49 | Combines the knee extension of the ground-level front kick with the elbow support of [26 · Queda de Rins](https://www.capoeirahub.cn/#action/queda-de-rins) for a side kick |
| Corta Capim | [47 · Corta Capim](https://www.capoeirahub.cn/#action/corta-capim) 19–40 | Keeps the low arc and uses elbow support |
| Escorpião | [216 · Escorpião](https://www.capoeirahub.cn/#action/escorpiao) 45–73 | Hooks the leg high from elbow support, then returns to a low stance |

## Building and releasing

From this directory, run `npm ci` to install dependencies, `npm test` to run the tests and `npm run build` to generate `docs/index.html` and `docs/controls.html`. The main checkout also updates `roda-rush.html` in the parent directory. In a linked Git worktree, the build writes only to `docs/`. Open the self-contained `docs/index.html` to play offline.

The `src/` directory contains game code and page templates, `assets/` holds motion data, images and music, `tests/` contains the tests, `scripts/` holds the build and motion import tools, and `media/` contains screenshots and the preview video. The build uses the adapted [moves.json](assets/motion/moves.json) and needs no network access or prototype footage. To adapt the skeleton data again, put the numbered files from `https://www.capoeirahub.cn/assets/skeleton/{id}.json` in one directory and run `node scripts/import-moves.js path/to/directory`.

The first release was `v0.0.1`. The build reads the `a.b.c` version from `package.json` and displays it in the game title and main menu. For each batch of changes, increment the highest applicable component once and reset everything to its right to zero.

| Change | Version rule | npm argument |
| --- | --- | --- |
| Major overhaul | Increment a | major |
| New feature | Increment b | minor |
| Change to an existing feature | Increment c | patch |

The move from `v0.0.9` to `v0.1.0` added stance holds, weight shifts, live follow-up prompts and three CPU difficulties. `v0.1.1` revised the follow-up prompts using `npm version patch --no-git-tag-version`. `v0.2.0` added split-screen training and hid key prompts during matches. `v0.3.0` added directional counters from seven stances, ground kicks and move changes during wind-up. It used `npm version minor --no-git-tag-version` to update the version and lockfile together. `v0.4.0` adds a language selector on the title screen and makes the game and README available in English, Simplified Chinese and Brazilian Portuguese. `v0.5.0` added third-person battle cameras and split-screen Duo Battle. `v0.5.1` aligns movement and weight shifts with each player’s camera in battle. `v0.5.2` adds third-person cameras to both training modes, unifies directional inputs across battle and training, and shows defenders which direction to press. `v0.6.0` adds five basic sequences and your fighter’s Super to Solo and Duo Training. `v0.6.1` added slow motion and key release cues to Feint counter. `v0.6.2` removes that slowdown and gives players at least 0.3 seconds for each follow-up in battle and training. `v0.7.0` organizes training into six groups and adds nine stationary drills and five counters that must land.

`v0.7.1` corrected the dodge direction for Martelo. `v0.7.2` lengthens the wind-up for the active dummy and for Easy and Normal CPU attacks, with a color change to cue the dodge.

After testing, rebuild and commit the source and `docs/` together on `main`. GitHub Pages publishes from `/docs` on `main`. Create a GitHub Release with the matching `vX.Y.Z` tag and attach the offline HTML from that build.

## Art and sound

The [gameplay screenshot](media/preview.jpg) was captured directly in Chrome while offline. The [title logo](assets/images/logo.svg) uses SVG paths. Stages combine WebP backgrounds with a round arena rendered in real time. [Moonlit Rio](assets/images/rio.webp) has a wave-patterned mosaic, [misty Iguaçu](assets/images/iguacu.webp) has a wooden platform with a leaf motif, and [Olinda’s lantern festival](assets/images/olinda.webp) has sun-patterned tiles.

Each of the four stages has five musicians playing three berimbaus, a pandeiro and an atabaque. Sixteen spectators clap, raise their fists and cheer for hits and dodges. [Crowd cheers](assets/audio/cheer.wav) follow the pause and mute controls. The original ImageGen prompts for the face-off and bay artwork appear below.

### [Face-off](assets/images/faceoff.webp)

Use case: stylized-concept. Ultra wide 16:9 horizontal full-bleed key art illustration for an ORIGINAL premium Brazilian capoeira arcade fighting game. Absolutely NO words, NO typography, NO logo, NO interface, no frame. Dynamic low-angle medium closeup face-off, TWO original adult anthropomorphic big-cat capoeira fighters glaring into each other's eyes from opposite left and right edges, showing muscular shoulders and upper torsos and raised guarding hands, powerful lean angled profiles. Their expressive snarling heads are large. Leave a wide empty vertical gap of glowing bright warm yellow sunset sky down the center 36 percent for a logo that will be added later, with NO marks in the middle. LEFT third only: a fierce black panther man, very dark indigo-black fur and feline muzzle, prominent pointed cat ears, glowing golden yellow eyes, long flowing vivid turquoise cloth headband with ribbons, turquoise sleeveless sports tank top with bright gold piping, wrapped teal forearms. He faces RIGHT. RIGHT third only: an orange Bengal tiger man, graphical black tiger stripes, small round feline ears, white cheeks and white chin, bright amber eyes, no headband, open bright vermillion-red sleeveless martial arts vest with gold piping, red forearm wraps. He faces LEFT. Both bare fur paws, powerful capoeira guards, shoulders forward. Breathtaking high-end Japanese 1990s arcade fighter promotional poster illustration with contemporary graphic street art, bold black dry brush ink contour, aggressive sharp angular edges, expressive beautiful hand-drawn anime cel shading, streaking aqua paint spray and splashes on left and hot red on right, accent screenprint halftone textures. Golden sunlight rim light. Tiny distant hazy silhouettes of palms and colorful Brazilian seaside city down low, tropical coral and golden sky, radiating speed lines at edges. Extreme visual punch, tightly art directed. NO human characters, NO writing or symbols at all. Landscape.

### [Bahia Bay](assets/images/bahia.webp)

Use case: stylized-concept. 16:9 very wide cinematic full bleed hand-painted BACKGROUND PLATE of a tropical Brazilian coastal arcade game stage. Unobstructed view across the sparkling bay of Salvador Bahia from an elevated hill, seen straight ahead at the distant horizon. Rich golden late afternoon sunrise, luminous yellow sun exactly centered horizontally just above the sea, soft peach and pink layered clouds in a turquoise blue sky overhead, golden sun path across turquoise water, some tiny white fishing boats. A luscious panorama, the sky takes up the upper 53%, distant water and receding atmospheric green coastal headlands in the center. Lush palm fronds, a few wires with strings of tiny triangular multicoloured festival bunting, Portuguese colonial facades in sunny faded colorful blues and yellows with terracotta roofs framing the very FAR LEFT and FAR RIGHT edges only, with small distant historic churches and houses along the sloped coast. Across the bottom quarter, layers of receding town rooftops in shadow, cobalt blue and warm purple. Leave the middle 60 percent beautifully open airy luminous with water and sky. No arena or pavement, no pavement or ground plane, no close foreground, no people, no characters, just the scenic view. No text, no logo. Lavish 1990s Japanese fighting game stage art, high-end 2D anime feature film environment painting, confident graphic outline, exquisite detail in architectural forms, distinct painterly shapes of light, cel shading, soft atmospheric haze, vibrant and sunlit. Clear readability, perfected composition. NOT photo, NOT pixel art.

### Music

Both tracks are original 32-second instrumental loops created with Sound. The playing style draws on [Capoeira Hub’s rhythms page](https://www.capoeirahub.cn/#rhythms). Training defaults to [Volta do Sol](assets/audio/volta.mp3) and matches default to [Maré Alta](assets/audio/mare.mp3). Press N or click the track name in the top-right corner of the menu to switch. A manual choice overrides the defaults for the rest of the session.

Web Audio synthesizes hit and kick sounds in real time. The HTML includes the licenses for Three.js and the Anton font.
