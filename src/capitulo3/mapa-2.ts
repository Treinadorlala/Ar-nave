/** Mapa da Mata dos Recados (a folha desdobrada está em `mapa-papel.ts`). */
import type * as Phaser from 'phaser';
import { MAPA, PONTOS } from '../mapa-arte';
import { CORES } from '../config';
import { folhaDeMapa, rosaDosVentos, rota } from './mapa-papel';
import { bola, elipse, forma, fofura, sorteio, textura, traco } from '../arte';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

function sombraNoChao(g: G, x: number, y: number, rx: number) {
  elipse(g, x, y, rx, rx * 0.3, 'rgba(30,25,20,.3)', false);
}

function arvore(g: G, x: number, y: number, e: number, cor = '#3F7A3E') {
  sombraNoChao(g, x, y + 26 * e, 24 * e);
  forma(g, '#8A5A38', () => g.rect(x - 5 * e, y, 10 * e, 26 * e), 14 * e, x, y + 13 * e);
  fofura(g, cor, [[x - 14 * e, y - 2 * e, 14 * e], [x, y - 16 * e, 18 * e], [x + 15 * e, y - 1 * e, 13 * e]], '#2B1D17', 2.5);
}

function toco(g: G, x: number, y: number, r: number) {
  sombraNoChao(g, x + 3, y + r * 1.1, r * 1.3);
  forma(g, '#8A5A38', () => g.roundRect(x - r, y, r * 2, r, 3), r, x, y + r / 2);
  forma(g, '#D9B276', () => g.ellipse(x, y, r, r * 0.45, 0, 0, TAU), r, x, y);
  traco(g, 1.4, () => g.ellipse(x, y, r * 0.5, r * 0.22, 0, 0, TAU));
}

function placaDaTrilha(g: G, x: number, y: number) {
  sombraNoChao(g, x, y + 34, 24);
  forma(g, '#8A5A38', () => g.rect(x - 4, y - 16, 8, 50), 26, x, y + 8);
  for (const [dy, lado, cor] of [[-20, 1, '#D9A45A'], [-2, -1, '#C9904A']] as const)
    forma(g, cor, () => {
      g.moveTo(x - 22 * lado, y + dy - 8);
      g.lineTo(x + 18 * lado, y + dy - 8);
      g.lineTo(x + 30 * lado, y + dy);
      g.lineTo(x + 18 * lado, y + dy + 8);
      g.lineTo(x - 22 * lado, y + dy + 8);
      g.closePath();
    }, 30, x, y + dy);
}

function ponteDeCipo(g: G, x: number, y: number) {
  g.strokeStyle = '#2B1D17';
  for (let i = 0; i < 7; i++) {
    const px = x - 36 + i * 12;
    forma(g, '#C9904A', () => g.roundRect(px - 5, y - 8 + Math.sin((i / 6) * Math.PI) * 9, 10, 20, 2), 12, px, y);
  }
  for (const dy of [-22, 2]) {
    for (const [largura, cor] of [[7, '#2B1D17'], [3.5, '#6FA04A']] as const) {
      g.strokeStyle = cor;
      traco(g, largura, () => {
        g.moveTo(x - 44, y + dy);
        g.quadraticCurveTo(x, y + dy + 18, x + 44, y + dy);
      });
    }
    g.strokeStyle = '#2B1D17';
  }
}

function cogumeloGrande(g: G, x: number, y: number, e: number, cor: string) {
  sombraNoChao(g, x + 3, y + 24 * e, 26 * e);
  forma(g, '#FFF0D4', () => g.roundRect(x - 9 * e, y - 4 * e, 18 * e, 30 * e, 8 * e), 18 * e, x, y + 10 * e);
  forma(g, cor, () => {
    g.moveTo(x - 30 * e, y);
    g.bezierCurveTo(x - 30 * e, y - 38 * e, x + 30 * e, y - 38 * e, x + 30 * e, y);
    g.quadraticCurveTo(x, y - 8 * e, x - 30 * e, y);
  }, 30 * e, x, y - 14 * e);
  for (const [dx, dy, r] of [[-15, -14, 5], [4, -22, 6], [18, -9, 4]]) elipse(g, x + dx * e, y + dy * e, r * e, r * e * 0.85, '#FFF6E0');
}

