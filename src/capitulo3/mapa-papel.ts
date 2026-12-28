/**
 * O mapa do capítulo 3: um mapa de carteiro desdobrado no céu, com vincos, alfinetes, canto dobrado
 * e a rota tracejada. Cada área pinta o seu terreno por dentro da moldura; o capítulo 1 é ilha de
 * pedra e o 2 é nuvem. Nada pinta o fundo inteiro nem encosta na borda.
 */
import { elipse, forma, sorteio, traco } from '../arte';
import { CORES } from '../config';

type G = CanvasRenderingContext2D;
type P = [number, number];

/** O tamanho da folha dentro do desenho do mapa (400 × 600). */
export const PAPEL = { x0: 40, y0: 74, x1: 360, y1: 554 };
const MOLDURA = 11;

/** A beirada meio rasgada da folha. */
function beirada(g: G, dx = 0, dy = 0) {
  const { x0, y0, x1, y1 } = PAPEL;
  const acaso = sorteio(37);
  const tremer = () => (acaso() - 0.5) * 5;
  g.beginPath();
  g.moveTo(x0 + dx, y0 + dy);
  for (let x = x0 + 16; x < x1; x += 16) g.lineTo(x + dx, y0 + tremer() + dy);
  g.lineTo(x1 + dx, y0 + dy);
  for (let y = y0 + 16; y < y1; y += 16) g.lineTo(x1 + tremer() + dx, y + dy);
  g.lineTo(x1 + dx, y1 + dy);
  for (let x = x1 - 16; x > x0; x -= 16) g.lineTo(x + dx, y1 + tremer() + dy);
  g.lineTo(x0 + dx, y1 + dy);
  for (let y = y1 - 16; y > y0; y -= 16) g.lineTo(x0 + tremer() + dx, y + dy);
  g.closePath();
}

/** Os vincos de quem já dobrou e desdobrou o mapa muitas vezes. */
function vincos(g: G) {
  const { x0, y0, x1, y1 } = PAPEL;
  const colunas = [x0, 200, x1];
  const linhas = [y0, 234, 394, y1];
  for (let c = 0; c < 2; c++)
    for (let l = 0; l < 3; l++) {
      g.fillStyle = (c + l) % 2 ? 'rgba(90,55,25,.08)' : 'rgba(255,250,225,.11)';
      g.fillRect(colunas[c], linhas[l], colunas[c + 1] - colunas[c], linhas[l + 1] - linhas[l]);
    }
  for (const [cor, d] of [['rgba(90,55,25,.4)', 0], ['rgba(255,250,230,.55)', 2]] as const) {
    g.strokeStyle = cor;
    traco(g, 1.6, () => {
      g.moveTo(200 + d, y0 + 3);
      g.lineTo(200 + d, y1 - 3);
      for (const y of [234, 394]) {
        g.moveTo(x0 + 3, y + d);
        g.lineTo(x1 - 3, y + d);
      }
    });
  }
  g.strokeStyle = CORES.tinta;
}

function alfinete(g: G, x: number, y: number) {
  elipse(g, x + 4, y + 6, 7, 4, 'rgba(35,22,16,.35)', false);
  forma(g, '#E2564B', () => g.arc(x, y, 8, 0, Math.PI * 2), 8, x, y);
  elipse(g, x - 2.5, y - 3, 2.6, 2, '#FFE3DA', false);
}

/** O canto de baixo virado para cima. */
function cantoDobrado(g: G) {
  const { x1, y1 } = PAPEL;
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.moveTo(x1 - 34, y1 + 16);
  g.lineTo(x1 - 34, y1 + 3);
  g.lineTo(x1 + 3, y1 - 34);
  g.lineTo(x1 + 16, y1 - 34);
  g.lineTo(x1 + 16, y1 + 16);
  g.closePath();
  g.fill();
  g.restore();
  g.lineWidth = 3;
  forma(g, '#D8C08C', () => {
    g.moveTo(x1 - 34, y1 + 2);
    g.lineTo(x1 + 2, y1 - 34);
    g.quadraticCurveTo(x1 - 22, y1 - 24, x1 - 32, y1 - 30);
    g.quadraticCurveTo(x1 - 26, y1 - 14, x1 - 34, y1 + 2);
  }, 26, x1 - 20, y1 - 18);
}

/** A folha inteira: sombra, papel, o terreno da área dentro da moldura, vincos e alfinetes. */
export function folhaDeMapa(g: G, terreno: (g: G) => void) {
  const { x0, y0, x1, y1 } = PAPEL;
  beirada(g, 7, 10);
  g.fillStyle = 'rgba(35,22,16,.3)';
  g.fill();
  beirada(g);
  g.fillStyle = '#F3E2B8';
  g.fill();
  g.lineWidth = 4;
  g.stroke();

  const miolo = () => {
    g.beginPath();
    g.rect(x0 + MOLDURA, y0 + MOLDURA, x1 - x0 - MOLDURA * 2, y1 - y0 - MOLDURA * 2);
  };
  g.save();
  miolo();
  g.clip();
  g.lineWidth = 3;
  terreno(g);
  g.restore();
  g.lineWidth = 2.5;
  miolo();
  g.stroke();
  g.lineWidth = 1;
  g.strokeRect(x0 + MOLDURA - 5, y0 + MOLDURA - 5, x1 - x0 - MOLDURA * 2 + 10, y1 - y0 - MOLDURA * 2 + 10);

  vincos(g);
  cantoDobrado(g);
  alfinete(g, x0 + 8, y0 + 8);
  alfinete(g, x1 - 8, y0 + 8);
  g.lineWidth = 3;
}

/** A rota do carteiro, em tinta vermelha tracejada, de um marco ao outro. */
export function rota(g: G, pontos: P[]) {
  const trecho = () => {
    g.moveTo(...pontos[0]);
    for (let i = 1; i < pontos.length; i++) {
      const [ax, ay] = pontos[i - 1], [bx, by] = pontos[i];
      const vai = ax < bx ? 1 : -1;
      g.bezierCurveTo(ax + vai * 110, ay + 14, bx - vai * 40, by + 62, bx, by);
    }
  };
  g.save();
  g.strokeStyle = 'rgba(255,248,230,.85)';
  traco(g, 11, trecho);
  g.setLineDash([11, 10]);
  g.strokeStyle = CORES.tinta;
  traco(g, 7, trecho);
  g.strokeStyle = '#D9533F';
  traco(g, 4, trecho);
  g.restore();
}

export function rosaDosVentos(g: G, x: number, y: number, r: number) {
  g.lineWidth = 1.5;
  forma(g, '#FFF6E0', () => g.arc(x, y, r * 0.72, 0, Math.PI * 2), r, x, y);
  for (const [giro, comp, cor] of [[Math.PI / 4, 0.7, '#C9A46A'], [0, 1, '#3F5A8A']] as const)
    for (let i = 0; i < 4; i++) {
      const a = giro + (i * Math.PI) / 2 - Math.PI / 2;
      forma(g, i === 0 && !giro ? '#D9533F' : cor, () => {
        g.moveTo(x + Math.cos(a) * r * comp, y + Math.sin(a) * r * comp);
        g.lineTo(x + Math.cos(a + 1.1) * r * 0.22, y + Math.sin(a + 1.1) * r * 0.22);
        g.lineTo(x + Math.cos(a - 1.1) * r * 0.22, y + Math.sin(a - 1.1) * r * 0.22);
        g.closePath();
      }, r, x, y);
    }
  elipse(g, x, y, r * 0.12, r * 0.12, '#FFD85C');
  g.lineWidth = 3;
}
