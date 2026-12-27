// Gera os ícones do app com o mesmo desenho do jogo. Com o "npm run dev" aberto: npm run icones
// Precisa do Playwright (npm i -g playwright) e de um Chromium.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const navegador = await chromium.launch();
const pagina = await navegador.newPage();
await pagina.goto(process.argv[2] ?? 'http://localhost:5173/');
await pagina.waitForFunction(() => window.jogo?.textures.exists('pipoca-grande'));

// [arquivo, lado, quanto o avião ocupa]; o "mascara" deixa folga para o Android recortar em círculo
for (const [nome, lado, ocupa] of [['icone-192', 192, 0.9], ['icone-512', 512, 0.9], ['icone-mascara', 512, 0.66], ['apple-touch-icon', 180, 0.86]]) {
  const dados = await pagina.evaluate(([lado, ocupa]) => {
    const tela = document.createElement('canvas');
    tela.width = tela.height = lado;
    const g = tela.getContext('2d');
    const ceu = g.createLinearGradient(0, 0, 0, lado);
    ceu.addColorStop(0, '#4E7F98');
    ceu.addColorStop(1, '#E2C58F');
    g.fillStyle = ceu;
    g.fillRect(0, 0, lado, lado);
    g.fillStyle = 'rgba(255,246,224,.35)';
    for (let i = 0; i < 12; i++) {
      g.beginPath();
      g.moveTo(lado / 2, lado / 2);
      g.arc(lado / 2, lado / 2, lado, (i * Math.PI) / 6, (i * Math.PI) / 6 + Math.PI / 12);
      g.fill();
    }
    const aviao = window.jogo.textures.get('pipoca-grande').getSourceImage();
    const w = lado * ocupa;
    const h = (w * aviao.height) / aviao.width;
    g.drawImage(aviao, (lado - w) / 2, (lado - h) / 2, w, h);
    return tela.toDataURL('image/png').split(',')[1];
  }, [lado, ocupa]);
  writeFileSync(new URL(`../public/${nome}.png`, import.meta.url), Buffer.from(dados, 'base64'));
  console.log(nome);
}
await navegador.close();
