# Capítulo 2 (planejamento)

**Estado: aprovado pelo dono (2026-12-27). C2.0 (escolha de capítulo) e C2.1 (Área 1) publicadas em 2026-12-27. Depois o dono pediu a programação do capítulo inteiro de uma vez (C2.2 a C2.6), dispensando a regra de uma onda por vez com teste no meio: programadas em 2026-12-28, ainda não publicadas e aguardando o teste dele.**

Este arquivo não tem surpresas: só a estrutura e os números. Nomes, golpes, inimigos e mecânicas estão em `CAPITULO-2-SEGREDOS.md`. Quem quiser jogar sem saber o que vem, não abre aquele.

O capítulo 1 é o que existe hoje: as 5 áreas, até o Conde Extravio.

## Tema aprovado
**Correio além das nuvens.** Chega uma carta sem endereço, só com o recado "para quem mora depois das nuvens", e Pipoca sobe para entregar. O controle e a rolagem continuam iguais e o cenário fica todo novo.

## Estrutura (igual à do capítulo 1)
| Área | Caminhos | Ondas por caminho | Chefes |
|---|---|---|---|
| 1 | 4 | 2, 2, 3, 5 | 3 de elite e 1 chefão |
| 2 | 5 | 3, 2, 3, 4, 5 | 4 de elite e 1 chefão |
| 3 | 6 | 3, 3, 4, 3, 4, 5 | 5 de elite e 1 chefão |
| 4 | 5 | 3, 4, 3, 4, 5 | 4 de elite e 1 chefão |
| 5 | 7 | 3, 4, 3, 4, 4, 4, 5 | 6 de elite e o super chefão |

São 27 chefes novos. Abre ao vencer o Conde Extravio.

## Números: cada fase tem uma gêmea
Cada fase do capítulo 2 copia a fase na mesma posição do capítulo 1: ondas, vida base, tipo de chefe, número de etapas e descanso entre golpes. O chefe B107 é o gêmeo do B07.

- Ajuste dos grupos G, C, A, R, E e P do `BALANCEAMENTO.md` vale para os dois capítulos.
- Ajuste de vida num chefe do capítulo 1 passa sozinho para o gêmeo.
- Ajuste num golpe do capítulo 1 é repetido no gêmeo na mesma força (mesma quantidade de tiros por segundo), porque o golpe é outro.
- Um chefe do capítulo 2 pode ser ajustado sozinho pelo número dele.

| Nº | O que é | Valor | Por quê |
|---|---|---|---|
| K01 | Vida dos chefes, sobre a do gêmeo | ×1,35 | quem terminou o capítulo 1 pode causar até 1,44 vez mais dano (Pontaria, Hélice afinada, Caça-chefe e um equipamento) |
| K02 | Força dos inimigos | a da fase gêmea + 2 | cerca de 36% mais vida no começo e 17% no fim |
| K03 | Tiros por segundo e velocidade | iguais aos do gêmeo | a dificuldade de desviar é a que o dono aprovar no capítulo 1 |
| K04 | Escudo dos chefes da área 5 | 5% da vida por etapa, tirado da própria vida | muda o ritmo sem deixar o chefe mais resistente |

A testar no capítulo 2: se os 4 corações mais os bônus e escudos dos poderes deixam o jogo fácil.

## Equilíbrio que o capítulo 2 já herda
São as regras aprovadas nos testes do capítulo 1. O `BALANCEAMENTO.md` é quem manda: se um número mudar lá, muda no capítulo 2 também.

| Regra | Hoje | Nº |
|---|---|---|
| Corações, nos três modos | 4 | G01 |
| Vida base dos chefes (fácil / normal / difícil), antes do K01 | 989 / 1406 / 1933 | G02 |
| Vida cresce por área (1 à 5) | 1 · 1,15 · 1,3 · 1,45 · 1,8 | G25 |
| Chefão da área em relação aos elites dela | 30% a mais | G16 |
| Couraça: inimigos comuns ganham vida a cada reforço | fácil 8% até 150%; normal 10% até 180%; difícil 7% até 140% | G26 e G27 |
| Ondas maiores | 1,5 vez os inimigos | G22 |
| Barra de reforço durante as ondas | pede 1,5 vez mais | R26 |
| Paraquedas (sozinho / dupla / trio) | 15 / 9 / 5 s | R27 |
| Fúria: inimigos comuns sobem a cada reforço ganho na fase | fácil não tem; normal 2% até 30%; difícil 2% até 40% | G23 e G24 |

- A força do avião sobe durante a fase e os inimigos comuns sobem junto, em agressividade e em vida. Cada fase começa no nível base.
- Os reforços novos (R101 a R108) contam para a fúria e a couraça como os outros. Bônus que dura poucos segundos não conta.
- Poder ou piloto que já começa com um reforço não conta: só o que se ganha na fase.
- A fúria nunca encurta o aviso do golpe, nem nas mecânicas novas.

