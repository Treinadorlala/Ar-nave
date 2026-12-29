# Capítulo 3 (planejamento)

**Estado: em construção, uma área por vez (pedido do dono em 2026-12-28). Área 1 publicada no site em 2026-12-28. Áreas 2 e 3 publicadas no site em 2026-12-28, a pedido dele. Área 4 publicada no site em 2026-12-28, a pedido dele. Área 5 publicada no site em 2026-12-28. Área 6 publicada no site em 2026-12-29, a pedido dele, depois da bateria completa. O último piloto (180 estrelas) e o final da história foram programados em 2026-12-29 e publicados no site no mesmo dia, a pedido do dono, completando o capítulo. Visual do mapa: folha desdobrada, diferente da pedra do capítulo 1 e das nuvens do 2; toda área nova pinta o terreno dela em `mapa-papel.ts`. Agressividade: toda área nova é calibrada contra a equivalente do capítulo 2 (K209). Os números que valem estão no `BALANCEAMENTO.md`.**

Este arquivo não tem surpresas: estrutura, números, regras e como implementar. Nomes, chefes, golpes, fases, inimigos e prêmios estão em `CAPITULO-3-SEGREDOS.md`.

## Pedido do dono (2026-12-28)
- Mundos variados: praia, floresta, neve, vulcão com lava e outros.
- Dentro de cada área, um fundo diferente em cada fase.
- Inimigos diferentes e habilidades ligadas ao ambiente (vento na praia, fogo na neve, gelo que paralisa e desacelera na lava).
- Poucas habilidades: 3 ou no máximo 4 por área, liberadas ao longo do capítulo.
- Só 1 avião novo, com 1 piloto e 1 habilidade própria dele.
- No máximo 2 especiais novos.
- Uma sexta área, de deserto. O vulcão é a última, com o chefão final.
- Áreas menores: 4, 4, 5, 4, 5 e 5 ou 6 fases.

## Tema proposto
**A festa das estações.** O Correio precisa entregar os convites de uma grande festa pelo mundo todo, mas o tempo enlouqueceu. Abre ao vencer o último chefe do capítulo 2. Controle e rolagem continuam iguais.

## Áreas
| Área | Ambiente | Fases | Perigo do ambiente | Habilidades da área puxam para |
|---|---|---|---|---|
| 1 | Praia | 4 | rajadas de vento | vento e bolas |
| 2 | Floresta | 4 | cipós que atrasam | prender e proteger |
| 3 | Neve | 5 | gelo que faz o avião deslizar | fogo e brasas |
| 4 | Deserto | 4 | miragens | água, espinho e bola de feno |
| 5 | Tempestade | 5 | raios e a volta dos perigos anteriores | acalmar o tempo |
| 6 | Vulcão (chefão final) | 5 | jatos de lava | gelo que desacelera e paralisa |

A neve vem bem antes do vulcão, então o segundo especial (de gelo) já chega pronto para a lava.

## Estrutura
| Área | Caminhos | Ondas por caminho | Chefes |
|---|---|---|---|
| 1 | 4 | 2, 2, 3, 5 | 3 de elite e 1 chefão |
| 2 | 4 | 3, 2, 3, 5 | 3 de elite e 1 chefão |
| 3 | 5 | 3, 3, 4, 3, 5 | 4 de elite e 1 chefão |
| 4 | 4 | 3, 4, 3, 5 | 3 de elite e 1 chefão |
| 5 | 5 | 4, 4, 4, 3, 5 | 4 de elite e 1 chefão |
| 6 | 5 | 3, 4, 4, 4, 5 | 4 de elite e o super chefão |

São 27 caminhos e 27 chefes, como nos outros capítulos (81 estrelas). São 6 chefões de área, um a mais.

## Números propostos
Como o capítulo 3 tem 6 áreas, a "gêmea" não é a da mesma posição: cada fase copia ondas, golpes, descanso e tipo de ataque de uma fase do capítulo 1, e cada fase do capítulo 1 é usada uma vez só.

| Área do capítulo 3 | Gêmeas no capítulo 1, na ordem |
|---|---|
| 1 | 1-1, 1-2, 1-3, 1-4 |
| 2 | 2-1, 2-2, 2-3, 2-5 |
| 3 | 3-1, 3-2, 3-3, 3-4, 3-6 |
| 4 | 4-1, 4-2, 4-3, 4-5 |
| 5 | 2-4, 3-5, 4-4, 5-1, 5-2 |
| 6 | 5-3, 5-4, 5-5, 5-6, 5-7 |

