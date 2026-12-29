# Planta do jogo ArKraft

## Estado atual e próxima etapa
- Capítulo 1 (as 5 áreas): o dono está testando e pede ajustes pelos números do `BALANCEAMENTO.md`.
- Capítulo 2: plano em `CAPITULO-2.md` (surpresas em `CAPITULO-2-SEGREDOS.md`). Área 1 (ondas C2.0 e C2.1) publicada em 2026-12-27. Áreas 2 a 5, prêmios e história final (ondas C2.2 a C2.6) programadas e publicadas em 2026-12-28, com autorização do dono; falta o teste dele no celular. O dono dispensou, só para isso, a regra de uma onda por vez com teste. Código em `src/capitulo2/`. Coop com o conteúdo novo ainda não testado em celulares. Regra do convidado no Coop (pedido do dono em 2026-12-28): a fase ganha no jogo de um amigo fica salva e pode ser rejogada, com os prêmios dela, mas não abre a fase, a área, o capítulo nem a história seguintes até ele chegar nela sozinho.
- Capítulo 3: plano em `CAPITULO-3.md` (surpresas em `CAPITULO-3-SEGREDOS.md`), feito uma área por vez, a pedido do dono (2026-12-28). Área 1 testada no link e publicada no site em 2026-12-28, a pedido do dono. Área 2 programada em seguida (fases, chefes, reforços, um avião e roupas), depois a Área 3 (serra: fases, chefes, gelo, reforços e um especial). As áreas 2 e 3 foram publicadas no site em 2026-12-28, a pedido do dono. Depois a Área 4 (deserto: fases, chefes, miragens, reforços e a bolinha d'água), publicada no site em 2026-12-28. Depois a Área 5 (tempestade: fases, chefes, raios com os perigos antigos voltando, reforços e inimigos), publicada no site em 2026-12-28 com o nível das áreas 3 a 5 revisto e o nome ArKraft. A área 6 (vulcão: cinco fases, chefes, lava, reforços de gelo e roupas) foi programada em 2026-12-28 e publicada no site em 2026-12-29, junto com os ajustes do hangar; com ela o capítulo 3 tem as seis áreas. Ajustes do teste do dono (2026-12-28): o mapa do capítulo 3 virou um mapa de carteiro desdobrado (cada área pinta o seu terreno; as próximas seguem o mesmo padrão, `src/capitulo3/mapa-papel.ts`), o desenho cortado de chefes foi corrigido e as ondas ficaram 2% acima das do capítulo 2 nos três modos (K209). Código em `src/capitulo3/`.
- Projeto do zero. Partes 1 a 5 e a etapa 6 programadas; falta o teste do dono no celular. Áreas 4 e 5 programadas e publicadas a pedido do dono; falta o teste dele no celular.
- Controle do protótipo aprovado pelo dono (2026-12-26).
- Plano técnico aprovado. Onda 1 aprovada pelo dono. Ondas 1 a 5 aprovadas pelo dono. Onda 6 programada: publicação e teste no celular adiados pelo dono; a seguir, escolher a próxima fase de trabalho.
- "Testar chefão" só aparece com `#teste` no endereço; `#fps` mostra a fluidez. Abaixo de 45 fps o grão se desliga sozinho.
- O link de teste dentro do Claude não instala como app; a instalação só funciona no site publicado.
- Código no GitHub: https://github.com/Treinadorlala/Ar-nave (trabalho na nuvem vai para uma branch `claude/`). Repositório público desde 2026-12-27. Publicado em https://treinadorlala.github.io/Ar-nave/ pelo `.github/workflows/publicar.yml`, que roda a cada envio para a main (só enviar com autorização do dono). Coop ainda não testado em celulares reais (no computador, com servidores locais, foi conferido com 2 e 3 jogadores no capítulo 2). Cada jogador vê os três aviões e só o próprio botão de especial.
- Link privado de teste do jogo: https://claude.ai/artifact/8X5GiQy56KmMx24kFsnoSX (atualizado em 2026-12-28 com o capítulo 2 inteiro e as áreas 1 a 5 do capítulo 3; essa versão abre com `#teste`, tudo liberado, e não tem coop)
- Protótipo: `prototipo/index.html` (Canvas puro, só para teste, não vai para produção). Link privado: https://claude.ai/artifact/1hs7vNC4Pnjr3bUxjx62ZE
- O protótipo não tem som, chefão, recorde salvo, modos de dificuldade nem instalação (PWA).

- Banner de instalar na primeira visita (pedido do dono, 2026-12-28; publicado no site; aguardando teste no celular). Android com Chrome ou parecido: um toque instala quando o navegador oferece; senão mostra o caminho. iPhone e Firefox não deixam a página instalar sozinha: mostra o passo a passo. Dentro de outro app (Instagram etc.): abrir no Chrome ou copiar o link. Em `src/instalar.ts`.

- Mão e som (pedido do dono, 2026-12-28; publicado no site; aguardando teste no celular). Na primeira partida o jogo pergunta se a pessoa é destra ou canhota (troca em Ajustes); só o botão do especial muda de lado, pois o avião já segue o dedo em qualquer lugar. "Som" (Ajustes e pausa) abre: som geral, música e efeitos de 0 a 100% de 25 em 25. Em `src/janelas.ts`, `src/som.ts` e `src/opcoes.ts`; vale por aparelho, não entra no save.

- Aviso de liberação (pedido do dono, 2026-12-28; publicado no site; aguardando teste no celular). Ao fim da fase, um quadro grande mostra cada avião, roupa, especial, reforço, piloto, equipamento ou poder liberado, e só sai no toque. Substitui a linha pequena. Em `avisarLiberados` (`src/janelas.ts`) e `src/equipe.ts`. No Coop, se o anfitrião começar outra fase antes, o aviso do amigo fecha junto.

- Sala: o teclado fechava ao digitar o código (gravação do dono, Samsung Internet); corrigido e publicado em 2026-12-28; aguardando teste no celular.

## Visão (já dito pelo dono)
- Jogo para celular, em PWA (site instalável, com ícone na tela inicial), que também funcione no navegador.
- Estilo e temática inspirados em Cuphead (desenho animado dos anos 1930, chefões), mas o jogador pilota uma nave ou avião.
- Ocupar a tela cheia do celular.
- Critério de sucesso: a definir (perguntar ao dono).

## História (aprovada, nomes provisórios)
- Herói: Pipoca, um aviãozinho carteiro com rosto, que precisa entregar as cartas.
- Chefão: Maestro Trovoada, uma nuvem ranzinza que rege raios.

## Modos de dificuldade (aprovado)
O jogador escolhe antes da fase. Os textos dentro do jogo não citam Cuphead nem outro jogo.
- Fácil: para qualquer idade, mais vidas e ataques lentos.
- Normal: desafiante e justo, dá para perder, mas todo ataque forte avisa antes.
- Difícil: padrões que se aprendem perdendo (os ataques fortes continuam avisando).
- Números de cada modo: ver a tabela em "Fase e chefão".

## Telas e fluxo (parte 2, aguardando teste)
1. Menu (galpão dos correios): placa com as estrelas, avião, botão Iniciar e abas Cartas (maços e rever a história), Aventura e Ajustes (som e filme).
2. História: 3 quadros na primeira vez, com "Pular história"; mais um quadro ao recuperar o primeiro maço.
3. Mapa da ilha: 4 fases em um caminho, estrelas, cadeado nas fechadas; cinco selos no alto trocam de área, com as estrelas de cada uma.
4. Cartaz da fase: objetivos, recorde, escolha do modo (Normal já marcado) e Iniciar.
5. Fase, com escolha de 3 reforços ao subir de nível.
6. Pausa: ao soltar o dedo ou o mouse (volta ao tocar e segurar), ao sair da frente, Esc ou P; mostra os reforços; "Recomeçar" e "Mapa" pedem dois toques. O especial pode ser tocado durante a pausa.
7. Fim: estrelas, pontos e recorde; Próxima fase, Jogar de novo ou Mapa. Depois do chefão: "Seguir viagem".

## Identidade e movimento
Paleta aprovada: Cartão-postal.

| Papel | Dia | Noite |
|---|---|---|
| Fundo (céu) | #F2E3C2 | #1F2A3A |
| Nuvens e superfícies | #FFF6E0 | #33445A |
| Texto e contorno | #2B1D17 | texto #F2E3C2, contorno #2B1D17 |
| Ação e Pipoca | #B8432F (texto #FFF8E7) | #D4583F (texto #1F1410) |
| Destaque (asas) | #4E8F87 | #6FB0A6 |
| Chefão | #8C9A96 | #8494A8 |

- Perigo (tiro inimigo): rosa #E8447A nos dois, com contorno escuro. Rosa não é usado em mais nada perigoso ou clicável.
- As vidas na tela precisam de cor diferente do rosa (a definir no DESIGN.md).
- Letras aprovadas (estilo Velho Oeste): Rye nos títulos e botões, Quicksand (peso 700) no texto. Gratuitas (Google Fonts), guardadas junto do jogo para funcionar sem internet. Tamanhos a definir no DESIGN.md.
- Movimento aprovado: desenho completo (chefão que estica e amassa, círculo entre telas, grão de filme e tremida leves, desligáveis; respeita "reduzir movimento").
- Detalhes visuais completos em `DESIGN.md`.

## Campanha "Cartas roubadas" (história aprovada pelo dono, 2026-12-26)
O Maestro espalha as cartas; cada ilha tem um chefão com um pedaço. São 3 ilhas: Correio (pronta), Moinho e Caixa Postal (parte 3).

Ilha do Correio, fases em sequência (concluir uma libera a próxima; `src/fases.ts`):

| Fase | Nome | O que tem |
|---|---|---|
| 1-1 | Primeira entrega | 2 ondas e o Balão Bartolomeu |
| 1-2 | Ninho dos corvos | 2 ondas e a Rainha Corvo |
| 1-3 | Dia de chuva | 3 ondas e o Capitão Jorro |
| 1-4 | O concerto do Maestro | 5 ondas e o chefão |

- Inimigos: nuvenzinha brava (um tiro), corvo (ziguezague e mergulho avisado), guarda-chuva (3 ou 5 tiros conforme o modo); ficam mais resistentes a cada onda, fase e modo.
- Chefão Maestro Trovoada, três etapas, sem barra de vida (pedido do dono): leque de notas; raios em colunas marcadas antes, mais nuvenzinhas; anoitece, espiral de notas com raios.
- Estrelas por fase: concluir; levar no máximo 1 golpe; apanhar 7 de cada 10 cartas. Valem o acumulado entre tentativas, por modo.
- Cartas caem a cada 6 s. Pontos: inimigo 100, carta 250, coração que sobrar 500.
- Pipoca: 1 de dano por tiro, 6 tiros por segundo. Especial: 30 de dano e limpa os tiros.
- Progresso, modo escolhido e história já vista ficam no aparelho (`pipoca.progresso`). Os recordes antigos, de antes do mapa, não são aproveitados.
- Com `#teste` no endereço, todas as fases ficam abertas e a 1-4 mostra "Testar chefão".

| Modo | Corações | Vida base dos chefes | Tiros inimigos | Aviso | Comportamento |
|---|---|---|---|---|---|
| Fácil | 4 | 989 | 0,95x | 0,85 s | parados na deles; 5 por vez |
| Normal | 4 | 1406 | 1,15x | 0,7 s | 25% mais inimigos, perseguem e se irritam com metade da vida |
| Difícil | 4 | 1933 | 1,45x | 0,5 s | 50% mais inimigos, miram à frente, leques maiores |

- Ajuste do difícil depois do teste do dono ("quase impossível"): inimigos atiram com menos frequência, 8 por vez em vez de 9, chefes um pouco mais espaçados e avião 15% menor (área de acerto junto). No fácil o dono achou tranquilo; o normal ele ainda não testou.
- Segundo teste do dono (com atenção, o difícil ficou fácil e os chefes caíam depressa): o corte de tiros dos inimigos no difícil passou de 30% para 25%, e a vida de todos os chefes (elite e de área) subiu 30% no fácil, 20% no normal e 10% no difícil (números dele).

## Redesenho visual (pedido do dono, 2026-12-26; aguardando teste)
- Visual refeito no clima das fases de avião mostradas pelo dono, com arte própria. Detalhes no `DESIGN.md`; substitui a paleta Cartão-postal no céu.

## Expansão (pedido do dono, 2026-12-26), por partes
Referência: telas e vídeo de um jogo de avião com mapa, pilotos, equipamentos, arquivo e escolha de 3 reforços. Aproveitado: a estrutura. Descartado: personagens e desenhos deles; loja e compras não foram pedidas.

| Parte | Entrega | Estado |
|---|---|---|
| 1 | Reforços na partida (3 cartas, raridade, adaptados ao momento) e dificuldade maior | programada; o dono seguiu para a parte 2 sem comentar a dificuldade |
| 2 | História, mapa de progressão com estrelas e menu inicial novo | aguardando teste do dono |
| 3 | Ilhas 2 e 3, com inimigos, chefões e cenários novos | Ilha do Moinho e Ilha da Caixa Postal programadas (aguardam teste) |
| 4 | Aviões e pilotos para liberar, com habilidade própria; equipamentos | programada (aguarda teste) |
| 5 | Arquivo de coleção (inimigos, histórias, aviões) | programada (aguarda teste) |

Reforços (pedido do dono): nenhuma fase começa com reforço. O 1º vem aos 3 segundos de voo (um para cada avião) e os seguintes quando a barrinha enche.

Reforço do céu (pedido do dono): a cada 15 segundos de jogo (em dupla 9, em trio 5) cai um paraquedas com um reforço sorteado entre os liberados, sem olhar o momento da partida. Quem encostar ganha; no nível máximo (ou curativo com a vida cheia) o especial passa a carregar 5% mais rápido até o fim da fase, acumulando (pedido do dono; número escolhido pelo Claude). É além das cartas de escolha.

Parte 1: a barra de nível enche com inimigos e cartas (e a cada virada do chefão); 12 reforços em `src/habilidades.ts` (comum, raro, épico); com 1 coração sempre aparece uma opção de defesa; sempre há uma de ataque.

## Um chefe por fase (pedido do dono, por ilhas; aguardando teste)
Todas as fases terminam em um chefe. Código em `src/chefes-do-correio.ts`. Só o chefe da última fase da ilha guarda o maço e aparece desenhado no mapa. Todo ataque é avisado antes.

| Fase | Chefe | Poderes | Vida |
|---|---|---|---|
| 1-1 | Balão Bartolomeu | sacos de areia em colunas; chama nuvens; furado, voa desgovernado e solta tiros em roda | elite |
| 1-2 | Rainha Corvo | leques de penas; rasante na faixa marcada; chama o bando | elite |
| 1-3 | Capitão Jorro (baleia) | jatos que sobem do mar; ressaca com um corredor livre; tromba d'água de bolhas | elite |

Chefes de elite (pedido do dono, 2026-12-27): todo caminho termina num chefe de elite próprio, diferente do chefão da área. Vida (ajuste do dono, 2026-12-27): o elite tem a vida base do modo multiplicada pela área (`VIDA_DA_AREA`: 1, 1,15, 1,3, 1,45, 1,8), e o chefão da área tem 30% a mais (`CHEFAO_DA_AREA`). Aura dourada e título "Elite". Cada um abre um golpe novo por etapa. Os de 2-1 a 3-3 estão em `src/chefes-de-elite.ts` e `src/arte-elites.ts`. No mapa só o chefão do fim da ilha aparece desenhado.

| Fase | Chefe de elite | Golpes |
|---|---|---|
| 2-1 | Dona Zumbidela (abelha-rainha) | ferroadas miradas; enxame e ferrões em roda; ferrões gigantes em X |
| 2-2 | Capitão Rabiola (pipa pirata) | linhas de cerol; vendaval com losangos; rabiola em zigue-zague |
| 2-3 | Xerife Espinho (cacto) | tiro dos dois braços; bolas de palha que quicam; rodas de espinhos com vão |
| 3-1 | Seu Ponteiro (relógio) | badaladas em roda; ponteiro de luz varrendo; dois ponteiros se fechando |
| 3-2 | Coronel Nevasca (boneco de neve) | bolões no alvo; cortina de flocos com corredor; avalanche |
| 3-3 | Tio Brasa (vulcãozinho) | faíscas em leque; pedras que deixam fogo; erupção em espiral |

Acabamento dos chefes (2026-12-27): contorno grosso, sombra, luz e aura que muda de cor por etapa; piscam, mexem as mãos, amassam ao levar tiro, fazem careta no golpe forte e na virada (com onda de choque); na última etapa ganham raios girando; ao perder, rodam, estouram e caem antes do quadro de fim. Quadros em `src/arte.ts` (`garantirQuadro`), animação em `src/chefe.ts`.

## Ilha do Moinho (parte 3, aguardando teste)
Abre depois da 1-4. Céu de fim de tarde, trigo e moinhos.

| Fase | Nome | O que tem |
|---|---|---|
| 2-1 | Trigal zumbindo | 3 ondas: abelhas em enxame, nuvenzinhas, corvos |
| 2-2 | Cata-ventos soltos | 2 ondas: cata-ventos que soltam grãos em roda, abelhas |
| 2-3 | Colheita em fuga | 3 ondas misturadas |
| 2-4 | A moagem do Barão | 5 ondas e o chefão |

- Abelha: voa em oito e dá uma ferroada rápida, avisada. Cata-vento: gira mais rápido antes de soltar a roda de grãos.
- Chefão Barão Ventoinha (vida da área 1,15x, mais os 30% de chefão), sem barra de vida: Moagem (sacos com o alvo marcado, que estouram em grãos); Ventania (setas avisam e o vento empurra o avião, com abelhas); Moinho doido (pás cuspindo grãos em espiral, sacos e vento, à noite).
- Ao recuperar o segundo maço há mais um quadro de história. A música do chefão é a mesma do Maestro (pode ganhar tema próprio).

## Ilha da Caixa Postal (parte 3, aguardando teste)
Abre depois da 2-4. Céu anil, vila dos correios. Fecha a história: o Maestro nunca tinha recebido uma carta.

| Fase | Nome | O que tem |
|---|---|---|
| 3-1 | Rua dos selos | 3 ondas: selos voadores, corvos, abelhas |
| 3-2 | Carimbos em fila | 3 ondas: carimbos que batem de cima, selos |
| 3-3 | Expediente lotado | 4 ondas com inimigos das três ilhas |
| 3-4 | O balcão da Dona Gaveta | 5 ondas e o chefão final |

- Selo: voa largo e solta gotas de cola em fila. Carimbo: corre para cima do avião, treme com aviso e desce reto.
- Chefão Dona Gaveta (vida da área 1,3x, mais os 30% de chefão), sem barra de vida: Expediente (leques de envelopes); Carimbada (marcas no chão antes de cada batida, com selos); Greve geral (à noite; chuva de cartas com um corredor livre marcado antes, carimbos e leques). Usa a música de chefão que já existe.

## Hangar, arquivo e instalação (partes 4 e 5 e etapa 6, 2026-12-27; aguardando teste)
Números escolhidos pelo Claude quando o dono pediu "implemente os próximos passos"; o dono pode mudar. Em `src/equipe.ts`.

| Avião | Especial de fábrica | Libera |
|---|---|---|
| Pipoca | Carimbaço: limpa os tiros e causa 30 de dano | desde o começo |
| Paçoca | Guarda-chuva: grupo protegido por 3,5 s e 10 de dano | desde o começo |
| Jujuba | Curativo: +1 coração em quem estiver pior (senão, 30 de dano); carrega 30% mais devagar | desde o começo |

- Pilotos, por estrelas: Tico o pardal (5, ímã de cartas), Dona Gansa (12, +1 coração), Rato Faísca (20, especial 25% mais rápido), Professora Coruja (28, +15% de experiência para o grupo).
- Equipamentos, por chefe de elite vencido: Hélice de cobre (1-2, cadência +10%), Tinta forte (2-1, dano +10%), Colete de lona (2-3, segura o primeiro golpe), Lata de reserva (3-2, começa com meio especial).
- Especial, piloto e equipamento são de cada avião, trocados no Hangar ou na sala (pedido do dono, 2026-12-28; antes piloto e equipamento eram um só para a frota). Os poderes são uma lista só, igual em todos os aviões. Em grupo, cada um leva o que escolheu no aparelho dele.
- Listas por cima da tela (poderes, roupas, especiais, aviões): um X para sair sem escolher; as compridas têm setas para voltar e avançar a página.
- Capítulo 3 ganhou dois equipamentos: Para-choque de cortiça (fase 2-2) e Galochas de borracha (fase 5-2). O capítulo 2 já tinha quatro.
- Arquivo (menu): inimigos, chefes e equipe, com silhueta do que falta. A história continua em "Cartas".
- Instalação: botão em Ajustes; ícones novos, desenhados pelo próprio jogo (`npm run icones`, com o `npm run dev` aberto e o Playwright).
- Desempenho: os quadros de animação dos chefes são desenhados ao abrir a fase, não no meio da luta. Falta medir no celular do dono (`#fps` no endereço).

### Especiais à escolha (pedido do dono, 2026-12-27; aguardando teste)
Qualquer avião usa qualquer especial, escolhido no Hangar ou na sala, em lista com explicação. Cada avião guarda o seu, e cada jogador do grupo escolhe o dele. O da tabela acima é só o de fábrica. Cinco vêm liberados (pedido do dono); Revoada abre ao vencer a 1-3, Relógio a 2-3 e Mala a 3-2.

| Especial | Efeito | Carga |
|---|---|---|
| Carimbaço | limpa os tiros, 30 de dano em tudo | normal |
| Guarda-chuva | grupo protegido 3,5 s, 10 de dano | normal |
| Curativo | limpa os tiros, +1 coração no pior (senão 30 de dano) | 30% mais lenta |
| Trovão de bolso | 80 no chefe, 25 em cada inimigo | normal |
| Rajada expressa | cadência em dobro por 6 s | normal, parada enquanto dura |
| Revoada de papel | 14 dobraduras que perseguem | normal |
| Relógio parado | inimigos, chefe e tiros deles a 35% por 4 s | 15% mais lenta |
| Mala postal | apanha as cartas da tela e traz mais 3 (contam para nível e resgate) | normal |

## Progressão (pedido do dono, 2026-12-27; aguardando teste)
Regra do dono: joga com qualquer avião, e o que se libera vale para todos. Nada é preso a um avião. Requisitos e números escolhidos pelo Claude. Em `src/equipe.ts`, `src/roupas.ts` e `src/jogador.ts`.

**Frota.** A aventura e as estrelas são uma só. O avião se escolhe na primeira partida, no mapa, no Hangar ou na sala. O dano por segundo é igual em todos; muda o jeito do tiro.

| Avião | Libera | Tiro | Especial de fábrica |
|---|---|---|---|
| Pipoca | começo | direto | Carimbaço |
| Paçoca | começo | duplo | Guarda-chuva |
| Jujuba | começo | rajadas de três | Curativo |
| Cocada | vencer a 2-2 | foguetão (um tiro vale três) | Trovão de bolso |
| Brigadeiro | vencer a 3-2 | chuva de tirinhos | Rajada expressa |

**Presente de boas-vindas** (pedido do dono), só dentro da sala e sem gravar: a primeira roupa de cada avião, os poderes Tanque cheio e Ferradura e o Foguete teleguiado. O progresso salvo no aparelho vale na sala (aviões, especiais, poderes, roupas, pilotos, equipamentos e reforços).

Em grupo, cada um usa os aviões que já liberou no próprio aparelho (os três primeiros são sempre livres).

**Poderes** (passivos, até 5 ligados por avião; qualquer avião usa qualquer um): Tanque cheio (1-1), Pontaria e Ferradura (1-2), Casco duro (1-3), Couro grosso (1-4), Hélice afinada (2-1), Capa de chuva e Gorjeta gorda (2-2), Lancheira (2-3), Professora (2-4), Ás do correio (3-1), Segunda chance e Arrancada (3-2), Amigo pombo (3-3), Jeitinho (3-4).

**Especiais à escolha:** ver acima. **Reforços da partida** que entram no sorteio ao vencer a fase: Foguete teleguiado (1-2), Selo bumerangue (1-4), Laser do farol (2-1), Hélices em órbita (2-2), Bomba de tinta (2-4), Chuva de tempestade (3-1), Geada postal (3-3).

**Roupinhas** (só visual), 5 por avião além do uniforme. Vencer 1-1, 1-4, 2-2, 3-1 e 3-4 abre uma de cada avião.

| Avião | Roupas, na ordem das fases |
|---|---|
| Pipoca | Aviador, Pirata, Pipoqueiro, Caubói, Dourado |
| Paçoca | Marinheira, Jardineira, Bombeira, Mágica, Meia-noite |
| Jujuba | Florzinha, Cartola, Inverno, Astronauta, Rainha |
| Cocada | Praiana, Confeiteira, Exploradora, Esquiadora, Princesa |
| Brigadeiro | Capitão, Mágico, Gala, Bombeiro, Cosmonauta |

O cartaz de cada fase mostra o prêmio e o quadro de fim avisa o que foi liberado.

### Liberações das áreas 4 e 5 (fazer junto com as áreas)
- Pelo menos mais 1 avião (Quindim), com tiro próprio, roupas, especial e poderes.
- 5 poderes novos, para qualquer avião.
- Reforços: Dragão de papel e Canhão do correio (área 4); Cometa de selos e Espelho mágico (área 5).
- Roupinhas: mais duas por avião, uma em cada área, e uma especial por vencer o chefão final.
- Especiais: um novo em cada área.

## Áreas 4 e 5 (pedido do dono; programadas, aguardam teste)
Nomes, chefes, números e requisitos escolhidos pelo Claude; o dono pode mudar. Código em `src/chefes-novos.ts` e `src/arte-novas.ts`.

| Área | Caminhos | Situação |
|---|---|---|
| 1 Ilha do Correio | 4 | pronta |
| 2 Ilha do Moinho | 5 | pronta (aguarda teste) |
| 3 Ilha da Caixa Postal | 6 | pronta (aguarda teste) |
| 4 Ilha do Festival | 5 | pronta (aguarda teste) |
| 5 Ilha do Extravio | 7 | pronta (aguarda teste), com o chefão final |

- Cada caminho termina em chefe de elite próprio; o último de cada área é o chefão dela.
- A área 4 abre depois do balcão da Dona Gaveta; a 5, depois do Mestre Rojão.

| Fase | Nome | Chefe | Ondas |
|---|---|---|---|
| 4-1 | Rua das lanternas | Dona Lamparina (elite) | 3 |
| 4-2 | Bambuzal ligeiro | Mestre Bambu (elite) | 4 |
| 4-3 | Lago das carpas | Dona Carpa (elite) | 3 |
| 4-4 | Tambores do arraial | Zé Zabumba (elite) | 4 |
| 4-5 | A noite dos rojões | Mestre Rojão (chefão, 4 etapas, vida da área 1,45x, mais 30%) | 5 |
| 5-1 | Achados e perdidos | Guarda Chaveiro (elite) | 3 |
| 5-2 | Pântano das cartas | Sapo Selador (elite) | 4 |
| 5-3 | Cemitério de selos | Madame Traça (elite) | 3 |
| 5-4 | Geleira dos esquecidos | Dom Cadeado (elite) | 4 |
| 5-5 | Engrenagens do desvio | Capitão Engrenagem (elite) | 4 |
| 5-6 | Torre do remetente | Sombra Carteira (elite) | 4 |
| 5-7 | O Conde Extravio | Conde Extravio (chefão final, 5 etapas com golpes combinados, vida da área 1,8x, mais 30%) | 5 |

- Inimigos novos: lanterninha (estoura em roda) na área 4 e traça (voa nervosa e joga pó) na área 5.
- História: Pipoca escreve ao Maestro, os convites da festa somem, o Mestre Rojão os usava e o resto está com o Conde Extravio, que guarda as cartas que nunca chegaram.

### Liberações das áreas 4 e 5
- Avião Quindim (vencer a 4-3): tiro em leque de três gotas de calda; especial de fábrica Quindão gigante.
- Especiais: Quindão gigante (4-3), Fogos de artifício (4-5), Redemoinho postal (5-4).
- Poderes: Selo premiado (4-2), Caça-chefe (4-4), Troco do correio (5-1), Pressa de entrega (5-3), Isca de carta (5-5).
- Reforços: Dragão de papel (4-1), Canhão do correio (4-4), Cometa de selos (5-2), Espelho mágico (5-6).
- Roupinhas: três novas por avião (4-5, 5-4 e a lendária da 5-7).

### Caminhos novos (2026-12-27; aguardando teste)
A numeração na tela é a posição no caminho (`rotulo` em `src/fases.ts`). O `id` é a chave do progresso salvo e não muda: a moagem do Barão continua `2-4` por dentro (aparece 2-5) e o balcão da Dona Gaveta continua `3-4` (aparece 3-6). Nas outras tabelas desta planta, `2-4` e `3-4` são esses ids. Fase já concluída continua aberta.

| Na tela | id | Nome | Chefe de elite | Golpes |
|---|---|---|---|---|
| 2-4 | 2-m | Aboboral assombrado | Major Espantalho | sementes em leque; corvos e palha em roda; foices caindo |
| 3-4 | 3-m | Cais dos pacotes | Seu Tinteiro | respingos mirados; borrões no alvo; maré com corredor |
| 3-5 | 3-n | Sala das remessas | Dona Tesoura | agulhas das lâminas; cortes retos; X e agulhas em roda |

Ondas antes do chefe (pedido do dono), pela numeração da tela:

| Área | Fases, em ordem | Chefão da área |
|---|---|---|
| 1 | 2, 2, 3 | 5 |
| 2 | 3, 2, 3, 4 | 5 |
| 3 | 3, 3, 4, 3, 4 | 5 |

A força dos inimigos sobe a cada onda, inclusive na 4ª e na 5ª.

## Coop online, até 3 jogadores, cada um no seu celular (pedido do dono, aguardando teste)
Substitui o coop no mesmo aparelho, que o dono descartou.
- Menu > "Jogar com um amigo": quem cria a sala recebe um código de 5 letras (ou um convite por link `?sala=CODIGO`). O amigo entra com o código.
- Cada um escolhe o avião (os liberados no aparelho dele; os três primeiros são sempre livres). O dono da sala escolhe fase e modo.
- Cada um vê todos os aviões, controla o seu, usa o próprio especial (embaixo, à esquerda) e escolhe os próprios reforços, todos ao mesmo tempo (um para cada a cada dois níveis; três no trio).
- A fase começa (e volta da pausa) quando todos seguram a tela.
- Quem solta no meio não pausa: o avião fica parado, sem atirar, dentro de um escudo até voltar. São 2 escudos por fase para cada um; depois disso fica sem proteção e perde vidas. A pausa só vem se todos soltarem (ou se o app de quem criou a sala sair da frente, ou se alguém perder a ligação).
- Com três, os aviões ficam menores (75%, contra 85% do fácil e do normal).
- Vidas são de cada um; nível, cartas e pontos são do grupo. A partida segue enquanto alguém tiver vida; perde quando todos caem. Quem cai só volta pela carta "Reviver" (pedido do dono): com um caído, 30% de chance de ela ser uma das 3 escolhas dos que voam; com dois, 40%. Volta um por vez (quem caiu primeiro), com a vida cheia (pedido do dono). A dificuldade não muda quando alguém cai. A antiga volta por 3 cartas apanhadas saiu.
- Estrelas valem para os dois celulares (o objetivo de golpes vira no máximo um por jogador); recorde de pontos é só de quem joga sozinho.
- Se a ligação cair, quem criou a sala pode seguir sozinho; o amigo tenta voltar e reentra na partida.
- O convidado joga qualquer fase com o que já tem. A fase ganha com o amigo fica salva no aparelho dele, com as estrelas e os prêmios, e pode ser rejogada sozinho; as anteriores e as seguintes continuam trancadas até ele subir pelo próprio caminho.

Como funciona: o celular de quem criou a sala roda a partida (`src/cenas/Fase.ts`) e manda uma foto dos desenhos cerca de 20 vezes por segundo (`src/rede/espelho.ts`); os dos amigos redesenham e move o próprio avião na hora (`src/cenas/Convidado.ts`). Ligação direta por PeerJS e, se não abrir, ponte MQTT pública (`src/rede/canal.ts`), o mesmo caminho do App-bingo. Passam só dados da partida; não há conta nem dado pessoal. Precisa de internet. Não funciona no link de teste dentro do Claude.

Inimigos em dupla (multiplica o número do modo, em `src/config.ts`):

| Modo | Vida dos inimigos | Vida do chefão | Quantidade | Intervalo entre ataques | Velocidade dos tiros |
|---|---|---|---|---|---|
| Fácil | +30% | +100% | +25% | 10% menor | +5% |
| Normal | +50% | +100% | +35% | 18% menor | +10% |
| Difícil | +75% | +120% | +45% | 25% menor | +18% |

Com três, cada acréscimo da tabela é multiplicado por 1,6 (no normal: inimigos +80%), menos a vida do chefão, que é própria: +200% no fácil e no normal e +220% no difícil.

Nos três modos, em grupo os inimigos se irritam com metade da vida e perseguem mais.

## Regra de originalidade
- O jogo é original: nome, personagens, arte, fases e música próprios. De Cuphead vem só a inspiração de estilo e estrutura, sem copiar nada.

## Jogo
- Gênero: tiro com nave/avião, rolagem automática, chefão no fim da fase.
- Orientação: em pé (aprovado). Nave embaixo, chefão em cima, rolagem vertical, jogável com uma mão.
- No computador: o jogo fica em pé no centro da tela, com moldura decorada nas laterais.
- Controles (aprovado): arrastar o dedo move a nave, que fica um pouco acima do dedo; tiro automático; um botão grande para o especial, embaixo à esquerda (pedido do dono).
- No computador: setas ou WASD também movem a nave; tecla do especial a definir.
- Primeira versão (aprovado): uma fase completa, com inimigos pequenos e um chefão, do menu até a vitória (inclui pausa e game over).
- Para depois: mais fases e chefões.
- Som (aprovado): efeitos de tiro e explosão e música original em estilo jazz. Começa só depois de tocar em Jogar; botão de mudo com a escolha salva.
- Progresso salvo (aprovado): recorde e volume guardados no próprio aparelho, sem conta e sem internet.
- Tecnologia: ver "Arquitetura".

## Tela cheia
- Sem faixas pretas: o jogo se ajusta à proporção de cada aparelho.
- No iPhone, a tela cheia de verdade depende de instalar o PWA na tela inicial (conferir na hora de programar).

## O que não pode dar errado (e o teste de cada regra)
O que dá para conferir no computador está no `TESTES.md`.

1. Não engasgar no celular do dono: jogar a fase inteira.
2. Nenhum ataque forte sem aviso: observar o chefão nas três etapas.
3. Som só começa depois de tocar em Jogar, e o mudo fica salvo: abrir sem tocar; silenciar, fechar e reabrir.
4. Recorde continua depois de fechar e abrir.
5. O jogo pausa sozinho quando sai da frente: trocar de app no meio da fase.
6. Em grupo, um dedo solto não para a partida dos outros: soltar e voltar 3 vezes no meio da fase.
7. O dedo não esconde a Pipoca e os botões são fáceis de tocar: jogar no celular.

## Ideias aprovadas e descartadas
- Aprovada: tela em pé, para jogar com uma mão.
- Descartadas: deitado e os dois formatos.
- Aprovada: arrastar com tiro automático.
- Descartadas: joystick virtual e atirar só enquanto toca.
- Menu e pausa têm "Som" (mudo); o menu tem "Filme" para desligar grão e tremida. Quem pede menos movimento no aparelho já começa sem grão, tremida e círculo.
- Pedido do dono depois de testar a onda 5: músicas mais marcantes, uma por etapa do chefão; chefão sem barra de vida; vida do chefão maior a cada dificuldade. Depois reduzida (luta longa): 220, 320 e 420.
- Aprovada (pedido do dono): soltar o dedo ou o mouse pausa o jogo.
- Aprovada: uma fase completa na primeira versão.
- Descartadas por enquanto: três fases, modo infinito e só protótipo.
- Aprovada: efeitos e música jazz original.
- Aprovada: salvar no aparelho.
- Aprovada: história do avião carteiro. Descartadas: circo voador e foguete de lata.
- Aprovada: três modos de dificuldade (ajuste pedido pelo dono).
- Aprovada: caminho das telas, sem tela de tutorial separada.
- Aprovada: paleta Cartão-postal. Descartadas: Quermesse e Tempestade.
- Aprovada: letras Rye e Quicksand. Descartadas: Chango/Nunito e Limelight/Josefin Sans.
- Aprovada: desenho completo. Descartados: moderado e calmo.
- Aprovada: fase e chefão com os números acima.
- Descartadas: ranking online (pode ser revisto depois) e não salvar nada.

## Arquitetura (aprovado)
- Phaser 4.3.0 (conferida em 2026-12-26), TypeScript e Vite. PWA em pé, funcionando sem internet depois da primeira abertura.
- Sem servidor próprio, conta ou dado pessoal; recorde e volume no aparelho. O coop usa serviços públicos de encontro (PeerJS e MQTT).
- Arte: desenhos originais feitos em código. Música: jazz original gerado por código. Os dois podem ser trocados depois.

## Custos
- Testando: grátis (hospedagem no Cloudflare Pages, conta criada pelo dono quando chegar a hora).
- Vendendo: domínio próprio e taxas de loja, só se o dono quiser; valores a conferir na hora.

## Ondas de construção (aprovado; uma por vez, com teste do dono)
| Onda | Entrega | Estado |
|---|---|---|
| 1 | Pipoca voando e atirando no projeto novo, tela cheia | feita e aprovada |
| 2 | Três ondas de inimigos, cartas, vida e pontos | feita e aprovada |
| 3 | Chefão com três etapas e o botão do especial | feita e aprovada |
| 4 | Menu, dificuldades, pausa, fim de jogo e recorde | feita e aprovada |
| 5 | Desenhos, animações, som (com o botão de som) e transição em círculo | feita e aprovada |
| 6 | Instalação no celular (PWA) e desempenho | programada; publicação e teste no celular adiados pelo dono |

Cobertura das regras: 1 nas ondas 2 e 6; 2 na 3; 3 na 5; 4 e 5 na 4; 6 na 1.

## Histórico
- 2026-12-26: planta criada a partir do primeiro pedido.
- 2026-12-27: chefes próprios para as fases 1-1, 1-2 e 1-3.
- 2026-12-27: um mundo diferente por fase (parte A do pedido; a parte B, chefes e habilidades variados, a fazer). O dono ainda não chegou aos chefões nos testes.
- 2026-12-27: Ilha da Caixa Postal (3-1 a 3-4, selo, carimbo, Dona Gaveta e final da história); parte 3 completa.
- 2026-12-27: coop passou a ser online, um celular para cada um (o do mesmo aparelho saiu); publicação pelo GitHub Pages.
- 2026-12-27: mapa redesenhado como diorama (o dono deu nota 2/10 ao anterior), especial para a esquerda, Ilha do Moinho e coop local.
- 2026-12-26: parte 1 (reforços e dificuldade) e parte 2 (história, mapa e menu). A fase única virou a Ilha do Correio com 4 fases.
- 2026-12-27: coop para 3, escudo no lugar da pausa em grupo, chefes de elite e chefes redesenhados (pedido do dono, depois de testar).
- 2026-12-27: seis chefes de elite novos (2-1 a 3-3); antes repetiam o Barão e a Gaveta, e o dono pediu chefes diferentes.
- 2026-12-27: partes 4 e 5 e etapa 6 (hangar, pilotos, equipamentos, especiais por avião, arquivo, instalar e ícones).
- 2026-12-27: 8 especiais à escolha para qualquer avião.
- 2026-12-27: progressão (5 especiais de início, habilidades por avião, 3 reforços novos); áreas 4 e 5 e caminhos maiores anotados para depois.
- 2026-12-27: 4 reforços e 15 roupinhas; liberações das áreas 4 e 5 anotadas.
- 2026-12-27: três aviões desde o começo, história com o escolhido, roupas ganhas com cada avião.
- 2026-12-27: frota de 5 com tiros diferentes; liberações valem para todos os aviões; poderes à escolha.
- 2026-12-27: presente de boas-vindas no grupo; roupas e poderes também na sala.
- 2026-12-27: Ajustes ganhou Baixar save e Carregar save (arquivo .json). Carregar junta com o progresso do aparelho: estrelas somam, fica o maior placar, escolhas vêm do arquivo. Opções de som e filme não entram. Código em `src/save.ts`.
- 2026-12-27: o jogo passa a se chamar ArCrafit (pedido do dono). Pipoca é só o avião. Chaves internas (`pipoca.*`, save) não mudam, para não perder progresso.
- 2026-12-27: ícone novo do app (brasão com asas e estrelas).
- 2026-12-27: mais 1 caminho na área 2 e 2 na área 3, com três chefes de elite novos; 3 ondas antes de cada chefão de área.
- 2026-12-27: de 2 a 4 ondas por fase e 5 antes de cada chefão de área.
- 2026-12-27: o dono achou o difícil fácil. Difícil reforçado (chefão 860 → 1200, elite 516 → 780, inimigos, ritmo e tiros); fácil e normal iguais. Em grupo, o acréscimo por jogador (até 3) continua o da tabela do coop. Números escolhidos pelo Claude.
- 2026-12-27: sem reforços na largada; o 1º aos 3 segundos e os outros pela barrinha.
- 2026-12-27: reforço caindo do céu a cada 10 segundos.
- 2026-12-27: no grupo, quem cai volta pela carta "Reviver" (30% com um caído, 40% com dois); saiu a volta por 3 cartas.
- 2026-12-27: balanceamento numerado (`BALANCEAMENTO.md`) e planejamento do capítulo 2 (pedido do dono; tema e nomes propostos pelo Claude).
- 2026-12-27: o dono aprovou o capítulo 2 (tema "Correio além das nuvens", armas novas e prêmios).
- 2026-12-27: terceiro teste do dono. Ondas 50% maiores nos três modos; vida dos chefes (elite e de área) +20% no fácil, +15% no normal e +10% no difícil; no normal, inimigos e chefes cerca de 10% mais agressivos (números dele; o tamanho da onda foi escolhido pelo Claude).
- 2026-12-27: para as ondas maiores não entregarem reforços a mais, nas ondas a barra pede 50% mais (pedido do dono); na luta do chefe continua como era.
- 2026-12-27: o dono aprovou o tamanho das ondas e achou os chefes ainda fracos: vida dos chefes (elite e de área) de novo +20% no fácil, +15% no normal e +10% no difícil.
- 2026-12-27: 4 corações em todos os modos (o dono pediu 4 ou 5; o Claude escolheu 4) e reforço do céu a cada 13 s sozinho, 9 s em dupla (o dono pediu 8 ou 9) e 5 s em trio.
- 2026-12-27: reforço do céu a cada 15 s sozinho. Fúria no normal e no difícil (pedido do dono): os inimigos comuns atiram e perseguem mais conforme o avião ganha reforços na fase, sem encurtar o aviso; 2% por reforço, até 30% e 40% (números escolhidos pelo Claude). Os chefes não mudam.
- 2026-12-27: o capítulo 2 passa a herdar por escrito o equilíbrio atual do capítulo 1, com a fúria (pedido do dono).
- 2026-12-27: pedido do dono depois de testar o 3-6: elites passam a ter a vida que o chefão da área tinha; chefões das áreas ganham 30%; inimigos comuns ganham vida conforme os reforços (normal e difícil); título da fase quebra em duas linhas em vez de cortar.
- 2026-12-27: pedido do dono: chefes mais resistentes em grupo (dupla +100% no fácil e normal e +120% no difícil; trio +200% e +220%).
- 2026-12-27: pedido do dono depois de testar a área 2: chefes +15% no normal e +10% no difícil; inimigos comuns ganham mais vida por reforço; especial carrega mais devagar (100 de dano, e reforço repetido vale +5%).
- 2026-12-27: o dono testou a área 3 e aprovou o normal e o difícil; pediu mais 10% de vida em todos os chefes desses dois modos, e no fácil a vida crescente dos inimigos comuns (sem fúria). Número do fácil (8% por reforço, até 150%) escolhido pelo Claude. Em seguida pediu os 10% de vida dos chefes também no fácil.
- 2026-12-27: pedido do dono: Hangar e mapa das áreas redesenhados, com um jeito de se mexer para cada avião (palco, movimentos e efeitos propostos pelo Claude; publicado a pedido do dono). No mapa e nos textos, "Capítulo 1 a 5" virou "Área 1 a 5", para não confundir com o capítulo 2 planejado.
- 2026-12-27: capítulo 2 começado a pedido do dono (ondas C2.0 e C2.1): escolha de capítulo no mapa, Área 1 com 4 caminhos, neblina, 3 inimigos com cara nova, 4 chefes e os prêmios. Conferido no navegador: as 4 fases jogadas até o fim, o progresso salvo e os tiros por segundo de cada chefe na média a até 15% do gêmeo.
- 2026-12-27: capítulo 2 (escolha de capítulo e Área 1) publicado na main a pedido do dono, depois das conferências no computador (regras do plano, todas as fases no difícil e Coop com 2 e 3 jogadores). Falta o teste dele no celular.
- 2026-12-27: pedido do dono, para não consertar um bug e criar outros: testes de regressão em `testes/` e arquivo de contexto `TESTES.md` (`npm test` e `npm run test:tudo`).
- 2026-12-27: o dono testou a área 1 do capítulo 2 no normal: a neblina escondia as gotinhas e elas quase não atacavam. Neblina mais transparente e abaixo dos aviões e tiros; no normal, nuvenzinha e gotinha atiram cerca de um terço mais (G30 e G31; número escolhido pelo Claude, a confirmar no teste). Vale para os dois capítulos no caso do ataque.
- 2026-12-28: a pedido do dono ("programação de todo o capítulo", depois de publicar a correção da neblina), programadas as áreas 2 a 5 do capítulo 2: 23 fases e chefes, 4 aviões com armas novas, 4 especiais, 7 reforços, 5 poderes, 3 equipamentos, 4 pilotos, skins e a história final. Os desenhos, golpes e números são propostas do Claude, a ajustar nos testes do dono.
- 2026-12-28: pedido do dono: no Coop, o convidado fica com a fase que ajudou a vencer (para rejogar sozinho), sem pular o caminho até ela.
- 2026-12-28: o dono viu a Rainha Corvo invisível na 1-2 (celular). Não reproduzido; o desenho do chefe passou a ser conferido e refeito quando ele entra e quando o app volta. A confirmar no teste do dono.
- 2026-12-28: o dono viu os mapas das áreas 2 a 5 do capítulo 2 como um print, iguais entre si. Redesenhados sem o retângulo de fundo, com um chão por área e um cenário por fase (`src/capitulo2/mapa-areas.ts`); a lua do céu da área 4 saiu de trás do seletor.
- 2026-12-28: o dono viu o mesmo fundo dentro de fases diferentes da mesma área. As 23 fases das áreas 2 a 5 ganharam um fundo próprio; as ferramentas de pintura passaram para `src/chao-base.ts`.
- 2026-12-28: o dono pediu o planejamento do capítulo 3 (mundos de praia, floresta, neve, vulcão e outros; poucas habilidades por área; 1 avião, 1 piloto e no máximo 2 especiais). Proposta gravada em `CAPITULO-3.md`.
- 2026-12-28: o dono incluiu o deserto como sexta área, pôs o vulcão por último com o chefão final e encurtou as áreas (4, 4, 5, 4, 5 e 5 fases). Proposta atualizada.
- 2026-12-28: o dono pediu para começar o capítulo 3, uma área por vez, com as outras como "em breve". Programada a Área 1 (praia): 4 fases, 4 chefes, 3 inimigos com cara nova, o vento, 3 reforços que só aparecem na área, o especial da área, mapa e fundos próprios. Os desenhos, golpes e números são propostas do Claude, a ajustar nos testes do dono. Ainda não publicada.
- 2026-12-28: o dono pediu a área 3 do capítulo 3 com os inimigos já no nível certo, e conferir o fácil. Programada a serra: 5 fases, 5 chefes, o gelo que faz escorregar, 3 reforços de fogo, o especial Muralha de gelo, mapa e fundos próprios. Ondas medidas contra a área 3 do capítulo 2 (tiros na tela: fácil 1,05, normal 1,03, difícil 1,00) e chefes contra os gêmeos do capítulo 1. Nas áreas 1 e 2 o fácil já estava no nível (0,99 e 1,01 na média de tiros). Ainda não publicada.
- 2026-12-28: o dono pediu para publicar no site as áreas 2 e 3 do capítulo 3 (com o mapa novo, os ajustes de nível e os desenhos de chefes sem corte). Bateria completa passou antes.
- 2026-12-28: o dono pediu a área 4 do capítulo 3. Programado o deserto: 4 fases, 4 chefes, 3 inimigos com cara nova, as miragens, 3 reforços, a bolinha d'água da Tapioca, mapa e fundos próprios. Vendo as imagens, o dono pediu outro desenho para o fundo das dunas e o das ruínas, e aprovou os novos. Ondas medidas contra a área 4 do capítulo 2 e chefes contra os gêmeos do capítulo 1. Os desenhos, golpes e números são propostas do Claude, a ajustar nos testes dele. Ainda não publicada.
- 2026-12-28: o dono pediu para publicar a área 4 do capítulo 3 quando os testes terminassem e começar a 5. A bateria completa passou e a área 4 foi para o site.
- 2026-12-28: programada a área 5 do capítulo 3, a tempestade: 5 fases (a última é o chefão, com 5 ondas), 5 chefes, os raios que tiram coração e os perigos das áreas anteriores voltando um por onda, 3 inimigos, 3 reforços, o recheio da Tapioca trocando a cada onda, mapa e fundos próprios. O dono pediu para melhorar os fundos 5-2 e 5-4 e aprovou o resultado ("Bem melhor"). Ondas calibradas contra a área 5 do capítulo 2 e chefes contra os gêmeos do capítulo 1; o chefão segue os chefões finais dos capítulos 1 e 2.
- 2026-12-28: o dono achou as áreas 4 e 5 do capítulo 3 difíceis demais (cada modo parecendo o de cima) e pediu para ver também a área 3, que não tinha testado. A calibragem anterior contava tiros com um avião que não levava dano e não mostrava isso; agora a medida é de corações perdidos por um piloto automático que desvia. Aliviadas as áreas 3, 4 e 5 (K221): inimigos atiram menos e mais devagar e aguentam menos, avisos mais longos, um inimigo a menos na tela e chefe atirando menos. A vida dos chefes não mudou. A conferir no teste do dono.
- 2026-12-28: teste do dono no link: fácil da área 1 do capítulo 3 muito fácil (inimigos atiram 5% mais), áreas 2 a 4 bem assim, fácil da área 5 ainda parecido com o normal (um pouco mais leve, com raios mais espaçados); difícil no ponto. A pedido dele, sem rodar a bateria de testes agora: rodar completa (e atualizar a referência de números) antes de publicar no site.
- 2026-12-28: o dono mudou o nome do jogo para ArKraft. O endereço do site, o repositório e as chaves do save não mudam.
- 2026-12-28: o dono pediu para publicar (áreas 3 a 5 com o nível revisto, área 5 e o nome ArKraft) e começar a área 6, conferindo os modos de jogo. Depois da bateria completa vieram só o ajuste do fácil e o nome; para eles rodaram build, números, progresso, regras e instalação.
- 2026-12-28: o dono pediu setas e um X na lista de poderes, poderes iguais para todos os aviões, um X na lista de roupas, especial, piloto e equipamento por avião e equipamentos novos onde faltasse. Junto entrou a área 6 do capítulo 3 e os fundos das fases 6-2 e 6-5 foram repintados.
- 2026-12-29: o dono pediu para testar tudo e publicar. A bateria completa passou (655 verificações) e a área 6 e o hangar foram para o site.
- 2026-12-29: o dono pediu para programar o que faltava do capítulo 3: o piloto de 180 estrelas e a cena final da história. Com isso os três capítulos estão completos.
- 2026-12-29: o dono pediu para testar tudo e publicar o fim do capítulo 3. A bateria completa passou (661 verificações) e foi para o site.
- 2026-12-29: o dono mandou gravação do jogo e não gostou de duas armas: o raio que só aparecia com inimigo agora fica ligado sempre, com desenho novo; as bolinhas que quicavam (avião e reforço de pedras) passaram a ir em linha reta. O especial de meteoros e a bola de praia continuam quicando.
- 2026-12-29: o dono pediu para testar tudo e publicar o raio sempre ligado e as pedras sem quicar. A bateria completa passou (664 verificações) e foi para o site.
- 2026-12-29: o dono pediu raio e laser em rajadas, com os três tiros bem separados. Regra do dono: todos os aviões dão o mesmo dano por segundo (medido: 6 nos onze, num alvo parado). Pediu para não rodar a bateria: ele mesmo testa.
- 2026-12-29: ajuste do dono: os raios da Cajuzinho saem todos do bico e só abrem nas pontas; os riscos do laser ficaram mais compridos, mais afastados e mais rápidos.
- 2026-12-29: ajuste do dono: o laser de três tiros sai do bico, como o raio, e o projétil virou uma barra com as pontas arredondadas.
- 2026-12-29: mesmo dano por segundo também de longe: o raio passou a alcançar a tela toda, e o leque e as pedras ficaram mais fechados (antes, num inimigo pequeno no alto, o raio e as pedras davam 0 e o leque 2).
- 2026-12-29: o dono mandou testar e publicar as rajadas de raio e laser e o mesmo dano por segundo. A bateria completa passou (666 verificações) e foi para o site.
- 2026-12-29: o dono jogou em Coop: travando, cartas demorando para o segundo e aviões grandes. Agora todos escolhem o reforço ao mesmo tempo; os dados vão em JSON e a foto é pulada quando a fila enche; a sala mostra o atraso em ms; aviões a 85% (75% no difícil e em trio), com a área de acerto junto. Os dois celulares precisam estar na mesma versão.
- 2026-12-29: o dono autorizou publicar quando a bateria passasse. Passou (672 verificações) e a versão do Coop foi para o site; falta o dono jogar e dizer o atraso que aparece na sala.
- 2026-12-29: Coop pela ponte (549 ms) travava na segunda escolha (o aviso se perdia). Agora cartas e resposta são repetidas até resolver; os níveis juntam até haver um reforço para cada um (mesmo total, todos juntos); e quem cai na ponte continua tentando a ligação direta. A ponte é lenta por natureza: se continuar "pela ponte", o próximo passo é um servidor de retransmissão (TURN) com conta gratuita do dono.
- 2026-12-29: o convidado insiste na ligação direta, a sala se registra de novo quando a tela volta e, na ponte, a sala de quem entrou diz por que a direta não abriu. Se aparecer "a rede está bloqueando", o passo seguinte é o TURN da Cloudflare (conta do dono + Worker que entrega senha temporária). Duas verificações do Coop passavam sem esperar de verdade (promessa no waitForFunction); corrigidas.
- 2026-12-29: na sala com amigo, "Escolher fase" vazava o texto e a fileira de cima dos aviões saía do cartão. Corrigido; rótulo de botão agora encolhe quando não cabe (vale para todos os botões).
- 2026-12-29: plano reserva do Coop, só se o próximo teste do dono ainda falhar: (1) canal sem confirmação e sem ordem para posições ('q' e 'e'), mantendo o confiável para o resto; (2) conforme a linha da sala: encontro próprio na Cloudflare (Worker + Durable Object, conta do dono) se a falha for no encontro, ou TURN se for "a rede está bloqueando". Os dados do jogo não passam pelo Durable Object (ele não roda na América do Sul).
- 2026-12-29: bateria completa passou (684 verificações, nenhuma falha) e a correção do Coop e da sala foi para o site. Falta o dono testar nos dois celulares (com o Wi-Fi de casa e, depois, com o roteador de um deles) e dizer a linha que aparece na sala do convidado.
- 2026-12-29 (teste do dono, mesmo Wi-Fi 5G): Samsung cria + iPhone = ligação direta (12 a 19 ms); 2º Android (Chrome) = ponte (407 a 472 ms), "a rede está bloqueando". Suspeita (não confirmada): Android não decifra o endereço .local do outro Android; o iPhone decifra. Teste: o iPhone criar a sala. Achado no código: um amigo na ponte reduz o ritmo das fotos para todos (Fase.fotografarPara usa sessao.direto) e a sala do dono mostra o pior dos dois.
- 2026-12-29: confirmado pelo dono: com o iPhone criando a sala, os dois Androids (Samsung e Chrome) entram em ligação direta. A falha é só quando os dois lados são Android. Falta decidir: botão "Ligar direto" (permissão de microfone) e correção do ritmo por amigo.
- 2026-12-29: dono pediu "fazer e publicar": botão "Ligar direto" (quem entrou e ficou na ponte libera o microfone, sem gravar, e tenta de novo) e fotos no ritmo de cada amigo. Falta o dono testar entre dois Androids.
- 2026-12-29: bateria completa passou (691 verificações, nenhuma falha) e o botão "Ligar direto" foi para o site. Se não resolver entre dois Androids, o próximo passo é o servidor de retransmissão (TURN) com a conta do dono.
- 2026-12-29 (teste do dono): tablet cria, celular Android entra e usa "Ligar direto": continuou na ponte (300 a 400 ms). Falta testar com os dois aparelhos já com o microfone liberado. Se falhar, TURN da Cloudflare (conta do dono uma vez só; quem joga não configura nada; trocar o encontro não resolve, porque o encontro já funciona).
- 2026-12-29: servidor de retransmissão pronto no jogo e testado com um TURN local (teste de Coop passou). Falta: o dono criar o Worker (servidor/COMO-CRIAR.md) e mandar o endereço; pôr em src/rede/retransmissao.ts (ENDERECO), rodar test:tudo e publicar com autorização.
- 2026-12-29: endereço do Worker recebido e posto em src/rede/retransmissao.ts (só no site publicado; desenvolvimento e testes não usam). Rodando test:tudo antes de publicar.
- 2026-12-29: depois que o dono testar a retransmissão nos aparelhos e der o ok, refazer o documento de co-op para o Drive Combat (autossuficiente, sem botão de microfone): mesmo GitHub e domínio, usar o Worker que já existe (https://arkraft-turn.arkraft-jogos.workers.dev), com o resultado do teste.
- 2026-12-29: bateria completa passou (693 verificações, nenhuma falha) e a retransmissão da Cloudflare foi para o site. Falta o teste do dono entre dois Androids (a sala deve mostrar "pelo servidor").
- 2026-12-29 (teste do dono): retransmissão funcionou entre dois Androids (20 a 60 ms, sem travar). Documento do Drive Combat refeito com isso. Em aberto: o dono viu o círculo do escudo continuar depois de tocar de novo; com dois navegadores o escudo de soltar o dedo liga e desliga certo (2 por fase), suspeita de ser outro escudo (reforço, colete) com o mesmo desenho. Falha achada no código: perder o foco depois de soltar gasta um segundo escudo (largou em src/cenas/Fase.ts).
- 2026-12-29: publicado o escudo de soltar o dedo com anel dourado próprio (699 verificações, nenhuma falha). Falta o dono confirmar nos aparelhos.
