# Testes de regressão do ArKraft

Para corrigir um bug sem criar outros. Leia antes de qualquer correção ou mudança no jogo.

## Como corrigir um bug

1. Reproduzir o problema antes de mexer: fase, modo, quantos jogadores, o que apareceu.
2. Achar a causa. Não esconder o sintoma.
3. Acrescentar em `testes/` uma verificação que falha por causa do bug.
4. Mudar só o necessário. Melhoria que ninguém pediu fica para outra vez.
5. Ver a verificação nova passar e rodar `npm test`.
6. Anotar o bug na lista "Bugs que não podem voltar", no fim deste arquivo.
7. Contar ao dono o que foi conferido e o que não foi.

Uma verificação que falha não é apagada nem afrouxada para passar. Se o dono pediu a mudança, atualize a referência e diga o que mudou. Se a falha for do próprio teste, corrija o teste e explique.

## Como rodar

Rápido (uns 8 minutos), depois de qualquer mudança:

```bash
npm test
```

Completo (uns 18 minutos), antes de publicar na main:

```bash
npm run test:tudo
```

Só uma parte (nomes abaixo):

```bash
node testes/rodar.mjs telas coop
```

O comando sobe o jogo sozinho e desliga no fim. Precisa do Playwright instalado na máquina. O Coop instala os servidores locais na primeira vez (`testes/rede/`) e não usa os serviços públicos.

## O que cada verificação cobre

- `build`: tipos e geração do site.
- `numeros`: todos os números de equilíbrio, a lista de fases, aviões, itens, poderes e a vida real de cada chefe nos três modos. Também confere que o chefe de elite tem menos vida que o chefão da área e que o chefão cresce de área para área.
- `progresso`: saves antigos continuam abrindo igual, e baixar e carregar o save devolve o mesmo progresso.
- `regras`: capítulo 2 trancado até vencer o capítulo 1; arte do capítulo 2 só carrega quando aberto; primeiro reforço aos 3 segundos; pausa ao sair do app; sem vida a partida acaba; o aviso do chefe não encurta; desenho de chefe em branco é refeito; capítulo 3 só abre vencendo o capítulo 2; reforços de ambiente só na área deles; vento da praia avisa antes; reforços e especial da praia fazem efeito; na mata, o cipó avisa antes e prende, a folha segura tiro, a trepadeira prende, as pinhas caem, os marimbondos vêm em dupla, a pinha brava quica uma vez, os dois irmãos levam tiro e o avião novo só abre vencendo o chefão da área; nenhum desenho de chefe, de nenhum capítulo e em nenhuma pose, encosta na borda; a roda de tiros é a calibrada contra o capítulo 2; na serra, os reforços de fogo só aparecem lá, o gelo avisa, faz escorregar sem tirar coração (metade no fácil), não cobre o pé da tela e derrete, o floco e a bola de neve atiram o calibrado, os dois trenós levam tiro, o recheio de fogo queima o resto e a Muralha de gelo segura tiro e fere ao quebrar; no deserto, os reforços só aparecem lá, a miragem avisa, é transparente, não tira coração, deixa o tiro passar, vale metade no fácil, não cobre o pé da tela e a água desfaz, o cantil, a roda de espinhos e a bola de feno fazem o que o texto diz, o escorpião recua, o cacto solta a roda em duas metades, o urubu dá a volta antes de mergulhar e nas Irmãs Miragem só a de verdade leva tiro; na tempestade, os reforços só aparecem lá, a fase do chefão é a única com cinco ondas, o raio avisa e tira um coração só de quem fica (um por vez no fácil), o para-raios puxa raio e tiro, cada onda traz um perigo antigo (com o chefe, só os raios), a nuvem avisa e atira mais rápido, o guarda-chuva atira para os dois lados, o Gotão vira dois pingos sem ponto, o Olho calmo e a nuvem de estimação fazem o que o texto diz e o recheio da Tapioca troca a cada onda; no vulcão, os reforços de gelo só aparecem lá, a lava avisa, o gelo desacelera, congela e apaga a coluna; no hangar, um save antigo continua valendo, piloto e equipamento são de cada avião, os poderes são os mesmos em todos, o X fecha as listas, as setas passam as páginas e o para-choque e as galochas seguram um golpe e voltam; o último piloto só sai com 180 estrelas e reduz o perigo do cenário pela metade, e o fim do capítulo 3 aparece uma vez depois da última fase; no Coop todos escolhem o reforço juntos (também nos níveis seguintes), cartas perdidas são reenviadas, a ligação direta atrasada substitui a ponte (e a sala diz por que não abriu), o botão "Ligar direto" (microfone) troca a ponte pela direta, o servidor de retransmissão (um TURN local) liga os dois e só é usado sem caminho direto, um amigo lento não reduz o ritmo dos outros e a ligação mede o atraso, raio e laser saem em rajadas, todos os aviões dão o mesmo dano por segundo e as pedras do avião e do estilingue não quicam; o escudo de soltar o dedo é separado dos outros escudos, some no toque e não é gasto em dobro; nas áreas 3 a 6 do capítulo 3 os inimigos atiram menos e mais devagar e aguentam menos, e as áreas 1 e 2 seguem iguais.
- `telas`: menu, hangar, poderes, roupas, arquivo, mapa e sala abrem sem travar; cada área mostra todos os caminhos; nenhum texto cortado em nenhuma fase; o botão de testar chefão só aparece com `#teste`.
- `instalar`: o banner aparece só na primeira visita, no Android, iPhone e dentro de outro app; não aperta o menu atrás; não aparece instalado nem em convite de sala.
- `controles`: a pergunta da mão na primeira partida (e no convite de sala), o botão do especial do lado certo, a troca em Ajustes, os volumes de música e efeitos separados e o campo do código da sala com o teclado aberto (o teclado é imitado encolhendo a tela).
- `liberados`: o aviso grande ao fim da fase mostra cada item liberado, não é pulado pelo Enter, não repete o que já era seu e aparece também para o convidado.
- `fases`: todas as fases jogadas até o fim no difícil, com um jogador que não morre.
- `avisos`: em cada golpe de chefe, nada acerta antes do aviso terminar. Os chefes das fases 1-1, 1-2, 1-3, 1-4, 2-4 e 3-4 funcionam de outro jeito e não são medidos.
- `coop`: 2 e 3 jogadores, um navegador para cada um: entrar na sala, escolher reforços, trocar cartas, botão de especial de cada um, soltar o dedo, um cair e os outros seguirem, chefe e avisos na tela de todos.

