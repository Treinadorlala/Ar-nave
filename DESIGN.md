# Identidade visual: ArKraft

## Estilo
Desenho animado dos anos 1930 pintado à mão, com personagens e cenários próprios: contorno grosso, volume com luz e sombra, olhos "de fatia", braços de borracha com luvas brancas, fumaça de bolinhas e explosões em estrela. Céu em aquarela com ilhas flutuantes do correio e nuvens em camadas; bordas escurecidas como filme antigo. Jogo em pé.
Referência mostrada pelo dono (2026-12-26): telas das fases de avião do Cuphead. Aproveitado: clima pintado, fundo com profundidade, fumaça, explosões, chefão grande e medidor ao lado do avião. Descartado: personagens, cenários e desenhos deles, e a barra de vida do chefão.

## Cores
| Papel | Dia | Noite |
|---|---|---|
| Céu | #3E6E86 → #77A8AE → #D9C79B | #141B30 → #263450 → #4D4766 |
| Texto sobre o céu | #F2E3C2 com contorno #2B1D17 | igual |
| Botões e quadros | #FFF6E0 e #B8432F, contorno #2B1D17 | igual |
| Pipoca | #C9452F, #F6E7C4, #3F8A84 | igual |
| Chefão | #8D97A6 (bravo #6E6A86) | igual |
| Perigo (tiro inimigo) | #E8447A com contorno | igual |

## Cartas de reforço
Três lado a lado, sobre a tela escurecida, com faixa vermelha no título. Raridade pela borda e pelo fundo: comum creme/marrom, raro água, épico roxo. Ícone em círculo, estrelas de nível e etiqueta amarela quando o reforço ajuda naquele momento.

## Menu, mapa e história
Vale para os capítulos 1 e 2.
- Menu: galpão dos correios com janela redonda, avião grande flutuando, botão principal embaixo e barra de três abas em madeira (a ativa em vermelho e mais alta).
- Mapa: ilha em diorama com penhasco, patamares, rio com cachoeira e ponte; cada fase tem um cenário próprio (correio, ninho, chuva, coreto; lavoura e moinhos). A ilha flutua com tudo em cima e aviõezinhos de papel cruzam o céu. Fita vermelha no título; cinco selos de área, cada um com a sua cor, ligados por uma rota pontilhada, com as estrelas ganhas embaixo (a área atual maior e com aro amarelo). Marcos das fases redondos: vermelho aberta, água concluída, cinza com cadeado, aro dourado no chefão da área; três estrelas em arco embaixo; a atual tem um anel amarelo que pulsa e o avião escolhido. Barra de madeira embaixo com Voltar, o avião (trocar) e a próxima fase com o nome. Há movimento: fumaça, chuva, pás, abelhas e corvo.
- Escolha de capítulo: duas abas logo abaixo da fita (a atual amarela, com contorno grosso; o capítulo fechado cinza, com cadeado, e um recado ao tocar). Os selos mostram só as áreas do capítulo aberto; área ainda não feita diz "em breve".
- Capítulo 2, Área 1: céu azul que clareia, chão de nuvens com contorno claro (o fundo nunca pode parecer inimigo ou tiro), mapa de ilhas de nuvem com balões e farol. A neblina fica por cima de inimigos e tiros e por baixo dos avisos de golpe, e nunca cobre o avião na parte de baixo da tela.
- Capítulo 2, Áreas 2 a 5: o desenho do mapa nunca pinta o fundo (o céu da cena aparece em volta). Cada área tem o seu chão (2 blocos de gelo, 3 tablados de madeira, 4 rochas com crateras, 5 montes de papel) e cada fase um cenário próprio ao lado do marco.
- Capítulo 2, dentro das fases das Áreas 2 a 5: cada fase tem o seu fundo (`src/capitulo2/chao.ts`), seguindo o nome dela e o desenho do mapa. Nunca repetir o mesmo desenho com outro tom.
- Hangar: fita no título; palco azul-noite com holofote na cor do avião, tablado de madeira e lâmpadas piscando; o avião grande se mexe e atira como atira na fase; setas ou deslizar o dedo trocam de avião; embaixo, os seis em selos redondos (o escolhido em amarelo). Avião fechado aparece em silhueta, com o que falta para liberar.
- Quadros (história, cartaz da fase, fim de fase): creme com borda escura grossa e filete vermelho.
- Aviso de liberação: quadro grande por cima do fim da fase, "Liberado!", uma faixa amarela por item com o desenho, o tipo e o nome (cinco por página) e o botão "Continuar".

