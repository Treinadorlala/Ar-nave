/** Mapa da Boca do Vulcão (a folha desdobrada está em `mapa-papel.ts`). */
import type * as Phaser from 'phaser';
import { bola, braco, elipse, fofura, forma, sorteio, textura, traco } from '../arte';
import { CORES } from '../config';
import { MAPA, PONTOS } from '../mapa-arte';
import { folhaDeMapa, rosaDosVentos, rota } from './mapa-papel';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

const sombraNoChao = (g: G, x: number, y: number, rx: number) => elipse(g, x, y, rx, rx * 0.3, 'rgba(20,10,10,.36)', false);

const fumaca = (g: G, x: number, y: number, r: number) =>
  fofura(g, '#C9C0B8', [[x - r * 0.8, y + 2, r * 0.75], [x, y - 3, r], [x + r * 0.8, y + 1, r * 0.8]], 'rgba(43,29,23,.55)', 2);

/** 6-1: pedras fumegando. */
function pedras(g: G, x: number, y: number) {
  sombraNoChao(g, x + 3, y + 18, 34);
  for (const [dx, dy, r] of [[-18, 6, 15], [14, 8, 13], [-2, -4, 18]]) {
    bola(g, x + dx, y + dy, r, r * 0.82, '#6A524C');
    g.save();
    g.strokeStyle = '#FF9A3C';
    traco(g, 2.5, () => {
      g.moveTo(x + dx - r * 0.5, y + dy);
      g.lineTo(x + dx, y + dy + r * 0.2);
      g.lineTo(x + dx + r * 0.4, y + dy - r * 0.3);
    });
    g.restore();
  }
  fumaca(g, x - 4, y - 30, 8);
}

/** 6-2: a pimenteira gigante. */
function pimenteira(g: G, x: number, y: number) {
  sombraNoChao(g, x + 4, y + 24, 26);
  braco(g, '#6A4A2A', [x, y + 22, x - 4, y + 8, x, y - 6], 7);
  fofura(g, '#4F7A3A', [[x - 17, y - 10, 15], [x, y - 22, 18], [x + 17, y - 10, 15]], CORES.tinta, 2.5);
  for (const [dx, dy, giro] of [[-20, 0, 0.5], [2, -6, -0.2], [19, -2, -0.6]]) {
    g.save();
    g.translate(x + dx, y + dy);
    g.rotate(giro);
    forma(g, '#C9452F', () => {
      g.moveTo(-5, -6);
      g.bezierCurveTo(-8, 6, -2, 14, 4, 18);
      g.bezierCurveTo(5, 8, 8, 0, 5, -6);
      g.closePath();
    }, 12, 0, 3);
    g.restore();
  }
}

/** 6-3: a ponte de pedra sobre o riozinho de lava. */
function ponte(g: G, x: number, y: number) {
  g.save();
  for (const [cor, largura] of [[CORES.tinta, 18], ['#E8752E', 12], ['#FFC24A', 4]] as const) {
    g.strokeStyle = cor;
    traco(g, largura, () => {
      g.moveTo(x - 6, y - 24);
      g.bezierCurveTo(x + 14, y - 6, x - 14, y + 10, x + 4, y + 30);
    });
  }
  g.restore();
  forma(g, '#9A8A80', () => {
    g.moveTo(x - 36, y + 14);
    g.bezierCurveTo(x - 26, y - 20, x + 26, y - 20, x + 36, y + 14);
    g.lineTo(x + 20, y + 14);
    g.bezierCurveTo(x + 12, y - 2, x - 12, y - 2, x - 20, y + 14);
    g.closePath();
  }, 36, x, y);
  traco(g, 2, () => {
    for (const d of [-22, 0, 22]) {
      g.moveTo(x + d, y - 13 + Math.abs(d) * 0.3);
      g.lineTo(x + d * 0.7, y - 3 + Math.abs(d) * 0.3);
    }
  });
}

/** 6-4: a chaminé de ferro da velha fornalha. */
function chamine(g: G, x: number, y: number) {
  sombraNoChao(g, x + 4, y + 24, 30);
  forma(g, '#5A6470', () => g.roundRect(x - 26, y - 2, 52, 26, 6), 28, x, y + 11);
  forma(g, '#6E7884', () => g.roundRect(x - 10, y - 34, 20, 36, 3), 20, x, y - 16);
  forma(g, '#3A404A', () => g.roundRect(x - 14, y - 40, 28, 9, 3), 14, x, y - 36);
  forma(g, '#FF9A3C', () => g.arc(x, y + 14, 9, Math.PI, 0), 9, x, y + 9);
  for (const d of [-19, 19]) bola(g, x + d, y + 5, 3, 3, '#C9A43A');
  fumaca(g, x + 8, y - 52, 9);
}

