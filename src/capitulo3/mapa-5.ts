/** Mapa do Mar de Trovões (a folha desdobrada está em `mapa-papel.ts`). */
import type * as Phaser from 'phaser';
import { bola, braco, elipse, fofura, forma, sorteio, textura, traco } from '../arte';
import { CORES } from '../config';
import { MAPA, PONTOS } from '../mapa-arte';
import { folhaDeMapa, rosaDosVentos, rota } from './mapa-papel';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

const sombraNoChao = (g: G, x: number, y: number, rx: number) => elipse(g, x, y, rx, rx * 0.3, 'rgba(30,25,55,.32)', false);

/** 5-1: um guarda-chuva virado. */
function guardaChuva(g: G, x: number, y: number) {
  sombraNoChao(g, x + 4, y + 22, 28);
  braco(g, '#8A5A38', [x, y + 2, x + 2, y - 22, x + 8, y - 30], 4);
  forma(g, '#8E5A8A', () => {
    g.moveTo(x - 32, y - 12);
    g.quadraticCurveTo(x - 20, y + 2, x - 11, y - 8);
    g.quadraticCurveTo(x, y + 4, x + 11, y - 8);
    g.quadraticCurveTo(x + 20, y + 2, x + 32, y - 12);
    g.bezierCurveTo(x + 30, y + 30, x - 30, y + 30, x - 32, y - 12);
    g.closePath();
  }, 30, x, y + 4);
}

/** 5-2: o varal entre dois postes. */
function varal(g: G, x: number, y: number) {
  for (const d of [-32, 32]) {
    sombraNoChao(g, x + d + 3, y + 18, 9);
    braco(g, '#8A5A38', [x + d, y + 18, x + d, y, x + d, y - 22], 4);
  }
  traco(g, 2, () => {
    g.moveTo(x - 32, y - 18);
    g.quadraticCurveTo(x, y - 8, x + 32, y - 18);
  });
  for (const [d, cor] of [[-20, '#C9645A'], [-2, '#F3E7CC'], [16, '#5F8A96']] as const)
    forma(g, cor, () => g.roundRect(x + d - 7, y - 15, 14, 19, 3), 10, x + d, y - 5);
}

/** 5-3: o regador gigante. */
function regador(g: G, x: number, y: number) {
  sombraNoChao(g, x + 4, y + 20, 30);
  braco(g, '#5C8A96', [x + 14, y + 2, x + 30, y - 6, x + 40, y - 22], 8);
  bola(g, x + 41, y - 24, 7, 9, '#7FB0BA');
  g.save();
  g.strokeStyle = CORES.tinta;
  traco(g, 9, () => g.arc(x - 12, y - 8, 17, Math.PI * 0.8, Math.PI * 1.85));
  g.strokeStyle = '#6E9CA8';
  traco(g, 4, () => g.arc(x - 12, y - 8, 17, Math.PI * 0.8, Math.PI * 1.85));
  g.restore();
  forma(g, '#6E9CA8', () => g.roundRect(x - 24, y - 12, 40, 32, 8), 26, x - 4, y + 4);
  for (const [dx, dy] of [[48, -14], [52, -2], [40, -6]]) elipse(g, x + dx, y + dy, 2.4, 4, '#8FCDE6');
}

/** 5-4: dois tambores e as baquetas. */
function tambores(g: G, x: number, y: number) {
  for (const [dx, dy, r] of [[-15, 4, 18], [17, 0, 15]]) {
    sombraNoChao(g, x + dx + 3, y + dy + 16, r + 4);
    forma(g, '#C9563A', () => g.roundRect(x + dx - r, y + dy - 10, r * 2, 26, 6), r + 6, x + dx, y + dy + 3);
    traco(g, 2, () => {
      for (let i = 0; i < 4; i++) {
        g.moveTo(x + dx - r + (i * r) / 2, y + dy - 8);
        g.lineTo(x + dx - r + (i * r) / 2 + r / 4, y + dy + 14);
        g.lineTo(x + dx - r + ((i + 1) * r) / 2, y + dy - 8);
      }
    });
    bola(g, x + dx, y + dy - 10, r, r * 0.36, '#F3E7CC');
  }
  for (const lado of [-1, 1]) {
    braco(g, '#8A5A38', [x + lado * 8, y - 12, x + lado * 18, y - 22, x + lado * 24, y - 30], 3);
    bola(g, x + lado * 25, y - 31, 4, 4, '#E9B23A');
  }
}