## Banner de instalar
Na primeira visita pelo link: quadro creme com o ícone, preso embaixo, sobre a tela escurecida. Botão vermelho "Instalar o jogo" e "Agora não" discreto.

## Letras
- Rye: títulos e botões.
- Quicksand, peso 700: textos, placar e avisos.
- As duas vão junto com o jogo, para funcionar sem internet.

## Movimento (desenho completo)
- Pipoca balança e inclina ao se mover.
- Cada avião tem o seu jeito de se mexer no Hangar, no menu e no mapa (`src/animacoes.ts`): Pipoca pula e estoura pipocas; Paçoca ginga e dá um parafuso; Jujuba treme como gelatina e brilha; Cocada arranca com fogo de foguete; Brigadeiro vibra e solta granulado; Quindim flutua e faz pirueta com brilhos. Todos piscam os olhos no cartaz. Na fase, o avião continua como era, para não atrapalhar o desvio.
- Chefão estica e amassa, e avisa antes de todo ataque forte.
- Escudo em volta do avião: anel azul é o escudo que dura até levar um golpe; anel dourado tracejado é o de quem soltou o dedo no Coop e some no toque.
- Transição entre telas em círculo que fecha e abre.
- Grão de filme leve e tremida de tela em impactos grandes.
- Opção para desligar grão e tremida; respeitar "reduzir movimento" do aparelho.

## Proposta a confirmar no protótipo
- Tamanhos: título 40, botão 22, texto 16, placar 18 (pixels de tela).
- Vidas: corações em vermelho tijolo, no alto à esquerda; pausa no alto à direita.
- Botão do especial: redondo, pelo menos 64 pixels, no canto inferior do lado oposto à mão que move o avião (destro: esquerdo; canhoto: direito), em cada celular.
- Texto sobre o céu é creme com contorno escuro grosso; quadros creme com filete vermelho.
- Medidor do especial ao lado da Pipoca, além do botão redondo.

## Telas críticas (regras de usabilidade)
- Fase: botões grandes e longe do dedo que arrasta; rosa só para perigo.
- Menu e fim de fase: uma ação principal destacada ("Jogar" ou "Tentar de novo").
- Pausa automática quando o jogo sai da frente.

## Evitar
- Copiar personagem, arte, letreiro ou música de Cuphead ou de outro jogo.
- Usar rosa em algo que não seja perigo.

## Ilha da Caixa Postal
- Céu anil (textura `ceu-anil`), vila de pedra cinza e lilás com a caixa postal gigante no alto do mapa (`mapa-2`).
- Desenhos em `src/arte-caixa.ts`. Tiros desta ilha (envelope e gota de cola) são rosa com contorno escuro, como todo perigo.

## Um mundo por fase (pedido do dono)
- A 1-1 segue com o céu e as ilhas. As outras 11 têm um chão próprio que passa por baixo (`src/chao.ts`): floresta, mar com chuva, montanhas, plantações, penhascos, deserto, outono, cidade, neve, vulcões e telhados à noite.
- O chão fica mais apagado que aviões, inimigos e tiros; escurece quando o chefão anoitece a luta.

## Chefes (acabamento)
- Só os chefes têm contorno grosso de 5 px, sombra solta, luz de cima e aura: é o que os separa do fundo e dos inimigos comuns.
- Aura por etapa: creme, laranja, vermelha. Elite: dourada, com raios e estrelas em órbita.
- Reações: piscar, mãos, amassar no tiro, careta no golpe forte, queda com estouros na derrota.

## Ícone do app (escolha do dono, 2026-12-27)
Brasão do correio: medalha dourada com o Pipoca, asas prateadas e três estrelas, sobre fundo marrom escuro (#2B1D17 → #4A2C25). Gerado por `ferramentas/icones.mjs`.
