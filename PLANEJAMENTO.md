# Planta do jogo de nave (nome ainda não definido)

## Estado atual e próxima etapa
- Projeto do zero. Construção em andamento, por etapas.
- Controle do protótipo aprovado pelo dono (2026-12-26).
- Plano técnico aprovado. Onda 1 aprovada pelo dono. Ondas 1 a 5 aprovadas pelo dono. Onda 6 programada: falta o dono publicar o `pipoca-site.zip` (Cloudflare), instalar no celular e testar.
- "Testar chefão" só aparece com `#teste` no endereço; `#fps` mostra a fluidez. Abaixo de 45 fps o grão se desliga sozinho.
- O link de teste dentro do Claude não instala como app; a instalação só funciona no site publicado.
- Código no GitHub (privado): https://github.com/Treinadorlala/Ar-nave (branch main). Publicação no Cloudflare adiada pelo dono.
- Link privado de teste do jogo: https://claude.ai/artifact/8X5GiQy56KmMx24kFsnoSX
- Protótipo: `prototipo/index.html` (Canvas puro, só para teste, não vai para produção). Link privado: https://claude.ai/artifact/1hs7vNC4Pnjr3bUxjx62ZE
- O protótipo não tem som, chefão, recorde salvo, modos de dificuldade nem instalação (PWA).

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
- Difícil: poucas vidas e padrões que se aprendem perdendo (os ataques fortes continuam avisando).
- Números de cada modo: ver a tabela em "Fase e chefão".

## Telas e fluxo (aprovado)
1. Abertura: carregamento.
2. Menu: título, botão Jogar, botão de som e recorde.
3. Dificuldade: Fácil, Normal (já marcado) ou Difícil.
4. Fase: inimigos pequenos e depois o Maestro Trovoada; botão de pausa. A própria fase ensina a arrastar na primeira partida.
5. Pausa: continuar, recomeçar ou voltar ao menu. Pausa ao soltar o dedo ou o mouse (volta ao tocar e segurar), e também se o celular bloquear ou o jogo sair da frente. O especial pode ser tocado durante a pausa. Na pausa, "Recomeçar" e "Menu" pedem dois toques. Não há botão de pausar na tela (soltar já pausa); no computador, também Esc ou P.
6. Fim: vitória (carta entregue, pontos e recorde) ou derrota (tentar de novo ou menu).
- Recorde separado por dificuldade.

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

## Fase e chefão (aprovado; números de partida, ajustar jogando)
Fase "Rota das Cartas", cerca de 3 minutos.
- Onda 1: nuvenzinhas bravas, um tiro na direção da Pipoca, vida 6.
- Onda 2: corvos ladrões de cartas, ziguezague e mergulho avisado, vida 4.
- Onda 3: guarda-chuvas rabugentos (abrem e soltam 3 tiros, vida 10), junto com os outros.
- Chefão Maestro Trovoada, três etapas (vida por modo na tabela; sem barra de vida na tela, pedido do dono; etapas mudam a cada terço da vida):
  1. Ensaio: leque de 5 notas musicais rosa.
  2. Temporal: raios em colunas, marcadas no chão antes; chama duas nuvenzinhas.
  3. Gran finale: anoitece; notas em espiral com raios.
- Pipoca: 1 de dano por tiro, 6 tiros por segundo. Especial: 25 de dano e limpa os tiros.
- 10 cartas para apanhar na fase.
- Pontos: inimigo 100, carta 250, coração que sobrar na vitória 500.

| Modo | Corações | Vida do chefão | Tiros inimigos | Aviso do ataque forte |
|---|---|---|---|---|
| Fácil | 5 | 220 | 25% mais lentos | 1 s |
| Normal | 3 | 320 | velocidade do protótipo | 0,8 s |
| Difícil | 2 | 420 | 20% mais rápidos | 0,6 s |

## Regra de originalidade
- O jogo é original: nome, personagens, arte, fases e música próprios. De Cuphead vem só a inspiração de estilo e estrutura, sem copiar nada.

## Jogo
- Gênero: tiro com nave/avião, rolagem automática, chefão no fim da fase.
- Orientação: em pé (aprovado). Nave embaixo, chefão em cima, rolagem vertical, jogável com uma mão.
- No computador: o jogo fica em pé no centro da tela, com moldura decorada nas laterais.
- Controles (aprovado): arrastar o dedo move a nave, que fica um pouco acima do dedo; tiro automático; um botão grande para o especial.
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
1. Não engasgar no celular do dono: jogar a fase inteira.
2. Nenhum ataque forte sem aviso: observar o chefão nas três etapas.
3. Som só começa depois de tocar em Jogar, e o mudo fica salvo: abrir sem tocar; silenciar, fechar e reabrir.
4. Recorde continua depois de fechar e abrir.
5. O jogo pausa sozinho quando sai da frente: trocar de app no meio da fase.
6. O dedo não esconde a Pipoca e os botões são fáceis de tocar: jogar no celular.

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
- Sem servidor, conta ou dado pessoal; recorde e volume no aparelho.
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
| 6 | Instalação no celular (PWA) e desempenho | aguardando teste do dono |

Cobertura das regras: 1 nas ondas 2 e 6; 2 na 3; 3 na 5; 4 e 5 na 4; 6 na 1.

## Histórico
- 2026-12-26: planta criada a partir do primeiro pedido.
