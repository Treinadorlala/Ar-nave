/** Chefes da Feira dos Cometas (área 3). */
import type * as Phaser from 'phaser';
import { bola, braco, elipse, estrela, fofura, forma, luva, olho, textura, traco } from '../arte';
import { TAU, caminho, maos, rosto, sobrancelhas, type G } from './pintar';

/** Seu Realejo: a caixa de música com manivela. */
function realejo(g: G) {
  g.translate(100, 100);
  for (const x of [-44, 44]) {
    bola(g, x, 74, 17, 17, '#5A3A2E');
    bola(g, x, 74, 6, 6, '#D9A441');
  }
  forma(g, '#8A3A2F', () => g.roundRect(-62, -40, 124, 108, 14), 80, 0, 14);
  forma(g, '#D9A441', () => g.roundRect(-52, -30, 104, 88, 10), 66, 0, 14);
  rosto(g, -4, 0.95, { bochecha: true });
  forma(g, '#3F8A84', () => caminho(g, [-70, -40, 70, -40, 52, -62, -52, -62]), 60, 0, -50);
  for (let x = -36; x <= 36; x += 18) forma(g, '#F6E7C4', () => g.roundRect(x - 6, -84 + Math.abs(x) / 4, 12, 24, 4), 12, x, -72);
  braco(g, '#3A3544', [62, 10, 92, 4, 88, -26], 6);
  luva(g, 88, -30, 12, 1);
  braco(g, '#8A3A2F', [-62, 16, -90, 24, -82, 46], 8);
  luva(g, -82, 48, 12, -1);
}

/** Dona Algodão-Doce: nuvem de açúcar no palito. */
function algodao(g: G) {
  g.translate(100, 94);
  forma(g, '#F6E7C4', () => caminho(g, [-12, 40, 12, 40, 5, 102, -5, 102]), 30, 0, 70);
  fofura(g, '#F6A8D0', [[-44, 12, 32], [-30, -30, 34], [2, -48, 36], [34, -28, 34], [46, 14, 30], [22, 36, 30], [-22, 38, 30], [0, 0, 48]]);
  fofura(g, '#BFE4F0', [[-18, -68, 14], [6, -76, 16], [26, -64, 12]], '#F6A8D0', 2);
  rosto(g, -8, 1, { bochecha: true });
  traco(g, 3, () => {
    for (const lado of [-1, 1]) {
      g.moveTo(lado * 24, -16);
      g.lineTo(lado * 34, -23);
    }
  });
  maos(g, '#E2709B', 56, 20, 28, -26);
}

/** Mágico Cartolão: a própria cartola, de bigode e varinha. */
function cartolao(g: G) {
  g.translate(100, 104);
  // orelhas do coelho saindo de cima
  for (const lado of [-1, 1]) {
    bola(g, lado * 18, -80, 10, 24, '#FFFDF4');
    elipse(g, lado * 18, -80, 4, 14, '#F08AB0', false);
  }
  forma(g, '#2B2530', () => g.roundRect(-46, -70, 92, 118, 10), 80, 0, -10);
  forma(g, '#B8432F', () => g.rect(-46, 30, 92, 16), 46, 0, 38);
  elipse(g, 0, 52, 74, 17, '#2B2530');
  olho(g, -17, -34, 12, 16);
  olho(g, 17, -34, 12, 16);
  sobrancelhas(g, -52, 34, 6);
  forma(g, '#F6E7C4', () => {
    g.moveTo(0, -4);
    g.bezierCurveTo(-12, -16, -34, -4, -40, -20);
    g.bezierCurveTo(-42, 8, -16, 14, 0, 4);
    g.bezierCurveTo(16, 14, 42, 8, 40, -20);
    g.bezierCurveTo(34, -4, 12, -16, 0, -4);
  }, 40, 0, -2);
  traco(g, 3, () => g.arc(0, 8, 10, 0.4, 2.7));
  braco(g, '#4B3F8F', [46, 8, 82, 6, 76, -22], 9);
  luva(g, 76, -26, 13, 1);
  traco(g, 6, () => {
    g.moveTo(80, -30);
    g.lineTo(94, -70);
  });
  estrela(g, 94, -74, 5, 13, 6, '#FFD85C', 11);
  braco(g, '#4B3F8F', [-46, 12, -80, 22, -74, 44], 9);
  luva(g, -74, 46, 13, -1);
  forma(g, '#B8432F', () => caminho(g, [-20, 62, 0, 72, -20, 82]), 14, -14, 72);
  forma(g, '#B8432F', () => caminho(g, [20, 62, 0, 72, 20, 82]), 14, 14, 72);
  bola(g, 0, 72, 6, 6, '#FFD85C');
}