## Mexeu aqui, rode isto

- `config.ts` ou `fases.ts`: `numeros`, `fases`, `avisos`. Atualizar também o `BALANCEAMENTO.md`.
- `progresso.ts`, `equipe.ts`, `save.ts`: `progresso`, `regras`.
- `Menu`, `Mapa`, `Oficina`, `Arquivo`, `hud.ts`, `escolha.ts`, `seletor.ts`: `telas`.
- Chefes: `avisos`, `fases`, `coop`.
- `Fase.ts`, `jogador.ts`, `inimigos.ts`, `habilidades.ts`: tudo.
- `rede/` ou `Convidado.ts`: `coop`.
- `instalar.ts`: `instalar`.
- `equipe.ts`, `roupas.ts`, fim de fase: `liberados`.
- `som.ts`, `opcoes.ts`, `janelas.ts`, `Sala.ts`: `controles`.

## Referências

Ficam em `testes/referencia/`.

`numeros.json` é a fotografia dos números. Quando o dono pede um ajuste, `numeros` vai acusar a diferença. Leia a lista, veja se só mudou o que foi pedido e então regrave:

```bash
ATUALIZAR=1 node testes/rodar.mjs numeros
```

Número que mudou sem ter sido pedido é bug.

`saves.json` guarda saves de versões publicadas. Não regravar: é a prova de que ninguém perde o progresso. Quando o formato do save mudar, acrescentar um save novo e manter os antigos.

## Armadilhas conhecidas

- No Coop o amigo só recebe imagens, textos e desenhos colocados direto na cena, com profundidade entre -1 e 5. O que estiver dentro de um grupo (Container) não aparece para ele. O fundo e o placar ele desenha sozinho, em `Convidado.ts`.
- Textura nova criada só na cena de quem criou a sala falta no aparelho do amigo.
- Não mudar o id nem a ordem das fases que já existem. Fase nova entra no fim da lista.
- As chaves `pipoca.*` do save não mudam.
- A partida começa parada até todos encostarem o dedo, e o primeiro reforço abre aos 3 segundos. Teste que ignora isso mede o jogo parado.
- O jogo instalado só mostra a versão nova depois de fechar e abrir.
- Desenho com nome repetido trava a fase ao abrir. No capítulo 2, nome que já existe no capítulo 1 leva `-c2`.
- Nem todo chefe começa atirando: há os que marcam colunas ou faixas na tela. Contar só tiros engana.

## Conferir no celular (o computador não testa)

- Engasgo em fase cheia, no capítulo 2 e no Coop.
- Dificuldade e sensação do controle.
- Som só começa depois de tocar, e o mudo fica salvo.
- O dedo não esconde o avião e os botões são fáceis de tocar.
- Instalar o app pelo banner e abrir sem internet; abrir o link pelo WhatsApp e pelo Instagram.
- Coop entre celulares pela internet de verdade.
- Aviso antes dos golpes dos chefes 1-1 a 1-4, 2-4 e 3-4.
- Nada copiado de outro jogo.

## Bugs que não podem voltar

Entre parênteses, a verificação que cobre cada um.

- A vitória como convidado no Coop abria a fase seguinte no aparelho do amigo (`regras`, `coop`).
- Os mapas das áreas 2 a 5 do capítulo 2 pintavam um retângulo de fundo sobre o céu e repetiam as mesmas nuvens (`telas` confere o retângulo).
- Dentro das áreas 2 a 5 do capítulo 2 as fases tinham o mesmo fundo, só com o tom trocado (`regras` compara os fundos de cada área).
- Nuvem cortada em linha reta no canto de baixo do mapa da área 1 do capítulo 2; havia cortes menores em outros dois mapas (`telas` confere a borda de todos).
- A Rainha Corvo ficou invisível num celular na 1-2: só a aura e o "!" apareciam. A causa não foi reproduzida; o jogo passou a conferir o desenho do chefe quando ele entra e quando o app volta, refazendo o que estiver em branco (`regras`).

- O mapa da área 2 mostrava os caminhos antigos, sem os novos (`telas`).
- O jogo travava ao tocar numa aba do Arquivo (`telas`).
- O reforço aparecia já na largada (`regras`).
- O título da fase e o nome do chefe apareciam cortados no começo (`telas`).
- Chefes sem progressão clara de vida entre as áreas (`numeros`).
- Cada jogador vê os três aviões e só o próprio botão de especial (`coop`; pedido do dono).
- A neblina do capítulo 2 escondia os inimigos e os tiros (`regras`).
- Na sala, o teclado abria e fechava na hora: a tela encolhia e o campo do código era apagado (`controles`).
- Sala com um amigo dentro (`telas`): nada sai do cartão, os rótulos cabem nos botões e o "Sair da sala" não raspa, inclusive em tela baixa e com aviões trancados.
