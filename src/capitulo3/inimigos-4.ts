/**
 * Inimigos comuns do deserto. Usam os números de três inimigos do capítulo 1 (abelha, cata-vento e
 * corvo), cada um com um jeito próprio (ver `inimigos.ts`).
 */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { bola, braco, elipse, forma, olho, textura, traco } from '../arte';
import { sobrancelhas } from '../arte-elites';
import { TAU, caminho, type G } from '../capitulo2/pintar';

/** Escorpião de corda (no lugar da abelha): recua antes de atirar. */
function escorpiao(g: G, gira: boolean) {
  g.translate(44, 44);
  g.lineWidth = 3;
  // a chave de corda, de um lado
  braco(g, '#8A6A3A', [22, 6, 30, 4, 34, 2], 4);
  for (const lado of [-1, 1]) elipse(g, 35, 2 + lado * (gira ? 4 : 9), gira ? 6 : 5, gira ? 4 : 7, '#E9B23A');
  // o rabo em gancho, com o ferrão na ponta
  for (const [x, y, r] of [[-4, -13, 9], [-1, -25, 8], [8, -31, 7]]) bola(g, x, y, r, r, '#C4853A');
  forma(g, CORES.perigo, () => caminho(g, [12, -36, 24, -26, 10, -25]), 8, 15, -30);
  // pinças
  for (const lado of [-1, 1]) {
    braco(g, '#C4853A', [lado * 15, 10, lado * 28, 12, lado * 28, gira ? 24 : 20], 5);
    bola(g, lado * 29, gira ? 28 : 25, 9, 8, '#D89A48');
    traco(g, 2.5, () => {
      g.moveTo(lado * 29, gira ? 28 : 25);
      g.lineTo(lado * 31, gira ? 37 : 34);
    });
  }
  bola(g, 0, 8, 21, 19, '#D89A48');
  olho(g, -8, 3, 6, 8);
  olho(g, 8, 3, 6, 8);
  sobrancelhas(g, -7, 16, 5);
  traco(g, 2.5, () => g.arc(0, 22, 6, Math.PI * 1.15, Math.PI * 1.85));
}

/** Cacto balão (no lugar do cata-vento): a roda de espinhos sai em duas metades. */
function cacto(g: G) {
  g.translate(48, 50);
  g.lineWidth = 3;
  // o barbante que balança embaixo
  traco(g, 2.5, () => {
    g.moveTo(0, 26);
    g.quadraticCurveTo(8, 34, 0, 42);
  });
  // os braços
  for (const lado of [-1, 1]) {
    braco(g, '#5E8A4A', [lado * 22, 6, lado * 35, 8, lado * 35, -10], 9);
    bola(g, lado * 35, -13, 6, 7, '#6E9C56');
  }
  bola(g, 0, -4, 28, 32, '#6E9C56');
  traco(g, 2, () => {
    for (const x of [-16, 16]) {
      g.moveTo(x, -26);
      g.quadraticCurveTo(x * 1.35, -2, x, 20);
    }
  });
  for (const [x, y] of [[-21, -16], [21, -16], [-24, 8], [24, 8], [-11, -32], [11, -32], [0, 24]])
    traco(g, 2, () => {
      g.moveTo(x, y);
      g.lineTo(x * 1.22, y * 1.18);
    });
  bola(g, 0, -37, 7, 6, '#E8447A');
  olho(g, -9, -9, 7, 9);
  olho(g, 9, -9, 7, 9);
  sobrancelhas(g, -20, 18, 5);
  forma(g, '#4A1420', () => g.ellipse(0, 9, 6, 5, 0, 0, TAU), 6, 0, 9);
}

/** Urubu de lenço (no lugar do corvo): dá uma volta antes de mergulhar. */
function urubu(g: G, bate: boolean) {
  g.translate(52, 40);
  g.lineWidth = 3;
  for (const lado of [-1, 1])
    forma(g, '#4A3A44', () => {
      g.moveTo(lado * 14, -2);
      g.quadraticCurveTo(lado * 36, bate ? -30 : -8, lado * 47, bate ? -20 : 6);
      g.lineTo(lado * 40, bate ? -10 : 12);
      g.lineTo(lado * 42, bate ? -2 : 20);
      g.lineTo(lado * 30, 8);
      g.quadraticCurveTo(lado * 22, 18, lado * 14, 14);
      g.closePath();
    }, 18, lado * 28, 2);
  bola(g, 0, 8, 21, 22, '#5A4854');
  // o lenço
  forma(g, '#C9563A', () => caminho(g, [-19, -2, 19, -2, 0, 20]), 18, 0, 4);
  for (const [x, y] of [[-7, 3], [7, 3], [0, 10]]) elipse(g, x, y, 2, 2, '#FFF6E0', false);
  bola(g, 0, -16, 16, 15, '#E3A78C');
  olho(g, -6, -19, 5, 7);
  olho(g, 6, -19, 5, 7);
  sobrancelhas(g, -27, 12, 4);
  forma(g, '#E9B23A', () => {
    g.moveTo(-7, -11);
    g.quadraticCurveTo(0, -15, 7, -11);
    g.quadraticCurveTo(6, 2, -2, 3);
    g.quadraticCurveTo(3, -4, -7, -11);
  }, 8, 0, -7);
  for (const lado of [-1, 1]) elipse(g, lado * 8, 31, 7, 4, '#E9933A');
}

export function inimigosDoDeserto(cena: Phaser.Scene) {
  textura(cena, 'abelha-c3d', 88, 88, (g) => escorpiao(g, false));
  textura(cena, 'abelha2-c3d', 88, 88, (g) => escorpiao(g, true));
  textura(cena, 'catavento-c3d', 96, 100, cacto);
  textura(cena, 'corvo-c3d', 104, 82, (g) => urubu(g, false));
  textura(cena, 'corvo2-c3d', 104, 82, (g) => urubu(g, true));
  // o ferrão do escorpião e o espinho do cacto: rosa de perigo, como todo tiro
  textura(cena, 'agulha-c3', 18, 28, (g) => {
    g.translate(9, 14);
    g.lineWidth = 2;
    forma(g, CORES.perigo, () => caminho(g, [0, 11, -6, -5, 0, -11, 6, -5]), 8, 0, -2);
    elipse(g, 0, -4, 2.5, 3, '#FFE3EE', false);
  });
  textura(cena, 'farpa-c3', 24, 24, (g) => {
    g.translate(12, 12);
    g.lineWidth = 2;
    forma(g, CORES.perigo, () => caminho(g, [0, -10, 3, -3, 10, 0, 3, 3, 0, 10, -3, 3, -10, 0, -3, -3]), 10, 0, 0);
    elipse(g, 0, 0, 3, 3, '#CFE8B0', false);
  });
}
