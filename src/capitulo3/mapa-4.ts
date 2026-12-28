/** Mapa do Deserto das Miragens (a folha desdobrada está em `mapa-papel.ts`). */
import type * as Phaser from 'phaser';
import { bola, braco, elipse, forma, sorteio, textura, traco } from '../arte';
import { CORES } from '../config';
import { MAPA, PONTOS } from '../mapa-arte';
import { folhaDeMapa, rosaDosVentos, rota } from './mapa-papel';

type G = CanvasRenderingContext2D;

const sombraNoChao = (g: G, x: number, y: number, rx: number) => elipse(g, x, y, rx, rx * 0.3, 'rgba(110,70,40,.28)', false);

function palmeira(g: G, x: number, y: number, e: number) {
  sombraNoChao(g, x + 8 * e, y + 2, 16 * e);
  braco(g, '#9A744A', [x, y, x + 7 * e, y - 20 * e, x + 2 * e, y - 38 * e], 6 * e);
  for (const a of [-2.9, -2.1, -1.1, -0.2, 0.6]) {
    const cx = x + 2 * e, cy = y - 38 * e;
    const px = cx + Math.cos(a) * 27 * e, py = cy + Math.sin(a) * 18 * e + 5 * e;
    forma(g, '#5E8A52', () => {
      g.moveTo(cx, cy);
      g.quadraticCurveTo((cx + px) / 2, Math.min(cy, py) - 12 * e, px, py);
      g.quadraticCurveTo((cx + px) / 2, (cy + py) / 2 + 2 * e, cx, cy);
    }, 18 * e, px, py);
  }
}

/** Camelo de brinquedo, de rodinhas, ao lado de uma placa. */
function camelo(g: G, x: number, y: number) {
  sombraNoChao(g, x, y + 18, 28);
  for (const d of [-14, -5, 8, 17]) braco(g, '#C9964E', [x + d, y + 4, x + d, y + 13, x + d, y + 14], 4);
  bola(g, x, y, 20, 11, '#D9A85A');
  for (const d of [-8, 8]) bola(g, x + d, y - 10, 8, 7, '#D9A85A');
  braco(g, '#D9A85A', [x + 16, y - 2, x + 27, y - 4, x + 26, y - 18], 6);
  bola(g, x + 28, y - 21, 8, 6, '#D9A85A');
  elipse(g, x + 29, y - 23, 1.6, 2, CORES.tinta, false);
  forma(g, '#C9563A', () => g.rect(x - 24, y + 13, 48, 5), 24, x, y + 15);
  for (const d of [-16, 16]) bola(g, x + d, y + 20, 5, 5, '#8A5A38');
}

function placa(g: G, x: number, y: number) {
  sombraNoChao(g, x, y + 16, 14);
  braco(g, '#8A5A38', [x, y + 16, x, y, x, y - 8], 5);
  forma(g, '#C99A5E', () => {
    g.moveTo(x - 20, y - 24);
    g.lineTo(x + 14, y - 24);
    g.lineTo(x + 24, y - 16);
    g.lineTo(x + 14, y - 8);
    g.lineTo(x - 20, y - 8);
    g.closePath();
  }, 22, x, y - 16);
  traco(g, 2, () => {
    g.moveTo(x - 12, y - 16);
    g.lineTo(x + 10, y - 16);
  });
}

function jarro(g: G, x: number, y: number) {
  sombraNoChao(g, x + 3, y + 16, 16);
  forma(g, '#C9704A', () => {
    g.moveTo(x - 7, y - 16);
    g.bezierCurveTo(x - 6, y - 8, x - 20, y - 4, x - 14, y + 14);
    g.lineTo(x + 14, y + 14);
    g.bezierCurveTo(x + 20, y - 4, x + 6, y - 8, x + 7, y - 16);
    g.closePath();
  }, 18, x, y);
  braco(g, '#A85A3A', [x + 8, y - 12, x + 20, y - 8, x + 13, y + 1], 3);
  forma(g, '#F6E7C4', () => g.rect(x - 14, y, 28, 5), 14, x, y + 2);
}

function arco(g: G, x: number, y: number) {
  sombraNoChao(g, x + 6, y + 20, 34);
  for (const d of [-22, 22]) forma(g, '#C9B494', () => g.rect(x + d - 7, y - 14, 14, 34), 16, x + d, y + 3);
  forma(g, '#D9C6A4', () => {
    g.arc(x, y - 12, 30, Math.PI, Math.PI * 2);
    g.lineTo(x + 15, y - 12);
    g.arc(x, y - 12, 15, 0, Math.PI, true);
    g.closePath();
  }, 30, x, y - 28);
  traco(g, 2, () => {
    for (const a of [-2.4, -1.57, -0.74]) {
      g.moveTo(x + Math.cos(a) * 15, y - 12 + Math.sin(a) * 15);
      g.lineTo(x + Math.cos(a) * 30, y - 12 + Math.sin(a) * 30);
    }
  });
}

