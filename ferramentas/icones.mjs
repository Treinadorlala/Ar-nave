// Gera os ícones do app com o mesmo desenho do jogo. Com o "npm run dev" aberto: npm run icones
// Precisa do Playwright (npm i -g playwright) e de um Chromium.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const navegador = await chromium.launch();
const pagina = await navegador.newPage();
await pagina.goto(process.argv[2] ?? 'http://localhost:5173/');
await pagina.waitForFunction(() => window.jogo?.textures.exists('pipoca-grande'));

// Brasão do correio: medalha com asas e três estrelas sobre fundo escuro (escolha do dono).
// [arquivo, lado, escala do brasão]; o "mascara" deixa folga para o Android recortar em círculo
for (const [nome, lado, escala] of [['icone-192', 192, 0.96], ['icone-512', 512, 0.96], ['icone-mascara', 512, 0.72], ['apple-touch-icon', 180, 0.92]]) {
  const dados = await pagina.evaluate(([lado, escala]) => {
    const tela = document.createElement('canvas');
    tela.width = tela.height = lado;
    const g = tela.getContext('2d');
    g.scale(lado / 512, lado / 512); // o desenho é feito em 512 x 512
    const tinta = '#2B1D17';
    const fundo = g.createLinearGradient(0, 0, 0, 512);
    fundo.addColorStop(0, tinta);
    fundo.addColorStop(1, '#4A2C25');
    g.fillStyle = fundo;
    g.fillRect(0, 0, 512, 512);
    g.translate(256, 256);
    g.scale(escala, escala);
    g.translate(-256, -256);
    g.lineJoin = 'round';
    g.strokeStyle = tinta;
    const forma = (pontos, cor, traco) => {
      g.beginPath();
      pontos.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fillStyle = cor;
      g.fill();
      g.lineWidth = traco;
      g.stroke();
    };
    const bola = (y, r, cor) => {
      g.fillStyle = cor;
      g.beginPath();
      g.arc(256, y, r, 0, Math.PI * 2);
      g.fill();
    };
    const estrela = (x, y, r) =>
      forma(Array.from({ length: 10 }, (_, k) => {
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        const q = k % 2 ? r * 0.45 : r;
        return [x + Math.cos(a) * q, y + Math.sin(a) * q];
      }), '#FFD85C', 8);
    // asas de três penas
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++)
        forma([[256 + s * 120, 215 + k * 55], [256 + s * 250, 175 + k * 62], [256 + s * 230, 225 + k * 62], [256 + s * 130, 265 + k * 55]], '#C9CFD8', 10);
    bola(282, 188, tinta);
    bola(282, 174, '#FFD85C');
    bola(282, 150, tinta);
    bola(282, 141, '#4E7F98');
    const aviao = window.jogo.textures.get('pipoca-grande').getSourceImage();
    const h = (410 * aviao.height) / aviao.width;
    g.drawImage(aviao, 256 - 205, 292 - h / 2, 410, h);
    estrela(256, 62, 40);
    estrela(152, 90, 28);
    estrela(360, 90, 28);
    return tela.toDataURL('image/png').split(',')[1];
  }, [lado, escala]);
  writeFileSync(new URL(`../public/${nome}.png`, import.meta.url), Buffer.from(dados, 'base64'));
  console.log(nome);
}
await navegador.close();
