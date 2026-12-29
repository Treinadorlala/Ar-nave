# Balanceamento do ArCrafit

Todos os números que mudam a dificuldade, numerados. Para ajustar, peça pelo número: "nerfar B07.2 em 20%", "buffar R05", "mudar G03 no difícil".

- **Nerfar** é enfraquecer; **buffar** é fortalecer.
- Quando aparecem três valores, são **Fácil / Normal / Difícil**.
- **Dano**: todo golpe inimigo tira **1 coração**. Não existe golpe mais forte que outro; a intensidade é quantidade de tiros, velocidade e frequência.
- **Tempo para matar** é o tempo até derrubar o alvo.
- Estes números valem para os dois capítulos. O capítulo 2 já nasce com eles (ver `CAPITULO-2.md`).
- A fúria (G23 e G24) vale só para os inimigos comuns, não para os chefes, e nunca encurta o aviso do golpe. Por isso os tiros sobem um pouco menos que o teto.
- A couraça (G26 e G27) segue a força do avião: o inimigo comum que entra depois de cada reforço vem com mais vida.
- Depois de mudar um número no código, atualize o item aqui.

## Resumo dos chefes

Tempo para matar sem nenhum reforço (avião sempre embaixo do chefe) e tiros por segundo, medidos no jogo.

| Nº | Fase | Chefe | Tipo | Tempo para matar | Tiros/s |
|---|---|---|---|---|---|
| B01 | 1-1 | Balão Bartolomeu | Elite | 5 min 05 s / 7 min 11 s / 9 min 57 s | 1/1,7/2,3 |
| B02 | 1-2 | Rainha Corvo | Elite | 3 min 10 s / 4 min 37 s / 6 min 33 s | 1,5/2,6/3,6 |
| B03 | 1-3 | Capitão Jorro | Elite | 2 min 47 s / 3 min 56 s / 5 min 24 s | 1,3/2/3,1 |
| B04 | 1-4 | Maestro Trovoada | Chefão | 3 min 37 s / 5 min 09 s / 7 min 09 s | 2,3/3,2/4,8 |
| B05 | 2-1 | Dona Zumbidela | Elite | 6 min 44 s / 9 min 48 s / 13 min 47 s | 1,5/3,1/5,6 |
| B06 | 2-2 | Capitão Rabiola | Elite | 4 min 57 s / 7 min 03 s / 9 min 39 s | 1,1/2,3/3,7 |
| B07 | 2-3 | Xerife Espinho | Elite | 3 min 11 s / 4 min 31 s / 6 min 12 s | 1,3/1,8/2,4 |
| B08 | 2-4 | Major Espantalho | Elite | 3 min 25 s / 4 min 56 s / 7 min 38 s | 2,4/4,8/7,4 |
| B09 | 2-5 | Barão Ventoinha | Chefão | 4 min 09 s / 5 min 56 s / 8 min 10 s | 4,1/6/10,3 |
| B10 | 3-1 | Seu Ponteiro | Elite | 3 min 36 s / 5 min 06 s / 7 min 00 s | 4,8/7,6/10,3 |
| B11 | 3-2 | Coronel Nevasca | Elite | 3 min 36 s / 5 min 06 s / 7 min 00 s | 3,7/5,4/6,9 |
| B12 | 3-3 | Tio Brasa | Elite | 3 min 36 s / 5 min 06 s / 7 min 01 s | 2,7/5,4/9,1 |
| B13 | 3-4 | Seu Tinteiro | Elite | 3 min 36 s / 5 min 06 s / 7 min 01 s | 2/4/6,3 |
| B14 | 3-5 | Dona Tesoura | Elite | 5 min 33 s / 7 min 53 s / 10 min 49 s | 2,4/3,3/4 |
| B15 | 3-6 | Dona Gaveta | Chefão | 4 min 40 s / 6 min 45 s / 9 min 10 s | 3,9/5,8/11,3 |
| B16 | 4-1 | Dona Lamparina | Elite | 4 min 29 s / 6 min 21 s / 8 min 43 s | 2/3,7/5,7 |
| B17 | 4-2 | Mestre Bambu | Elite | 4 min 45 s / 6 min 45 s / 9 min 16 s | 2/3,2/4,4 |
| B18 | 4-3 | Dona Carpa | Elite | 4 min 01 s / 5 min 42 s / 7 min 49 s | 3,3/6/8,9 |
| B19 | 4-4 | Zé Zabumba | Elite | 4 min 47 s / 6 min 48 s / 9 min 20 s | 3,9/6,3/8,5 |
| B20 | 4-5 | Mestre Rojão | Chefão | 5 min 12 s / 7 min 23 s / 10 min 09 s | 3,4/4,9/6 |
| B21 | 5-1 | Guarda Chaveiro | Elite | 4 min 58 s / 7 min 03 s / 9 min 41 s | 2,4/3,4/4,1 |
| B22 | 5-2 | Sapo Selador | Elite | 4 min 58 s / 7 min 04 s / 9 min 42 s | 1/1,9/3 |
| B23 | 5-3 | Madame Traça | Elite | 7 min 21 s / 10 min 24 s / 14 min 17 s | 3,9/5,4/6,5 |
| B24 | 5-4 | Dom Cadeado | Elite | 4 min 58 s / 7 min 03 s / 9 min 41 s | 2,5/4/5,4 |
| B25 | 5-5 | Capitão Engrenagem | Elite | 4 min 58 s / 7 min 03 s / 9 min 41 s | 6,4/8,9/10,4 |
| B26 | 5-6 | Sombra Carteira | Elite | 8 min 06 s / 11 min 30 s / 15 min 48 s | 2,5/3,4/4 |
| B27 | 5-7 | Conde Extravio | Chefão | 6 min 27 s / 9 min 10 s / 12 min 35 s | 4,4/6,9/9,2 |

## Progressão de vida dos chefes por área

Todos os chefes saem da mesma base (G02). Mudar a base muda os 54 (os do capítulo 2 ainda ganham G28 por cima). Um pedido de vida depois de testar um chefe vale para todos, a não ser que o pedido seja só para aquele.

| Área | Elites (todos da área) | Chefão da área |
|---|---|---|
| 1 | 989/1406/1933 | 1286/1828/2513 |
| 2 | 1137/1617/2223 | 1479/2102/2890 |
| 3 | 1286/1828/2513 | 1671/2376/3267 |
| 4 | 1434/2039/2803 | 1864/2650/3644 |
| 5 | 1780/2531/3479 | 2314/3290/4523 |

## G. Ajustes gerais (mudam o jogo inteiro)

Onde: `src/config.ts`, `MODOS` (G16 e G25 ficam fora dele). Vida de um chefe de elite = G02 × G25; do chefão da área = G02 × G25 × G16.

| Nº | O que é | Nome no código | Valor |
|---|---|---|---|
| G01 | Corações do avião | `coracoes` | 4/4/4 |
| G02 | Vida base dos chefes | `vidaChefe` | 989/1406/1933 |
| G03 | Vida dos inimigos (multiplica) | `vidaInimigo` | 1/1,25/1,9 |
| G04 | Intervalo entre tiros dos inimigos (menor = atira mais) | `cadencia` | 0,85/0,59/0,56 |
| G05 | Velocidade dos tiros inimigos (multiplica) | `fatorTiro` | 0,95/1,15/1,45 |
| G06 | Tempo de aviso antes do golpe (s) | `aviso` | 0,85/0,7/0,5 |
| G07 | Descanso dos chefes entre golpes (menor = mais golpes) | `ritmoChefe` | 1/0,72/0,65 |
| G08 | Tiros por leque dos chefes (T) | `tirosLeque` | 5/7/9 |
| G09 | Braços de espiral dos chefes | `bracos` | 2/2/3 |
| G10 | Colunas/objetos por golpe | `colunas` | 2/2/3 |
| G11 | Inimigos por onda (multiplica) | `quantidade` | 1/1,25/1,5 |
| G12 | Máximo de inimigos na tela | `maximo` | 5/6/8 |
| G13 | Intervalo entre um inimigo e outro (multiplica) | `intervalo` | 1/0,82/0,62 |
| G14 | Velocidade com que perseguem | `persegue` | 0/26/48 |
| G15 | Velocidade do mergulho | `mergulho` | 370/430/500 |
| G16 | Chefão da área: vida em relação aos elites dela | `CHEFAO_DA_AREA` | 1,3 |
| G17 | Tiros dos inimigos especiais | `tirosGuarda` | 3/3/5 |
| G18 | Mira à frente do avião (s) | `antecipa` | 0/0/0,45 |
| G19 | Inimigo machucado se irrita | `raiva` | não/sim/sim |
| G20 | Intervalo dos ajudantes do chefe (s) | `reforco` | 10/8/6 |
| G21 | Quantos ajudantes o chefe mantém | `nuvensReforco` | 2/2/3 |
| G22 | Duração das ondas (multiplica os inimigos de cada onda, todos os modos) | `tamanhoDaOnda` em `REGRAS` | 1,5 |
| G23 | Fúria: quanto os inimigos comuns atiram e perseguem mais a cada reforço ganho na fase | `furiaPasso` | 0/2%/2% |
| G24 | Fúria máxima | `furiaTeto` | 0/30%/40% |
| G25 | Vida dos chefes por área, da 1 à 5 (multiplica G02) | `VIDA_DA_AREA` | 1 · 1,15 · 1,3 · 1,45 · 1,8 |
| G26 | Couraça: vida a mais dos inimigos comuns a cada reforço ganho na fase | `couracaPasso` | 8%/10%/7% |
| G27 | Couraça máxima | `couracaTeto` | 150%/180%/140% |
| G28 | Vida dos chefes do capítulo 2, em relação à dos chefes do capítulo 1 na mesma posição | `VIDA_DO_CAPITULO_2` | 1,35 |
| G29 | Capítulo 2: força dos inimigos comuns a mais que na fase equivalente do capítulo 1 | função `gemea` em `src/fases.ts` | +2 |
| G30 | Capítulo 2, área 1: opacidade da neblina (o equipamento prêmio da 1-2 corta pela metade) | `criarNevoa` em `src/cenas/Fase.ts` | 40%/50%/50% |
| G31 | Nuvenzinha (e gotinha do capítulo 2): intervalo entre tiros (multiplica G04; menor = atira mais) | `cadenciaNuvem` | 1/0,75/1 |

## C. Jogo em grupo

Onde: `src/config.ts`, `DUPLA` e `perfilDe`. Com três, cada diferença da dupla cresce 1,6 vez, menos a vida dos chefes, que tem número próprio (`chefeTrio`).

| Nº | O que muda | Em 2 | Em 3 |
|---|---|---|---|
| C01 | Vida dos chefes | +100/+100/+120% | +200/+200/+220% |
| C02 | Vida dos inimigos | +30/+50/+75% | +48/+80/+120% |
| C03 | Quantidade de inimigos | +25/+35/+45% | +40/+56/+72% |
| C04 | Intervalos (menor = mais agressivo) | -10/-18/-25% | -16/-29/-40% |
| C05 | Velocidade dos tiros | +5/+10/+18% | +8/+16/+29% |
| C06 | Máximo de inimigos na tela | +1/+2/+3 | +2/+3/+5 |
| C07 | Reforço do céu cai a cada (sozinho: 15 s) | 9 s | 5 s |
| C08 | Chance da carta Reviver | 30% com 1 caído | 40% com 2 caídos |

## A. Aviões

Onde: `src/jogador.ts` (`AVIOES`), `src/config.ts` (`PIPOCA`, `ESPECIAL`) e `atirar` em `src/cenas/Fase.ts`.

Todos causam **6 de dano por segundo** sem reforço; muda só o jeito de atirar. Velocidade do tiro: 620.