function ampulheta(g: G, x: number, y: number) {
  sombraNoChao(g, x, y + 24, 20);
  for (const d of [-22, 20]) forma(g, '#8A5A38', () => g.roundRect(x - 17, y + d, 34, 6, 3), 17, x, y + d + 3);
  forma(g, '#DCEBF0', () => {
    g.moveTo(x - 13, y - 16);
    g.quadraticCurveTo(x - 12, y - 4, x - 2, y + 2);
    g.quadraticCurveTo(x - 12, y + 8, x - 13, y + 20);
    g.lineTo(x + 13, y + 20);
    g.quadraticCurveTo(x + 12, y + 8, x + 2, y + 2);
    g.quadraticCurveTo(x + 12, y - 4, x + 13, y - 16);
    g.closePath();
  }, 16, x, y);
  forma(g, '#D9A441', () => {
    g.moveTo(x - 10, y + 20);
    g.quadraticCurveTo(x, y + 6, x + 10, y + 20);
    g.closePath();
  }, 10, x, y + 15);
}

function tenda(g: G, x: number, y: number, cor: string) {
  sombraNoChao(g, x + 4, y + 2, 24);
  forma(g, cor, () => {
    g.moveTo(x - 24, y);
    g.quadraticCurveTo(x - 8, y - 12, x, y - 32);
    g.quadraticCurveTo(x + 8, y - 12, x + 24, y);
    g.closePath();
  }, 24, x, y - 12);
  forma(g, '#4E2A2A', () => {
    g.moveTo(x - 7, y);
    g.lineTo(x, y - 16);
    g.lineTo(x + 7, y);
    g.closePath();
  }, 8, x, y - 6);
  forma(g, '#E9B23A', () => {
    g.moveTo(x, y - 32);
    g.lineTo(x + 13, y - 37);
    g.lineTo(x, y - 42);
    g.closePath();
  }, 8, x + 5, y - 37);
}

/** Onde não desenhar pedras soltas: o caminho, o oásis e os marcos. */
const LIMPO: [number, number, number][] = [
  [112, 478, 44], [288, 390, 44], [112, 290, 44], [244, 184, 48], [200, 434, 36], [200, 340, 34], [178, 237, 34],
  [280, 472, 50], [86, 380, 44], [300, 282, 44], [110, 170, 50], [200, 520, 40], [320, 130, 40],
];

/** Área 4, Deserto das Miragens. */
function areia(g: G) {
  const acaso = sorteio(141);
  g.fillStyle = '#E4CFA2';
  g.fillRect(0, 0, MAPA.largura, MAPA.altura);
  for (let i = 0; i < 30; i++) elipse(g, 40 + acaso() * 320, 74 + acaso() * 480, 24 + acaso() * 34, 8 + acaso() * 12, i % 2 ? 'rgba(255,240,205,.6)' : 'rgba(170,120,75,.2)', false);
  for (let i = 0; i < 420; i++) elipse(g, 40 + acaso() * 320, 74 + acaso() * 480, 1.2, 1.2, 'rgba(130,95,60,.45)', false);
  // as cristas das dunas
  g.strokeStyle = 'rgba(150,100,60,.6)';
  for (let y = 104; y < 552; y += 40)
    for (let x = 60 + ((y / 40) % 2) * 34; x < 350; x += 70) {
      const px = x + (acaso() - 0.5) * 24, py = y + (acaso() - 0.5) * 14;
      if (LIMPO.some(([cx, cy, r]) => Math.hypot(px - cx, py - cy) < r)) continue;
      const w = 14 + acaso() * 10;
      traco(g, 2.5, () => {
        g.moveTo(px - w, py + 4);
        g.quadraticCurveTo(px, py - 12, px + w, py + 2);
      });
      traco(g, 1.5, () => {
        g.moveTo(px + 2, py - 4);
        g.quadraticCurveTo(px - 2, py + 2, px - 8, py + 5);
      });
    }
  g.strokeStyle = CORES.tinta;
  // o oásis
  forma(g, '#8FAE6E', () => g.ellipse(300, 282, 48, 30, -0.2, 0, Math.PI * 2), 48, 300, 282);
  forma(g, '#6FB0B8', () => g.ellipse(303, 285, 34, 19, -0.2, 0, Math.PI * 2), 34, 303, 285);
}

/** O que fica em pé sobre a folha; alguns passam um pouco da beirada. */
function marcosDoDeserto(g: G) {
  g.lineWidth = 3;
  camelo(g, 190, 512);
  placa(g, 250, 516);
  palmeira(g, 342, 278, 1);
  palmeira(g, 262, 270, 0.75);
  jarro(g, 344, 312);
  arco(g, 80, 386);
  ampulheta(g, 150, 184);
  tenda(g, 80, 162, '#C9563A');
  tenda(g, 108, 134, '#3F7F9A');
  rosaDosVentos(g, 322, 128, 26);
  for (const [x, y, e] of [[46, 470, 0.9], [356, 500, 0.8], [52, 250, 0.7]] as const) palmeira(g, x, y, e);
}

const desenhoDoDeserto = (g: G) => {
  folhaDeMapa(g, areia);
  rota(g, PONTOS[13]);
  marcosDoDeserto(g);
};

export function criarMapaDoDeserto(cena: Phaser.Scene) {
  if (cena.textures.exists('mapa-13')) return;
  textura(cena, 'mapa-13', MAPA.largura, MAPA.altura, desenhoDoDeserto);
}
