/** Desenhos do capítulo 3, área 2 (floresta): céu, chefes e os tiros deles. Só são criados quando a área é aberta. */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { aquarela, bola, braco, elipse, fofura, forma, olho, sorteio, textura, traco } from '../arte';
import { sobrancelhas } from '../arte-elites';
import { TAU, caminho, maos, pes, redondo, rosto, type G } from '../capitulo2/pintar';
import { inimigosDaMata } from './inimigos-2';
import { criarMapaDaMata } from './mapa-2';

function ceu(g: G) {
  const fundo = g.createLinearGradient(0, 0, 0, 900);
  fundo.addColorStop(0, '#3E7E78');
  fundo.addColorStop(0.55, '#9FCB9A');
  fundo.addColorStop(1, '#F2E2A8');
  g.fillStyle = fundo;
  g.fillRect(0, 0, 400, 900);
  aquarela(g, 400, 900, ['rgba(255,245,200,.2)', 'rgba(20,90,60,.14)', 'rgba(170,220,140,.16)'], 70, 90, 523);
  // folhas soltas no vento
  const acaso = sorteio(541);
  for (let i = 0; i < 22; i++) {
    const x = acaso() * 400, y = 60 + acaso() * 780, a = acaso() * TAU;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    elipse(g, 0, 0, 8, 3.6, i % 3 ? 'rgba(62,128,60,.55)' : 'rgba(220,150,50,.55)', false);
    g.restore();
  }
}

function folha(g: G, x: number, y: number, ate: [number, number], largura: number, cor: string) {
  const [x1, y1] = ate;
  const mx = (x + x1) / 2, my = (y + y1) / 2;
  const dx = x1 - x, dy = y1 - y;
  const n = Math.hypot(dx, dy) || 1;
  const px = (-dy / n) * largura, py = (dx / n) * largura;
  forma(g, cor, () => {
    g.moveTo(x, y);
    g.quadraticCurveTo(mx + px, my + py, x1, y1);
    g.quadraticCurveTo(mx - px, my - py, x, y);
  }, n / 2, mx, my);
  traco(g, Math.min(2, g.lineWidth), () => {
    g.moveTo(x, y);
    g.lineTo(x + dx * 0.82, y + dy * 0.82);
  });
}

/** Dona Samambaia: a senhora de folhas compridas, sentada no vaso. */
function samambaia(g: G) {
  g.translate(105, 92);
  // os ramos, cada um cheio de folhinhas
  for (const [ang, tam] of [[-2.9, 92], [-2.35, 98], [-1.85, 82], [-1.3, 82], [-0.8, 98], [-0.25, 92], [3.55, 78], [-0.55, 70]] as const) {
    const cx = Math.cos(ang) * tam * 0.55, cy = Math.sin(ang) * tam * 0.55 - 26;
    const x = Math.cos(ang) * tam, y = Math.sin(ang) * tam + 14;
    g.save();
    g.strokeStyle = '#2F5A30';
    traco(g, 5, () => {
      g.moveTo(0, -4);
      g.quadraticCurveTo(cx, cy, x, y);
    });
    g.restore();
    // folhinhas pequenas pedem traço fino, senão o contorno come a cor
    g.lineWidth = 1.4;
    for (let k = 1; k <= 6; k++) {
      const t = k / 6.4;
      const px = 2 * (1 - t) * t * cx + t * t * x;
      const py = (1 - t) * (1 - t) * -4 + 2 * (1 - t) * t * cy + t * t * y;
      for (const lado of [-1, 1]) folha(g, px, py, [px + Math.cos(ang + lado * 1.1) * (24 - k * 2), py + Math.sin(ang + lado * 1.1) * (24 - k * 2)], 8, k % 2 ? '#6FBF52' : '#8FD264');
    }
    g.lineWidth = 3;
  }
  // o vaso
  forma(g, '#C9672F', () => caminho(g, [-42, 40, 42, 40, 30, 86, -30, 86]), 44, 0, 62);
  forma(g, '#D9823F', () => g.roundRect(-48, 32, 96, 15, 5), 50, 0, 39);
  bola(g, 0, 2, 38, 37, '#B8E08A');
  rosto(g, -6, 0.88, { bochecha: true });
  // a flor no cabelo
  for (let i = 0; i < 5; i++) bola(g, 25 + Math.cos((i * TAU) / 5) * 9, -30 + Math.sin((i * TAU) / 5) * 9, 7, 7, '#F2A0BE');
  bola(g, 25, -30, 6, 6, '#FFD85C');
  maos(g, '#4E9A4A', 40, 44, 30, 6);
}

