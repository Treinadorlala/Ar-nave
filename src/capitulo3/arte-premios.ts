/** Ícones e objetos dos reforços e do especial da praia: ficam no jogo inteiro, porque o especial vale em todos os capítulos. */
import type * as Phaser from 'phaser';
import { CORES, LARGURA } from '../config';
import { elipse, fofura, forma, textura, traco } from '../arte';
import { caminho } from '../capitulo2/pintar';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

function quadro(cena: Phaser.Scene, nome: string, lado: number, desenhar: (g: G) => void, grossura = 2.5) {
  textura(cena, nome, lado, lado, (g) => {
    g.translate(lado / 2, lado / 2);
    g.lineWidth = grossura;
    desenhar(g);
  });
}

function bola(g: G, r: number) {
  const cores = ['#E2564B', '#FFF6E0', '#3F8AC0', '#FFF6E0', '#F2C230', '#FFF6E0'];
  cores.forEach((cor, i) =>
    forma(g, cor, () => {
      g.moveTo(0, 0);
      g.arc(0, 0, r, (i * TAU) / 6, ((i + 1) * TAU) / 6);
      g.closePath();
    }, r, 0, 0));
  elipse(g, 0, 0, r * 0.2, r * 0.2, '#FFF6E0');
  elipse(g, -r * 0.45, -r * 0.45, r * 0.16, r * 0.22, 'rgba(255,255,255,.9)', false);
}

function pipa(g: G, e: number) {
  forma(g, '#E2564B', () => caminho(g, [0, -18 * e, 14 * e, -3 * e, 0, 16 * e, -14 * e, -3 * e]), 18 * e, 0, -2 * e);
  forma(g, '#F2C230', () => caminho(g, [0, -18 * e, 14 * e, -3 * e, 0, -3 * e]), 12 * e, 5 * e, -8 * e);
  forma(g, '#F2C230', () => caminho(g, [0, -3 * e, -14 * e, -3 * e, 0, 16 * e]), 12 * e, -5 * e, 4 * e);
  traco(g, 1.8, () => {
    g.moveTo(0, -18 * e);
    g.lineTo(0, 16 * e);
    g.moveTo(-14 * e, -3 * e);
    g.lineTo(14 * e, -3 * e);
    // a rabiola
    g.moveTo(0, 16 * e);
    g.quadraticCurveTo(8 * e, 21 * e, -2 * e, 26 * e);
  });
  for (const [x, y] of [[4, 20], [-1, 26]]) forma(g, '#3F8AC0', () => caminho(g, [(x - 4) * e, (y - 2) * e, (x + 4) * e, (y + 2) * e, (x + 4) * e, (y - 2) * e, (x - 4) * e, (y + 2) * e]), 5 * e, x * e, y * e);
}

function vento(g: G, e: number) {
  for (const [largura, cor] of [[8, CORES.tinta], [4, '#BFE4F0']] as const) {
    g.strokeStyle = cor;
    traco(g, largura * e, () => {
      g.moveTo(-18 * e, -8 * e);
      g.lineTo(6 * e, -8 * e);
      g.arc(6 * e, -13 * e, 5 * e, Math.PI / 2, -Math.PI, true);
      g.moveTo(-18 * e, 3 * e);
      g.lineTo(14 * e, 3 * e);
      g.arc(14 * e, -3 * e, 6 * e, Math.PI / 2, -Math.PI * 0.9, true);
      g.moveTo(-14 * e, 14 * e);
      g.lineTo(2 * e, 14 * e);
    });
  }
  g.strokeStyle = CORES.tinta;
}

function crista(g: G) {
  forma(g, '#4FA9C0', () => {
    g.moveTo(-20, 16);
    g.quadraticCurveTo(-18, -20, 6, -18);
    g.quadraticCurveTo(20, -16, 19, -2);
    g.quadraticCurveTo(10, -10, 4, -2);
    g.quadraticCurveTo(14, 8, 22, 16);
    g.closePath();
  }, 24, 0, 0);
  fofura(g, '#FFFDF4', [[9, -15, 3.5], [16, -9, 3.5], [-3, -17, 3]], CORES.tinta, 1.5);
}

export function criarPremiosDaCosta(cena: Phaser.Scene) {
  quadro(cena, 'hab-bola', 56, (g) => bola(g, 19), 3);
  quadro(cena, 'hab-sopro', 56, (g) => vento(g, 1.15), 3);
  quadro(cena, 'hab-pipa', 56, (g) => {
    g.translate(0, -4);
    pipa(g, 1.05);
  }, 3);
  quadro(cena, 'especial-onda', 48, (g) => {
    elipse(g, 0, 0, 20, 20, '#2F4668');
    g.scale(0.8, 0.8);
    crista(g);
  });
  quadro(cena, 'bola-praia', 30, (g) => bola(g, 12));
  quadro(cena, 'pipa', 60, (g) => {
    g.translate(0, -5);
    pipa(g, 1.15);
  });
  // a onda que sobe a tela inteira
  textura(cena, 'onda', LARGURA, 90, (g) => {
    const crista = (dy: number, cor: string) => {
      g.beginPath();
      g.moveTo(0, 90);
      g.lineTo(0, 30 + dy);
      for (let x = 0; x < LARGURA; x += 50) g.quadraticCurveTo(x + 25, -6 + dy, x + 50, 30 + dy);
      g.lineTo(LARGURA, 90);
      g.closePath();
      g.fillStyle = cor;
      g.fill();
    };
    crista(0, 'rgba(255,253,244,.95)');
    crista(10, 'rgba(95,190,205,.9)');
    crista(34, 'rgba(47,122,154,.75)');
  });
}