| Nº | Avião | Tiros por segundo | Dano por tiro | Especial de fábrica | Libera |
|---|---|---|---|---|---|
| A01 | Pipoca | 6 | 1 | Carimbaço | sempre |
| A02 | Paçoca | 6 pares | 0,5 + 0,5 | Guarda-chuva | sempre |
| A03 | Jujuba | 6 (rajadas de 3) | 1 | Curativo | sempre |
| A04 | Cocada | 2 | 3 | Trovão de bolso | vencer 2-2 |
| A05 | Brigadeiro | 12 | 0,5 | Rajada expressa | vencer 3-2 |
| A06 | Quindim | 6 trios | 3 × 0,33 | Quindão gigante | vencer 4-3 |
| A12 | Pamonha | 6 | rajadas de 4 riscos de laser que atravessam (vel. 620), 1 de dano cada; uma rajada a cada 4 tiros comuns | Rajada elétrica | capítulo 2, 2-5 |
| A13 | Rapadura | 1 | 4 no alvo + 2 em volta (raio 60); vel. 300 | Torpedo | capítulo 2, 3-5 |
| A14 | Cajuzinho | 6 | rajadas de 3 raios no inimigo mais perto, até meia tela, 1,33 de dano cada; uma rajada a cada 4 tiros comuns | Buraco negro | capítulo 2, 4-5 |
| A15 | Canjica | 2 | 3; vel. 430, em linha reta, sem quicar (pedido do dono, 2026-12-29) | Chuva de meteoros | capítulo 2, 5-5 |
| A16 | Tapioca | 5 | 1,2; vel. 480; no capítulo 3 ganha o recheio da área (1: empurra o inimigo comum um pouco para cima; 2: atravessa 1 inimigo comum) | Grande onda | capítulo 3, 2-4 |

| Nº | Regra do avião | Valor |
|---|---|---|
| A07 | Área que leva dano (raio; difícil / trio / Jeitinho reduz 20%) | 21 (fácil e normal), 17,9 (difícil), 16,8 (trio) |
| A08 | Proteção depois de levar um golpe | 1,6 s (+0,8 s com Casco duro) |
| A09 | Tempo mínimo para o avião cair (golpes seguidos) | 4,8 s nos três modos |
| A10 | Dano para encher o especial | 100 |
| A11 | Dano do especial básico (`ESPECIAL.dano`) | 30 |

## I. Inimigos

Onde: `src/config.ts` (`INIMIGOS`) e `src/inimigos.ts`. Vida = base × G03 × (1 + 0,18 × (força da fase + onda)) × couraça (G26). A tabela mostra sem couraça. Do começo (1-1) ao fim (5-7) a vida cresce até 2,8 vezes.

| Nº | Inimigo | Base | Vida (início → fim) | Tempo para matar (início) | Atira a cada | Ataque |
|---|---|---|---|---|---|---|
| I01 | Nuvenzinha | 6 | 6/8/11 → 17/21/32 | 1/1,3/1,8 s | 2,4/1,2/1,6 s (G31) | 1 tiro mirado, vel. 170 |
| I02 | Corvo | 4 | 4/5/8 → 11/14/21 | 0,7/0,8/1,3 s | 1,9/1,3/1,2 s | mergulha no avião, vel. G15 |
| I03 | Guarda-chuva | 10 | 10/12/19 → 28/35/53 | 1,7/2/3,2 s | 2,7/1,9/1,8 s | 3/3/5 tiros em leque, vel. 170 |
| I04 | Abelha | 3 | 3/4/6 → 8/10/16 | 0,5/0,7/1 s | 2/1,4/1,3 s | 1 ferrão mirado, vel. 240 |
| I05 | Cata-vento | 12 | 12/15/23 → 34/42/64 | 2/2,5/3,8 s | 2,5/1,8/1,7 s | roda de 6/6/10 grãos, vel. 130 |
| I06 | Selo | 5 | 5/6/10 → 14/18/27 | 0,8/1/1,7 s | 2/1,4/1,3 s | 2/2/4 gotas caindo, vel. 150 |
| I07 | Carimbão | 9 | 9/11/17 → 25/31/48 | 1,5/1,8/2,8 s | 2,2/1,5/1,5 s | desce batendo, vel. 463/538/625 |
| I08 | Lanterninha | 11 | 11/14/21 → 31/38/59 | 1,8/2,3/3,5 s | 2,9/2/1,9 s | roda de 6/6/8, vel. 105 |
| I09 | Traça | 4 | 4/5/8 → 11/14/21 | 0,7/0,8/1,3 s | 1,7/1,2/1,1 s | 2 pitadas de pó, vel. 185 |

## R. Reforços da partida

Onde: nomes e níveis em `src/habilidades.ts`; números em `usarReforcos` e funções `mover...` de `src/cenas/Fase.ts`.

| Nº | Reforço | Nível máx. | Efeito e números | Libera |
|---|---|---|---|---|
| R01 | Carimbo pesado | 3 | +20% de dano por nível | - |
| R02 | Manivela | 3 | +15% de tiros por segundo por nível | - |
| R03 | Selo duplo | 3 | dano total ×1,3 / ×1,8 / ×2,1 (`CANHOES`) | - |
| R04 | Dobraduras | 3 | 1/2/3 aviões de papel a cada 2,4 s, 4 de dano cada | - |
| R05 | Pombo ajudante | 2 | 0,6 de dano a cada 0,55 / 0,28 s | - |
| R06 | Raio na garrafa | 2 | 10 de dano a cada 6 / 4 s | - |
| R07 | Foguete teleguiado | 3 | 1/2/3 foguetes a cada 3 s, 7 de dano cada | 1-2 |
| R08 | Laser do farol | 2 | 30 de dano/s por 0,9 s, a cada 7 / 5 s | 2-1 |
| R09 | Chuva de tempestade | 2 | 6 / 10 raios de 8 de dano a cada 9 s | 3-1 |
| R10 | Selo bumerangue | 2 | 1 / 2 selos a cada 3,5 s, 36 de dano/s enquanto encosta | 1-4 |
| R11 | Hélices em órbita | 3 | 1/2/3 lâminas, 24 de dano/s cada, seguram tiros | 2-2 |
| R12 | Bomba de tinta | 2 | 20 de dano em área de 110 a cada 9 / 7 s | 2-4 |
| R13 | Geada postal | 2 | inimigos a 35% da velocidade por 2 / 3 s, a cada 12 s | 3-3 |
| R14 | Dragão de papel | 2 | 45 de dano/s enquanto encosta, a cada 8 / 6 s | 4-1 |
| R15 | Canhão do correio | 2 | explosão de 24 em área de 90, a cada 4 / 3 s | 4-4 |
| R16 | Cometa de selos | 2 | 1 / 2 cometas a cada 6 s, 55 de dano/s | 5-2 |
| R17 | Espelho mágico | 2 | reflexo dá 1 de dano a cada 0,5 / 0,25 s | 5-6 |
| R18 | Guarda-correio (escudo) | 3 | segura 1 golpe; volta em 22 / 17 / 12 s | - |
| R19 | Coração extra | 2 | +1 coração máximo e cura 1 | - |
| R20 | Curativo | - | cura 1 | - |
| R21 | Ímã de cartas | 2 | alcance 130 / 200 | - |
| R22 | Tinta carregada | 3 | especial carrega +30% por nível | - |
| R23 | Gorjeta | - | +500 pontos | - |
| R24 | Reviver | - | traz um amigo de volta com vida cheia | grupo |
| R102 | Bolha de sabão | 2 | a cada 8 / 6 s apaga os tiros num raio de 70 | capítulo 2, 2-1 |
| R103 | Torpedo de bordo | 3 | 1/2/3 torpedos a cada 4 s, 8 de dano em área de 50 | capítulo 2, 3-1 |
| R104 | Rede de borboletas | 2 | a cada 10 / 7 s apanha os tiros num raio de 110; cada um enche 0,5% / 1% do especial | capítulo 2, 3-4 |
| R105 | Soldadinho de chumbo | 2 | a cada 8 s, atira por 4 s: 3 / 5 de dano por segundo | capítulo 2, 4-1 |
| R106 | Arco voltaico | 2 | a cada 4 / 3 s, choque de 9 de dano salta entre 2 / 3 inimigos | capítulo 2, 4-4 |
| R107 | Esfera de plasma | 2 | a cada 8 / 6 s, sobe queimando 14 de dano/s | capítulo 2, 5-1 |
| R108 | Mini buraco negro | 2 | a cada 10 / 8 s, 2 s engolindo tiros e tirando 10 de dano/s num raio de 90 | capítulo 2, 5-4 |
| R201 | Bola de praia | 3 | a cada 4 s, 1 / 2 / 3 bolas; quicam e estouram no 3º toque ou em quem tocar: 8 de dano num raio de 40 | capítulo 3, 1-1 (só na área 1) |
| R202 | Sopro de vento | 2 | a cada 8 / 6 s empurra para os lados os tiros num raio de 190 | capítulo 3, 1-2 (só na área 1) |
| R203 | Pipa | 2 | 6 / 10 de dano/s no que encosta; quem tem não é levado pelo vento | capítulo 3, 1-3 (só na área 1) |
| R204 | Semente trepadeira | 2 | a cada 6 / 5 s, segura os inimigos comuns num raio de 60 por 1,5 / 2,5 s | capítulo 3, 2-1 (só na área 2) |
| R205 | Chuva de pinhas | 2 | a cada 7 / 5 s caem 4 / 6 pinhas, 6 de dano cada | capítulo 3, 2-2 (só na área 2) |
| R206 | Guarda de folhas | 3 | 1 / 2 / 3 folhas na frente, cada uma segura 1 tiro e volta em 8 s; cortam o cipó | capítulo 3, 2-3 (só na área 2) |
| R207 | Bola de fogo | 2 | a cada 4 / 3 s, explode em área de 60 com 10 de dano; derrete o gelo | capítulo 3, 3-1 (só na área 3) |
| R208 | Brasas | 3 | o avião solta brasas dos lados, que ficam 2 s e tiram 4 / 6 / 8 de dano por segundo; derretem o gelo | capítulo 3, 3-2 (só na área 3) |
| R209 | Fogareiro | 2 | calor em volta que derrete 1 tiro a cada 2 / 1,5 s | capítulo 3, 3-4 (só na área 3) |
| R210 | Cantil | 2 | a cada 6 / 4 s, jato d'água para cima por 1 s, 10 de dano por segundo; desfaz miragem | capítulo 3, 4-1 (só na área 4) |
| R211 | Roda de espinhos | 2 | a cada 6 / 5 s solta 8 / 12 espinhos de 3 de dano | capítulo 3, 4-2 (só na área 4) |
| R212 | Bola de feno | 2 | a cada 6 / 4 s atravessa a tela apagando tiros, 8 de dano (uma vez em cada um) | capítulo 3, 4-3 (só na área 4) |
| R213 | Para-raios | 2 | a cada 9 / 7 s, por 2 s, puxa o raio e os tiros num raio de 80 | capítulo 3, 5-1 (só na área 5) |
| R214 | Olho calmo | 2 | a cada 12 s, por 1,5 / 2,5 s nenhum vento empurra e os tiros a menos de 90 px andam pela metade | capítulo 3, 5-2 (só na área 5) |
| R215 | Nuvem de estimação | 2 | vai até o inimigo mais perto e chove nele, 2 / 3 de dano por segundo | capítulo 3, 5-4 (só na área 5) |

O R01 (Carimbo pesado) aumenta o dano dos R102 a R108 como o dos outros.

