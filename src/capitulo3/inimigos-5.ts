/**
 * Inimigos comuns da tempestade. Usam os números de três inimigos do capítulo 1 (nuvenzinha,
 * guarda-chuva e traça), cada um com um jeito próprio (ver `inimigos.ts`).
 */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { bola, braco, elipse, forma, olho, textura, traco } from '../arte';
import { sobrancelhas } from '../arte-elites';
import { TAU, caminho, type G } from '../capitulo2/pintar';

/** Nuvem de raio (no lugar da nuvenzinha): o tiro dela é mais rápido e avisa piscando. */
function nuvemDeRaio(g: G) {
  g.translate(48, 44);
  g.lineWidth = 3;
  // o raio de brinquedo que ela segura embaixo
  forma(g, '#FFD85C', () => caminho(g, [2, 14, -12, 32, -2, 31, -10, 42, 14, 24, 4, 24, 12, 14]), 16, 0, 26);
  const nuvem = '#7B7F9C';
  for (const [x, y, r] of [[-24, 4, 17], [22, 3, 18], [-9, -12, 20], [13, -11, 18]]) bola(g, x, y, r, r, nuvem);
  elipse(g, 0, 6, 32, 16, nuvem, false);
  olho(g, -10, -4, 7, 9);
  olho(g, 10, -4, 7, 9);
  sobrancelhas(g, -16, 20, 6);
  forma(g, '#4A1420', () => caminho(g, [-9, 11, -4, 8, 0, 12, 4, 8, 9, 11, 0, 16]), 8, 0, 12);
}

/** Guarda-chuva virado (no lugar do guarda-chuva): o leque sai para os lados. */
function virado(g: G) {
  g.translate(48, 46);
  g.lineWidth = 3;
  // o cabo, para cima, porque ele está do avesso
  braco(g, '#8A5A38', [0, -8, 0, -30, 0, -34], 5);
  traco(g, 6, () => g.arc(8, -34, 8, Math.PI, Math.PI * 1.9));
  // a copa virada, como uma taça
  forma(g, '#8E5A8A', () => {
    g.moveTo(-42, -22);
    g.quadraticCurveTo(-32, -6, -20, -14);
    g.quadraticCurveTo(-10, 0, 0, -10);
    g.quadraticCurveTo(10, 0, 20, -14);
    g.quadraticCurveTo(32, -6, 42, -22);
    g.bezierCurveTo(40, 36, -40, 36, -42, -22);
    g.closePath();
  }, 40, 0, 2);
  // as varetas tortas
  traco(g, 2.5, () => {
    for (const [x, y] of [[-20, -14], [0, -10], [20, -14]]) {
      g.moveTo(x, y);
      g.quadraticCurveTo(x * 0.7, 12, 0, 24);
    }
  });
  for (const lado of [-1, 1]) braco(g, '#8E5A8A', [lado * 6, 26, lado * 14, 34, lado * 22, 38], 3);
  olho(g, -10, 4, 6, 8);
  olho(g, 10, 4, 6, 8);
  sobrancelhas(g, -6, 19, 5);
  traco(g, 2.5, () => g.arc(0, 21, 6, Math.PI * 1.15, Math.PI * 1.85));
}

/** Gotão (no lugar da traça): ao estourar, vira dois pingos. */
function gotao(g: G, estica: boolean) {
  g.translate(40, 42);
  g.lineWidth = 3;
  const [l, a] = estica ? [20, 34] : [25, 30];
  for (const lado of [-1, 1]) braco(g, '#5E9AC0', [lado * (l - 4), 8, lado * (l + 9), 8, lado * (l + 10), estica ? -4 : 2], 4);
  forma(g, '#7CC0DC', () => {
    g.moveTo(0, -a);
    g.bezierCurveTo(8, -a * 0.55, l + 4, -2, l, 12);
    g.bezierCurveTo(l - 6, 36, -l + 6, 36, -l, 12);
    g.bezierCurveTo(-l - 4, -2, -8, -a * 0.55, 0, -a);
  }, 30, 0, 6);
  elipse(g, -l * 0.55, -2, 4, 8, 'rgba(255,255,255,.75)', false);
  olho(g, -8, 5, 6, 8);
  olho(g, 8, 5, 6, 8);
  forma(g, '#1F4A66', () => g.ellipse(0, 20, 7, 5, 0, 0, TAU), 7, 0, 20);
}

/** Um dos dois pingos que sobram do Gotão. */
function gotinha(g: G) {
  g.translate(20, 22);
  g.lineWidth = 2.5;
  forma(g, '#8FCDE6', () => {
    g.moveTo(0, -17);
    g.bezierCurveTo(5, -9, 14, -1, 12, 7);
    g.bezierCurveTo(9, 19, -9, 19, -12, 7);
    g.bezierCurveTo(-14, -1, -5, -9, 0, -17);
  }, 14, 0, 2);
  olho(g, -4, 3, 3.5, 5);
  olho(g, 4, 3, 3.5, 5);
}

export function inimigosDaTempestade(cena: Phaser.Scene) {
  textura(cena, 'nuvenzinha-c3e', 96, 92, nuvemDeRaio);
  textura(cena, 'guardachuva-c3e', 96, 96, virado);
  textura(cena, 'traca-c3e', 80, 84, (g) => gotao(g, false));
  textura(cena, 'traca2-c3e', 80, 84, (g) => gotao(g, true));
  textura(cena, 'gotinha-c3e', 40, 44, gotinha);
  // os tiros: faísca da nuvem e pingo grosso, rosa de perigo como todo tiro
  textura(cena, 'faisca-c3', 18, 28, (g) => {
    g.translate(9, 14);
    g.lineWidth = 2;
    forma(g, CORES.perigo, () => caminho(g, [2, -12, -6, 2, -1, 2, -3, 12, 6, -3, 1, -3, 5, -12]), 10, 0, 0);
  });
  textura(cena, 'pingo-c3e', 20, 24, (g) => {
    g.translate(10, 13);
    g.lineWidth = 2;
    forma(g, CORES.perigo, () => {
      g.moveTo(0, -11);
      g.bezierCurveTo(4, -5, 8, -1, 7, 4);
      g.bezierCurveTo(5, 11, -5, 11, -7, 4);
      g.bezierCurveTo(-8, -1, -4, -5, 0, -11);
    }, 9, 0, 1);
    elipse(g, -2, 2, 2.5, 3, '#FFE3EE', false);
  });
}