/** Capitão Tucano: bico enorme, quepe e medalha. */
function tucano(g: G) {
  g.translate(110, 98);
  // asas
  for (const lado of [-1, 1])
    forma(g, '#2B2436', () => {
      g.moveTo(lado * 34, -6);
      g.bezierCurveTo(lado * 82, -38, lado * 108, -14, lado * 98, 18);
      g.quadraticCurveTo(lado * 82, 6, lado * 78, 30);
      g.quadraticCurveTo(lado * 62, 14, lado * 56, 40);
      g.quadraticCurveTo(lado * 40, 26, lado * 28, 30);
      g.closePath();
    }, 50, lado * 66, 4);
  // rabo
  forma(g, '#2B2436', () => caminho(g, [-18, 46, 18, 46, 24, 82, 0, 72, -24, 82]), 26, 0, 62);
  bola(g, 0, 8, 46, 52, '#2B2436');
  bola(g, 0, 22, 31, 30, '#FFF6E0');
  forma(g, '#C9452F', () => g.ellipse(0, 50, 22, 10, 0, 0, TAU), 22, 0, 50);
  for (const x of [-18, 18]) elipse(g, x, -14, 16, 18, '#F2C230', false);
  olho(g, -17, -14, 10, 13);
  olho(g, 17, -14, 10, 13);
  sobrancelhas(g, -30, 31, 7);
  // o bicão
  forma(g, '#F29A2E', () => {
    g.moveTo(-23, -2);
    g.quadraticCurveTo(0, -12, 23, -2);
    g.bezierCurveTo(27, 36, 16, 66, 2, 70);
    g.bezierCurveTo(-18, 60, -30, 30, -23, -2);
  }, 42, 0, 28);
  forma(g, '#C9452F', () => {
    g.moveTo(-13, 50);
    g.quadraticCurveTo(2, 46, 15, 50);
    g.quadraticCurveTo(10, 68, 2, 70);
    g.quadraticCurveTo(-6, 66, -13, 50);
  }, 14, 0, 58);
  traco(g, 3, () => {
    g.moveTo(-24, 12);
    g.quadraticCurveTo(0, 24, 23, 10);
  });
  // quepe verde com folha
  forma(g, '#3F7A4A', () => g.ellipse(0, -38, 34, 19, 0, Math.PI, TAU), 34, 0, -46);
  forma(g, '#2F5A38', () => g.roundRect(-40, -40, 80, 9, 4), 40, 0, -36);
  folha(g, -8, -46, [16, -60], 8, '#FFD85C');
  bola(g, -24, 30, 7, 7, '#FFD85C');
  pes(g, '#6B7A90', 20, 66);
}

/** Um dos Irmãos Cogumelo; o outro tem as cores trocadas. */
function cogumelo(g: G, chapeu: string, pinta: string, piscando: boolean) {
  g.translate(75, 86);
  forma(g, '#FFF0D4', () => {
    g.moveTo(-28, -4);
    g.bezierCurveTo(-40, 30, -38, 62, 0, 62);
    g.bezierCurveTo(38, 62, 40, 30, 28, -4);
    g.closePath();
  }, 36, 0, 28);
  rosto(g, 14, 0.8, { bravo: !piscando, bochecha: piscando });
  forma(g, chapeu, () => {
    g.moveTo(-62, 2);
    g.bezierCurveTo(-68, -84, 68, -84, 62, 2);
    g.quadraticCurveTo(0, -18, -62, 2);
  }, 66, 0, -30);
  for (const [x, y, r] of [[-34, -34, 11], [6, -52, 13], [40, -24, 9], [-4, -22, 7]]) elipse(g, x, y, r, r * 0.85, pinta);
  maos(g, '#FFF0D4', 30, 36, 24, -8);
  pes(g, '#8A5A32', 18, 66);
}

