/**
 * Inimigos comuns da serra. Usam os números de três inimigos do capítulo 1 (nuvem de cola, corvo e
 * guarda-chuva), cada um com um jeito próprio (ver `inimigos.ts`).
 */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { bola, braco, elipse, fofura, forma, olho, textura, traco } from '../arte';
import { sobrancelhas } from '../arte-elites';
import { caminho, type G } from '../capitulo2/pintar';

/** Floco ranzinza (no lugar da nuvem de cola): os pingos dele caem em zigue-zague. */
function floco(g: G, bate: boolean) {
  g.translate(38, 36);
  g.lineWidth = 3;
  const giro = bate ? Math.PI / 6 : 0;
  // seis pontas com galhinhos
  for (const [largura, cor] of [[11, CORES.tinta], [5.5, '#DFF2FA']] as const) {
    g.strokeStyle = cor;
    traco(g, largura, () => {
      for (let i = 0; i < 6; i++) {
        const a = giro + (i * Math.PI) / 3;
        const c = Math.cos(a), s = Math.sin(a);
        g.moveTo(c * 12, s * 12);
        g.lineTo(c * 29, s * 29);
        for (const lado of [-0.7, 0.7]) {
          g.moveTo(c * 21, s * 21);
          g.lineTo(c * 21 + Math.cos(a + lado) * 9, s * 21 + Math.sin(a + lado) * 9);
        }
      }
    });
  }
  g.strokeStyle = CORES.tinta;
  bola(g, 0, 0, 19, 19, '#8FC4E4');
  olho(g, -7, -3, 5.5, 7.5);
  olho(g, 7, -3, 5.5, 7.5);
  sobrancelhas(g, -13, 15, 5);
  traco(g, 2.5, () => g.arc(0, 14, 6, Math.PI * 1.15, Math.PI * 1.85));
}

/** Pinguim de hélice (no lugar do corvo): escorrega para o lado no mergulho. */
function pinguim(g: G, bate: boolean) {
  g.translate(48, 40);
  g.lineWidth = 3;
  // a hélice no alto da cabeça
  traco(g, 4, () => {
    g.moveTo(0, -20);
    g.lineTo(0, -30);
  });
  for (const lado of [-1, 1]) elipse(g, lado * (bate ? 12 : 17), -31, bate ? 12 : 17, bate ? 5 : 3.5, '#E2564B');
  bola(g, 0, -31, 4, 4, '#FFD85C');
  // asas abertas
  for (const lado of [-1, 1])
    forma(g, '#2F3F5A', () => {
      g.moveTo(lado * 18, -4);
      g.quadraticCurveTo(lado * 40, bate ? -16 : 6, lado * 44, bate ? -6 : 22);
      g.quadraticCurveTo(lado * 30, 16, lado * 16, 12);
      g.closePath();
    }, 18, lado * 28, 6);
  bola(g, 0, 4, 22, 25, '#3A4E70');
  elipse(g, 0, 11, 15, 17, '#FFF9EA');
  olho(g, -7.5, -7, 6, 8);
  olho(g, 7.5, -7, 6, 8);
  sobrancelhas(g, -16, 15, 5);
  forma(g, '#E9933A', () => caminho(g, [-7, 3, 7, 3, 0, 13]), 8, 0, 6);
  for (const lado of [-1, 1]) elipse(g, lado * 9, 30, 8, 4.5, '#E9933A');
}

/** Bola de neve com guarda-chuva (no lugar do guarda-chuva): o leque dela abre em dois tempos. */
function bolaDeNeve(g: G) {
  g.translate(50, 52);
  g.lineWidth = 3;
  traco(g, 4, () => {
    g.moveTo(22, 14);
    g.lineTo(14, -20);
  });
  // o guarda-chuva
  forma(g, '#3F7F9A', () => {
    g.moveTo(-32, -20);
    g.bezierCurveTo(-30, -60, 46, -60, 46, -22);
    g.quadraticCurveTo(36, -30, 27, -21);
    g.quadraticCurveTo(17, -30, 7, -20);
    g.quadraticCurveTo(-3, -30, -12, -19);
    g.quadraticCurveTo(-22, -28, -32, -20);
  }, 40, 8, -36);
  traco(g, 2, () => {
    g.moveTo(7, -20);
    g.quadraticCurveTo(2, -38, 8, -50);
  });
  bola(g, -2, 16, 29, 28, '#F4FAFD');
  olho(g, -11, 9, 7, 9);
  olho(g, 9, 9, 7, 9);
  sobrancelhas(g, -2, 20, 5);
  forma(g, '#4A1420', () => g.ellipse(-1, 30, 6, 5, 0, 0, Math.PI * 2), 6, -1, 30);
  braco(g, '#8A5A38', [24, 20, 34, 22, 22, 13], 3.5);
  braco(g, '#8A5A38', [-29, 18, -40, 16, -40, 4], 3.5);
}

export function inimigosDaSerra(cena: Phaser.Scene) {
  textura(cena, 'selo-c3c', 76, 72, (g) => floco(g, false));
  textura(cena, 'selo2-c3c', 76, 72, (g) => floco(g, true));
  textura(cena, 'corvo-c3c', 96, 80, (g) => pinguim(g, false));
  textura(cena, 'corvo2-c3c', 96, 80, (g) => pinguim(g, true));
  textura(cena, 'guardachuva-c3c', 100, 108, bolaDeNeve);
  // o pingo gelado do floco: rosa de perigo, como todo tiro
  textura(cena, 'pingo-c3', 20, 26, (g) => {
    g.translate(10, 13);
    g.lineWidth = 2;
    forma(g, CORES.perigo, () => {
      g.moveTo(0, -11);
      g.bezierCurveTo(10, 0, 8, 11, 0, 11);
      g.bezierCurveTo(-8, 11, -10, 0, 0, -11);
    }, 10, 0, 2);
    elipse(g, -2.5, 3, 2, 3, '#FFE3EE', false);
  });
  // a bolinha de neve que o guarda-chuva joga, com miolo rosa
  textura(cena, 'neve-c3', 24, 24, (g) => {
    g.translate(12, 12);
    g.lineWidth = 2;
    fofura(g, CORES.perigo, [[-3, 0, 6], [4, -2, 5], [1, 4, 5]], CORES.tinta, 2);
    elipse(g, 0, 0, 3.5, 3.5, '#FFF6FA', false);
  });
}
