/** Mapa da Mata dos Recados: clareiras flutuando, com um cenário para cada fase. Nada pinta o fundo inteiro nem encosta na borda. */
import type * as Phaser from 'phaser';
import { MAPA, PONTOS, caminho } from '../mapa-arte';
import { bola, braco, elipse, forma, fofura, sorteio, textura, traco } from '../arte';

type G = CanvasRenderingContext2D;
type P = [number, number];
const TAU = Math.PI * 2;

/** Uma clareira: terra e raízes embaixo, grama por cima. */
function clareira(g: G, x: number, y: number, rx: number, ry: number, semente: number) {
  const acaso = sorteio(semente);
  const pontos: P[] = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * TAU;
    const r = 0.9 + acaso() * 0.16;
    return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r];
  });
  const contorno = (dy: number, escala = 1) => {
    const p = pontos.map(([px, py]): P => [x + (px - x) * escala, y + (py - y) * escala + dy]);
    const meio = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    g.beginPath();
    g.moveTo(...meio(p[p.length - 1], p[0]));
    p.forEach((ponto, i) => g.quadraticCurveTo(...ponto, ...meio(ponto, p[(i + 1) % p.length])));
    g.closePath();
  };
  contorno(28);
  g.lineWidth = 7;
  g.stroke();
  for (let dy = 28; dy > 0; dy -= 2) {
    contorno(dy);
    g.fillStyle = dy > 17 ? '#6A442C' : dy > 8 ? '#8A5A38' : '#3F6A34';
    g.fill();
  }
  // raízes penduradas
  for (let i = 0; i < 4; i++) {
    const px = x + (acaso() - 0.5) * rx * 1.4;
    traco(g, 3, () => {
      g.moveTo(px, y + ry * 0.85 + 26);
      g.quadraticCurveTo(px + 8, y + ry + 34, px - 2 + acaso() * 6, y + ry + 40 + acaso() * 12);
    });
  }
  g.lineWidth = 3;
  contorno(0);
  g.fillStyle = '#9CC866';
  g.fill();
  g.stroke();
  contorno(-1, 0.88);
  g.fillStyle = '#7FB04E';
  g.fill();
  g.save();
  g.clip();
  for (let i = 0; i < 5; i++) elipse(g, x + (acaso() - 0.5) * rx * 1.4, y + (acaso() - 0.5) * ry * 1.4, 16 + acaso() * 16, 6 + acaso() * 7, 'rgba(230,240,140,.45)', false);
  for (let i = 0; i < (rx * ry) / 110; i++) elipse(g, x + (acaso() - 0.5) * rx * 1.8, y + (acaso() - 0.5) * ry * 1.8, 1.6, 2.4, 'rgba(40,85,35,.55)', false);
  g.restore();
}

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
  // um fiozinho de rio embaixo
  for (const [largura, cor] of [[30, '#2B1D17'], [24, '#4FA0A8']] as const) {
    g.strokeStyle = cor;
    traco(g, largura, () => {
      g.moveTo(x - 6, y - 24);
      g.quadraticCurveTo(x + 10, y + 4, x - 4, y + 30);
    });
  }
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

function arvoreVelha(g: G, x: number, y: number) {
  sombraNoChao(g, x, y + 44, 52);
  for (const lado of [-1, 1]) braco(g, '#8A5A38', [x + lado * 10, y + 22, x + lado * 30, y + 32, x + lado * 44, y + 46], 8);
  forma(g, '#8A5A38', () => {
    g.moveTo(x - 17, y - 16);
    g.quadraticCurveTo(x - 20, y + 24, x - 28, y + 44);
    g.lineTo(x + 28, y + 44);
    g.quadraticCurveTo(x + 20, y + 24, x + 17, y - 16);
    g.closePath();
  }, 36, x, y + 14);
  fofura(g, '#3F7A3E', [[x - 40, y - 20, 24], [x - 16, y - 42, 28], [x + 20, y - 40, 28], [x + 42, y - 18, 22], [x, y - 20, 26]], '#2B1D17', 3);
  fofura(g, '#65A84A', [[x - 22, y - 46, 13], [x + 12, y - 48, 14]], '#2B1D17', 2);
  for (const dx of [-7, 7]) bola(g, x + dx, y + 8, 4.5, 6, '#FFFDF4');
  for (const dx of [-7, 7]) elipse(g, x + dx, y + 9, 2.2, 3, '#2B1D17', false);
  fofura(g, '#BFD98A', [[x - 8, y + 24, 7], [x + 8, y + 24, 7], [x, y + 31, 8]], '#2B1D17', 2);
}

/** Área 2, Mata dos Recados. */
function mata(g: G) {
  g.lineWidth = 3;
  clareira(g, 262, 170, 118, 68, 91);
  clareira(g, 112, 284, 94, 54, 97);
  clareira(g, 290, 390, 94, 54, 101);
  clareira(g, 118, 484, 102, 58, 103);
  caminho(g, PONTOS[11]);
  placaDaTrilha(g, 190, 476);
  ponteDeCipo(g, 340, 360);
  cogumeloGrande(g, 62, 244, 1.1, '#C9452F');
  cogumeloGrande(g, 92, 250, 0.65, '#8A5AB0');
  arvoreVelha(g, 318, 132);
  for (const [x, y, e] of [[44, 462, 0.9], [346, 286, 1], [196, 282, 0.7], [210, 128, 0.8], [54, 566, 0.7], [354, 530, 0.8]]) arvore(g, x, y, e, e > 0.8 ? '#3F7A3E' : '#4E9A4A');
  for (const [x, y] of [[60, 506], [252, 420], [176, 300]] as const) toco(g, x, y, 11);
  // folhas soltas
  for (const [x, y, a] of [[66, 120, 0.6], [326, 548, -0.4], [206, 564, 1.2]] as const) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    forma(g, '#65A84A', () => {
      g.moveTo(0, -12);
      g.quadraticCurveTo(10, 0, 0, 12);
      g.quadraticCurveTo(-10, 0, 0, -12);
    }, 12, 0, 0);
    g.restore();
  }
}

export function criarMapaDaMata(cena: Phaser.Scene) {
  if (!cena.textures.exists('mapa-11')) textura(cena, 'mapa-11', MAPA.largura, MAPA.altura, mata);
}