A fase do chefão da área tem sempre 5 ondas: a 5-5 ganha uma onda sobre a gêmea. A vida não vem da gêmea: segue a tabela própria do capítulo (K207). Corações, couraça, fúria, paraquedas e grupo valem como no `BALANCEAMENTO.md`.

| Nº | O que é | Proposta | Capítulo 2 hoje |
|---|---|---|---|
| K201 | Vida dos chefes, sobre a base do capítulo 1 | ×1,6 | ×1,35 |
| K202 | Força dos inimigos comuns sobre a fase gêmea | +4 | +2 |
| K203 | Tiros por segundo de cada chefe | até 15% do gêmeo (medir e acertar em `ritmo`) | igual |
| K204 | Escudo dos chefes da última área (6) | 5% da vida por etapa, tirado da própria vida | área 5 |
| K205 | Aviso do perigo do ambiente | o aviso do modo (G06) mais 0,3 s | não tinha |
| K206 | Perigo do ambiente no fácil | metade da força | não tinha |
| K207 | Vida dos chefes por área, da 1 à 6 | 1 · 1,12 · 1,26 · 1,42 · 1,6 · 1,8 | 5 áreas |

O chefão de cada área continua com 30% a mais que os elites dela (G16). Etapas: 3, como regra; o chefão da área 4 e o da área 5 têm 4; o super chefão tem 5.

Pedido de vida ou força depois de testar um chefe continua valendo para todos.

## Habilidades: o que entra
| O que | Quantidade | Como libera |
|---|---|---|
| Reforços de ambiente | 18 (3 por área) | ao vencer fases da área |
| Especiais | 2 | chefão da área 1 e da área 3 |
| Avião com habilidade própria | 1 | chefão da área 2 |
| Piloto | 1 | 180 estrelas |
| Poderes novos | nenhum | - |
| Equipamentos novos (pedido do dono, 2026-12-28) | 2 | fases 2-2 e 5-2 |
| Roupas | 2 jogos para os 11 aviões | chefão da área 2 e super chefão (área 6) |

Nenhuma área passa de 4 habilidades novas.

### Para a tela de reforços não ficar cheia (proposta a aprovar)
- O reforço de ambiente só aparece nas fases da própria área do capítulo 3. Não entra no sorteio dos capítulos 1 e 2.
- Nas fases do capítulo 3, uma das 3 cartas é de ambiente, se houver alguma liberada e abaixo do nível máximo.
- Avião, piloto, especiais e roupas valem nos três capítulos, como hoje.
- Isto é diferente da regra do capítulo 2 ("o que se libera vale em todos"), por isso precisa do sim do dono.

### Regras de equilíbrio dos prêmios
- Nada novo aumenta o dano ou a quantidade de tiros de forma permanente.
- O avião novo dá 6 de dano por segundo, como os outros, com uma vantagem e uma desvantagem.
- Reforço de ataque dá de 1,5 a 3 de dano por segundo no nível 1; os outros são de defesa ou controle.
- Paralisar e desacelerar valem para inimigos comuns e tiros. Chefe não fica paralisado.
- Especial novo dá de 40 a 80 de dano, ou um efeito de defesa.

## Visual
- Herda tudo do capítulo 2: mapa de ilhas, seletor de áreas, fita, marcos, Hangar e sala.
- Entra a aba do capítulo 3 na escolha de capítulo.
- Cada área com o seu tipo de chão no mapa e cada fase com o seu cenário ao lado do marco.
- Cada fase com um fundo próprio. Nunca o mesmo desenho com outro tom.
- O mapa nunca pinta o fundo inteiro e nada encosta na borda do desenho.
- Na lava e na tempestade o chão fica escuro e apagado, para os tiros aparecerem. No deserto, areia apagada, sem laranja forte.
- O seletor de áreas passa a ter 6 selos no capítulo 3 (selos um pouco menores).

## Como implementar