| Nº | Ritmo dos reforços | Valor |
|---|---|---|
| R25 | Primeira escolha | 3 s de partida |
| R26 | Próximas escolhas | barra de nível: 8, depois +7 a cada nível; nas ondas pede 1,5 vez mais (G22) |
| R27 | Reforço do céu | a cada 15 / 9 / 5 s (1, 2 ou 3 jogadores) |
| R28 | Reforço repetido no máximo | especial +5% |
| R29 | Carta caindo | a cada 6 s |

## E. Especiais

Onde: lista em `src/equipe.ts` (`ESPECIAIS`); efeito em `especial` de `src/cenas/Fase.ts`. "Carga" menor que 1 carrega mais devagar.

| Nº | Especial | Efeito e números | Carga | Libera |
|---|---|---|---|---|
| E01 | Carimbaço | limpa os tiros, 30 de dano em todos | 1 | - |
| E02 | Guarda-chuva | 3,5 s protegido, 10 de dano | 1 | - |
| E03 | Curativo | +1 coração (ou 30 de dano) | 0,7 | - |
| E04 | Trovão de bolso | 80 no chefe, 25 nos outros | 1 | - |
| E05 | Rajada expressa | tiro em dobro por 6 s (+36 de dano) | 1 | - |
| E06 | Revoada de papel | 14 aviões de 4 de dano (56) | 1 | 1-3 |
| E07 | Relógio parado | 4 s de câmera lenta | 0,85 | 2-3 |
| E08 | Mala postal | apanha as cartas e traz mais 3 | 1 | 3-2 |
| E09 | Quindão gigante | 75 de dano/s, raio 80, apaga tiros | 1 | 4-3 |
| E10 | Fogos de artifício | 10 estouros de 11 (110) | 0,9 | 4-5 |
| E11 | Redemoinho postal | 4 s: 22/s no chefe, 10/s nos outros, engole tiros | 0,85 | 5-4 |
| E102 | Rajada elétrica | limpa os tiros, 40 de dano em todos, para os inimigos e o chefe por 2 s | 0,85 | capítulo 2, 2-3 |
| E103 | Esfera de energia | bola que sobe engolindo tiros, 30 de dano/s, no máximo 75 no chefe | 1 | capítulo 2, 3-3 |
| E104 | Buraco negro | 3 s puxando tiros e inimigos comuns, depois implode com 70 | 0,85 | capítulo 2, 4-3 |
| E105 | Chuva de meteoros | 5 meteoros de 16 que quicam por 4 s | 1 | capítulo 2, 5-3 |
| E201 | Grande onda | apaga os tiros, 50 de dano em tudo e empurra os inimigos 110 px | 0,9 | capítulo 3, 1-4 |
| E202 | Muralha de gelo | 5 s de um muro à frente que segura os tiros e anda junto; ao quebrar, 20 de dano em tudo | 0,85 | capítulo 3, 3-5 |

O E101 (Torpedo) está na seção do capítulo 2, mais abaixo.

## P. Poderes, pilotos e equipamentos

Onde: nomes em `src/equipe.ts`; números em `src/cenas/Fase.ts`. Até 5 poderes ligados, numa lista só que vale para todos os aviões. Especial, piloto e equipamento são escolhidos para cada avião.

| Nº | Nome | Efeito |
|---|---|---|
| P01 | Tanque cheio | começa com 25% do especial |
| P02 | Pontaria | +8% de dano |
| P03 | Ferradura | ímã nível 1 |
| P04 | Casco duro | +0,8 s de proteção |
| P05 | Couro grosso | +1 coração |
| P06 | Hélice afinada | +8% de tiros |
| P07 | Capa de chuva | começa com escudo |
| P08 | Gorjeta gorda | cartas +50% pontos |
| P09 | Lancheira | cura 1 a cada 12 cartas |
| P10 | Professora | +10% de experiência |
| P11 | Ás do correio | especial carrega +20% |
| P12 | Segunda chance | 1 vez por fase não cai |
| P13 | Arrancada | golpe enche 30% do especial |
| P14 | Amigo pombo | começa com o pombo |
| P15 | Jeitinho | área de dano 20% menor |
| P16 | Selo premiado | reforço do céu 20% mais cedo |
| P17 | Caça-chefe | +12% de dano nos chefes |
| P18 | Troco do correio | 2 s de proteção ao usar o especial |
| P19 | Pressa de entrega | +20% de tiros com 1 coração |
| P20 | Isca de carta | cartas 25% mais cedo |
| P21 | Piloto Tico | ímã nível 1 |
| P22 | Piloto Dona Gansa | +1 coração |
| P23 | Piloto Rato Faísca | especial carrega +25% |
| P24 | Piloto Professora Coruja | +15% de experiência |
| P25 | Hélice de cobre | +10% de tiros |
| P26 | Tinta forte | +10% de dano |
| P102 | Respiro | ao levar um golpe, apaga os tiros num raio de 90 |
| P103 | Paraquedas guiado | o reforço do céu cai perto do avião |
| P104 | Escudo teimoso | o Guarda-correio volta 25% mais rápido |
| P105 | Ombro amigo | no grupo, a carta Reviver aparece +15% |
| P106 | Última carta | com 1 coração, ganha um escudo (1 vez por fase) |
| P121 | Piloto Dona Calma (90 estrelas) | +0,5 s de proteção depois de um golpe |
| P122 | Piloto Lupita (105) | cartas 15% mais cedo |
| P123 | Piloto Tatu Tampinha (120) | área de dano 10% menor |
| P124 | Piloto Neco (140) | começa a fase com 15% do especial |
| P126 | Lastro | vento e gravidade empurram pela metade |
| P127 | Apito de alerta | os avisos dos chefes piscam e apitam |
| P128 | Paraquedas reserva | com 1 coração, cai um reforço (1 vez por fase) |
| P129 | Para-choque de cortiça (fase 2-2 do capítulo 3) | trombada em inimigo comum não fere; volta em 12 s |
| P130 | Galochas de borracha (fase 5-2 do capítulo 3) | raio e lava do cenário não ferem; volta em 20 s |
| P131 | Piloto Seu Jabuti (180 estrelas) | perigo do cenário pela metade: vento, gravidade, cipó e gelo pesam metade (não soma com o Lastro) e, de raio e lava, um golpe em cada dois não fere |

Nenhum dos itens P102 a P131 aumenta o dano ou a quantidade de tiros.
| P27 | Colete de lona | segura o primeiro golpe |
| P28 | Lata de reserva | começa com 50% do especial |

## B. Chefes, um por um

A vida se divide em partes iguais entre as etapas. Na troca de etapa os tiros somem, o chefe para 2 s e o grupo ganha um reforço. Nos chefes de `chefes-de-elite.ts` e `chefes-novos.ts`, cada etapa libera um golpe novo (B..1 na primeira, B..2 na segunda e assim por diante).

Tiros marcados com "vel." ainda são multiplicados por G05. "T" é G08.

"Com reforços" = Carimbo pesado, Manivela e Selo duplo no nível 1, mais o Carimbaço quando enche.

### B01 · 1-1 · Balão Bartolomeu (elite)

Onde: `src/chefes-do-correio.ts`, `Balao`. Etapas: Lastro → Nuvens amigas → Furado!.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 989 | 1406 | 1933 |
| Tempo para matar sem reforço | 5 min 05 s | 7 min 11 s | 9 min 57 s |
| Tempo para matar com reforços | 2 min 16 s | 3 min 09 s | 4 min 21 s |
| Tiros por segundo | 1 | 1,7 | 2,3 |
| Máximo de tiros na tela | 11 | 16 | 18 |

- **B01.1** Sacos de areia (todas): 2/2/3 colunas marcadas; a cada 2,8/2,2/2 s.
- **B01.2** Nuvenzinhas (etapa 2): mantém 2/2/3 a cada 10/8/6 s.
- **B01.3** Ar escapando (etapa 3, alterna com os sacos): roda de 7/9/11 tiros, vel. 125; pausa 1,4/1/0,9 s.

### B02 · 1-2 · Rainha Corvo (elite)

Onde: `src/chefes-do-correio.ts`, `Rainha`. Etapas: Penas ao vento → Rasante → O bando inteiro.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 989 | 1406 | 1933 |
| Tempo para matar sem reforço | 3 min 10 s | 4 min 37 s | 6 min 33 s |
| Tempo para matar com reforços | 1 min 33 s | 2 min 10 s | 3 min 06 s |
| Tiros por segundo | 1,5 | 2,6 | 3,6 |
| Máximo de tiros na tela | 15 | 21 | 26 |

- **B02.1** Penas (todas): 2 leques na etapa 1, 3 depois, de 5/7/9 penas, vel. 165; pausa 1,9/1,4/1,2 s.
- **B02.2** Rasante (etapas 2 e 3, alterna): faixa de 140 marcada, desce a 426/495/575.
- **B02.3** Bando de corvos (etapa 3): mantém 2/2/3 a cada 10/8/6 s.

### B03 · 1-3 · Capitão Jorro (elite)

Onde: `src/chefes-do-correio.ts`, `Baleia`. Etapas: Maré → Ressaca → Tromba d'água.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 989 | 1406 | 1933 |
| Tempo para matar sem reforço | 2 min 47 s | 3 min 56 s | 5 min 24 s |
| Tempo para matar com reforços | 74 s | 1 min 44 s | 2 min 22 s |
| Tiros por segundo | 1,3 | 2 | 3,1 |
| Máximo de tiros na tela | 19 | 17 | 22 |

- **B03.1** Jatos e bolhas (etapas 1 e 2): 2/2/3 jatos + leque de 3/5/7 bolhas, vel. 130; pausa 2,8/2,1/2 s.
- **B03.2** Ressaca (etapas 2 e 3): 5 jatos em fila com um buraco; pausa 3,8/2,9/2,7 s.
- **B03.3** Tromba (etapa 3): 2,6 s, 2/2/3 bolhas a cada 0,22 s, vel. 145; pausa 1,5/1,1/1 s.

### B04 · 1-4 · Maestro Trovoada (chefão)

Onde: `src/chefe.ts`, `Maestro`; `CHEFE` no config. Etapas: Ensaio → Temporal → Gran finale.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1286 | 1828 | 2513 |
| Tempo para matar sem reforço | 3 min 37 s | 5 min 09 s | 7 min 09 s |
| Tempo para matar com reforços | 1 min 36 s | 2 min 15 s | 3 min 10 s |
| Tiros por segundo | 2,3 | 3,2 | 4,8 |
| Máximo de tiros na tela | 21 | 19 | 24 |

- **B04.1** Leque de notas (etapa 1): 5/7/9 notas, vel. 160; a cada 2,4/1,9/1,7 s.
- **B04.2** Raios em colunas (etapas 2 e 3): 2/2/3 colunas de 56; pausa 1,6/1,2/1 s. Na etapa 2 mantém 2/2/3 nuvenzinhas.
- **B04.3** Espiral (etapa 3, alterna com os raios): 3 s, 2/2/3 braços, 1 nota a cada 0,2 s; pausa 1,5/1,1/1 s.

### B05 · 2-1 · Dona Zumbidela (elite)

Onde: `src/chefes-de-elite.ts`, `Zumbidela`. Etapas: Ferroadas → Enxame → Colmeia em fúria.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1137 | 1617 | 2223 |
| Tempo para matar sem reforço | 6 min 44 s | 9 min 48 s | 13 min 47 s |
| Tempo para matar com reforços | 2 min 51 s | 4 min 02 s | 5 min 36 s |
| Tiros por segundo | 1,5 | 3,1 | 5,6 |
| Máximo de tiros na tela | 14 | 18 | 25 |

