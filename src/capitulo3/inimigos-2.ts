/**
 * Inimigos comuns da floresta. Usam os números de três inimigos do capítulo 1 (abelha, cata-vento
 * e carimbo corredor), cada um com um jeito próprio (ver `inimigos.ts`).
 */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { bola, braco, elipse, forma, olho, textura, traco } from '../arte';
import { sobrancelhas } from '../arte-elites';
import { caminho, type G } from '../capitulo2/pintar';

/** Marimbondo (no lugar da abelha): vem de dois em dois. */
function marimbondo(g: G, bate: boolean) {
  g.translate(36, 34);
  g.lineWidth = 3;
  const y = bate ? -6 : -24;
  for (const lado of [-1, 1])
    forma(g, 'rgba(220,240,255,.85)', () => g.ellipse(lado * 19, y + 6, 15, 8, lado * (bate ? 0.1 : -0.55), 0, Math.PI * 2), 16, lado * 19, y + 6);
  // ferrão
  forma(g, '#2B1D17', () => caminho(g, [-5, 19, 5, 19, 0, 29]), 6, 0, 22);
  bola(g, 0, 4, 16, 19, '#E2732E');
  traco(g, 5, () => {
    g.moveTo(-14, 8);
    g.quadraticCurveTo(0, 14, 14, 8);
    g.moveTo(-10, 17);
    g.quadraticCurveTo(0, 21, 10, 17);
  });
  olho(g, -6, -4, 5.5, 7.5);
  olho(g, 6, -4, 5.5, 7.5);
  sobrancelhas(g, -13, 14, 5);
  traco(g, 2.5, () => {
    for (const lado of [-1, 1]) {
      g.moveTo(lado * 5, -15);
      g.quadraticCurveTo(lado * 8, -28, lado * 17, -27);
    }
  });
}

/** Cogumelo voador (no lugar do cata-vento): solta esporos devagar. */
function cogumeloVoador(g: G) {
  g.translate(42, 42);
  g.lineWidth = 3;
  for (const lado of [-1, 1])
    forma(g, '#BFE0A0', () => {
      g.moveTo(lado * 12, 10);
      g.quadraticCurveTo(lado * 30, -2, lado * 40, 14);
      g.quadraticCurveTo(lado * 28, 24, lado * 12, 20);
      g.closePath();
    }, 18, lado * 26, 12);
  // o pé, com a carinha
  forma(g, '#FFF0D4', () => g.roundRect(-15, 0, 30, 32, 14), 26, 0, 16);
  olho(g, -6.5, 12, 5.5, 7.5);
  olho(g, 6.5, 12, 5.5, 7.5);
  elipse(g, 0, 24, 4, 4.5, '#4A1420');
  // o chapéu
  forma(g, '#C9452F', () => {
    g.moveTo(-34, 4);
    g.bezierCurveTo(-36, -44, 36, -44, 34, 4);
    g.quadraticCurveTo(0, -6, -34, 4);
  }, 36, 0, -16);
  for (const [x, y, r] of [[-17, -15, 6], [4, -27, 7], [21, -10, 5]]) elipse(g, x, y, r, r * 0.85, '#FFF6E0');
}

/** Pinha brava (no lugar do carimbo corredor): quica uma vez. */
function pinhaBrava(g: G) {
  g.translate(46, 44);
  g.lineWidth = 3;
  for (const lado of [-1, 1]) braco(g, '#8A5A32', [lado * 24, 8, lado * 38, 6, lado * 34, -12], 4);
  forma(g, '#A86C38', () => g.ellipse(0, 4, 28, 34, 0, 0, Math.PI * 2), 34, 0, 4);
  // as escamas
  for (const [y, xs] of [[20, [-16, 0, 16]], [31, [-8, 8]]] as const)
    for (const x of xs)
      forma(g, '#C98A4A', () => {
        g.moveTo(x - 9, y - 7);
        g.quadraticCurveTo(x, y + 10, x + 9, y - 7);
        g.closePath();
      }, 9, x, y - 3);
  // folhas no alto
  for (const lado of [-1, 1])
    forma(g, '#5E9C4A', () => {
      g.moveTo(0, -28);
      g.quadraticCurveTo(lado * 14, -46, lado * 30, -34);
      g.quadraticCurveTo(lado * 16, -24, 0, -28);
    }, 16, lado * 15, -34);
  olho(g, -9, -8, 7, 9);
  olho(g, 9, -8, 7, 9);
  sobrancelhas(g, -19, 19, 5);
  forma(g, '#4A1420', () => {
    g.moveTo(-8, 10);
    g.quadraticCurveTo(0, 2, 8, 10);
    g.closePath();
  }, 8, 0, 8);
}

export function inimigosDaMata(cena: Phaser.Scene) {
  textura(cena, 'abelha-c3b', 72, 64, (g) => marimbondo(g, false));
  textura(cena, 'abelha2-c3b', 72, 64, (g) => marimbondo(g, true));
  textura(cena, 'catavento-c3b', 84, 84, cogumeloVoador);
  textura(cena, 'carimbao-c3b', 92, 88, pinhaBrava);
  // o esporo que o cogumelo solta: rosa de perigo, como todo tiro
  textura(cena, 'esporo-c3', 24, 24, (g) => {
    g.translate(12, 12);
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      elipse(g, Math.cos(a) * 7, Math.sin(a) * 7, 3.5, 3.5, CORES.perigo);
    }
    bola(g, 0, 0, 6.5, 6.5, CORES.perigo);
    elipse(g, -2, -2, 2, 2, '#FFE3EE', false);
  });
}
