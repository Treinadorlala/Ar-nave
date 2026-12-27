# Jogo de nave (nome provisório)

Jogo 2D em PWA, para celular e navegador: nave/avião, chefões, estilo desenho animado dos anos 1930.

Antes de qualquer mudança, leia o `PLANEJAMENTO.md`. Antes de desenhar telas, leia o `DESIGN.md`. Ao terminar, atualize a planta.

## Comandos
- Instalar: `npm install`
- Rodar: `npm run dev`
- Testar: ainda não há testes automáticos
- Build: `npm run build` (confere os tipos e gera `dist/`, com o `sw.js`)
- Ícones: `npm run icones` (com o `npm run dev` aberto; precisa do Playwright)
- Pacote para publicar: compactar o conteúdo de `dist/` em `pipoca-site.zip`

## Regras que não podem quebrar
- O botão "Testar chefão" só pode aparecer com `#teste` no endereço.
- Jogo original: nunca usar personagem, arte, nome ou música de Cuphead ou de outro jogo.