- **B05.1** 3 ferroadas miradas de 2/4/6, vel. 205. Próximo golpe em 3,1/2,3/1,9 s.
- **B05.2** Enxame: mantém 2/2/3 abelhas + roda de 10/12/14, vel. 120. Próximo golpe em 3,5/2,6/2,2 s.
- **B05.3** 2 ferrões gigantes cruzando em X por avião. Próximo golpe em 3,9/2,9/2,5 s.

### B06 · 2-2 · Capitão Rabiola (elite)

Onde: `src/chefes-de-elite.ts`, `Rabiola`. Etapas: Cerol → Vendaval → Ao abordar!.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1137 | 1617 | 2223 |
| Tempo para matar sem reforço | 4 min 57 s | 7 min 03 s | 9 min 39 s |
| Tempo para matar com reforços | 2 min 12 s | 3 min 03 s | 4 min 10 s |
| Tiros por segundo | 1,1 | 2,3 | 3,7 |
| Máximo de tiros na tela | 17 | 22 | 24 |

- **B06.1** Cerol: 2/2/3 linhas atravessando. Próximo golpe em 3,6/2,6/2,3 s.
- **B06.2** Vendaval de 2,2 s (empurra 70) + 4 leques de 3/5/7, vel. 150. Próximo golpe em 4/3/2,6 s.
- **B06.3** 3 mergulhos em zigue-zague + roda de 9/11/13, vel. 125. Próximo golpe em 3,9/2,9/2,5 s.

### B07 · 2-3 · Xerife Espinho (elite)

Onde: `src/chefes-de-elite.ts`, `Espinho`. Etapas: Duelo → Bola de palha → Lei do deserto.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1137 | 1617 | 2223 |
| Tempo para matar sem reforço | 3 min 11 s | 4 min 31 s | 6 min 12 s |
| Tempo para matar com reforços | 1 min 32 s | 2 min 08 s | 2 min 55 s |
| Tiros por segundo | 1,3 | 1,8 | 2,4 |
| Máximo de tiros na tela | 26 | 30 | 33 |

- **B07.1** 3 saques dos dois braços (8 tiros), vel. 190. Próximo golpe em 3,2/2,4/2,1 s.
- **B07.2** 2/2/3 bolas de palha quicando. Próximo golpe em 4/2,9/2,5 s.
- **B07.3** 2 rodas de 16/18/20 com vão, vel. 135. Próximo golpe em 3,6/2,7/2,3 s.

### B08 · 2-4 · Major Espantalho (elite)

Onde: `src/chefes-de-elite.ts`, `Espantalho`. Etapas: Semeadura → Espanta-pássaros → Ceifa.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1137 | 1617 | 2223 |
| Tempo para matar sem reforço | 3 min 25 s | 4 min 56 s | 7 min 38 s |
| Tempo para matar com reforços | 86 s | 2 min 04 s | 2 min 57 s |
| Tiros por segundo | 2,4 | 4,8 | 7,4 |
| Máximo de tiros na tela | 20 | 28 | 31 |

- **B08.1** 3 leques de semente, de 2/4/6 até 4/6/8, vel. 180. Próximo golpe em 3,2/2,4/2,1 s.
- **B08.2** Mantém 2/2/3 corvos + roda de 11/13/15, vel. 125. Próximo golpe em 3,6/2,7/2,3 s.
- **B08.3** 3/3/4 foices caindo nas colunas. Próximo golpe em 3,9/2,9/2,5 s.

### B09 · 2-5 · Barão Ventoinha (chefão)

Onde: `src/barao.ts`, `Barao`. Etapas: Moagem → Ventania → Moinho doido.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1479 | 2102 | 2890 |
| Tempo para matar sem reforço | 4 min 09 s | 5 min 56 s | 8 min 10 s |
| Tempo para matar com reforços | 1 min 50 s | 2 min 36 s | 3 min 37 s |
| Tiros por segundo | 4,1 | 6 | 10,3 |
| Máximo de tiros na tela | 30 | 28 | 38 |

- **B09.1** Sacos que estouram (todas): 2/2/3 sacos, cada um vira 6/8/10 grãos, vel. 135; pausa 2,6/2/1,8 s.
- **B09.2** Ventania (etapas 2 e 3): 3,2 s empurrando 100/121/152; 3 grãos a cada 1,1/0,9/0,8 s. Mantém 3/3/4 abelhas.
- **B09.3** Pás (etapa 3): 3,2 s, 3/3/4 grãos a cada 0,24 s, vel. 140; pausa 1,5/1,1/1 s.

### B10 · 3-1 · Seu Ponteiro (elite)

Onde: `src/chefes-de-elite.ts`, `Ponteiro`. Etapas: Tique-taque → Hora do rush → Meia-noite.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1286 | 1828 | 2513 |
| Tempo para matar sem reforço | 3 min 36 s | 5 min 06 s | 7 min 00 s |
| Tempo para matar com reforços | 1 min 36 s | 2 min 14 s | 3 min 02 s |
| Tiros por segundo | 4,8 | 7,6 | 10,3 |
| Máximo de tiros na tela | 36 | 41 | 40 |

- **B10.1** 3 rodas de 14/16/18 com vão, vel. 120. Próximo golpe em 4/3/2,6 s.
- **B10.2** 1 ponteiro de luz varre o céu (2,6 s). Próximo golpe em 4,5/3,3/2,8 s.
- **B10.3** 2 ponteiros se fecham + leque de 3, vel. 150. Próximo golpe em 4,2/3,1/2,7 s.

### B11 · 3-2 · Coronel Nevasca (elite)

Onde: `src/chefes-de-elite.ts`, `Nevasca`. Etapas: Guerra de neve → Geada → Avalanche.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1286 | 1828 | 2513 |
| Tempo para matar sem reforço | 3 min 36 s | 5 min 06 s | 7 min 00 s |
| Tempo para matar com reforços | 1 min 35 s | 2 min 13 s | 3 min 02 s |
| Tiros por segundo | 3,7 | 5,4 | 6,9 |
| Máximo de tiros na tela | 38 | 39 | 39 |

- **B11.1** Bolão em cada avião (vira 6 flocos) + leque de 3/5/7, vel. 160. Próximo golpe em 3,6/2,7/2,3 s.
- **B11.2** 4 fileiras de flocos com corredor, vel. 190. Próximo golpe em 4,1/3,1/2,6 s.
- **B11.3** 3/3/4 bolões gigantes rolando. Próximo golpe em 3,9/2,9/2,5 s.

### B12 · 3-3 · Tio Brasa (elite)

Onde: `src/chefes-de-elite.ts`, `Brasa`. Etapas: Cusparada → Chuva de pedra → Erupção.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1286 | 1828 | 2513 |
| Tempo para matar sem reforço | 3 min 36 s | 5 min 06 s | 7 min 01 s |
| Tempo para matar com reforços | 1 min 36 s | 2 min 14 s | 3 min 02 s |
| Tiros por segundo | 2,7 | 5,4 | 9,1 |
| Máximo de tiros na tela | 23 | 28 | 33 |

- **B12.1** 4 leques de 3/5/7 faíscas, vel. 175. Próximo golpe em 3,5/2,6/2,2 s.
- **B12.2** 2 pedras de fogo por avião. Próximo golpe em 3,9/2,9/2,5 s.
- **B12.3** Erupção: 14 pulsos de 2/2/3 brasas + 2/2/3 pedras. Próximo golpe em 4,6/3,4/3 s.

### B13 · 3-4 · Seu Tinteiro (elite)

Onde: `src/chefes-de-elite.ts`, `Tinteiro`. Etapas: Respingos → Borrões → Maré de tinta.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1286 | 1828 | 2513 |
| Tempo para matar sem reforço | 3 min 36 s | 5 min 06 s | 7 min 01 s |
| Tempo para matar com reforços | 1 min 35 s | 2 min 13 s | 3 min 02 s |
| Tiros por segundo | 2 | 4 | 6,3 |
| Máximo de tiros na tela | 52 | 52 | 52 |

- **B13.1** 4 leques alternando 3/5/7 e 1/3/5, vel. 170. Próximo golpe em 3,6/2,6/2,3 s.
- **B13.2** 2 borrões por avião. Próximo golpe em 3,9/2,9/2,5 s.
- **B13.3** 2 ondas de 3 fileiras com corredor, vel. 200. Próximo golpe em 5,2/3,9/3,4 s.

### B14 · 3-5 · Dona Tesoura (elite)

Onde: `src/chefes-de-elite.ts`, `Tesoura`. Etapas: Alfinetadas → Corte reto → Picote geral.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1286 | 1828 | 2513 |
| Tempo para matar sem reforço | 5 min 33 s | 7 min 53 s | 10 min 49 s |
| Tempo para matar com reforços | 2 min 10 s | 3 min 01 s | 4 min 09 s |
| Tiros por segundo | 2,4 | 3,3 | 4 |
| Máximo de tiros na tela | 14 | 16 | 17 |

- **B14.1** 3 vezes 4 agulhas, vel. 195. Próximo golpe em 3,4/2,5/2,1 s.
- **B14.2** 3/3/4 cortes de cima a baixo. Próximo golpe em 4/2,9/2,5 s.
- **B14.3** 2 cortes em X + roda de 13/15/17, vel. 130. Próximo golpe em 4,2/3,1/2,7 s.

### B15 · 3-6 · Dona Gaveta (chefão)

Onde: `src/gaveta.ts`, `Gaveta`. Etapas: Expediente → Carimbada → Greve geral.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1671 | 2376 | 3267 |
| Tempo para matar sem reforço | 4 min 40 s | 6 min 45 s | 9 min 10 s |
| Tempo para matar com reforços | 2 min 04 s | 2 min 56 s | 4 min 03 s |
| Tiros por segundo | 3,9 | 5,8 | 11,3 |
| Máximo de tiros na tela | 51 | 54 | 67 |

- **B15.1** Leques de envelopes (todas): 2 na etapa 1, 3 depois, de 5/7/9, vel. 165; pausa 2,4/1,7/1,6 s.
- **B15.2** Carimbadas (etapas 2 e 3): 3/3/4 marcas de raio 42; pausa 2,6/2/1,9 s. Mantém 2/2/3 selos.
- **B15.3** Greve (etapa 3): 3,6 s de chuva com corredor de 124, uma fileira a cada 0,62 s, vel. 190; pausa 1,6/1,2/1 s.

### B16 · 4-1 · Dona Lamparina (elite)

Onde: `src/chefes-novos.ts`, `Lamparina`. Etapas: Pavio aceso → Chuva de luzes → Incêndio de papel.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1434 | 2039 | 2803 |
| Tempo para matar sem reforço | 4 min 29 s | 6 min 21 s | 8 min 43 s |
| Tempo para matar com reforços | 2 min 09 s | 3 min 04 s | 4 min 11 s |
| Tiros por segundo | 2 | 3,7 | 5,7 |
| Máximo de tiros na tela | 38 | 35 | 32 |

- **B16.1** 3 leques de 3/5/7, vel. 170. Próximo golpe em 3,4/2,5/2,1 s.
- **B16.2** 2 estouros por avião (raio 48). Próximo golpe em 3,6/2,7/2,3 s.
- **B16.3** Espiral de 3 braços, 14 pulsos, vel. 135 + leque de 3. Próximo golpe em 4,8/3,6/3,1 s.

### B17 · 4-2 · Mestre Bambu (elite)

Onde: `src/chefes-novos.ts`, `Bambu`. Etapas: Aquecimento → Golpe do junco → Faixa preta.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1434 | 2039 | 2803 |
| Tempo para matar sem reforço | 4 min 45 s | 6 min 45 s | 9 min 16 s |
| Tempo para matar com reforços | 2 min 07 s | 3 min 01 s | 4 min 08 s |
| Tiros por segundo | 2 | 3,2 | 4,4 |
| Máximo de tiros na tela | 20 | 24 | 28 |

