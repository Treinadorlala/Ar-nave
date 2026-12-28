/**
 * Inimigos comuns do vulcão. Usam os números de três inimigos do capítulo 1 (abelha, carimbo e
 * lanterna), cada um com um jeito próprio (ver `inimigos.ts`).
 */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { bola, braco, elipse, forma, olho, textura, traco } from '../arte';
import { sobrancelhas } from '../arte-elites';
import { TAU, caminho, type G } from '../capitulo2/pintar';

/** Uma labareda de três pontas, com a base arredondada. */
function chama(g: G, cor: string, l: number, a: number, baixo: number) {
  forma(g, cor, () => {
    g.moveTo(-l, baixo);
    g.bezierCurveTo(-l - 4, -a * 0.2, -l * 0.6, -a * 0.35, -l * 0.55, -a * 0.75);
    g.quadraticCurveTo(-l * 0.25, -a * 0.4, -l * 0.08, -a * 0.55);
    g.quadraticCurveTo(-l * 0.15, -a * 0.85, l * 0.12, -a);
    g.quadraticCurveTo(l * 0.15, -a * 0.6, l * 0.38, -a * 0.5);
    g.quadraticCurveTo(l * 0.55, -a * 0.6, l * 0.62, -a * 0.8);
    g.bezierCurveTo(l * 0.7, -a * 0.35, l + 4, -a * 0.2, l, baixo);
    g.bezierCurveTo(l * 0.6, baixo + l * 0.8, -l * 0.6, baixo + l * 0.8, -l, baixo);
  }, l + 6, 0, 0);
}

/** Brasinha (no lugar da abelha): uma chama pequena com asas de cinza. */
function brasinha(g: G, asaAlta: boolean) {
  g.translate(40, 46);
  g.lineWidth = 3;
  for (const lado of [-1, 1]) elipse(g, lado * 26, asaAlta ? -12 : 4, 13, 8, '#B9B2AC');
  chama(g, '#E8752E', 21, 32, 6);
  chama(g, '#FFC24A', 12, 17, 9);
  olho(g, -8, 6, 6, 8);
  olho(g, 8, 6, 6, 8);
  sobrancelhas(g, -4, 17, 4);
  traco(g, 2.5, () => g.arc(0, 19, 5, 0.2, Math.PI - 0.2));
}

/** Pedra quente (no lugar do carimbo): um pedregulho rachado e aceso por dentro. */
function pedraQuente(g: G) {
  g.translate(48, 48);
  g.lineWidth = 3;
  for (const lado of [-1, 1]) braco(g, '#5E4A46', [lado * 26, 6, lado * 40, 14, lado * 40, -2], 6);
  forma(g, '#5E4A46', () => caminho(g, [-30, -10, -16, -30, 8, -34, 30, -18, 34, 10, 18, 30, -12, 32, -32, 16]), 34, 0, 0);
  g.save();
  g.strokeStyle = '#FF9A3C';
  traco(g, 4, () => {
    g.moveTo(-28, 4);
    g.lineTo(-16, -2);
    g.lineTo(-20, 16);
    g.moveTo(8, -32);
    g.lineTo(14, -20);
    g.lineTo(28, -16);
    g.moveTo(14, 28);
    g.lineTo(20, 14);
    g.lineTo(32, 10);
  });
  g.restore();
  olho(g, -10, -4, 7, 10);
  olho(g, 10, -4, 7, 10);
  sobrancelhas(g, -17, 21, 6);
  forma(g, '#2B1D17', () => g.ellipse(0, 16, 10, 6, 0, 0, TAU), 10, 0, 16);
}

/** Vulcãozinho (no lugar da lanterna): um cone com a boca acesa. */
function vulcaozinho(g: G) {
  g.translate(48, 50);
  g.lineWidth = 3;
  for (const lado of [-1, 1]) braco(g, '#7A4E3E', [lado * 24, 8, lado * 38, 10, lado * 38, -6], 5);
  forma(g, '#7A4E3E', () => caminho(g, [-16, -20, 16, -20, 36, 30, -36, 30]), 36, 0, 6);
  bola(g, 0, -20, 17, 6, '#4A2A22');
  // a lava que escorre e o topete de fogo
  forma(g, '#FF9A3C', () => {
    g.moveTo(-15, -20);
    g.quadraticCurveTo(-13, -4, -7, -8);
    g.quadraticCurveTo(-3, -18, 2, -14);
    g.quadraticCurveTo(5, -2, 10, -6);
    g.quadraticCurveTo(12, -16, 15, -20);
    g.closePath();
  }, 16, 0, -14);
  chama(g, '#FFC24A', 8, 20, -24);
  olho(g, -10, 5, 6, 8);
  olho(g, 10, 5, 6, 8);
  sobrancelhas(g, -4, 19, 4);
  forma(g, CORES.tinta, () => g.ellipse(0, 20, 6, 5, 0, 0, TAU), 6, 0, 20);
}

export function inimigosDoVulcao(cena: Phaser.Scene) {
  textura(cena, 'abelha-c3f', 80, 80, (g) => brasinha(g, false));
  textura(cena, 'abelha2-c3f', 80, 80, (g) => brasinha(g, true));
  textura(cena, 'carimbao-c3f', 96, 96, pedraQuente);
  textura(cena, 'lanterna-c3f', 96, 96, vulcaozinho);
  // os tiros, rosa de perigo como todo tiro: o rastro da brasinha, a lasca e a bola de magma
  textura(cena, 'rastro-c3f', 18, 18, (g) => {
    g.translate(9, 9);
    g.lineWidth = 2;
    forma(g, CORES.perigo, () => caminho(g, [0, -7, 5, 0, 3, 6, -3, 6, -5, 0]), 7, 0, 0);
    elipse(g, 0, 2, 2, 2.5, '#FFE3EE', false);
  });
  textura(cena, 'lasca-c3f', 20, 20, (g) => {
    g.translate(10, 10);
    g.lineWidth = 2;
    forma(g, CORES.perigo, () => caminho(g, [-7, -3, 1, -8, 8, 0, 3, 7, -5, 5]), 8, 0, 0);
    elipse(g, -2, -2, 2, 2, '#FFE3EE', false);
  });
  textura(cena, 'magma-c3f', 22, 22, (g) => {
    g.translate(11, 11);
    g.lineWidth = 2;
    forma(g, CORES.perigo, () => g.arc(0, 0, 8, 0, TAU), 8, 0, 0);
    elipse(g, -2, -3, 3, 2.5, '#FFE3EE', false);
  });
}