/** O rio desce do canto e passa ao lado da segunda fase. */
function rio(g: G) {
  g.moveTo(30, 150);
  g.bezierCurveTo(120, 170, 130, 236, 208, 260);
  g.bezierCurveTo(300, 288, 356, 320, 344, 392);
  g.bezierCurveTo(332, 462, 262, 486, 282, 580);
}

/** Perto do caminho e do rio não nasce árvore. */
const LIMPO: [number, number, number][] = [
  [112, 478, 44], [288, 384, 44], [112, 278, 44], [246, 182, 44], [226, 459, 30], [174, 359, 30], [172, 468, 30], [268, 428, 30],
  [230, 374, 28], [126, 328, 30], [150, 288, 28], [208, 262, 40], [130, 200, 28], [290, 295, 28], [346, 390, 30], [318, 462, 28], [282, 530, 28],
];

/** Área 2, Mata dos Recados. */
function mata(g: G) {
  const acaso = sorteio(97);
  g.fillStyle = '#9CC866';
  g.fillRect(0, 0, MAPA.largura, MAPA.altura);
  for (let i = 0; i < 34; i++) elipse(g, 40 + acaso() * 320, 74 + acaso() * 480, 18 + acaso() * 26, 10 + acaso() * 12, i % 2 ? 'rgba(230,240,140,.45)' : 'rgba(70,120,55,.3)', false);
  for (let i = 0; i < 700; i++) elipse(g, 40 + acaso() * 320, 74 + acaso() * 480, 1.2, 2, 'rgba(40,85,35,.4)', false);
  for (const [largura, cor] of [[34, CORES.tinta], [28, '#4FA0A8'], [8, 'rgba(190,230,232,.55)']] as const) {
    g.strokeStyle = cor;
    traco(g, largura, () => rio(g));
  }
  g.strokeStyle = CORES.tinta;
  // vitórias-régias
  for (const [x, y, r] of [[343, 372, 10], [336, 428, 8], [314, 456, 11], [310, 300, 7], [104, 176, 8]] as const) {
    forma(g, '#5FA554', () => {
      g.moveTo(x, y);
      g.ellipse(x, y, r, r * 0.7, 0, 0.5, Math.PI * 2);
      g.closePath();
    }, r, x, y);
    if (r > 8) bola(g, x - 2, y - 3, 3, 3, '#F5A9C4');
  }
  // a mata: copas pequenas onde não passa caminho nem rio
  for (let y = 96; y < 556; y += 30)
    for (let x = 54 + ((y / 30) % 2) * 17; x < 356; x += 36) {
      const px = x + (acaso() - 0.5) * 16, py = y + (acaso() - 0.5) * 14;
      const escolha = acaso();
      if (LIMPO.some(([cx, cy, r]) => Math.hypot(px - cx, py - cy) < r) || escolha < 0.18) continue;
      const cor = escolha > 0.66 ? '#3F7A3E' : escolha > 0.42 ? '#4E9A4A' : '#62A84E';
      sombraNoChao(g, px + 3, py + 9, 13);
      fofura(g, cor, [[px - 7, py + 2, 8], [px, py - 5, 11], [px + 8, py + 2, 8]], CORES.tinta, 2);
    }
  g.lineWidth = 3;
}

/** O que fica em pé sobre a folha; alguns passam um pouco da beirada. */
function marcosDaMata(g: G) {
  g.lineWidth = 3;
  ponteDeCipo(g, 208, 260);
  rosaDosVentos(g, 76, 118, 28);
  placaDaTrilha(g, 190, 488);
  cogumeloGrande(g, 62, 250, 1.1, '#C9452F');
  cogumeloGrande(g, 94, 254, 0.65, '#8A5AB0');
  arvore(g, 318, 132, 1.5, '#3F7A3E');
  for (const [x, y, e] of [[46, 400, 1], [358, 250, 0.9], [52, 534, 0.8], [172, 120, 0.85]] as const) arvore(g, x, y, e, '#3F7A3E');
  for (const [x, y] of [[58, 488], [252, 424], [172, 300]] as const) toco(g, x, y, 11);
}

const desenhoDaMata = (g: G) => {
  folhaDeMapa(g, mata);
  rota(g, PONTOS[11]);
  marcosDaMata(g);
};

export function criarMapaDaMata(cena: Phaser.Scene) {
  if (!cena.textures.exists('mapa-11')) textura(cena, 'mapa-11', MAPA.largura, MAPA.altura, desenhoDaMata);
}