- **B17.1** 2 rodas de 10/12/14, vel. 150. Próximo golpe em 3,2/2,4/2,1 s.
- **B17.2** 2/2/3 varas cortando de lado a lado. Próximo golpe em 3,9/2,9/2,5 s.
- **B17.3** Cortes em X em cada avião + leque de 3/5/7, vel. 200. Próximo golpe em 4,2/3,1/2,7 s.

### B18 · 4-3 · Dona Carpa (elite)

Onde: `src/chefes-novos.ts`, `Carpa`. Etapas: Borbulhas → Correnteza → Enchente.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1434 | 2039 | 2803 |
| Tempo para matar sem reforço | 4 min 01 s | 5 min 42 s | 7 min 49 s |
| Tempo para matar com reforços | 1 min 45 s | 2 min 29 s | 3 min 23 s |
| Tiros por segundo | 3,3 | 6 | 8,9 |
| Máximo de tiros na tela | 50 | 52 | 51 |

- **B18.1** 3 rodas de 6/8/10 bolhas, vel. 105. Próximo golpe em 3,6/2,7/2,3 s.
- **B18.2** Correnteza de 2,4 s (empurra 65) + 4 leques de 2/4/6, vel. 160. Próximo golpe em 4/3/2,6 s.
- **B18.3** 2 corredores de 3 fileiras, um de baixo e um de cima, vel. 190. Próximo golpe em 5,4/4/3,5 s.

### B19 · 4-4 · Zé Zabumba (elite)

Onde: `src/chefes-novos.ts`, `Zabumba`. Etapas: Marcação → Baião → Quadrilha.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1434 | 2039 | 2803 |
| Tempo para matar sem reforço | 4 min 47 s | 6 min 48 s | 9 min 20 s |
| Tempo para matar com reforços | 2 min 08 s | 3 min 03 s | 4 min 09 s |
| Tiros por segundo | 3,9 | 6,3 | 8,5 |
| Máximo de tiros na tela | 33 | 37 | 38 |

- **B19.1** 3 rodas de 14/16/18 com vão, vel. 140. Próximo golpe em 4/2,9/2,5 s.
- **B19.2** 3 estouros por avião (raio 42). Próximo golpe em 3,9/2,9/2,5 s.
- **B19.3** 4 badalos rolando + roda de 11/13/15, vel. 130. Próximo golpe em 4,5/3,3/2,8 s.

### B20 · 4-5 · Mestre Rojão (chefão)

Onde: `src/chefes-novos.ts`, `Rojao`. Etapas: Estalinhos → Busca-pé → Girândola → Show final.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1864 | 2650 | 3644 |
| Tempo para matar sem reforço | 5 min 12 s | 7 min 23 s | 10 min 09 s |
| Tempo para matar com reforços | 2 min 35 s | 3 min 40 s | 5 min 02 s |
| Tiros por segundo | 3,4 | 4,9 | 6 |
| Máximo de tiros na tela | 57 | 49 | 41 |

- **B20.1** 2 fogos por avião (raio 46), cada um solta 6 faíscas, vel. 115. Próximo golpe em 3,8/2,8/2,4 s.
- **B20.2** 3 rojões cruzando + leque de 3/5/7 (vel. 190) + 1 estouro. Próximo golpe em 4,1/3,1/2,6 s.
- **B20.3** Girândola: espiral de 4 braços, 18 pulsos, vel. 130. Próximo golpe em 4,6/3,4/3 s.
- **B20.4** Show: fogos + espiral de 2 braços + roda de 15/17/19, vel. 150. Próximo golpe em 5,4/4/3,5 s.

### B21 · 5-1 · Guarda Chaveiro (elite)

Onde: `src/chefes-novos.ts`, `Chaveiro`. Etapas: Ronda → Trancas → Segurança máxima.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1780 | 2531 | 3479 |
| Tempo para matar sem reforço | 4 min 58 s | 7 min 03 s | 9 min 41 s |
| Tempo para matar com reforços | 2 min 38 s | 3 min 42 s | 5 min 05 s |
| Tiros por segundo | 2,4 | 3,4 | 4,1 |
| Máximo de tiros na tela | 46 | 48 | 50 |

- **B21.1** 4 leques de 3 e 4 chaves, vel. 215. Próximo golpe em 3,5/2,6/2,2 s.
- **B21.2** 3/3/4 grades de pé e 1 deitada. Próximo golpe em 4,6/3,4/3 s.
- **B21.3** Corredor de 4 fileiras (vel. 200) + roda de 12/14/16. Próximo golpe em 4,8/3,6/3,1 s.

### B22 · 5-2 · Sapo Selador (elite)

Onde: `src/chefes-novos.ts`, `Sapo`. Etapas: Coaxo → Saltos → Brejo fervendo.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1780 | 2531 | 3479 |
| Tempo para matar sem reforço | 4 min 58 s | 7 min 04 s | 9 min 42 s |
| Tempo para matar com reforços | 2 min 11 s | 3 min 04 s | 4 min 12 s |
| Tiros por segundo | 1 | 1,9 | 3 |
| Máximo de tiros na tela | 14 | 16 | 22 |

- **B22.1** 3 leques de 4/6/8, 2/4/6 e 4/6/8, vel. 180. Próximo golpe em 3,5/2,6/2,2 s.
- **B22.2** Selo cai 3 vezes onde o avião está (na etapa 3 espirra 5 bolhas). Próximo golpe em 4,2/3,1/2,7 s.
- **B22.3** 6 bolhas grandes subindo + roda de 11/13/15, vel. 120. Próximo golpe em 4,6/3,4/3 s.

### B23 · 5-3 · Madame Traça (elite)

Onde: `src/chefes-novos.ts`, `Mariposa`. Etapas: Poeira → Voo cego → Roeção.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1780 | 2531 | 3479 |
| Tempo para matar sem reforço | 7 min 21 s | 10 min 24 s | 14 min 17 s |
| Tempo para matar com reforços | 3 min 14 s | 4 min 32 s | 6 min 13 s |
| Tiros por segundo | 3,9 | 5,4 | 6,5 |
| Máximo de tiros na tela | 36 | 39 | 45 |

- **B23.1** Espiral de 3 braços, 10 pulsos, vel. 125. Próximo golpe em 3,9/2,9/2,5 s.
- **B23.2** 2 nuvens de pó e 2 estouros por avião. Próximo golpe em 4,1/3,1/2,6 s.
- **B23.3** 3 rodas de 15/17/19 com vão + leque de 2/4/6, vel. 220. Próximo golpe em 4,5/3,3/2,8 s.

### B24 · 5-4 · Dom Cadeado (elite)

Onde: `src/chefes-novos.ts`, `Cadeado`. Etapas: Trinco → Correntes → Cofre fechado.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1780 | 2531 | 3479 |
| Tempo para matar sem reforço | 4 min 58 s | 7 min 03 s | 9 min 41 s |
| Tempo para matar com reforços | 2 min 11 s | 3 min 04 s | 4 min 12 s |
| Tiros por segundo | 2,5 | 4 | 5,4 |
| Máximo de tiros na tela | 22 | 29 | 33 |

- **B24.1** 2 rodas de 13/15/17 com vão, vel. 135. Próximo golpe em 3,6/2,6/2,3 s.
- **B24.2** 3 correntes em leque. Próximo golpe em 3,6/2,7/2,3 s.
- **B24.3** 2 grades e 2 estouros por avião. Próximo golpe em 4,3/3,2/2,8 s.

### B25 · 5-5 · Capitão Engrenagem (elite)

Onde: `src/chefes-novos.ts`, `Engrenagem`. Etapas: Ajuste → Esteira → Sobrecarga.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1780 | 2531 | 3479 |
| Tempo para matar sem reforço | 4 min 58 s | 7 min 03 s | 9 min 41 s |
| Tempo para matar com reforços | 2 min 24 s | 3 min 21 s | 4 min 37 s |
| Tiros por segundo | 6,4 | 8,9 | 10,4 |
| Máximo de tiros na tela | 45 | 41 | 40 |

- **B25.1** Espiral de 4 braços, 12 pulsos, vel. 145. Próximo golpe em 3,6/2,7/2,3 s.
- **B25.2** Esteira de 2,6 s (empurra 85) + 4 engrenagens rolando. Próximo golpe em 4,3/3,2/2,8 s.
- **B25.3** Espiral de 3 braços + estouros + leque de 3/5/7, vel. 210. Próximo golpe em 4,8/3,6/3,1 s.

### B26 · 5-6 · Sombra Carteira (elite)

Onde: `src/chefes-novos.ts`, `Sombra`. Etapas: Imitação → Rasante → Eclipse.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1780 | 2531 | 3479 |
| Tempo para matar sem reforço | 8 min 06 s | 11 min 30 s | 15 min 48 s |
| Tempo para matar com reforços | 3 min 27 s | 4 min 52 s | 6 min 40 s |
| Tiros por segundo | 2,5 | 3,4 | 4 |
| Máximo de tiros na tela | 50 | 48 | 42 |

- **B26.1** 6 disparos duplos das asas, vel. 200. Próximo golpe em 3,9/2,9/2,5 s.
- **B26.2** Cortes em cruz em cada avião. Próximo golpe em 3,9/2,9/2,5 s.
- **B26.3** Espiral de 3 braços + corredor de 3 fileiras, vel. 210. Próximo golpe em 5,1/3,8/3,3 s.

### B27 · 5-7 · Conde Extravio (chefão)

Onde: `src/chefes-novos.ts`, `Extravio`. Etapas: Extraviadas → Devolvidas → Selos de chumbo → Buraco sem fundo → Último endereço.

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2314 | 3290 | 4523 |
| Tempo para matar sem reforço | 6 min 27 s | 9 min 10 s | 12 min 35 s |
| Tempo para matar com reforços | 2 min 49 s | 3 min 58 s | 5 min 27 s |
| Tiros por segundo | 4,4 | 6,9 | 9,2 |
| Máximo de tiros na tela | 52 | 52 | 52 |

- **B27.1** 3 leques de 5/7/9 e 4/6/8, vel. 175. Próximo golpe em 3,5/2,6/2,2 s.
- **B27.2** Corredores de cartas, de baixo (vel. 185) e de cima (vel. 200). Próximo golpe em 5,4/4/3,5 s.
- **B27.3** 3 estouros por avião + roda de 13/15/17, vel. 130. Próximo golpe em 4,5/3,3/2,8 s.
- **B27.4** Buraco puxa por 2,8 s + 4 rodas de 15/17/19, vel. 125. Próximo golpe em 5/3,7/3,2 s.
- **B27.5** Cortes em X + espiral + estouros. Próximo golpe em 5,6/4,2/3,6 s.

## Capítulo 2 · números (sem estragar a surpresa)

Aqui ficam só os números. Os nomes e os golpes de cada chefe estão no fim do `CAPITULO-2-SEGREDOS.md`.

### B101 · Capítulo 2 · fase 1-1 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1335 | 1898 | 2610 |
| Tempo para matar sem reforço | 3 min 47 s | 5 min 18 s | 7 min 38 s |
| Tempo para matar com reforços | 1 min 39 s | 2 min 22 s | 3 min 28 s |
| Tiros por segundo | 1,3 | 1,9 | 2,9 |
| Tiros/s do equivalente no capítulo 1 | 1 | 1,7 | 2,3 |
| Máximo de tiros na tela | 16 | 17 | 18 |

