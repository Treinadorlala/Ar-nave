# ArCrafit (jogo de nave)

Jogo 2D em PWA, para celular e navegador: nave/avião, chefões, estilo desenho animado dos anos 1930.

Antes de qualquer mudança, leia o `PLANEJAMENTO.md` e o `TESTES.md`. Antes de desenhar telas, leia o `DESIGN.md`. Ao terminar, atualize a planta.

Os números de equilíbrio estão numerados no `BALANCEAMENTO.md` (o dono pede ajustes pelo número). Mudou um número no código, atualize o item lá; `node ferramentas/medir-chefes.mjs` mede os chefes de novo e `node ferramentas/medir-ondas.mjs` mede as ondas.

Pedido de vida ou de força depois de testar um chefe vale para todos os chefes (elite e de área), mantendo a progressão por área. Só ajuste um chefe sozinho se o dono pedir só aquele.

## Comandos
- Instalar: `npm install`
- Rodar: `npm run dev`
- Testar: `npm test` depois de cada mudança; `npm run test:tudo` antes de publicar na main (detalhes no `TESTES.md`)
- Build: `npm run build` (confere os tipos e gera `dist/`, com o `sw.js`)
- Ícones: `npm run icones` (com o `npm run dev` aberto; precisa do Playwright)
- Pacote para publicar: compactar o conteúdo de `dist/` em `pipoca-site.zip`

## Regras que não podem quebrar
- Bug corrigido ganha uma verificação em `testes/`; verificação que falha não é apagada nem afrouxada para passar.
- O botão "Testar chefão" só pode aparecer com `#teste` no endereço.
- Jogo original: nunca usar personagem, arte, nome ou música de Cuphead ou de outro jogo.
