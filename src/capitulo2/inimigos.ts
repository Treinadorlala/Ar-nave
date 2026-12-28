/** Inimigos comuns do céu: os "gêmeos" dos da terra, com o mesmo tamanho e o mesmo jeito de atacar. */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { bola, elipse, estrela, fofura, forma, olho, textura, traco } from '../arte';
import { sobrancelhas } from '../arte-elites';
import { caminho, type G } from './pintar';

/** Vaga-lume (no lugar da abelha). */
function vagalume(g: G, bate: boolean) {
  g.translate(36, 32);
  g.lineWidth = 3;
  for (const lado of [-1, 1]) {
    g.save();
    g.translate(lado * 12, -8);
    g.rotate(lado * (bate ? 0.9 : 0.25));
    elipse(g, lado * 10, -6, 15, 8, 'rgba(225,240,255,.92)');
    g.restore();
  }
  // a lanterninha para trás
  bola(g, 0, -19, 11, 10, '#D8FF8A');
  bola(g, 0, 2, 17, 19, '#4A4E78');
  olho(g, -7, 6, 6, 8);
  olho(g, 7, 6, 6, 8);
  sobrancelhas(g, -5, 15, 4);
  traco(g, 2.5, () => {
    for (const lado of [-1, 1]) {
      g.moveTo(lado * 5, 19);
      g.quadraticCurveTo(lado * 8, 27, lado * 14, 27);
    }
  });
}

/** Pião de vento (no lugar do catavento). */
function vento(g: G) {
  g.translate(42, 42);
  g.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    g.save();
    g.rotate((i * Math.PI) / 2);
    forma(g, i % 2 ? '#BFE4F0' : '#7FB0D8', () => {
      g.moveTo(0, -12);
      g.bezierCurveTo(24, -44, 44, -20, 34, -4);
      g.bezierCurveTo(30, -20, 16, -20, 12, -4);
      g.closePath();
    }, 30, 20, -20);
    g.restore();
  }
  bola(g, 0, 0, 17, 17, '#E4F0FA');
  olho(g, -6, -3, 5, 7);
  olho(g, 6, -3, 5, 7);
  traco(g, 3, () => {
    g.moveTo(-13, -13);
    g.lineTo(-2, -9);
    g.moveTo(13, -13);
    g.lineTo(2, -9);
    g.moveTo(-6, 11);
    g.quadraticCurveTo(0, 6, 6, 11);
  });
}

/** Estrelinha (no lugar do selo voador). */
function estrelinha(g: G, bate: boolean) {
  g.translate(38, 34);
  g.lineWidth = 3;
  for (const lado of [-1, 1]) {
    const y = bate ? 8 : -16;
    forma(g, '#FFF6E0', () => caminho(g, [lado * 14, -2, lado * 36, y - 4, lado * 30, y + 8, lado * 36, y + 16, lado * 14, 10]), 20, lado * 26, y);
  }
  g.save();
  g.rotate(bate ? 0.12 : -0.12);
  estrela(g, 0, 0, 5, 30, 15, '#FFD85C', 53);
  g.restore();
  olho(g, -7, -2, 5.5, 8);
  olho(g, 7, -2, 5.5, 8);
  sobrancelhas(g, -13, 15, 4);
  traco(g, 2.5, () => g.arc(0, 14, 5, 3.7, 5.7));
}

/** Meteorito (no lugar do carimbo). */
function meteorito(g: G) {
  g.translate(34, 39);
  g.lineWidth = 3;
  forma(g, '#E9933A', () => caminho(g, [-22, -10, -18, -36, -6, -22, 4, -38, 12, -20, 24, -32, 24, -8]), 24, 0, -22);
  forma(g, '#8A7A8E', () => caminho(g, [-20, -14, 6, -20, 28, -4, 24, 24, 2, 36, -24, 26, -30, 4]), 32, 0, 8);
  for (const [x, y, r] of [[-14, 22, 4], [16, 18, 5], [18, -4, 3]]) elipse(g, x, y, r, r * 0.8, '#6E5E74');
  olho(g, -9, 2, 7, 10);
  olho(g, 9, 2, 7, 10);
  sobrancelhas(g, -10, 20, 5);
  forma(g, '#4A1420', () => g.ellipse(0, 22, 9, 6, 0, 0, Math.PI * 2), 9, 0, 22);
}

/** Balão de gás (no lugar da lanterna). */
function balaoDeGas(g: G) {
  g.translate(32, 30);
  g.lineWidth = 3;
  traco(g, 2, () => {
    g.moveTo(0, 22);
    g.quadraticCurveTo(10, 28, 0, 34);
    g.quadraticCurveTo(-8, 38, 2, 40);
  });
  bola(g, 0, -4, 23, 26, '#5FB8D0');
  forma(g, '#5FB8D0', () => caminho(g, [-5, 26, 5, 26, 0, 20]), 6, 0, 24);
  elipse(g, -10, -16, 4, 8, 'rgba(255,255,255,.8)', false);
  olho(g, -8, -5, 6.5, 9);
  olho(g, 8, -5, 6.5, 9);
  sobrancelhas(g, -17, 17, 4);
  traco(g, 2.5, () => g.arc(0, 14, 6, 3.7, 5.7));
}

/** Farelo de borracha (no lugar da traça). */
function farelo(g: G, bate: boolean) {
  g.translate(32, 28);
  g.lineWidth = 2.5;
  for (const lado of [-1, 1]) fofura(g, '#FDFAF4', [[lado * 22, bate ? 8 : -12, 8], [lado * 16, bate ? 2 : -6, 7]]);
  g.save();
  g.rotate(bate ? 0.18 : -0.18);
  forma(g, '#F6A8C0', () => caminho(g, [-16, -14, 6, -18, 18, -4, 12, 16, -10, 18, -19, 2]), 20, 0, 0);
  g.restore();
  olho(g, -6, -2, 5, 7);
  olho(g, 6, -2, 5, 7);
  sobrancelhas(g, -11, 13, 4);
  elipse(g, 0, 11, 4, 3, CORES.tinta, false);
}

export function inimigosDoCeu(cena: Phaser.Scene) {
  for (const bate of [false, true]) {
    const n = bate ? '2' : '';
    textura(cena, `abelha${n}-c2`, 72, 64, (g) => vagalume(g, bate));
    textura(cena, `selo${n}-c2`, 76, 68, (g) => estrelinha(g, bate));
    textura(cena, `traca${n}-c2`, 64, 56, (g) => farelo(g, bate));
  }
  textura(cena, 'catavento-c2', 84, 84, vento);
  textura(cena, 'carimbao-c2', 68, 78, meteorito);
  textura(cena, 'lanterna-c2', 64, 68, balaoDeGas);
}