/** 6-5: o vulcão. */
function vulcao(g: G, x: number, y: number) {
  sombraNoChao(g, x + 6, y + 38, 50);
  forma(g, '#6A4640', () => {
    g.moveTo(x - 52, y + 36);
    g.quadraticCurveTo(x - 24, y + 4, x - 16, y - 26);
    g.lineTo(x + 16, y - 26);
    g.quadraticCurveTo(x + 24, y + 4, x + 52, y + 36);
    g.closePath();
  }, 52, x, y + 6);
  forma(g, '#F08A2E', () => {
    g.moveTo(x - 16, y - 26);
    g.lineTo(x + 16, y - 26);
    g.quadraticCurveTo(x + 14, y - 4, x + 8, y - 10);
    g.quadraticCurveTo(x + 4, y + 16, x - 2, y + 10);
    g.quadraticCurveTo(x - 4, y - 14, x - 9, y - 8);
    g.quadraticCurveTo(x - 14, y - 10, x - 16, y - 26);
  }, 18, x, y - 14);
  bola(g, x, y - 26, 17, 5, '#4A2A22');
  fumaca(g, x - 6, y - 44, 11);
  for (const [dx, dy] of [[-26, -40], [22, -46], [30, -30]]) bola(g, x + dx, y + dy, 3, 3, '#FFC24A');
}

/** Onde não desenhar rachaduras e pedrinhas soltas: o caminho e os marcos. */
const LIMPO: [number, number, number][] = [
  [112, 482, 44], [288, 396, 44], [112, 302, 44], [284, 232, 44], [180, 164, 48], [200, 498, 44], [202, 400, 40],
  [212, 302, 44], [202, 232, 42], [278, 156, 62],
];

/** Área 6: rocha escura com rachaduras acesas. */
function rocha(g: G) {
  const acaso = sorteio(163);
  g.fillStyle = '#5A4448';
  g.fillRect(0, 0, MAPA.largura, MAPA.altura);
  for (let i = 0; i < 30; i++) elipse(g, 40 + acaso() * 320, 74 + acaso() * 480, 24 + acaso() * 34, 10 + acaso() * 14, i % 2 ? 'rgba(150,120,120,.35)' : 'rgba(30,15,20,.3)', false);
  for (let y = 104; y < 548; y += 46)
    for (let x = 64 + ((y / 46) % 2) * 36; x < 350; x += 74) {
      const px = x + (acaso() - 0.5) * 26, py = y + (acaso() - 0.5) * 16;
      if (LIMPO.some(([cx, cy, r]) => Math.hypot(px - cx, py - cy) < r)) continue;
      // uma rachadura acesa
      const pontos = [-16, -7, -4, 1, 3, -5, 15, 8].map((v, i) => v + (i % 2 ? py : px) + (acaso() - 0.5) * 5);
      g.save();
      for (const [cor, largura] of [['#2B1D17', 5.5], ['#E8752E', 2.4]] as const) {
        g.strokeStyle = cor;
        traco(g, largura, () => {
          g.moveTo(pontos[0], pontos[1]);
          for (let i = 2; i < 8; i += 2) g.lineTo(pontos[i], pontos[i + 1]);
        });
      }
      g.restore();
    }
  for (let i = 0; i < 26; i++) {
    const px = 60 + acaso() * 280, py = 96 + acaso() * 440;
    if (LIMPO.some(([cx, cy, r]) => Math.hypot(px - cx, py - cy) < r)) continue;
    g.fillStyle = '#FFB060';
    g.beginPath();
    g.arc(px, py, 1.6, 0, TAU);
    g.fill();
  }
  g.strokeStyle = CORES.tinta;
}

/** O que fica em pé sobre a folha; o vulcão passa um pouco da beirada de cima. */
function marcosDoVulcao(g: G) {
  g.lineWidth = 3;
  pedras(g, 200, 498);
  pimenteira(g, 202, 400);
  ponte(g, 212, 302);
  chamine(g, 202, 236);
  vulcao(g, 278, 150);
  rosaDosVentos(g, 84, 130, 26);
}

const desenhoDoVulcao = (g: G) => {
  folhaDeMapa(g, rocha);
  rota(g, PONTOS[15]);
  marcosDoVulcao(g);
};

export function criarMapaDoVulcao(cena: Phaser.Scene) {
  if (cena.textures.exists('mapa-15')) return;
  textura(cena, 'mapa-15', MAPA.largura, MAPA.altura, desenhoDoVulcao);
}
