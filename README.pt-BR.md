# Roda Rush

[English](README.md) · [简体中文](README.zh-CN.md) · **Português (Brasil)**

[Jogar agora](https://sichaozhang1112.github.io/roda-rush/) · [Lista de golpes para dois jogadores](https://sichaozhang1112.github.io/roda-rush/controls.html) · [Baixar a versão offline](https://github.com/sichaozhang1112/roda-rush/releases/latest)

Roda Rush é um jogo de luta de capoeira em 3D. Enfrente a CPU ou outra pessoa no mesmo computador, treine sozinho ou divida a tela com alguém para treinar em dupla. Use um navegador de computador com suporte a WebGL 2. A versão offline reúne o jogo, os modelos, as músicas e as texturas em um único arquivo HTML. É só baixar e abrir.

Na primeira vez, o jogo abre em inglês. Na tela inicial, escolha **EN** (inglês), **PT-BR** (português do Brasil) ou **中** (chinês simplificado). Se o navegador permitir o armazenamento local, o jogo vai lembrar sua escolha.

[![Uma partida de uma versão anterior de Roda Rush](media/preview.jpg)](https://sichaozhang1112.github.io/roda-rush/)

## Controles

**Controles de jogo (v0.8.0)** — Conecte os controles, clique no jogo e pressione um botão em cada controle. O navegador precisa reconhecer o mapeamento padrão. Um controle comanda 1P por padrão. Na Luta em dupla e no Treino em dupla, use dois controles ou um controle e as teclas do outro jogador. Pressione Y / △ na seleção de personagens para trocar de lado. Se um controle em uso desconectar, o jogo pausa.

Use o analógico esquerdo ou o direcional para navegar e se mover. A / × confirma ou chuta, B / ○ volta ou esquiva e X / □ faz um truque. Pressione chute e truque juntos para usar o golpe especial do personagem. Na seleção, LB / RB (L1 / R1) mudam o cenário e Y / △ muda a dificuldade na Luta solo. Menu / Options pausa ou retoma o jogo.

No menu principal, escolha **Luta solo** para enfrentar a CPU ou **Luta em dupla** para enfrentar outro jogador no mesmo computador. Para praticar, escolha **Treino solo** ou **Treino em dupla**. Na seleção de personagens, 1P usa A / D para percorrer a fileira e W / S para mudar de fileira. 2P usa as setas. Também dá para clicar nos retratos. Pressione Enter para começar. Cada rodada dura 60 segundos. Quem ganhar duas rodadas vence a partida. Em caso de empate, há uma rodada extra.

**Nas lutas e nos treinos**, a câmera em terceira pessoa acompanha seu personagem por trás e mantém o adversário ou o boneco à vista. Nos dois modos em dupla, a tela se divide ao meio, com 1P à esquerda e 2P à direita. Na Luta em dupla, vocês se enfrentam. No Treino em dupla, cada um enfrenta o próprio boneco.

Para escolher o cenário e ver a prévia na hora, clique nas miniaturas na parte de baixo da tela de seleção ou pressione as teclas de 1 a 4. As opções são **1 Baía da Bahia** (cenário original), **2 Luar no Rio**, **3 Névoa em Iguaçu** e **4 Luzes de Olinda**. O cenário se mantém de uma rodada para outra, nas revanches e ao reiniciar o treino. Para trocar, pause o jogo e escolha **Trocar lutadores**.

No modo **Luta solo**, clique na dificuldade ou pressione 5, 6 ou 7. O nível escolhido vale também para as próximas rodadas e as revanches. As regras de dano, fôlego, movimentos e duração das posturas são iguais nos três níveis. A CPU reage aos movimentos que você já fez.

| Dificuldade | Intervalo entre decisões da CPU | Ritmo da luta |
| --- | --- | --- |
| 5 Fácil (padrão) | Cerca de 1–2 s | Passa mais tempo na Ginga e costuma fazer 1–2 movimentos por vez, dando tempo para você ler os golpes |
| 6 Normal | Cerca de 0,5–1 s | Testa a distância, aproveita as brechas quando você chuta no vazio ou troca de pé e costuma emendar 2–3 movimentos |
| 7 Expert | Cerca de 0,2–0,5 s | Varia o ritmo e a direção dos golpes, usa fintas para provocar uma reação e pode esperar para contra-atacar depois de uma esquiva |

A preparação de cada golpe da CPU dura **0,8 s no Fácil** e **0,6 s no Normal**, do início do movimento até o primeiro quadro em que o golpe pode acertar. Enquanto aparece **Preparando** acima da cabeça do adversário, observe a altura e a direção. Cerca de 0,3 s antes do impacto, o aviso muda de cor e mostra **Esquive já**. O nível Expert, os golpes dos jogadores e a Luta em dupla mantêm o ritmo habitual.

Os 28 personagens compartilham os movimentos básicos. Cada um tem seus próprios atributos de Força e Fôlego, uma sequência para o Golpe único, um Super e uma comemoração de vitória. A tela de seleção tem três fileiras de 10, 10 e 8 personagens. Esquerda e direita percorrem os personagens em ordem. Para cima e para baixo mudam de fileira na mesma coluna, pulando os espaços vazios.

| Número | Personagens |
| --- | --- |
| 01–10 | Mascote, Suave, Vizinho, Espiã, Corujinha, Sessenta, Tchua, Cochilo, Montanha, Boiadeiro |
| 11–20 | Reverso, Luneta, Lagartixa, Foguetinho, Tapa de gata, Passarinho, Facão, Ninho, Minha Velha, Missionária |
| 21–28 | Águia, Lampião, Alma, Muralha, Manteiga, Boneca, carnaval, Piripiri |

![Personagens de Roda Rush](media/roster.jpg)

| Ação | 1P | 2P |
| --- | --- | --- |
| Avançar / recuar | W / S | ↑ / ↓ |
| Dar um passo à esquerda / direita | A / D | ← / → |
| Esquiva lateral à esquerda / direita | A+G / D+G | ←+K / →+K |
| Esquiva baixa / Esquiva para trás | W+G / S+G | ↑+K / ↓+K |
| Chute | F | J |
| Cocorinha | G | K |
| Acrobacia | H | L |

Os passos, as esquivas, os chutes e os Supers usam as mesmas direções em todos os modos. Na Ginga, 1P usa W para avançar, W+F para o Martelo e A+G para se esquivar à esquerda. Com 2P, use ↑, ↑+J e ←+K.

Na luta e no treino, você tem pelo menos **0,3 s (18 quadros)** para executar cada comando da sequência. Pode apertar as teclas assim que a janela abrir. As janelas mais longas mantêm a duração original.

Pressione Tab para pausar e abrir a Lista de golpes, Esc para pausar ou voltar, N para trocar de música e M para ligar ou desligar o som. Selecione o movimento atual para ver todas as opções de sequência. Clique em um dos próximos movimentos para continuar explorando. A marca amarela **Auto** indica que o personagem faz o próximo movimento sozinho. Para antecipá-lo, pressione as teclas indicadas. As demonstrações da lista abrem no [Capoeira Hub](https://www.capoeirahub.cn/#actions) e precisam de conexão com a internet.

A lista do menu principal e o [quadro de movimentos básicos](media/controls.png) mostram apenas os movimentos comuns a todos os personagens. Ao abrir a lista na Luta solo ou no Treino solo, você vê também os golpes exclusivos de 1P. Na Luta em dupla e no Treino em dupla, aparecem os dos dois personagens escolhidos. Os marcadores 1P e 2P à esquerda indicam de quais movimentos cada jogador pode partir para executar o Golpe único. Na seção de Supers da Ginga, veja as posturas, as teclas do último tempo e as formas de defesa. Na [lista de golpes avulsa](https://sichaozhang1112.github.io/roda-rush/controls.html), selecione os personagens em uso ou limpe a seleção para ver só os movimentos comuns.

## Supers e comemorações

Cada personagem tem uma sequência para ativar seu Super. Comece na Ginga e siga os passos e movimentos da Lista de golpes. Quando uma direção aparecer sozinha, dê um passo antes do próximo comando. Se a direção se repetir, mantenha a tecla pressionada e acrescente a tecla de ação. Para fazer uma finta, solte a direção e pressione G ou K assim que a perna começar a subir. Execute a última combinação de teclas dentro da janela de 18 quadros. No treino, o aviso verde **Final** na parte de baixo da tela indica esse último tempo. F+H e J+L continuam reservados ao Golpe único.

Levar um golpe, sair da sequência ou voltar à Ginga interrompe a tentativa. Os movimentos preparatórios gastam fôlego normalmente. O último comando não tem custo adicional. O limite de dano da sequência inclui os golpes que já acertaram o adversário. Durante os 24 a 30 quadros de preparação do Super, o adversário pode recuar, circular ou contra-atacar. Mesmo se o Super errar, você pode tentar de novo assim que voltar à Ginga. Não há limite de tentativas nem tempo de espera extra.

Para executar a **Chave de braço voadora** da Corujinha, 1P avança com W. Mantém W pressionado e aperta F para levantar o joelho, solta as duas teclas, aperta G para fingir o chute e pressiona A+H ao recolher o joelho. Para 2P, a sequência é ↑ › ↑+J › K › →+L. A Corujinha só agarra quem estiver de pé, bem à frente e a até cerca de 1,4 m de distância. Se errar, rola sozinha no chão. Se acertar, gira de lado, fica de cabeça para baixo e cai de costas. A sequência inteira causa até 55 pontos de dano.

Para usar **Caça à Lua** do Vizinho, faça W › W+F › W+G › W+F (2P usa ↑ › ↑+J › ↑+K › ↑+J). O lobo avança abaixado e se aproxima do adversário de pé. Ele abaixa o ombro, gira o quadril, dá uma volta pela lateral do adversário até ficar rente ao chão e o projeta por cima da cabeça. O restante do dano só conta quando o adversário cai. Com o Martelo inicial, a sequência chega a 47 pontos. Para escapar da pegada, recue, saia da frente do lobo pela lateral ou abaixe o corpo durante a preparação.

Para usar **Moinho rasteiro** da Lagartixa, faça D › W+H › H › F (2P usa ← › ↑+L › L › J). Da Negativa, passe ao Rolê. A Lagartixa troca a mão de apoio, levanta o quadril, abre as pernas e dá duas voltas completas. Os dois chutes são médios e vão na mesma direção. Cada volta dura cerca de 0,93 s. A primeira causa 16 pontos de dano e a segunda, 32. Para escapar, esquive-se para a direita com D+G (1P) ou para a esquerda com ←+K (2P), ou recue entre as voltas.

No fim de cada rodada, quem vence por nocaute ou por tempo faz uma comemoração exclusiva de 2,4 segundos. Em caso de empate, não há comemoração.

## Força, Fôlego e Golpe único

Todos começam com 100 pontos de vida. Os níveis de Força de 1 a 5 multiplicam o dano de um acerto em cheio por 88%, 94%, 100%, 106% e 112%, respectivamente. O resultado é arredondado para o inteiro mais próximo. A Força não afeta o dano de raspão. Os níveis de Fôlego de 1 a 5 permitem acumular 60, 70, 80, 90 e 100 pontos, respectivamente.

O primeiro golpe, as fintas, os passos e as defesas básicas não gastam fôlego. Cada ataque comum em sequência custa 10 pontos. Mesmo sem fôlego suficiente, você pode se defender, ficar numa postura baixa ou voltar à Ginga para iniciar outro ataque. Meio segundo depois da volta à Ginga, você começa a recuperar 15 pontos por segundo, mesmo em movimento. O ritmo da Ginga acelera um pouco quando você avança e desacelera quando recua.

Quando cumprir a condição indicada na tela de seleção, pressione F+H ao mesmo tempo com 1P ou J+L com 2P. Com Suave, segure também A ou D (← ou → para 2P) para escolher o lado da esquiva. O Golpe único custa 20 pontos. Os 10 pontos de um ataque comum em sequência não são cobrados à parte. Você pode usá-lo uma vez antes de voltar à Ginga. Ele muda o ponto de chegada, o ritmo ou o alcance do ataque. O adversário ainda pode se esquivar. Os valores de força e as janelas de execução foram definidos para os testes de jogo.

## Como ler os golpes e contra-atacar

Parado ou em movimento, o personagem mantém a Ginga. Avance, recue e circule para testar a distância. Quando o adversário junta os pés e troca de mão para proteger o rosto, o aviso **BRECHA** aparece por um instante acima da cabeça dele. Comece o chute nessa brecha para causar dano total se acertar. Outra opção é induzir o adversário a chutar no vazio e atacar enquanto ele recolhe a perna. Se atacar quando ele estiver firme na guarda, você só vai acertar de raspão e causar cerca de um quarto do dano.

Quando o adversário levantar a perna, observe a altura e a seta acima da cabeça dele. Assim que a barra encher, o chute poderá atingir você. A seta indica a direção a pressionar. O ponto (•) indica uma Cocorinha sem tecla de direção. Contra um chute médio lateral, 1P usa A+G para se esquivar à esquerda ou D+G para a direita. Com 2P, use ←+K ou →+K. Nos modos Luta solo e Luta em dupla, aparecem a altura, a direção da esquiva e o aviso de brecha. Só o treino mostra automaticamente as teclas e as opções de sequência. A distância e a largura do golpe também contam. Sair do alcance a tempo evita o dano, mas não ativa o contra-ataque rápido da esquiva.

| Ataque e indicação de defesa | 1P | 2P |
| --- | --- | --- |
| Alto ↑ / ↓ | W+G / S+G | ↑+K / ↓+K |
| Médio ← / → | A+G / D+G | ←+K / →+K |
| Médio (Cocorinha) • | G | K |
| Baixo (Negativa) ↑ / ↓ | W+H / S+H | ↑+L / ↓+L |

### Contra-ataques a partir da defesa

A tabela vale para os 28 personagens. Entre na postura da primeira coluna, firme o apoio e escolha um movimento. Os comandos estão na ordem 1P / 2P. Os parênteses indicam a altura do golpe e as direções de defesa na ordem 1P / 2P. Por exemplo, contra o Martelo (médio ←/→), 1P usa A+G e 2P usa →+K. O ponto (•) indica uma Cocorinha. Você pode entrar numa postura defensiva a qualquer momento. Para o contra-ataque sair mais rápido, é preciso esquivar-se de um golpe e reagir a tempo. O dano continua igual. Também dá para deslocar o peso, esperar o adversário se aproximar e atacar na velocidade normal.

| Postura atual | F / J | W+F / ↑+J | S+F / ↓+J | A+F / →+J | D+F / ←+J | D+H / ←+L | H / L |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cocorinha | Meia Lua de Frente (alto ↑/↓) | Martelo (médio ←/→) | Queixada (alto ↑/↓) | — | Meia Lua de Compasso (alto ↓/↑) | Rasteira (baixo ↑/↓) | Macaco (médio •) |
| Esquiva lateral | Meia Lua de Frente (alto ↑/↓) | Martelo (médio ←/→) | Queixada (alto ↑/↓) | Armada (alto ↑/↓) | Meia Lua de Compasso (alto ↓/↑) | — | Aú Batido (médio •) |
| Esquiva para trás | Meia Lua de Frente (alto ↑/↓) | Martelo (médio ←/→) | Queixada (alto ↑/↓) | Armada (alto ↑/↓) | Meia Lua de Compasso (alto ↓/↑) | — | Aú de Costas (médio →/←) |
| Esquiva baixa | Meia Lua Presa (médio ←/→) | Martelo (médio ←/→) | — | Armada (alto ↑/↓) | Meia Lua de Compasso (alto ↓/↑) | Rasteira (baixo ↑/↓) | Bananeira (médio •) |
| Negativa | Rasteira (baixo ↑/↓) | Pisão de Chão (médio •) | Queixada de Chão (médio →/←) | — | Meia Lua de Compasso (alto ↓/↑) | — | Rolê |
| Rolê | Rasteira (baixo ↑/↓) | Martelo Passando (médio →/←) | Rasteira de Costas (baixo ↓/↑) | Armada (alto ↑/↓) | Meia Lua de Compasso (alto ↓/↑) | — | Aú (médio •) |
| Queda de Rins (QDR) | Chute de Chão (médio •) | — | — | Escorpião (alto ↓/↑) | Corta Capim (baixo ↑/↓) | — | Ponte |

O traço (—) indica que não há um movimento extra naquela direção. Na Negativa, solte a direção antes de apertar Chute para dar uma Rasteira. G / K leva da Negativa à Queda de Rins e do Rolê ou da Queda de Rins à Cocorinha. Pressione Tab para consultar todas as mudanças de postura e sequências exclusivas. Se você completou a preparação de um Super, ele tem prioridade sobre o contra-ataque com as mesmas teclas apenas nos 18 quadros do último tempo. Depois disso, os comandos da tabela voltam a valer.

### Trocar de golpe durante a preparação ou a finta

Antes do primeiro quadro em que um ataque comum pode acertar, você pode trocá-lo por outro ataque, uma esquiva ou uma acrobacia. Em pé, use os comandos iniciais da Ginga. Ao chutar a partir da Negativa, do Rolê ou da Queda de Rins, use os comandos da postura de origem. Assim que o golpe puder acertar, as opções de sequência passam a depender da postura de recuperação, mesmo se o golpe errar. No Aú, o limite é a primeira perna. Depois de ativado, o Super não pode ser cancelado.

Por exemplo, 1P pode trocar o Martelo por uma Esquiva para trás com S+G durante a preparação. Outra opção é soltar a direção e pressionar G para fingir o chute. Em seguida, use A+F para uma Armada, H para um Aú ou G para uma Cocorinha. Com 2P, use ↑+J para o Martelo, ↓+K para a Esquiva para trás, K para a finta, →+J para a Armada, L para o Aú e K para a Cocorinha.

A indicação **Trocar golpe** permite substituir o movimento antes que ele possa acertar. Já **Continuar** permite emendar outro movimento ao que o personagem acabou de fazer. A troca interrompe a sequência do Super, exceto quando ela pede aquela finta. A troca do primeiro golpe continua gratuita. Trocar um ataque comum por outro no meio da sequência custa apenas 10 pontos no total. Se mudar para uma defesa ou finta, você recupera os pontos daquele ataque. Atacar depois da finta tem custo normal. Os 20 pontos gastos no Golpe único não são devolvidos.

## Como emendar movimentos

O apoio atual determina as opções do próximo movimento. Não há limite para o tamanho da sequência. Dê o próximo comando assim que o apoio estiver firme. Dá para continuar mesmo depois de errar um chute, acertar de raspão ou se esquivar sem que o adversário ataque. Durante a luta, o jogo guarda apenas o próximo comando. Levar um golpe interrompe o movimento.

No treino, a parte de baixo da tela mostra todas as teclas disponíveis e os movimentos correspondentes. A lista muda conforme a postura, o fôlego e o resultado do golpe. Depois de uma Meia Lua de Frente, por exemplo, use F para emendar uma Meia Lua Presa ou H para fazer uma Queda de Rins. Quando o adversário levantar a perna, o destaque amarelo dará prioridade à esquiva adequada à sua postura. Pressione Tab para pausar e consultar as sequências de outros movimentos.

O personagem mantém automaticamente sete posturas por 2 segundos após firmar o apoio. São elas a Cocorinha, a Esquiva lateral, a Esquiva baixa, a Esquiva para trás, a Negativa, o Rolê e a Queda de Rins. Você pode soltar as teclas. Uma barra indica o tempo restante no treino. Em qualquer modo, dá para emendar o próximo movimento no ritmo normal ou esperar até o último instante.

Com o apoio firme, use as teclas de direção para deslocar o peso e solte-as para voltar ao centro. A / D ou ← / → inclinam o corpo para a esquerda ou a direita e W / S ou ↑ / ↓, para a frente ou para trás. A inclinação muda a distância e o ângulo do tronco em relação ao chute. Os pés ficam no lugar, ainda ao alcance de uma rasteira. Para se levantar antes e voltar a se mover na Ginga, toque duas vezes na mesma direção. Sem comandos, o personagem sai da postura naturalmente.

Enquanto você mantém a postura, o adversário continua jogando e o relógio da rodada segue correndo. Permanecem os mesmos prazos para a proteção da esquiva, o contra-ataque rápido, o Golpe único e os 18 quadros finais do Super. No treino, o boneco ativo continua atacando normalmente.

O jogo conta movimentos em sequência e acertos consecutivos separadamente. Acertar um golpe ou se esquivar de um ataque acelera o próximo movimento. Chutar no vazio exige esperar mais um tempo. Depois de três acertos seguidos, você ainda pode continuar a sequência, mas o próximo chute sai na velocidade normal. Isso dá ao adversário tempo para se esquivar, circular ou contra-atacar.

- Para chutes com direção, use as mesmas teclas da Ginga. Algumas posturas mudam o resultado do comando. Confira o movimento atual na Lista de golpes. Por exemplo, Acrobacia leva da Queda de Rins à Ponte e da Negativa ao Rolê.
- Nos seis chutes básicos, solte a direção e pressione G ou K no início da subida da perna para recolhê-la e fazer uma finta. A finta por si só não dá a proteção de uma esquiva.
- Para o Parafuso, 1P pressiona D, muda rapidamente para W e aperta F. Com 2P, passe de ← para ↑ e aperte J. Faça a troca em até 0,3 s.
- Depois de se esquivar de um golpe alto ou médio, pressione H (L para 2P) para contra-atacar. Após escapar de um golpe de perto com a Cocorinha, 1P pode usar H → G → H para emendar Macaco, Queda de Rins e Ponte.
- H → G leva do Aú à Queda de Rins (QDR). Dali, G leva à Cocorinha, W+G à Esquiva baixa e S+H ou W+H à Negativa. Da Negativa, G volta à QDR. Para chutar em pé, é preciso sair da QDR primeiro.
- Na QDR, H leva à Ponte (aranha). Se soltar as teclas, o personagem vira de peito para o chão e se apoia nas duas mãos e nos dois pés, na posição do Leão. Em seguida, sai com um Rolê. Do Leão, também dá para passar à Negativa. No Rolê, use A+F para uma Armada, D+F para uma Meia Lua de Compasso, H para um Aú ou G para uma Cocorinha.
- Na Negativa, assim que a mão estiver firme no chão, pressione H para um Rolê ou F para uma Rasteira. Também dá para sair com um Rolê pressionando H depois da Rasteira. Para dar uma Rasteira direto da Ginga, use D+H. Com 2P, use J, K e L no lugar de F, G e H. As esquivas laterais seguem a esquerda e a direita do seu personagem. Alguns chutes e acrobacias usam direções espelhadas. Por exemplo, 2P inicia a Rasteira com ←+L.

## Treino

No Treino solo, escolha um personagem. No Treino em dupla, os dois jogadores compartilham o cenário, com a tela dividida em duas metades. Cada um escolhe seu personagem e enfrenta seu próprio boneco de treino. Os jogadores se movem, atacam e pontuam de forma independente, sem contagem regressiva nem fim de partida por nocaute. No alto da tela, cada um acompanha o dano do último golpe, o dano do combo mais recente e o maior número de acertos consecutivos.

| Ação | 1P à esquerda ou no Treino solo | 2P à direita |
| --- | --- | --- |
| Movimento e golpes | WASD, F / G / H | Setas, J / K / L |
| Próxima sequência | Q | P |
| Sequência anterior | Shift+Q | Shift+P |
| Alternar entre boneco parado e ativo | T | I |
| Reiniciar o próprio treino | R | O |

Trocar de boneco reinicia o treino daquele lado. No treino livre, reiniciar mantém o tipo de boneco atual. Também dá para clicar nos botões abaixo de cada placar. Tanto Tab para consultar a lista quanto Esc para pausar interrompem os dois lados ao mesmo tempo. No menu de pausa, é possível reiniciar os dois treinos juntos ou voltar à seleção de personagens.

- **Boneco parado** fica no mesmo lugar e reage ao impacto dos golpes. Logo no início do primeiro movimento, antes de avançar para o quadro seguinte, você pode inserir os comandos de um combo inteiro. Quando começar a preparação do golpe, siga as dicas na tela para trocá-lo. Experimente acertar A+F e emendar F e A+F. Os três acertos seguidos somam 32 pontos de dano.
- **Boneco ativo** se aproxima e alterna entre Meia Lua de Compasso, Meia Lua de Frente, Martelo, Aú e Rasteira. Valem as mesmas regras de acerto de uma partida. A preparação de cada golpe dura **1 segundo**, inclusive nas sequências de Defesa e contra-ataque. O primeiro chute é alto, com ↓ para 1P e ↑ para 2P. Com 1P, use S+G para uma Esquiva para trás e H para emendar um Aú de Costas. Com 2P, use ↑+K para uma Esquiva baixa e L para emendar uma Bananeira.

### Treino de sequências

O menu reúne seis grupos com 19 sequências comuns e um Super do seu personagem. Use Q (1P) ou P (2P) para avançar. Segure Shift e aperte a mesma tecla para voltar. A lista é circular. Aperte R (1P) ou O (2P) para reiniciar o seu lado e voltar ao treino livre com o boneco parado. Cada jogador escolhe, pontua e repete a sequência de forma independente. O treino recomeça automaticamente após um acerto ou erro.

**Os quatro primeiros grupos usam o boneco parado.** Basta executar os movimentos em ordem, mesmo que o golpe erre. Use a sua câmera como referência para a esquerda e a direita. Experimente Esquerda e direita antes de Quatro direções.

| Grupo | Sequência | Ordem dos movimentos |
| --- | --- | --- |
| Esquivas | Esquerda e direita | Esquiva à esquerda → Esquiva à direita |
|  | Avanço e recuo | Esquiva baixa → Esquiva para trás |
|  | Cocorinha e Negativa | Cocorinha → Negativa → Esquiva baixa |
|  | Quatro direções | Esquiva à direita → Esquiva para trás → Esquiva à esquerda → Esquiva baixa |
| Sequências de chutes | Frente e Armada | Meia Lua de Frente → Armada |
|  | Queixada e Compasso | Queixada → Meia Lua Presa → Meia Lua de Compasso |
|  | Chute triplo | Armada → Meia Lua de Frente → Armada |
|  | Martelo e Rasteira | Martelo → Meia Lua de Compasso → Rasteira |
| Chão e acrobacias | Aú com Rolê | Aú → Rolê |
|  | Esquiva e contra-ataque | Esquiva lateral → Aú Batido |
|  | Jogo de chão | Negativa → Rolê → Martelo Passando |
|  | Rasteira da bananeira | Esquiva baixa → Bananeira → Rolê → Rasteira |
| Fintas | Finta e Martelo | Meia Lua de Frente → Finta → Martelo |
|  | Finta e contra-ataque | Martelo → Finta → Esquiva para trás → Aú de Costas |

Para treinar Finta e contra-ataque com 1P, aperte W+F, solte W, toque e solte G, depois aperte S+G e termine com H. Para 2P, aperte ↑+J, solte ↑, toque e solte K, depois aperte ↓+K e termine com L.

**Defesa e contra-ataque** oferece cinco ataques. Escolha um para treinar com o boneco ativo. Observe o golpe enquanto aparece **Preparando**. Quando surgir **Esquive já** acima do boneco, siga a indicação **Aperte agora** na parte de baixo da tela. Depois de se esquivar do ataque, solte a direção e aperte a próxima tecla. Para completar a sequência, é preciso acertar o contra-ataque.

| Ataque do boneco | 1P defesa → contra-ataque | 2P defesa → contra-ataque |
| --- | --- | --- |
| Meia Lua de Compasso | S+G → H | ↑+K → L |
| Meia Lua de Frente | W+G → H | ↓+K → L |
| Martelo | A+G → H | →+K → L |
| Aú | G → H | K → L |
| Rasteira | W+H → F | ↓+L → J |

**Super do personagem** usa o boneco parado. Siga a sequência do seu personagem e execute o último comando nos 18 quadros (0,3 s) após o aviso verde. Basta ativar o Super, mesmo que o golpe erre.

A organização dos treinos se inspira na ordem das aulas da [Capoeira Bay Area](https://www.capoeirabayarea.com/instructional-videos) e na divisão das sequências em dupla de Mestre Bimba pela [Capoeira Fundo da Mata](https://capoeiraknoxville.org/sequencias-de-mestre-bimba/). Os exercícios adaptam essas ideias aos movimentos e às regras de acerto do jogo.

![Versão anterior · Três chutes seguidos no treino](media/training.jpg)

## Movimentos e implementação

Este [vídeo de 10 segundos sem som](media/preview.mp4) de uma versão anterior mostra como circular na roda e emendar movimentos. O jogo usa Three.js para renderizar a cena em tempo real. Os personagens se movem nos dois eixos do chão da roda e a câmera gira acompanhando a linha entre eles. A direção do ataque fica definida no início do movimento. A simulação calcula distâncias, largura dos golpes, quadros de acerto e janelas de esquiva a 60 passos por segundo. As colisões são aproximações. Dano, tempos e comandos foram definidos para o jogo.

A [Ginga](https://www.capoeirahub.cn/#action/ginga) segue o ciclo de 70 quadros e o ritmo de troca do pé de apoio da demonstração 3D do site. O personagem mantém os passos ao se deslocar. O jogo usa as trajetórias públicas de esqueletos 3D do Capoeira Hub em 29 animações. [Negativa e Rolê](https://www.capoeirahub.cn/#action/negative-role) vêm da mesma animação e se conectam na troca da mão de apoio. A [Rasteira](https://www.capoeirahub.cn/#action/rasteira) mantém a trajetória da perna rente ao chão. O Leão é gerado por código a partir da Ponte e do Rolê. Durante o giro, a mão e o pé do mesmo lado servem de apoio. O arquivo [import-moves.js](scripts/import-moves.js) registra os identificadores de origem, as orientações e os intervalos de quadros. Para cada animação, o jogo usa as posições dos ombros, cotovelos, punhos, quadris, joelhos, tornozelos e pontas dos pés dos dois lados, com ajustes para as proporções de cada personagem e os quadros de contato do jogo. As animações de queda, impacto e vitória foram criadas para o jogo.

| Novo movimento | Referência 3D do Hub e quadros usados | Adaptação para o jogo |
| --- | --- | --- |
| Pisão de Chão | [213 · Negativa + Pisão de Chão](https://www.capoeirahub.cn/#action/negativa-pisao-de-chao) 29–74 | Mantém a extensão da perna, ajusta o golpe à altura média e fixa a mão e o pé de apoio |
| Queixada de Chão | [211 · Queixada de Chão + Meio Rolê](https://www.capoeirahub.cn/#action/queixada-de-chao-meio-role) 56–80 | Inverte a direção do chute e ajusta a altura e o apoio da mão |
| Martelo Passando | [194 · Martelo Passando](https://www.capoeirahub.cn/#action/martelo-passando) 23–59 | Usa a subida do Rolê para dar o passo e levantar o joelho |
| Rasteira de Costas | [214 · Rasteira de Costas](https://www.capoeirahub.cn/#action/rasteira-de-costas) 40–71 | Espelha a rasteira para que siga para a esquerda, rente ao chão |
| Chute de Chão | [209 · Benção de Chão + Meio Rolê](https://www.capoeirahub.cn/#action/bencao-de-chao-meio-role) 20–49 | Combina a extensão do joelho do chute frontal com o apoio no cotovelo da [26 · Queda de Rins](https://www.capoeirahub.cn/#action/queda-de-rins) para criar um chute lateral |
| Corta Capim | [47 · Corta Capim](https://www.capoeirahub.cn/#action/corta-capim) 19–40 | Preserva o arco baixo da perna e usa o cotovelo como apoio para o impulso |
| Escorpião | [216 · Escorpião](https://www.capoeirahub.cn/#action/escorpiao) 45–73 | Com apoio no cotovelo, a perna sobe em gancho para um golpe alto e volta à posição baixa |

## Compilação e publicação

Neste diretório, execute `npm ci` para instalar as dependências, `npm test` para rodar os testes e `npm run build` para gerar `docs/index.html` e `docs/controls.html`. Na árvore de trabalho principal, a compilação também atualiza `roda-rush.html` no diretório acima. Nas árvores vinculadas por `git worktree`, a compilação grava apenas em `docs/`. Para jogar offline, basta abrir `docs/index.html`, que contém o jogo completo. O diretório `src/` contém o código do jogo e os modelos das páginas. Em `assets/` ficam os movimentos, as imagens e as músicas. Os testes ficam em `tests/`, as ferramentas de compilação e importação de movimentos em `scripts/` e as imagens da documentação e o vídeo de prévia em `media/`. A compilação usa os movimentos já adaptados de [moves.json](assets/motion/moves.json) e dispensa conexão com a internet e vídeos do protótipo. Só para refazer a adaptação dos esqueletos, reúna em um mesmo diretório os arquivos de `https://www.capoeirahub.cn/assets/skeleton/{id}.json`, nomeados pelo número de cada movimento, e execute `node scripts/import-moves.js caminho/do/diretorio`.

A primeira versão foi a `v0.0.1`. A numeração segue o formato `a.b.c`. Durante a compilação, o número registrado em `package.json` aparece no título do jogo e no menu principal. Para cada conjunto de mudanças, incremente uma única vez o componente de maior impacto e zere os componentes à direita dele.

| Tipo de mudança | Incremento | Parâmetro do npm |
| --- | --- | --- |
| Mudança de grande porte | Soma 1 a `a` | major |
| Nova funcionalidade | Soma 1 a `b` | minor |
| Ajuste de uma funcionalidade existente | Soma 1 a `c` | patch |

A atualização da `v0.0.9` para a `v0.1.0` trouxe a possibilidade de manter posturas e deslocar o peso, dicas de sequência em tempo real e três níveis de dificuldade da CPU. A `v0.1.1` ajustou as dicas de sequência e usou `npm version patch --no-git-tag-version`. A `v0.2.0` introduziu o Treino em dupla com tela dividida e ocultou as dicas de teclas nas partidas. A `v0.3.0` acrescentou contra-ataques direcionais a partir de sete posturas, chutes no chão e a troca de golpes durante a preparação. O comando `npm version minor --no-git-tag-version` atualizou a versão e o arquivo `package-lock.json`.

A `v0.4.0` trouxe a seleção de idioma na tela inicial e no README. O jogo e a documentação estão disponíveis em inglês, português do Brasil e chinês simplificado, com o inglês como idioma padrão. A `v0.5.0` trouxe câmeras em terceira pessoa nas lutas e tela dividida na Luta em dupla. Na `v0.5.1`, os passos e as mudanças de peso nas lutas seguem a câmera de cada jogador. A `v0.5.2` traz a câmera em terceira pessoa aos dois modos de treino, unifica os comandos direcionais de luta e treino e indica a direção a pressionar na defesa. A `v0.6.0` acrescenta cinco sequências básicas e o Super do personagem ao Treino solo e ao Treino em dupla. A versão `v0.6.1` trouxe câmera lenta e avisos para soltar as teclas na Finta e contra-ataque. A `v0.6.2` remove a câmera lenta e garante pelo menos 0,3 s para cada comando da sequência na luta e no treino. A `v0.7.0` organiza o treino em seis grupos e inclui nove novas sequências com o boneco parado e cinco contra-ataques que precisam acertar o alvo.

A `v0.7.1` corrigiu a direção da esquiva contra o Martelo. A `v0.7.2` prolonga a preparação dos golpes do boneco ativo e da CPU nos níveis Fácil e Normal. O aviso muda de cor para indicar quando se esquivar.

Depois dos testes, compile novamente e faça o commit do código-fonte e de `docs/` juntos na branch `main`. O GitHub Pages publica o conteúdo da pasta `/docs` da `main`. Crie uma versão no GitHub Releases com a tag `vX.Y.Z` correspondente e anexe o HTML offline gerado nessa compilação.

## Arte e som

A [captura de uma partida](media/preview.jpg) foi feita no Chrome em modo offline. O [logotipo](assets/images/logo.svg) foi desenhado com caminhos SVG. Os cenários combinam fundos em WebP com uma roda renderizada em tempo real. [Luar no Rio](assets/images/rio.webp) tem um calçadão com mosaico de ondas, [Névoa em Iguaçu](assets/images/iguacu.webp) tem um tablado de madeira com motivos de folhas e [Luzes de Olinda](assets/images/olinda.webp) tem ladrilhos com desenhos de sol.

Nos quatro cenários, cinco músicos tocam três berimbaus, um pandeiro e um atabaque. Dezesseis pessoas na plateia batem palmas, erguem os punhos e vibram com os acertos e as esquivas. O [som da torcida](assets/audio/cheer.wav) acompanha a pausa e o controle de som. A seguir estão os textos originais usados no ImageGen para criar a ilustração do confronto e o fundo da baía.

### [Ilustração do confronto](assets/images/faceoff.webp)

Use case: stylized-concept. Ultra wide 16:9 horizontal full-bleed key art illustration for an ORIGINAL premium Brazilian capoeira arcade fighting game. Absolutely NO words, NO typography, NO logo, NO interface, no frame. Dynamic low-angle medium closeup face-off, TWO original adult anthropomorphic big-cat capoeira fighters glaring into each other's eyes from opposite left and right edges, showing muscular shoulders and upper torsos and raised guarding hands, powerful lean angled profiles. Their expressive snarling heads are large. Leave a wide empty vertical gap of glowing bright warm yellow sunset sky down the center 36 percent for a logo that will be added later, with NO marks in the middle. LEFT third only: a fierce black panther man, very dark indigo-black fur and feline muzzle, prominent pointed cat ears, glowing golden yellow eyes, long flowing vivid turquoise cloth headband with ribbons, turquoise sleeveless sports tank top with bright gold piping, wrapped teal forearms. He faces RIGHT. RIGHT third only: an orange Bengal tiger man, graphical black tiger stripes, small round feline ears, white cheeks and white chin, bright amber eyes, no headband, open bright vermillion-red sleeveless martial arts vest with gold piping, red forearm wraps. He faces LEFT. Both bare fur paws, powerful capoeira guards, shoulders forward. Breathtaking high-end Japanese 1990s arcade fighter promotional poster illustration with contemporary graphic street art, bold black dry brush ink contour, aggressive sharp angular edges, expressive beautiful hand-drawn anime cel shading, streaking aqua paint spray and splashes on left and hot red on right, accent screenprint halftone textures. Golden sunlight rim light. Tiny distant hazy silhouettes of palms and colorful Brazilian seaside city down low, tropical coral and golden sky, radiating speed lines at edges. Extreme visual punch, tightly art directed. NO human characters, NO writing or symbols at all. Landscape.

### [Baía](assets/images/bahia.webp)

Use case: stylized-concept. 16:9 very wide cinematic full bleed hand-painted BACKGROUND PLATE of a tropical Brazilian coastal arcade game stage. Unobstructed view across the sparkling bay of Salvador Bahia from an elevated hill, seen straight ahead at the distant horizon. Rich golden late afternoon sunrise, luminous yellow sun exactly centered horizontally just above the sea, soft peach and pink layered clouds in a turquoise blue sky overhead, golden sun path across turquoise water, some tiny white fishing boats. A luscious panorama, the sky takes up the upper 53%, distant water and receding atmospheric green coastal headlands in the center. Lush palm fronds, a few wires with strings of tiny triangular multicoloured festival bunting, Portuguese colonial facades in sunny faded colorful blues and yellows with terracotta roofs framing the very FAR LEFT and FAR RIGHT edges only, with small distant historic churches and houses along the sloped coast. Across the bottom quarter, layers of receding town rooftops in shadow, cobalt blue and warm purple. Leave the middle 60 percent beautifully open airy luminous with water and sky. No arena or pavement, no pavement or ground plane, no close foreground, no people, no characters, just the scenic view. No text, no logo. Lavish 1990s Japanese fighting game stage art, high-end 2D anime feature film environment painting, confident graphic outline, exquisite detail in architectural forms, distinct painterly shapes of light, cel shading, soft atmospheric haze, vibrant and sunlit. Clear readability, perfected composition. NOT photo, NOT pixel art.

### Trilha sonora

As duas músicas são instrumentais originais de 32 segundos, criadas com o Sound para tocar em repetição contínua. A [página de ritmos do Capoeira Hub](https://www.capoeirahub.cn/#rhythms) serviu de referência para o estilo de execução. Por padrão, toca [Volta do Sol](assets/audio/volta.mp3) nos treinos e [Maré Alta](assets/audio/mare.mp3) nas partidas. Para trocar de música, pressione N ou clique no nome da faixa no canto superior direito do menu. A escolha manual vale pelo restante da sessão de jogo.

Os efeitos de impacto e dos chutes no ar são sintetizados em tempo real com Web Audio. As licenças do Three.js e da fonte Anton acompanham o HTML.
