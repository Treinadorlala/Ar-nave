/** Mapa da Serra Gelada (a folha desdobrada está em `mapa-papel.ts`). */
import type * as Phaser from 'phaser';
import { bola, braco, elipse, forma, sorteio, textura, traco } from '../arte';
import { CORES } from '../config';
import { MAPA, PONTOS } from '../mapa-arte';
import { folhaDeMapa, rosaDosVentos, rota } from './mapa-papel';

type G = CanvasRenderingContext2D;

const sombraNoChao = (g: G, x: number, y: number, rx: number) => elipse(g, x, y, rx, rx * 0.3, 'rgba(50,70,110,.28)', false);

function pinheiro(g: G, x: number, y: number, e: number) {
  sombraNoChao(g, x + 3, y + 2, 14 * e);
  forma(g, '#7A4E30', () => g.rect(x - 3 * e, y - 8 * e, 6 * e, 9 * e), 6 * e, x, y - 4 * e);
  for (const [dy, l] of [[-8, 18], [-19, 15], [-30, 11]] as const) {
    forma(g, '#3F6A5A', () => {
      g.moveTo(x - l * e, y + dy * e);
      g.lineTo(x, y + (dy - 18) * e);
      g.lineTo(x + l * e, y + dy * e);
      g.closePath();
    }, l * e, x, y + (dy - 8) * e);
    elipse(g, x, y + (dy - 13) * e, l * 0.35 * e, 3 * e, '#F4FAFD', false);
  }
}

function montanha(g: G, x: number, y: number, w: number, h: number) {
  sombraNoChao(g, x + 8, y + 2, w * 0.55);
  forma(g, '#8A8EA8', () => {
    g.moveTo(x - w / 2, y);
    g.lineTo(x, y - h);
    g.lineTo(x + w / 2, y);
    g.closePath();
  }, w / 2, x, y - h / 2);
  forma(g, '#F4FAFD', () => {
    g.moveTo(x - w * 0.2, y - h * 0.6);
    g.lineTo(x, y - h);
    g.lineTo(x + w * 0.2, y - h * 0.6);
    g.lineTo(x + w * 0.08, y - h * 0.68);
    g.lineTo(x, y - h * 0.56);
    g.lineTo(x - w * 0.1, y - h * 0.68);
    g.closePath();
  }, w / 4, x, y - h * 0.75);
}

function casaNaNeve(g: G, x: number, y: number) {
  sombraNoChao(g, x + 4, y + 16, 26);
  forma(g, '#B8705A', () => g.rect(x - 18, y - 6, 36, 22), 20, x, y + 4);
  forma(g, '#6A4A42', () => g.rect(x + 7, y - 30, 8, 14), 8, x + 11, y - 23);
  forma(g, '#F4FAFD', () => {
    g.moveTo(x - 24, y - 4);
    g.lineTo(x, y - 27);
    g.lineTo(x + 24, y - 4);
    g.closePath();
  }, 24, x, y - 13);
  forma(g, '#FFD85C', () => g.rect(x - 11, y + 1, 9, 9), 6, x - 6, y + 5);
  forma(g, '#4E3A2A', () => g.rect(x + 3, y + 2, 9, 14), 7, x + 7, y + 9);
  for (let i = 0; i < 3; i++) elipse(g, x + 13 + i * 6, y - 36 - i * 9, 4 + i * 2, 3.5 + i * 1.6, 'rgba(255,255,255,.85)');
}

function patinsEBandeira(g: G, x: number, y: number) {
  sombraNoChao(g, x, y + 16, 24);
  braco(g, '#7A4E30', [x + 14, y + 14, x + 14, y - 8, x + 14, y - 30], 4);
  forma(g, '#C9563A', () => {
    g.moveTo(x + 14, y - 30);
    g.lineTo(x + 36, y - 22);
    g.lineTo(x + 14, y - 14);
    g.closePath();
  }, 12, x + 21, y - 22);
  forma(g, '#C9452F', () => {
    g.moveTo(x - 20, y - 14);
    g.lineTo(x - 8, y - 14);
    g.lineTo(x - 6, y);
    g.lineTo(x + 8, y + 3);
    g.lineTo(x + 8, y + 10);
    g.lineTo(x - 20, y + 10);
    g.closePath();
  }, 18, x - 8, y);
  traco(g, 3.5, () => {
    g.moveTo(x - 23, y + 17);
    g.lineTo(x + 8, y + 17);
    g.quadraticCurveTo(x + 14, y + 16, x + 13, y + 12);
    for (const dx of [-14, 2]) {
      g.moveTo(x + dx, y + 10);
      g.lineTo(x + dx, y + 16);
    }
  });
}

function bonecoDeNeve(g: G, x: number, y: number) {
  sombraNoChao(g, x + 3, y + 18, 18);
  bola(g, x, y + 7, 15, 13, '#F4FAFD');
  bola(g, x, y - 12, 10, 10, '#FFFFFF');
  for (const d of [-3.5, 3.5]) elipse(g, x + d, y - 15, 1.8, 2.4, CORES.tinta, false);
  forma(g, '#E9833A', () => {
    g.moveTo(x, y - 12);
    g.lineTo(x + 13, y - 9);
    g.lineTo(x, y - 8);
    g.closePath();
  }, 7, x + 4, y - 10);
  forma(g, '#3A4A78', () => g.rect(x - 8, y - 27, 16, 8), 9, x, y - 23);
  for (const d of [3, 10]) elipse(g, x, y + d, 2, 2, CORES.tinta, false);
}