/** 5-5: o catavento gigante das quatro estações. */
function catavento(g: G, x: number, y: number) {
  sombraNoChao(g, x + 6, y + 36, 20);
  braco(g, '#8A5A38', [x, y + 36, x, y + 18, x, y], 6);
  ['#E8A07C', '#8FBF6A', '#C98A4A', '#BFE0EE'].forEach((cor, i) => {
    g.save();
    g.translate(x, y);
    g.rotate((i * TAU) / 4 + 0.35);
    forma(g, cor, () => {
      g.moveTo(0, 0);
      g.quadraticCurveTo(2, -40, 28, -36);
      g.quadraticCurveTo(26, -12, 0, 0);
    }, 26, 12, -22);
    g.restore();
  });
  bola(g, x, y, 6, 6, '#FFD85C');
}

/** Onde não desenhar nuvens soltas nem chuva: o caminho e os marcos. */
const LIMPO: [number, number, number][] = [
  [112, 484, 44], [288, 418, 44], [120, 340, 44], [286, 262, 44], [160, 180, 48], [200, 450, 36], [204, 380, 34],
  [280, 500, 50], [74, 396, 46], [304, 322, 50], [84, 236, 44], [262, 170, 56],
];

/** Área 5: nuvens carregadas, com chuva e um raio ou outro. */
function carregado(g: G) {
  const acaso = sorteio(157);
  g.fillStyle = '#7C829C';
  g.fillRect(0, 0, MAPA.largura, MAPA.altura);
  for (let i = 0; i < 30; i++) elipse(g, 40 + acaso() * 320, 74 + acaso() * 480, 24 + acaso() * 34, 10 + acaso() * 14, i % 2 ? 'rgba(190,200,230,.4)' : 'rgba(40,35,70,.3)', false);
  g.lineWidth = 2;
  for (let y = 108; y < 548; y += 54)
    for (let x = 66 + ((y / 54) % 2) * 40; x < 350; x += 84) {
      const px = x + (acaso() - 0.5) * 26, py = y + (acaso() - 0.5) * 16;
      if (LIMPO.some(([cx, cy, r]) => Math.hypot(px - cx, py - cy) < r)) continue;
      // a nuvem carregada e a chuva embaixo
      g.save();
      g.strokeStyle = 'rgba(220,232,255,.65)';
      traco(g, 2, () => {
        for (const d of [-10, 0, 10]) {
          g.moveTo(px + d, py + 9);
          g.lineTo(px + d - 4, py + 20);
        }
      });
      g.restore();
      fofura(g, '#9BA1BC', [[px - 11, py, 9], [px, py - 6, 12], [px + 12, py, 9]], 'rgba(43,29,45,.6)', 2);
    }
  g.strokeStyle = CORES.tinta;
}

/** O que fica em pé sobre a folha; alguns passam um pouco da beirada. */
function marcosDaTempestade(g: G) {
  g.lineWidth = 3;
  guardaChuva(g, 190, 500);
  varal(g, 290, 496);
  varal(g, 76, 396);
  regador(g, 196, 322);
  tambores(g, 318, 318);
  catavento(g, 262, 166);
  for (const [x, y, e] of [[82, 232, 1], [344, 214, 0.75], [46, 470, 0.7]] as const)
    forma(g, '#FFD85C', () => {
      g.moveTo(x + 8 * e, y - 30 * e);
      g.lineTo(x - 12 * e, y + 4 * e);
      g.lineTo(x - 1 * e, y + 3 * e);
      g.lineTo(x - 10 * e, y + 28 * e);
      g.lineTo(x + 14 * e, y - 6 * e);
      g.lineTo(x + 3 * e, y - 6 * e);
      g.closePath();
    }, 24 * e, x, y);
  rosaDosVentos(g, 84, 130, 26);
}

const desenhoDaTempestade = (g: G) => {
  folhaDeMapa(g, carregado);
  rota(g, PONTOS[14]);
  marcosDaTempestade(g);
};

export function criarMapaDaTempestade(cena: Phaser.Scene) {
  if (cena.textures.exists('mapa-14')) return;
  textura(cena, 'mapa-14', MAPA.largura, MAPA.altura, desenhoDaTempestade);
}