### Arquivos
| Arquivo | O que guarda |
|---|---|
| `src/capitulo3/arte.ts`, `arte-2.ts` ... `arte-6.ts` | desenhos de chefes e inimigos (texturas com final `-c3`) |
| `src/capitulo3/chefes.ts` ... `chefes-6.ts` | golpes |
| `src/capitulo3/mecanicas.ts` | os perigos do ambiente |
| `src/capitulo3/chao.ts` | os 27 fundos |
| `src/capitulo3/mapa.ts`, `mapa-areas.ts` | os mapas das áreas |
| `src/capitulo3/reforcos.ts` | os 18 reforços de ambiente |
| `src/capitulo3/ritmo.ts` | acerto de tiros por segundo |

### O que hoje só prevê dois capítulos
- `AREAS_POR_CAPITULO` é fixo em 5: passar a ter quantas áreas cada capítulo tem (5, 5 e 6), em `capituloDe`, `areaDe` e `infoDaIlha` (`src/fases.ts`, com `ILHAS_3`).
- `VIDA_DA_AREA` tem 5 valores: o capítulo 3 usa a tabela própria (K207).
- O seletor de áreas do mapa e as estrelas por área (6 selos).
- `gemea` (receber o capítulo, para a força K202, e a lista de gêmeas acima).
- `ondeVencer` (o texto fixo "do capítulo 2").
- `Fase.ts`: sufixo `-c2`, carregar a arte, vida do chefe (`VIDA_DO_CAPITULO_2`), resumo do fim.
- `Mapa.ts`: abas de capítulo, história de abertura, escolha da ilha.
- `Convidado.ts` e `src/rede/espelho.ts`: o amigo precisa ver o perigo do ambiente e os reforços novos.
- `progresso.ts`: abrir o capítulo 3 só depois do último chefe do capítulo 2.
- `habilidades.ts`: marcar o reforço com a área em que aparece.
- A arte do capítulo 3 só carrega quando ele é aberto.

### Ondas (uma por vez, com teste do dono)
| Onda | Entrega | Teste do dono |
|---|---|---|
| C3.0 | Aba do capítulo 3, trancada até vencer o capítulo 2, e mapa com 6 áreas | o progresso dos capítulos 1 e 2 continua lá |
| C3.1 | Praia inteira: mapa, 4 fundos, inimigos, chefes, 3 reforços e o primeiro especial | jogar a área e aprovar o clima |
| C3.2 | Floresta, o avião novo e as roupas | jogar a área e o avião |
| C3.3 | Neve e o segundo especial | jogar a área |
| C3.4 | Deserto | jogar a área |
| C3.5 | Tempestade | jogar a área |
| C3.6 | Vulcão e o super chefão | jogar a área |
| C3.7 | Piloto, roupas finais e história do fim | conferir o que libera |

No `#teste`, cada onda abre direto.

## O que não pode dar errado
| Regra | Como testar |
|---|---|
| 1. O progresso dos capítulos 1 e 2 não muda | conferir estrelas, pontos e prêmios antes e depois |
| 2. Capítulo 3 fechado até vencer o capítulo 2 (sem `#teste`) | abrir com um save novo |
| 3. Todo golpe e todo perigo do ambiente avisa antes | jogar cada área |
| 4. Cada chefe fica a até 15% dos tiros por segundo do gêmeo | `node ferramentas/medir-chefes.mjs` |
| 5. Cada fase tem um fundo próprio | verificação em `testes/regras.cjs` |
| 6. Nenhum mapa pinta o fundo inteiro nem sai cortado | verificação em `testes/telas.cjs` |
| 7. Nenhum chefe entra invisível | a proteção `conferirChefe` vale para os novos |
| 8. O ambiente nunca esconde inimigos, tiros ou o avião | jogar no celular, principalmente neve e tempestade |
| 9. No grupo, cada um vê só o próprio botão de especial | verificação em `testes/coop.cjs` |
| 10. Nada copiado de outro jogo | revisar nomes, arte e música |
| 11. Não engasgar no celular | jogar no celular do dono |

## Decisões
Do dono (2026-12-28): 6 áreas com o deserto; vulcão por último, com o chefão final; fases 4, 4, 5, 4, 5 e 5.

Seguem como proposta, até o dono dizer outra coisa:
1. Reforço de ambiente só na própria área.
2. Vida dos chefes em ×1,6.
3. Uma área por vez, com teste.
