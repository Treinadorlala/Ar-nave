# Capítulo 2 (planejamento)

**Estado: proposta, aguardando aprovação do dono. Nada foi programado.**

Este arquivo não tem surpresas: só a estrutura e os números. Nomes, golpes, inimigos e mecânicas estão em `CAPITULO-2-SEGREDOS.md`. Quem quiser jogar sem saber o que vem, não abre aquele.

O capítulo 1 é o que existe hoje: as 5 áreas, até o Conde Extravio.

## Tema proposto
**Correio além das nuvens.** Chega uma carta sem endereço, só com o recado "para quem mora depois das nuvens", e Pipoca sobe para entregar. O controle e a rolagem continuam iguais e o cenário fica todo novo.

Outras opções: correio do fundo do mar; cartas atrasadas no tempo; ou uma ideia do dono.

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

| Nº | O que é | Valor proposto | Por quê |
|---|---|---|---|
| K01 | Vida dos chefes, sobre a do gêmeo | ×1,35 | quem terminou o capítulo 1 pode causar até 1,44 vez mais dano (Pontaria, Hélice afinada, Caça-chefe e um equipamento) |
| K02 | Força dos inimigos | a da fase gêmea + 2 | cerca de 36% mais vida no começo e 17% no fim |
| K03 | Tiros por segundo e velocidade | iguais aos do gêmeo | a dificuldade de desviar é a que o dono aprovar no capítulo 1 |

A testar no capítulo 2: se os corações e escudos dos poderes deixam o jogo fácil.

## Prêmios
Um prêmio por caminho, como no capítulo 1: 2 aviões novos, 1 especial e 1 reforço por área, e o resto em poderes e roupinhas. Avião novo continua com 6 de dano por segundo. Os detalhes entram antes da onda C2.6.

## Ondas de construção
Começa só depois que o dono aprovar o equilíbrio do capítulo 1. Uma onda por vez, com teste dele.

| Onda | Entrega | Teste do dono |
|---|---|---|
| C2.0 | Escolha de capítulo no mapa, fechado até vencer o Conde | o progresso do capítulo 1 continua lá |
| C2.1 | Área 1, que serve de piloto do visual novo | jogar os 4 caminhos e aprovar o clima |
| C2.2 | Área 2 | jogar a área |
| C2.3 | Área 3 | jogar a área |
| C2.4 | Área 4 | jogar a área |
| C2.5 | Área 5 e o super chefão | jogar a área |
| C2.6 | Prêmios e história do fim | conferir o que libera |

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
