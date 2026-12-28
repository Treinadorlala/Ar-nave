/** Inimigos comuns da praia. Usam os números dos inimigos do capítulo 1, cada um com um jeito próprio (ver `inimigos.ts`). */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { bola, braco, elipse, forma, olho, textura, traco } from '../arte';
import { sobrancelhas } from '../arte-elites';
import { caminho, type G } from '../capitulo2/pintar';

/** Nuvem de praia, de óculos escuros (no lugar da nuvenzinha). */
function nuvemDeSol(g: G) {
  g.translate(46, 40);
  g.lineWidth = 3;
  for (const [x, y, r] of [[-22, 4, 17], [0, -10, 23], [23, 3, 18], [0, 10, 21]]) bola(g, x, y, r, r * 0.92, '#FFF3D6');
  elipse(g, 0, 4, 30, 18, '#FFF3D6', false);
  for (const x of [-12, 12]) forma(g, '#2F4668', () => g.roundRect(x - 10, -8, 20, 13, 6), 12, x, -2);
  traco(g, 3, () => {
    g.moveTo(-2, -4);
    g.lineTo(2, -4);
    g.moveTo(-9, 16);
    g.quadraticCurveTo(0, 22, 9, 15);
  });
  for (const x of [-25, 25]) elipse(g, x, 9, 5, 3.5, 'rgba(226,112,155,.6)', false);
}

/** Gaivota de boné (no lugar do corvo). */
function gaivota(g: G, bate: boolean) {
  g.translate(48, 36);
  g.lineWidth = 3;
  for (const lado of [-1, 1]) {
    const y = bate ? 14 : -24;
    forma(g, '#F4F4EE', () => {
      g.moveTo(lado * 8, -4);
      g.quadraticCurveTo(lado * 28, y - 10, lado * 46, y);
      g.quadraticCurveTo(lado * 30, y * 0.3 + 4, lado * 26, y * 0.2 + 14);
      g.quadraticCurveTo(lado * 18, y * 0.1 + 8, lado * 8, 10);
      g.closePath();
    }, 30, lado * 24, y / 2);
    forma(g, '#6B7A90', () => caminho(g, [lado * 46, y, lado * 36, y - 2, lado * 39, y * 0.7 + 4]), 8, lado * 40, y);
  }
  bola(g, 0, 2, 18, 21, '#FFFDF4');
  forma(g, '#C9452F', () => g.ellipse(0, -15, 15, 9, 0, Math.PI, Math.PI * 2), 14, 0, -19);
  forma(g, '#A8341F', () => g.roundRect(-4, -18, 26, 6, 3), 14, 9, -15);
  olho(g, -7, -3, 5.5, 7.5);
  olho(g, 7, -3, 5.5, 7.5);
  sobrancelhas(g, -12, 16, 4);
  forma(g, '#F2A230', () => caminho(g, [-9, 8, 9, 8, 0, 24]), 9, 0, 12);
}

/** Caranguejo de boia (no lugar do carimbo corredor). */
function caranguejo(g: G) {
  g.translate(46, 42);
  g.lineWidth = 3;
  for (const lado of [-1, 1]) {
    braco(g, '#D8562F', [lado * 22, 14, lado * 36, 22, lado * 32, 34], 4);
    braco(g, '#D8562F', [lado * 18, 20, lado * 26, 32, lado * 20, 38], 4);
    braco(g, '#E2673B', [lado * 20, -4, lado * 38, -10, lado * 32, -26], 5);
    forma(g, '#E2673B', () => {
      g.moveTo(lado * 30, -20);
      g.bezierCurveTo(lado * 48, -28, lado * 44, -46, lado * 33, -40);
      g.lineTo(lado * 32, -30);
      g.lineTo(lado * 27, -38);
      g.bezierCurveTo(lado * 18, -30, lado * 22, -20, lado * 30, -20);
    }, 14, lado * 32, -32);
  }
  bola(g, 0, 4, 26, 20, '#E2673B');
  // a boia na cintura
  for (let i = 0; i < 8; i++)
    forma(g, i % 2 ? '#FFFDF4' : '#3F8AC0', () => {
      g.ellipse(0, 15, 30, 11, 0, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
      g.ellipse(0, 13, 20, 5, 0, ((i + 1) * Math.PI) / 4, (i * Math.PI) / 4, true);
      g.closePath();
    }, 30, 0, 15);
  for (const x of [-9, 9]) {
    olho(g, x, -12, 7, 9);
  }
  sobrancelhas(g, -24, 19, 5);
  traco(g, 2.5, () => g.arc(0, 9, 7, 3.7, 5.7));
}

/** Água-viva balão (no lugar do catavento). */
function aguaViva(g: G) {
  g.translate(42, 38);
  g.lineWidth = 3;
  for (const x of [-18, -6, 6, 18])
    for (const [largura, cor] of [[8, CORES.tinta], [4, '#E89AC0']] as const) {
      g.strokeStyle = cor;
      traco(g, largura, () => {
        g.moveTo(x, 6);
        g.bezierCurveTo(x + 7, 18, x - 6, 28, x + 3, 40);
      });
    }
  g.strokeStyle = CORES.tinta;
  forma(g, '#C79BE0', () => {
    g.moveTo(-32, 8);
    g.bezierCurveTo(-34, -44, 34, -44, 32, 8);
    for (let i = 0; i < 4; i++) g.quadraticCurveTo(24 - i * 16, 17, 16 - i * 16, 8);
  }, 34, 0, -12);
  elipse(g, -15, -18, 6, 9, 'rgba(255,255,255,.7)', false);
  olho(g, -9, -8, 6.5, 8.5);
  olho(g, 9, -8, 6.5, 8.5);
  elipse(g, 0, 6, 4, 5, '#4A1420');
  for (const x of [-20, 20]) elipse(g, x, 2, 4.5, 3, 'rgba(226,112,155,.7)', false);
}

export function inimigosDaCosta(cena: Phaser.Scene) {
  textura(cena, 'nuvenzinha-c3', 92, 76, nuvemDeSol);
  textura(cena, 'corvo-c3', 96, 70, (g) => gaivota(g, false));
  textura(cena, 'corvo2-c3', 96, 70, (g) => gaivota(g, true));
  textura(cena, 'carimbao-c3', 92, 88, caranguejo);
  textura(cena, 'catavento-c3', 84, 84, aguaViva);
  textura(cena, 'bolha-c3', 40, 40, (g) => {
    g.translate(20, 20);
    g.lineWidth = 2.5;
    elipse(g, 0, 0, 16, 16, 'rgba(232,68,122,.55)');
    elipse(g, -5, -6, 4, 6, 'rgba(255,240,248,.95)', false);
    traco(g, 2, () => g.arc(0, 0, 10, 0.4, 2.4));
  });
}