/** Vovô Jequitibá: a árvore mais velha da mata, de barba de musgo. */
function jequitiba(g: G) {
  g.translate(145, 152);
  // copa
  fofura(g, '#3F7A3E', [[-96, -48, 34], [-60, -84, 40], [-10, -98, 46], [46, -88, 42], [92, -56, 36], [-30, -60, 40], [30, -62, 42]], CORES.tinta, 4);
  fofura(g, '#5E9C4A', [[-70, -66, 22], [-18, -82, 26], [40, -74, 24], [78, -48, 16]], CORES.tinta, 2.5);
  // galhos que fazem as mãos
  for (const lado of [-1, 1]) {
    braco(g, '#8A5A38', [lado * 44, -2, lado * 104, -6, lado * 110, 34], 15);
    for (const [dx, dy] of [[14, 8], [2, 20], [-12, 14]]) braco(g, '#8A5A38', [lado * 108, 32, lado * (110 + dx * 0.6), 36, lado * (108 + dx), 34 + dy], 4);
    fofura(g, '#5E9C4A', [[lado * 98, -14, 13], [lado * 112, -6, 10]], CORES.tinta, 2.5);
  }
  // tronco e raízes
  forma(g, '#8A5A38', () => {
    g.moveTo(-50, -56);
    g.bezierCurveTo(-64, 20, -46, 56, -76, 92);
    g.quadraticCurveTo(-44, 90, -30, 80);
    g.quadraticCurveTo(-18, 112, 0, 92);
    g.quadraticCurveTo(18, 112, 30, 80);
    g.quadraticCurveTo(44, 90, 76, 92);
    g.bezierCurveTo(46, 56, 64, 20, 50, -56);
    g.closePath();
  }, 80, 0, 20);
  traco(g, 2.5, () => {
    for (const x of [-34, -18, 26, 40]) {
      g.moveTo(x, 46);
      g.quadraticCurveTo(x + 6, 62, x - 2, 76);
    }
  });
  rosto(g, -16, 1.1, { semBoca: true });
  // sobrancelhas, bigode e barba de musgo
  for (const lado of [-1, 1]) fofura(g, '#BFD98A', [[lado * 30, -38, 10], [lado * 18, -42, 11], [lado * 8, -38, 8]], CORES.tinta, 2);
  bola(g, 0, 6, 11, 13, '#A8703E');
  fofura(g, '#BFD98A', [[-30, 28, 15], [-12, 34, 17], [12, 34, 17], [30, 28, 15], [0, 50, 18], [-16, 54, 12], [16, 54, 12], [0, 68, 11]], CORES.tinta, 3);
  fofura(g, '#D9EBA8', [[-20, 22, 10], [20, 22, 10], [0, 24, 9]], CORES.tinta, 2);
  // um ninho no galho de cima
  forma(g, '#C9A46A', () => g.ellipse(64, -88, 20, 10, 0, 0, Math.PI), 20, 64, -82);
  bola(g, 64, -93, 9, 10, '#F2C230');
  olho(g, 61, -96, 2.5, 3.5);
  olho(g, 68, -96, 2.5, 3.5);
}