### B102 · Capítulo 2 · fase 1-2 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1335 | 1898 | 2610 |
| Tempo para matar sem reforço | 5 min 44 s | 8 min 12 s | 11 min 54 s |
| Tempo para matar com reforços | 2 min 17 s | 3 min 11 s | 4 min 29 s |
| Tiros por segundo | 1,3 | 2,3 | 3,7 |
| Tiros/s do equivalente no capítulo 1 | 1,5 | 2,6 | 3,6 |
| Máximo de tiros na tela | 19 | 30 | 36 |

### B103 · Capítulo 2 · fase 1-3 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1335 | 1898 | 2610 |
| Tempo para matar sem reforço | 3 min 44 s | 5 min 18 s | 7 min 17 s |
| Tempo para matar com reforços | 1 min 38 s | 2 min 19 s | 3 min 10 s |
| Tiros por segundo | 1,3 | 2 | 2,6 |
| Tiros/s do equivalente no capítulo 1 | 1,3 | 2 | 3,1 |
| Máximo de tiros na tela | 8 | 10 | 12 |

### B104 · Capítulo 2 · fase 1-4 (chefão)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1736 | 2468 | 3392 |
| Tempo para matar sem reforço | 4 min 53 s | 6 min 59 s | 9 min 38 s |
| Tempo para matar com reforços | 2 min 08 s | 3 min 01 s | 4 min 13 s |
| Tiros por segundo | 2 | 3,6 | 5,3 |
| Tiros/s do equivalente no capítulo 1 | 2,3 | 3,2 | 4,8 |
| Máximo de tiros na tela | 14 | 22 | 25 |

### B105 · Capítulo 2 · fase 2-1 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1535 | 2183 | 3001 |
| Tempo para matar sem reforço | 4 min 34 s | 6 min 29 s | 8 min 54 s |
| Tempo para matar com reforços | 2 min 19 s | 3 min 15 s | 4 min 25 s |
| Tiros por segundo | 1,6 | 2,9 | 5,3 |
| Tiros/s do equivalente no capítulo 1 | 1,5 | 3,1 | 5,5 |
| Máximo de tiros na tela | 14 | 22 | 32 |

### B106 · Capítulo 2 · fase 2-2 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1535 | 2183 | 3001 |
| Tempo para matar sem reforço | 4 min 18 s | 6 min 05 s | 8 min 22 s |
| Tempo para matar com reforços | 1 min 54 s | 2 min 40 s | 3 min 37 s |
| Tiros por segundo | 1,2 | 2,4 | 4 |
| Tiros/s do equivalente no capítulo 1 | 1,1 | 2,3 | 3,7 |
| Máximo de tiros na tela | 18 | 25 | 27 |

### B107 · Capítulo 2 · fase 2-3 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1535 | 2183 | 3001 |
| Tempo para matar sem reforço | 4 min 18 s | 6 min 06 s | 8 min 22 s |
| Tempo para matar com reforços | 1 min 54 s | 2 min 40 s | 3 min 38 s |
| Tiros por segundo | 1,4 | 1,7 | 2,6 |
| Tiros/s do equivalente no capítulo 1 | 1,3 | 1,8 | 2,4 |
| Máximo de tiros na tela | 14 | 15 | 15 |

### B108 · Capítulo 2 · fase 2-4 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1535 | 2183 | 3001 |
| Tempo para matar sem reforço | 8 min 28 s | 12 min 03 s | 18 min 08 s |
| Tempo para matar com reforços | 3 min 34 s | 5 min 00 s | 7 min 00 s |
| Tiros por segundo | 2,8 | 4,7 | 8,1 |
| Tiros/s do equivalente no capítulo 1 | 2,4 | 4,8 | 7,4 |
| Máximo de tiros na tela | 32 | 43 | 59 |

### B109 · Capítulo 2 · fase 2-5 (chefão)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1996 | 2838 | 3901 |
| Tempo para matar sem reforço | 5 min 48 s | 8 min 23 s | 12 min 08 s |
| Tempo para matar com reforços | 2 min 29 s | 3 min 29 s | 4 min 53 s |
| Tiros por segundo | 3,9 | 6,1 | 9,7 |
| Tiros/s do equivalente no capítulo 1 | 4 | 6,1 | 10,4 |
| Máximo de tiros na tela | 64 | 68 | 77 |

### B110 · Capítulo 2 · fase 3-1 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1736 | 2468 | 3392 |
| Tempo para matar sem reforço | 4 min 51 s | 6 min 53 s | 9 min 27 s |
| Tempo para matar com reforços | 2 min 07 s | 3 min 00 s | 4 min 06 s |
| Tiros por segundo | 4,9 | 7,1 | 10,2 |
| Tiros/s do equivalente no capítulo 1 | 4,8 | 7,6 | 10,3 |
| Máximo de tiros na tela | 39 | 45 | 52 |

### B111 · Capítulo 2 · fase 3-2 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1736 | 2468 | 3392 |
| Tempo para matar sem reforço | 4 min 52 s | 6 min 54 s | 9 min 52 s |
| Tempo para matar com reforços | 2 min 08 s | 3 min 03 s | 4 min 06 s |
| Tiros por segundo | 3,7 | 5,4 | 7,1 |
| Tiros/s do equivalente no capítulo 1 | 3,7 | 5,4 | 6,9 |
| Máximo de tiros na tela | 63 | 68 | 77 |

### B112 · Capítulo 2 · fase 3-3 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1736 | 2468 | 3392 |
| Tempo para matar sem reforço | 4 min 54 s | 7 min 00 s | 9 min 39 s |
| Tempo para matar com reforços | 2 min 08 s | 3 min 03 s | 4 min 12 s |
| Tiros por segundo | 2,9 | 5,2 | 8,8 |
| Tiros/s do equivalente no capítulo 1 | 2,7 | 5,4 | 9,1 |
| Máximo de tiros na tela | 27 | 37 | 54 |

### B113 · Capítulo 2 · fase 3-4 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1736 | 2468 | 3392 |
| Tempo para matar sem reforço | 11 min 23 s | 16 min 09 s | 22 min 14 s |
| Tempo para matar com reforços | 4 min 54 s | 6 min 57 s | 9 min 30 s |
| Tiros por segundo | 2,2 | 4 | 6,2 |
| Tiros/s do equivalente no capítulo 1 | 2 | 4 | 6,3 |
| Máximo de tiros na tela | 33 | 33 | 36 |

### B114 · Capítulo 2 · fase 3-5 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1736 | 2468 | 3392 |
| Tempo para matar sem reforço | 4 min 51 s | 6 min 53 s | 9 min 27 s |
| Tempo para matar com reforços | 2 min 07 s | 3 min 00 s | 4 min 06 s |
| Tiros por segundo | 2,4 | 3,6 | 4 |
| Tiros/s do equivalente no capítulo 1 | 2,4 | 3,3 | 4 |
| Máximo de tiros na tela | 29 | 36 | 32 |

### B115 · Capítulo 2 · fase 3-6 (chefão)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2256 | 3208 | 4410 |
| Tempo para matar sem reforço | 6 min 17 s | 8 min 57 s | 12 min 17 s |
| Tempo para matar com reforços | 2 min 46 s | 3 min 55 s | 5 min 22 s |
| Tiros por segundo | 3,5 | 5,4 | 11,4 |
| Tiros/s do equivalente no capítulo 1 | 3,9 | 5,9 | 11,4 |
| Máximo de tiros na tela | 52 | 65 | 84 |

### B116 · Capítulo 2 · fase 4-1 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1936 | 2752 | 3784 |
| Tempo para matar sem reforço | 8 min 56 s | 12 min 42 s | 17 min 26 s |
| Tempo para matar com reforços | 3 min 39 s | 5 min 07 s | 7 min 02 s |
| Tiros por segundo | 1,9 | 3,8 | 6 |
| Tiros/s do equivalente no capítulo 1 | 2 | 3,7 | 5,7 |
| Máximo de tiros na tela | 25 | 34 | 39 |

### B117 · Capítulo 2 · fase 4-2 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1936 | 2752 | 3784 |
| Tempo para matar sem reforço | 5 min 24 s | 7 min 42 s | 10 min 34 s |
| Tempo para matar com reforços | 2 min 22 s | 3 min 20 s | 4 min 38 s |
| Tiros por segundo | 1,8 | 3,3 | 4,5 |
| Tiros/s do equivalente no capítulo 1 | 2 | 3,2 | 4,4 |
| Máximo de tiros na tela | 30 | 36 | 48 |

### B118 · Capítulo 2 · fase 4-3 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1936 | 2752 | 3784 |
| Tempo para matar sem reforço | 5 min 24 s | 7 min 40 s | 10 min 32 s |
| Tempo para matar com reforços | 2 min 22 s | 3 min 19 s | 4 min 34 s |
| Tiros por segundo | 3,5 | 6 | 8,9 |
| Tiros/s do equivalente no capítulo 1 | 3,3 | 6 | 8,9 |
| Máximo de tiros na tela | 35 | 44 | 49 |

### B119 · Capítulo 2 · fase 4-4 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1936 | 2752 | 3784 |
| Tempo para matar sem reforço | 5 min 24 s | 7 min 40 s | 10 min 32 s |
| Tempo para matar com reforços | 2 min 22 s | 3 min 19 s | 4 min 34 s |
| Tiros por segundo | 3,9 | 6 | 8,1 |
| Tiros/s do equivalente no capítulo 1 | 3,9 | 6,3 | 8,5 |
| Máximo de tiros na tela | 36 | 43 | 41 |

### B120 · Capítulo 2 · fase 4-5 (chefão)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2517 | 3578 | 4919 |
| Tempo para matar sem reforço | 7 min 01 s | 9 min 58 s | 13 min 43 s |
| Tempo para matar com reforços | 3 min 03 s | 4 min 20 s | 5 min 57 s |
| Tiros por segundo | 3,3 | 5,1 | 6,2 |
| Tiros/s do equivalente no capítulo 1 | 3,4 | 4,9 | 6 |
| Máximo de tiros na tela | 37 | 47 | 45 |

### B121 · Capítulo 2 · fase 5-1 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2043 | 2904 | 3992 |
| Tempo para matar sem reforço | 6 min 42 s | 9 min 31 s | 13 min 05 s |
| Tempo para matar com reforços | 2 min 55 s | 4 min 07 s | 5 min 39 s |
| Tiros por segundo | 2,5 | 3,5 | 4,4 |
| Tiros/s do equivalente no capítulo 1 | 2,4 | 3,4 | 4,1 |
| Máximo de tiros na tela | 19 | 26 | 23 |

### B122 · Capítulo 2 · fase 5-2 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2043 | 2904 | 3992 |
| Tempo para matar sem reforço | 6 min 42 s | 9 min 31 s | 13 min 05 s |
| Tempo para matar com reforços | 2 min 55 s | 4 min 07 s | 5 min 39 s |
| Tiros por segundo | 1 | 1,9 | 3,3 |
| Tiros/s do equivalente no capítulo 1 | 1 | 1,9 | 3 |
| Máximo de tiros na tela | 10 | 11 | 14 |

### B123 · Capítulo 2 · fase 5-3 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2043 | 2904 | 3992 |
| Tempo para matar sem reforço | 6 min 42 s | 9 min 32 s | 13 min 05 s |
| Tempo para matar com reforços | 2 min 56 s | 4 min 08 s | 5 min 42 s |
| Tiros por segundo | 3,6 | 5,1 | 7,2 |
| Tiros/s do equivalente no capítulo 1 | 3,9 | 5,4 | 6,5 |
| Máximo de tiros na tela | 30 | 35 | 42 |