## Visual que o capítulo 2 já herda
Pedido do dono (2026-12-27): o visual novo do capítulo 1 vale para o capítulo 2.

| Onde | Regra |
|---|---|
| Mapa das áreas | ilha que flutua, fita no título, cinco selos de área com as estrelas de cada uma, marcos redondos com estrelas em arco, barra com Voltar, trocar avião e próxima fase; cada área nova ganha a sua cor de selo |
| Escolha de capítulo | entra acima dos selos das áreas, no mesmo estilo |
| Avião novo (A101 a A104) | chega com um jeito próprio de se mexer e um efeito próprio (`src/animacoes.ts`), piscada e demonstração do tiro no Hangar |
| Hangar e sala em grupo | mesmo palco; os 10 aviões ficam em duas fileiras de 5 |
| Na fase | o avião não ganha o movimento de cartaz, para não atrapalhar o desvio |
| Celular que pede menos movimento | só sobe e desce, sem efeitos |

## Prêmios
Um prêmio principal em cada um dos 27 caminhos, mais pilotos por estrelas e skins. Nomes e efeitos estão no arquivo de segredos.

Armas e habilidades novas, a pedido do dono: laser, torpedo, rajada de eletricidade, estilingue, esfera de energia e buraco negro.

| O que | Quantidade | Como libera |
|---|---|---|
| Aviões | 4 (A101 a A104) | chefes das áreas 2 a 5 |
| Especiais | 5 (E101 a E105) | um por área |
| Reforços da partida | 8 (R101 a R108) | ao longo das áreas |
| Poderes | 6 (P101 a P106) | ao longo das áreas |
| Equipamentos | 4 (P125 a P128) | ao longo das áreas |
| Pilotos | 4 (P121 a P124) | 90, 105, 120 e 140 estrelas (o capítulo 1 dá até 81, os dois juntos até 162) |
| Skins | 30 | chefes das áreas 1 e 3 e o último chefe |

### Regras de equilíbrio dos prêmios
- Nenhum poder, piloto ou equipamento novo aumenta o dano ou a quantidade de tiros. Assim o K01 continua valendo.
- Avião novo dá 6 de dano por segundo, como os outros. Arma com vantagem (mira sozinha, acerta na hora) ganha uma desvantagem.
- Reforço novo de ataque dá no nível 1 de 1,5 a 3 de dano por segundo; os demais são de defesa.
- Especial novo dá de 40 a 80 de dano, ou um efeito de defesa.
- Skin só muda o visual.
- O que se libera vale nos dois capítulos (regra que o dono já definiu). Rejogar o capítulo 1 fica mais fácil.
- Com 8 reforços a mais, fica mais difícil sair a carta que se quer. Conferir no teste.

## Ondas de construção
Todas estão programadas. O plano era uma onda por vez, com teste no meio; o dono dispensou isso em 2026-12-27 e pediu o capítulo inteiro. O teste dele continua valendo para cada área, e o que não passar é corrigido dentro da onda dela.

| Onda | Entrega | Teste do dono |
|---|---|---|
| C2.0 | Escolha de capítulo no mapa, fechado até vencer o Conde | o progresso do capítulo 1 continua lá |
| C2.1 | Área 1 e os prêmios dela, como piloto do visual novo | jogar os 4 caminhos e aprovar o clima |
| C2.2 | Área 2 e os prêmios dela | jogar a área |
| C2.3 | Área 3 e os prêmios dela | jogar a área |
| C2.4 | Área 4 e os prêmios dela | jogar a área |
| C2.5 | Área 5, o super chefão e os prêmios | jogar a área |
| C2.6 | Pilotos, skins finais e história do fim | conferir o que libera |

No `#teste`, cada onda abre direto, sem precisar terminar o capítulo 1.

## O que não pode dar errado
| Regra | Como testar |
|---|---|
| 1. O progresso do capítulo 1 não muda | conferir estrelas, pontos e prêmios antes e depois da atualização |
| 2. Capítulo 2 fechado até vencer o Conde (sem `#teste`) | abrir com um save novo |
| 3. Todo golpe forte avisa antes, também nas mecânicas novas | jogar cada chefe |
| 4. Cada chefe fica a até 15% dos tiros por segundo do gêmeo | `node ferramentas/medir-chefes.mjs` |
| 5. Nada copiado de outro jogo | revisar nomes, arte e música |
| 6. Não engasgar no celular; a arte do capítulo 2 só carrega quando ele é aberto | jogar no celular do dono |
| 7. A fúria não encurta o aviso, e o fácil não tem fúria | jogar com o avião forte no difícil e no fácil |