/** Os tiros e objetos dos chefes da mata, sempre com o rosa de perigo. */
function tirosDaMata(cena: Phaser.Scene) {
  const R = CORES.perigo;
  const claro = '#FFE3EE';
  redondo(cena, 'folha-c3', 24, (g) => {
    forma(g, R, () => {
      g.moveTo(0, -11);
      g.quadraticCurveTo(11, -2, 0, 11);
      g.quadraticCurveTo(-11, -2, 0, -11);
    }, 11, 0, 0);
    traco(g, 1.4, () => {
      g.moveTo(0, -7);
      g.lineTo(0, 10);
    });
  });
  redondo(cena, 'pena-c3', 28, (g) => {
    forma(g, R, () => {
      g.moveTo(0, -13);
      g.quadraticCurveTo(8, -4, 4, 8);
      g.lineTo(0, 13);
      g.lineTo(-4, 8);
      g.quadraticCurveTo(-8, -4, 0, -13);
    }, 12, 0, 0);
    traco(g, 1.4, () => {
      g.moveTo(0, -9);
      g.lineTo(0, 12);
    });
    elipse(g, -2, -3, 1.6, 4, claro, false);
  });
  redondo(cena, 'bolota-c3', 30, (g) => {
    g.lineWidth = 3;
    forma(g, R, () => {
      g.moveTo(-9, -3);
      g.bezierCurveTo(-10, 8, -3, 13, 0, 14);
      g.bezierCurveTo(3, 13, 10, 8, 9, -3);
      g.closePath();
    }, 11, 0, 4);
    forma(g, '#A86C38', () => g.ellipse(0, -4, 12, 7, 0, Math.PI, TAU), 12, 0, -8);
    traco(g, 2.5, () => {
      g.moveTo(0, -10);
      g.lineTo(3, -13);
    });
  });
  redondo(cena, 'broto-c3', 56, (g) => {
    g.lineWidth = 3;
    forma(g, R, () => {
      g.moveTo(0, -24);
      g.bezierCurveTo(14, -8, 10, 12, 6, 24);
      g.lineTo(-6, 24);
      g.bezierCurveTo(-10, 12, -14, -8, 0, -24);
    }, 22, 0, 0);
    for (const lado of [-1, 1]) folha(g, lado * 5, 12, [lado * 24, -2], 9, R);
    olho(g, -4.5, -6, 3.8, 5.5);
    olho(g, 4.5, -6, 3.8, 5.5);
  });
  redondo(cena, 'bico-c3', 62, (g) => {
    g.lineWidth = 3;
    forma(g, R, () => {
      g.moveTo(-18, -20);
      g.quadraticCurveTo(0, -28, 18, -20);
      g.bezierCurveTo(20, 6, 10, 24, 0, 29);
      g.bezierCurveTo(-10, 24, -20, 6, -18, -20);
    }, 26, 0, 0);
    traco(g, 2.5, () => {
      g.moveTo(-16, -4);
      g.quadraticCurveTo(0, 6, 16, -6);
    });
  });
  redondo(cena, 'fruta-c3', 46, (g) => {
    g.lineWidth = 3;
    bola(g, 0, 2, 17, 17, R);
    elipse(g, -6, -4, 4, 6, claro, false);
    folha(g, 0, -14, [15, -21], 6, '#5E9C4A');
  });
}

export function criarAreaDaMata(cena: Phaser.Scene) {
  criarChefesDaMata(cena);
  criarMapaDaMata(cena);
  if (!cena.textures.exists('ceu-mata')) textura(cena, 'ceu-mata', 400, 900, ceu);
}

/** Chefes, inimigos e tiros (o Arquivo usa sem o mapa nem o céu). */
export function criarChefesDaMata(cena: Phaser.Scene) {
  if (cena.textures.exists('elite-samambaia')) return;
  inimigosDaMata(cena);
  tirosDaMata(cena);
  textura(cena, 'elite-samambaia', 210, 190, samambaia);
  textura(cena, 'elite-tucano', 220, 190, tucano);
  textura(cena, 'elite-cogumelos', 150, 176, (g) => cogumelo(g, '#C9452F', '#FFF6E0', false));
  textura(cena, 'elite-cogumelos2', 150, 176, (g) => cogumelo(g, '#8A5AB0', '#FFD85C', true));
  textura(cena, 'elite-jequitiba', 290, 304, jequitiba);
}