function treno(g: G, x: number, y: number) {
  sombraNoChao(g, x, y + 13, 28);
  traco(g, 4, () => {
    g.moveTo(x - 24, y + 4);
    g.quadraticCurveTo(x - 32, y + 13, x - 18, y + 13);
    g.lineTo(x + 18, y + 13);
    g.quadraticCurveTo(x + 32, y + 13, x + 24, y);
    g.moveTo(x - 12, y + 4);
    g.lineTo(x - 12, y + 12);
    g.moveTo(x + 12, y + 4);
    g.lineTo(x + 12, y + 12);
  });
  forma(g, '#C9563A', () => g.roundRect(x - 24, y - 6, 48, 12, 6), 24, x, y);
}

function picoComBandeira(g: G, x: number, y: number) {
  montanha(g, x, y, 74, 54);
  braco(g, '#4A3A34', [x, y - 52, x, y - 62, x, y - 74], 2.5);
  forma(g, '#E9B23A', () => {
    g.moveTo(x, y - 74);
    g.lineTo(x + 24, y - 66);
    g.lineTo(x, y - 59);
    g.closePath();
  }, 12, x + 8, y - 66);
}

/** Onde não nasce pinheiro: o caminho, o lago e os marcos. */
const LIMPO: [number, number, number][] = [
  [112, 484, 44], [288, 418, 44], [120, 340, 44], [286, 262, 44], [160, 180, 44], [200, 470, 34], [210, 366, 34], [200, 300, 30],
  [228, 220, 30], [276, 344, 50], [86, 410, 40], [60, 276, 36], [190, 520, 32], [322, 190, 44], [300, 120, 56],
];

/** Área 3, Serra Gelada. */
function neve(g: G) {
  const acaso = sorteio(131);
  g.fillStyle = '#D9E7F1';
  g.fillRect(0, 0, MAPA.largura, MAPA.altura);
  for (let i = 0; i < 34; i++) elipse(g, 40 + acaso() * 320, 74 + acaso() * 480, 20 + acaso() * 30, 8 + acaso() * 12, i % 2 ? 'rgba(255,255,255,.65)' : 'rgba(110,140,185,.25)', false);
  for (let i = 0; i < 380; i++) elipse(g, 40 + acaso() * 320, 74 + acaso() * 480, 1.3, 1.3, 'rgba(90,120,165,.4)', false);
  // o lago congelado
  forma(g, '#8FC4DE', () => g.ellipse(276, 344, 56, 32, 0.15, 0, Math.PI * 2), 56, 276, 344);
  g.strokeStyle = 'rgba(255,255,255,.85)';
  traco(g, 2, () => {
    g.arc(262, 340, 17, 0.3, 2.6);
    g.moveTo(312, 350);
    g.arc(292, 350, 20, 0, 1.8);
  });
  // as curvas das encostas
  g.strokeStyle = 'rgba(80,110,160,.45)';
  for (const [x, y, r] of [[84, 146, 36], [330, 476, 30], [74, 452, 26], [224, 108, 28]] as const)
    for (const k of [1, 0.66, 0.33]) traco(g, 2, () => g.ellipse(x, y, r * k * 1.3, r * k * 0.75, 0.2, Math.PI * 0.9, Math.PI * 2.1));
  g.strokeStyle = CORES.tinta;
  for (let y = 100; y < 556; y += 34)
    for (let x = 58 + ((y / 34) % 2) * 19; x < 356; x += 40) {
      const px = x + (acaso() - 0.5) * 18, py = y + (acaso() - 0.5) * 16;
      if (acaso() < 0.45 || LIMPO.some(([cx, cy, r]) => Math.hypot(px - cx, py - cy) < r)) continue;
      pinheiro(g, px, py, 0.5 + acaso() * 0.15);
    }
  g.lineWidth = 3;
}

/** O que fica em pé sobre a folha; alguns passam um pouco da beirada. */
function marcosDaSerra(g: G) {
  g.lineWidth = 3;
  montanha(g, 88, 150, 70, 50);
  montanha(g, 130, 130, 46, 34);
  rosaDosVentos(g, 328, 196, 26);
  casaNaNeve(g, 196, 514);
  patinsEBandeira(g, 330, 388);
  bonecoDeNeve(g, 66, 312);
  treno(g, 196, 250);
  picoComBandeira(g, 306, 156);
  for (const [x, y, e] of [[48, 434, 1], [354, 298, 0.95], [52, 530, 0.85], [346, 510, 1], [70, 220, 0.8]] as const) pinheiro(g, x, y, e);
}

const desenhoDaSerra = (g: G) => {
  folhaDeMapa(g, neve);
  rota(g, PONTOS[12]);
  marcosDaSerra(g);
};

export function criarMapaDaSerra(cena: Phaser.Scene) {
  if (cena.textures.exists('mapa-12')) return;
  textura(cena, 'mapa-12', MAPA.largura, MAPA.altura, desenhoDaSerra);
}