### B124 · Capítulo 2 · fase 5-4 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2043 | 2904 | 3992 |
| Tempo para matar sem reforço | 6 min 42 s | 9 min 31 s | 13 min 04 s |
| Tempo para matar com reforços | 2 min 55 s | 4 min 07 s | 5 min 40 s |
| Tiros por segundo | 2,6 | 3,9 | 4,9 |
| Tiros/s do equivalente no capítulo 1 | 2,5 | 4 | 5,4 |
| Máximo de tiros na tela | 28 | 32 | 34 |

### B125 · Capítulo 2 · fase 5-5 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2043 | 2904 | 3992 |
| Tempo para matar sem reforço | 7 min 06 s | 10 min 14 s | 15 min 41 s |
| Tempo para matar com reforços | 3 min 00 s | 4 min 11 s | 5 min 54 s |
| Tiros por segundo | 6,3 | 8,5 | 9,4 |
| Tiros/s do equivalente no capítulo 1 | 6,4 | 8,9 | 10,4 |
| Máximo de tiros na tela | 77 | 79 | 68 |

### B126 · Capítulo 2 · fase 5-6 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2043 | 2904 | 3992 |
| Tempo para matar sem reforço | 11 min 55 s | 16 min 58 s | 23 min 18 s |
| Tempo para matar com reforços | 5 min 01 s | 7 min 05 s | 9 min 45 s |
| Tiros por segundo | 2,4 | 3,6 | 3,8 |
| Tiros/s do equivalente no capítulo 1 | 2,5 | 3,4 | 4 |
| Máximo de tiros na tela | 33 | 38 | 38 |

### B127 · Capítulo 2 · fase 5-7 (super chefão, com escudo)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2344 | 3332 | 4581 |
| Tempo para matar sem reforço | 8 min 43 s | 12 min 25 s | 17 min 04 s |
| Tempo para matar com reforços | 3 min 48 s | 5 min 22 s | 7 min 24 s |
| Tiros por segundo | 4,4 | 6,9 | 10 |
| Tiros/s do equivalente no capítulo 1 | 4,4 | 6,9 | 9,2 |
| Máximo de tiros na tela | 35 | 41 | 47 |

Nas áreas 2 a 5, os tiros por segundo de cada chefe são acertados em `src/capitulo2/ritmo.ts` (fácil, normal, difícil). Os chefes da área 5 têm o escudo K04; o tempo acima já conta o escudo.

| Nº | Prêmio | Números |
|---|---|---|
| R101 | Reforço que se ganha na 1-1 | 1/2/3 projéteis a cada 3 s, 6 de dano cada, em linha reta, sem quicar |
| P125 | Equipamento que se ganha na 1-2 | neblina pela metade, para o grupo todo |
| E101 | Especial que se ganha na 1-3 | 3 projéteis de 25 de dano (75), carga 1 |
| P101 | Poder que se ganha na 1-4 | troca as 3 cartas uma vez por fase |

Novidades de cada área (`src/capitulo2/mecanicas.ts`):

| Nº | Área | Números |
|---|---|---|
| K11 | 2 | faixas de aurora em 36% e 60% da tela, 70 de largura, empurram os tiros com 90 de aceleração |
| K12 | 3 | cada tiro inimigo quica uma vez nas bordas |
| K13 | 4 | gravidade: 4,5 s de calma, 1,2 s de aviso, 3,5 s puxando (avião 40/s, tiros 80) |
| K04 | 5 | escudo do chefe: 5% da vida por etapa, tirado da própria vida |

## Capítulo 3 · números (sem estragar a surpresa)

Só as áreas 1 a 5 estão programadas. Os nomes e os golpes estão no `CAPITULO-3-SEGREDOS.md`.

| Nº | Item | Valor |
|---|---|---|
| K201 | Vida dos chefes, sobre a base do capítulo 1 | ×1,6 (`VIDA_DO_CAPITULO_3`) |
| K202 | Força dos inimigos comuns sobre a fase gêmea do capítulo 1 | +4 |
| K203 | Tiros por segundo dos chefes | até 15% do gêmeo (acerto em `src/capitulo2/ritmo.ts`) |
| K205 | Aviso do vento da praia | aviso do modo + 0,3 s |
| K206 | Vento no fácil | metade da força |
| K207 | Vida dos chefes por área, da 1 à 6 | 1 · 1,12 · 1,26 · 1,42 · 1,6 · 1,8 (`VIDA_DA_AREA_DO_CAPITULO_3`) |
| K208 | Cipó no fácil | prende metade do tempo |
| K209 | Agressividade das ondas | tiros disparados e tiros na tela, na média, 2% acima das fases equivalentes do capítulo 2, nos três modos (pedido do dono em 2026-12-28). O que muda é a roda da água-viva e do cogumelo voador (`RODA_DO_CAPITULO_3`) |
| K210 | Roda na praia (tiros, intervalo, velocidade) | fácil 3 · ×1,3 · 130 / normal 4 · ×1,3 · 130 / difícil 6 · ×1,15 · 130 |
| K211 | Roda na mata (tiros, intervalo, velocidade) | fácil 6 · ×1 · 105 / normal 6 · ×1,05 · 98 / difícil 10 · ×0,96 · 108 |
| K212 | Ondas da serra: floco e bola de neve (pingos por vez, intervalo, velocidade) | fácil 2 · ×1,09 · 150 / normal 2 · ×1,14 · 150 / difícil 4 · ×1,16 · 150. A bola de neve usa o leque do modo e só o intervalo daqui |
| K213 | Gelo no fácil | escorrega metade do tempo |
| K214 | Aviso do gelo | aviso do modo + 0,3 s |
| K215 | Ondas do deserto: cacto balão e escorpião (espinhos na roda, intervalo, velocidade, ferrões por vez) | fácil 6 · ×1,09 · 108 · 2 / normal 7 · ×1,17 · 100 · 2 / difícil 10 · ×1,03 · 100 · 2. Os ferrões saem a 1,4 vez a velocidade dos espinhos |
| K216 | Miragem no fácil | metade das cópias |
| K217 | Aviso da miragem | aviso do modo + 0,3 s |
| K218 | Ondas da tempestade: guarda-chuva virado e Gotão (pingos do guarda-chuva por vez, intervalo, velocidade) | fácil 3 · ×0,87 · 160 / normal 3 · ×0,83 · 157 / difícil 7 · ×0,95 · 126. Os pingos do Gotão saem 15 px/s mais rápidos; a faísca da nuvem é sempre 238 |
| K219 | Raio no fácil | 1 por vez (2 nos outros modos) |
| K220 | Aviso do raio | aviso do modo + 0,3 s |
| K221 | Alívio das áreas 3 a 5 (`ALIVIO_DO_CAPITULO_3`): vale por cima dos números do modo; a área 2 e o normal e o difícil da área 1 não mudam. Intervalo entre tiros dos comuns · vida dos comuns · velocidade de todo tiro · aviso a mais · inimigos a menos na tela · quanto o chefe atira · perseguição | fácil, área 1: só o intervalo ×0,95 (5% mais tiros). Fácil, área 3: ×1,4 · ×0,8 · ×0,88 · +0,15 s · 1 · ×0,75 · ×1. Fácil, área 4: ×1,2 · ×0,88 · ×0,93 · +0,1 s · 1 · ×0,9 · ×1. Fácil, área 5: ×1,32 · ×0,84 · ×0,9 · +0,15 s · 1 · ×0,82 · ×1, com 30% mais calmaria entre os raios. Normal, áreas 3 a 5: ×1,45 · ×0,8 · ×0,87 · +0,15 s · 1 · ×0,75 · ×0,6. Difícil, área 3: ×1,65 · ×0,75 · ×0,83 · +0,2 s · 2 · ×0,65 · ×0,5. Difícil, áreas 4 e 5: ×1,3 · ×0,82 · ×0,91 · +0,1 s · 1 · ×0,85 · ×0,7 |
| K222 | Ondas do vulcão: roda dos inimigos da área 6 (tiros, intervalo, velocidade) | fácil 6 · ×1,1 · 100 / normal 8 · ×1,05 · 105 / difícil 10 · ×1 · 115 |
| K223 | Alívio da área 6 (mesma ordem de K221, mais a folga entre os jatos de lava) | fácil ×1,5 · ×0,8 · ×0,85 · +0,2 s · 1 · ×0,65 · ×0,7 · folga ×1,5. Normal ×1,55 · ×0,78 · ×0,83 · +0,2 s · 1 · ×0,57 · ×0,5 · ×1,25. Difícil ×1,6 · ×0,76 · ×0,84 · +0,2 s · 2 · ×0,66 · ×0,4 · ×1,2 |
| K224 | Jato de lava (`LAVA`) | 2 por vez (1 no fácil), 54 de largura, fica 0,9 s, aviso do modo + 0,3 s, 5 s de calma (9 s com chefe), nunca chega ao pé da tela |
| K225 | Sopro gelado, nível 1 e 2 | a cada 6 s e 5 s; deixa inimigos e tiros do cone lentos por 2 s |
| K226 | Cristal congelante, nível 1 e 2 | a cada 5 s e 4 s; prende 1 ou 2 inimigos por 2 s com 6 de dano (chefe só leva o dano) |
| K227 | Bloco de gelo, nível 1 e 2 | a cada 7 s e 5 s; apaga a coluna de lava ou dá 12 de dano em volta |

A área 6 é medida com `node ferramentas/medir-dificuldade.mjs "c3-6-1,c3-6-2"` (com o `npm run dev` aberto): um piloto automático desvia e conta os corações perdidos. Na medida de 2026-12-28, a área 6 ficou cerca de 1 golpe por fase acima da área 5 em cada modo, com o normal bem abaixo do difícil.
| V01 | Vento da praia | sopra 2 s; calmaria de 7 s (10 s com chefe); leva o avião a 90 px/s e desvia os tiros a 80 px/s (`src/capitulo3/mecanicas.ts`) |
| V02 | Cipó da mata | 7 s sem cipó (10 s com chefe), atravessado 2,4 s, prende 1,5 s (o avião anda a 120 px/s); aviso do modo + 0,3 s; cobre até 64% da largura (`src/capitulo3/mecanicas.ts`) |
| V03 | Gelo da serra | 6 s sem placa (10 s com chefe), 3 placas por 4 s, raio 38, escorrega 1 s, sem tirar coração; nunca no pé da tela (até 70% da altura); o fogo derrete (`src/capitulo3/mecanicas.ts`) |
| V04 | Miragens do deserto | 6 s sem miragem (10 s com chefe), 4 cópias transparentes por 2 s (2 no fácil); não atiram, o tiro atravessa, não tiram coração; a água desfaz (recheio e cantil); nunca abaixo de 62% da altura (`src/capitulo3/mecanicas.ts`) |
| V05 | Raios da tempestade | 4,5 s sem raio (8 s com chefe), 2 alvos (1 no fácil), raio 30, o clarão dura 0,35 s e fere nos primeiros 0,18 s; tira 1 coração. A cada onda volta um perigo antigo (vento, cipó, gelo, miragem), um de cada vez; com o chefe, só os raios (`src/capitulo3/mecanicas.ts`) |

Em cada escolha de reforço dentro de uma área deste capítulo, uma das três cartas é da própria área (enquanto houver alguma abaixo do nível máximo). Os reforços e o especial da área estão nas tabelas R e E.

### B201 · Capítulo 3 · fase 1-1 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1582 | 2250 | 3093 |
| Tempo para matar sem reforço | 4 min 25 s | 6 min 17 s | 8 min 37 s |
| Tempo para matar com reforços | 1 min 56 s | 2 min 44 s | 3 min 46 s |
| Tiros por segundo | 1 | 1,6 | 2,3 |
| Tiros/s do equivalente no capítulo 1 | 1 | 1,7 | 2,4 |
| Máximo de tiros na tela | 18 | 18 | 20 |