/** Trapezista Estrela: uma estrela de collant no trapézio. */
function trapezista(g: G) {
  g.translate(100, 100);
  traco(g, 3, () => {
    for (const x of [-54, 54]) {
      g.moveTo(x * 0.6, -100);
      g.lineTo(x, -40);
    }
  });
  traco(g, 8, () => {
    g.moveTo(-66, -40);
    g.lineTo(66, -40);
  });
  forma(g, '#F2C230', () => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2;
      const r = i % 2 ? 36 : 78;
      g.lineTo(Math.cos(a) * r, 8 + Math.sin(a) * r);
    }
    g.closePath();
  }, 70, 0, 8);
  rosto(g, 0, 0.95, { bochecha: true });
  forma(g, '#E2569B', () => g.ellipse(0, -30, 24, 9, 0, Math.PI, TAU), 24, 0, -34);
  estrela(g, 0, -46, 5, 11, 5, '#FFF6E0', 9);
  for (const lado of [-1, 1]) {
    luva(g, lado * 66, -40, 12, lado);
    bola(g, lado * 46, 72, 12, 8, '#E2569B');
  }
}

/** Dona Roda-Gigante: a roda com as cabines e a cara no meio. */
function roda(g: G) {
  g.translate(100, 100);
  forma(g, '#8A5A38', () => caminho(g, [-10, 10, -54, 92, -36, 92, 0, 30, 36, 92, 54, 92, 10, 10]), 50, 0, 60);
  g.save();
  g.strokeStyle = '#D9A441';
  traco(g, 6, () => {
    g.arc(0, -4, 70, 0, TAU);
  });
  traco(g, 4, () => {
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      g.moveTo(0, -4);
      g.lineTo(Math.cos(a) * 70, -4 + Math.sin(a) * 70);
    }
  });
  g.restore();
  ['#C9452F', '#3F8A84', '#E2569B', '#4F8AC0', '#C9452F', '#3F8A84', '#E2569B', '#4F8AC0'].forEach((cor, i) => {
    const a = (i * TAU) / 8;
    forma(g, cor, () => g.roundRect(Math.cos(a) * 72 - 13, -4 + Math.sin(a) * 72 - 10, 26, 22, 7), 16, Math.cos(a) * 72, Math.sin(a) * 72);
  });
  bola(g, 0, -4, 40, 40, '#FFF0D0');
  rosto(g, -10, 0.82, { bochecha: true });
  forma(g, '#E2569B', () => g.ellipse(0, -40, 20, 12, 0, Math.PI, TAU), 18, 0, -46);
}

/** Domador Cometa: cabeça de cometa com cartola de circo, cauda e chicote. */
function domador(g: G, bravo: boolean) {
  g.translate(135, 118);
  forma(g, bravo ? '#E2564B' : '#F2A03A', () => {
    g.moveTo(-58, 8);
    g.bezierCurveTo(-90, -40, -124, -40, -128, -96);
    g.bezierCurveTo(-96, -62, -76, -76, -62, -110);
    g.bezierCurveTo(-52, -74, -30, -84, -12, -108);
    g.bezierCurveTo(-8, -72, 30, -72, 46, -40);
    g.closePath();
  }, 100, -50, -50);
  bola(g, 0, 6, 72, 68, bravo ? '#F2A03A' : '#FFD85C');
  rosto(g, -6, 1.25, { bravo });
  forma(g, '#3A3544', () => {
    g.moveTo(0, 18);
    g.bezierCurveTo(-16, 8, -42, 14, -54, -2);
    g.bezierCurveTo(-52, 28, -22, 32, 0, 24);
    g.bezierCurveTo(22, 32, 52, 28, 54, -2);
    g.bezierCurveTo(42, 14, 16, 8, 0, 18);
  }, 50, 0, 18);
  forma(g, '#B8432F', () => g.roundRect(8, -102, 48, 46, 6), 36, 32, -80);
  forma(g, '#FFD85C', () => g.rect(8, -70, 48, 9), 26, 32, -66);
  elipse(g, 32, -56, 42, 8, '#B8432F');
  maos(g, '#B8432F', 62, 38, 36, -8, 11);
  g.save();
  g.strokeStyle = '#5A3A2E';
  traco(g, 6, () => {
    g.moveTo(94, 30);
    g.bezierCurveTo(130, -10, 100, -40, 126, -74);
  });
  g.restore();
  estrela(g, 126, -78, 5, 9, 4, '#FFF6E0', 3);
  for (const lado of [-1, 1]) estrela(g, lado * 44, 84, 6, 17, 8, '#FFF0D0', lado + 5);
}

export function criarArea3(cena: Phaser.Scene) {
  textura(cena, 'elite-realejo', 200, 200, realejo);
  textura(cena, 'elite-algodao', 200, 200, algodao);
  textura(cena, 'elite-cartolao', 200, 200, cartolao);
  textura(cena, 'elite-trapezista', 200, 200, trapezista);
  textura(cena, 'elite-roda', 200, 200, roda);
  textura(cena, 'elite-domador', 270, 220, (g) => domador(g, false));
  textura(cena, 'elite-domador2', 270, 220, (g) => domador(g, true));
}