### B202 · Capítulo 3 · fase 1-2 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1582 | 2250 | 3093 |
| Tempo para matar sem reforço | 4 min 25 s | 6 min 17 s | 8 min 37 s |
| Tempo para matar com reforços | 1 min 55 s | 2 min 44 s | 3 min 46 s |
| Tiros por segundo | 1,6 | 2,3 | 3,7 |
| Tiros/s do equivalente no capítulo 1 | 1,5 | 2,6 | 3,6 |
| Máximo de tiros na tela | 18 | 19 | 19 |

### B203 · Capítulo 3 · fase 1-3 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1582 | 2250 | 3093 |
| Tempo para matar sem reforço | 4 min 25 s | 6 min 17 s | 8 min 37 s |
| Tempo para matar com reforços | 1 min 55 s | 2 min 43 s | 3 min 45 s |
| Tiros por segundo | 1,4 | 2,1 | 2,7 |
| Tiros/s do equivalente no capítulo 1 | 1,3 | 2 | 3,1 |
| Máximo de tiros na tela | 18 | 27 | 25 |

### B204 · Capítulo 3 · fase 1-4 (chefão)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2057 | 2924 | 4021 |
| Tempo para matar sem reforço | 5 min 44 s | 8 min 09 s | 11 min 14 s |
| Tempo para matar com reforços | 2 min 32 s | 3 min 37 s | 5 min 02 s |
| Tiros por segundo | 2,4 | 3,7 | 5,2 |
| Tiros/s do equivalente no capítulo 1 | 2,3 | 3,5 | 4,9 |
| Máximo de tiros na tela | 24 | 26 | 30 |

### B205 · Capítulo 3 · fase 2-1 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1772 | 2520 | 3464 |
| Tempo para matar sem reforço | 4 min 58 s | 7 min 05 s | 9 min 40 s |
| Tempo para matar com reforços | 2 min 14 s | 3 min 10 s | 4 min 22 s |
| Tiros por segundo | 1,6 | 2,8 | 5,1 |
| Tiros/s do equivalente no capítulo 1 | 1,5 | 3,1 | 5,6 |
| Máximo de tiros na tela | 22 | 22 | 23 |

### B206 · Capítulo 3 · fase 2-2 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1772 | 2520 | 3464 |
| Tempo para matar sem reforço | 4 min 57 s | 7 min 02 s | 9 min 39 s |
| Tempo para matar com reforços | 2 min 32 s | 3 min 35 s | 4 min 55 s |
| Tiros por segundo | 1,2 | 2,2 | 3,9 |
| Tiros/s do equivalente no capítulo 1 | 1,1 | 2,3 | 3,7 |
| Máximo de tiros na tela | 13 | 17 | 25 |

### B207 · Capítulo 3 · fase 2-3 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1772 | 2520 | 3464 |
| Tempo para matar sem reforço | 5 min 02 s | 7 min 10 s | 9 min 53 s |
| Tempo para matar com reforços | 2 min 12 s | 3 min 06 s | 4 min 17 s |
| Tiros por segundo | 1,4 | 1,7 | 2,7 |
| Tiros/s do equivalente no capítulo 1 | 1,3 | 1,8 | 2,4 |
| Máximo de tiros na tela | 16 | 16 | 18 |

### B208 · Capítulo 3 · fase 2-4 (chefão)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2304 | 3275 | 4503 |
| Tempo para matar sem reforço | 6 min 25 s | 9 min 08 s | 12 min 33 s |
| Tempo para matar com reforços | 2 min 49 s | 3 min 57 s | 5 min 28 s |
| Tiros por segundo | 4 | 6,3 | 10 |
| Tiros/s do equivalente no capítulo 1 | 4,1 | 6,1 | 10,4 |
| Máximo de tiros na tela | 30 | 34 | 39 |

### B209 · Capítulo 3 · fase 3-1 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1994 | 2834 | 3897 |
| Tempo para matar sem reforço | 5 min 34 s | 7 min 54 s | 10 min 51 s |
| Tempo para matar com reforços | 2 min 25 s | 3 min 26 s | 4 min 43 s |
| Tiros por segundo | 4,8 | 6,9 | 10,7 |
| Tiros/s do equivalente no capítulo 1 | 4,8 | 7,6 | 10,3 |
| Máximo de tiros na tela | 50 | 56 | 59 |

### B210 · Capítulo 3 · fase 3-2 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1994 | 2834 | 3897 |
| Tempo para matar sem reforço | 5 min 43 s | 8 min 07 s | 11 min 11 s |
| Tempo para matar com reforços | 2 min 29 s | 3 min 32 s | 4 min 51 s |
| Tiros por segundo | 3,3 | 4,8 | 6,5 |
| Tiros/s do equivalente no capítulo 1 | 3,7 | 5,4 | 6,9 |
| Máximo de tiros na tela | 21 | 30 | 34 |

### B211 · Capítulo 3 · fase 3-3 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1994 | 2834 | 3897 |
| Tempo para matar sem reforço | 5 min 34 s | 7 min 54 s | 10 min 51 s |
| Tempo para matar com reforços | 2 min 25 s | 3 min 26 s | 4 min 43 s |
| Tiros por segundo | 2,6 | 6 | 9,3 |
| Tiros/s do equivalente no capítulo 1 | 2,7 | 5,4 | 9,1 |
| Máximo de tiros na tela | 22 | 33 | 31 |

### B212 · Capítulo 3 · fase 3-4 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 1994 | 2834 | 3897 |
| Tempo para matar sem reforço | 5 min 39 s | 8 min 04 s | 11 min 07 s |
| Tempo para matar com reforços | 2 min 27 s | 3 min 31 s | 4 min 50 s |
| Tiros por segundo | 2,1 | 3,6 | 6,2 |
| Tiros/s do equivalente no capítulo 1 | 2 | 4 | 6,3 |
| Máximo de tiros na tela | 21 | 26 | 30 |

### B213 · Capítulo 3 · fase 3-5 (chefão)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2592 | 3685 | 5066 |
| Tempo para matar sem reforço | 7 min 13 s | 10 min 16 s | 14 min 06 s |
| Tempo para matar com reforços | 3 min 10 s | 4 min 27 s | 6 min 08 s |
| Tiros por segundo | 4,3 | 6,7 | 11,8 |
| Tiros/s do equivalente no capítulo 1 | 3,9 | 6 | 11,3 |
| Máximo de tiros na tela | 44 | 47 | 58 |

### B214 · Capítulo 3 · fase 4-1 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2247 | 3194 | 4392 |
| Tempo para matar sem reforço | 6 min 50 s | 9 min 49 s | 13 min 49 s |
| Tempo para matar com reforços | 2 min 56 s | 4 min 20 s | 6 min 00 s |
| Tiros por segundo | 2 | 3,9 | 5,2 |
| Tiros/s do equivalente no capítulo 1 | 2 | 3,7 | 5,7 |
| Máximo de tiros na tela | 27 | 30 | 30 |

### B215 · Capítulo 3 · fase 4-2 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2247 | 3194 | 4392 |
| Tempo para matar sem reforço | 6 min 16 s | 8 min 54 s | 12 min 13 s |
| Tempo para matar com reforços | 2 min 43 s | 3 min 51 s | 5 min 18 s |
| Tiros por segundo | 2,1 | 3,4 | 4,4 |
| Tiros/s do equivalente no capítulo 1 | 2 | 3,2 | 4,4 |
| Máximo de tiros na tela | 25 | 24 | 24 |

### B216 · Capítulo 3 · fase 4-3 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2247 | 3194 | 4392 |
| Tempo para matar sem reforço | 8 min 04 s | 12 min 53 s | 18 min 34 s |
| Tempo para matar com reforços | 3 min 31 s | 5 min 29 s | 8 min 02 s |
| Tiros por segundo | 3,6 | 6,6 | 9,4 |
| Tiros/s do equivalente no capítulo 1 | 3,3 | 6 | 8,9 |
| Máximo de tiros na tela | 32 | 35 | 37 |

### B217 · Capítulo 3 · fase 4-4 (chefão)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2921 | 4153 | 5709 |
| Tempo para matar sem reforço | 8 min 22 s | 12 min 00 s | 17 min 09 s |
| Tempo para matar com reforços | 3 min 36 s | 5 min 03 s | 7 min 03 s |
| Tiros por segundo | 3 | 4,6 | 5,8 |
| Tiros/s do equivalente no capítulo 1 | 3,4 | 4,9 | 6 |
| Máximo de tiros na tela | 35 | 38 | 38 |

### B218 · Capítulo 3 · fase 5-1 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2532 | 3599 | 4948 |
| Tempo para matar sem reforço | 7 min 05 s | 10 min 06 s | 13 min 54 s |
| Tempo para matar com reforços | 3 min 05 s | 4 min 21 s | 6 min 02 s |
| Tiros por segundo | 2,6 | 5,1 | 7,8 |
| Tiros/s do equivalente no capítulo 1 | 2,4 | 4,8 | 7,5 |
| Máximo de tiros na tela | 24 | 27 | 31 |

### B219 · Capítulo 3 · fase 5-2 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2532 | 3599 | 4948 |
| Tempo para matar sem reforço | 7 min 04 s | 10 min 01 s | 13 min 46 s |
| Tempo para matar com reforços | 3 min 04 s | 4 min 21 s | 5 min 58 s |
| Tiros por segundo | 2,5 | 3 | 4 |
| Tiros/s do equivalente no capítulo 1 | 2,4 | 3,3 | 4 |
| Máximo de tiros na tela | 28 | 28 | 30 |

### B220 · Capítulo 3 · fase 5-3 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2532 | 3599 | 4948 |
| Tempo para matar sem reforço | 7 min 04 s | 10 min 03 s | 13 min 48 s |
| Tempo para matar com reforços | 3 min 04 s | 4 min 22 s | 5 min 59 s |
| Tiros por segundo | 4 | 6,4 | 8,5 |
| Tiros/s do equivalente no capítulo 1 | 3,9 | 6,3 | 8,5 |
| Máximo de tiros na tela | 47 | 49 | 52 |

### B221 · Capítulo 3 · fase 5-4 (elite)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 2532 | 3599 | 4948 |
| Tempo para matar sem reforço | 7 min 04 s | 10 min 01 s | 13 min 46 s |
| Tempo para matar com reforços | 3 min 04 s | 4 min 21 s | 5 min 58 s |
| Tiros por segundo | 2,6 | 3,6 | 3,8 |
| Tiros/s do equivalente no capítulo 1 | 2,4 | 3,4 | 4,1 |
| Máximo de tiros na tela | 21 | 22 | 20 |

### B222 · Capítulo 3 · fase 5-5 (chefão)

|  | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida | 3291 | 4679 | 6433 |
| Tempo para matar sem reforço | 9 min 10 s | 13 min 02 s | 17 min 54 s |
| Tempo para matar com reforços | 3 min 59 s | 5 min 41 s | 7 min 46 s |
| Tiros por segundo | 4,8 | 7,3 | 9,3 |
| Tiros/s do chefão final do capítulo 1 | 4,4 | 6,9 | 9,2 |
| Máximo de tiros na tela | 36 | 38 | 46 |

## Como os números foram medidos

`node ferramentas/medir-ondas.mjs` mede quanto duram as ondas e com que nível se chega ao chefe.

`node ferramentas/medir-chefes.mjs` roda as 54 lutas no próprio jogo (aceita o endereço, um filtro de fase como `"^c2"` e `sem-kit`). O avião fica sempre embaixo do chefe e não leva dano, por isso o tempo é o mais curto possível: quem desvia demora mais. Os tiros por segundo variam um pouco a cada medição.
