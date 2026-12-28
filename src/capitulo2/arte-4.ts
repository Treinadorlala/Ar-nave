/** Chefes da Cidade da Lua (área 4). */
import type * as Phaser from 'phaser';
import { bola, elipse, estrela, forma, olho, textura, traco } from '../arte';
import { TAU, caminho, maos, pes, rosto, sobrancelhas, type G } from './pintar';

/** Dona Coelha Lunar. */
function coelha(g: G) {
  g.translate(100, 108);
  for (const lado of [-1, 1]) {
    forma(g, '#E9E4F4', () => g.ellipse(lado * 27, -68, 15, 40, lado * 0.25, 0, TAU), 36, lado * 27, -68);
    forma(g, '#F6A8C8', () => g.ellipse(lado * 27, -68, 6, 28, lado * 0.25, 0, TAU), 24, lado * 27, -68);
  }
  bola(g, 0, 34, 44, 46, '#8FA8E0');
  bola(g, 0, 36, 24, 30, '#E9E4F4');
  bola(g, 0, -18, 46, 40, '#E9E4F4');
  rosto(g, -26, 0.95, { semBoca: true, bochecha: true });
  elipse(g, 0, -8, 7, 5, '#E2709B');
  traco(g, 3, () => {
    g.moveTo(0, -3);
    g.lineTo(0, 4);
    g.arc(-7, 4, 7, 0, 2.6);
    g.moveTo(0, 4);
    g.arc(7, 4, 7, Math.PI, 0.5, true);
  });
  forma(g, '#FFFDF4', () => g.rect(-7, 5, 14, 11), 9, 0, 10);
  maos(g, '#8FA8E0', 40, 24, 36, -24, 9);
  pes(g, '#E9E4F4', 30, 80);
  bola(g, 44, 52, 13, 13, '#FFFDF4');
}

/** Seu Gancho: telefone antigo com o fone de chapéu. */
function gancho(g: G) {
  g.translate(100, 104);
  forma(g, '#2F4668', () => caminho(g, [-40, -30, 40, -30, 66, 66, -66, 66]), 70, 0, 18);
  forma(g, '#D9A441', () => g.roundRect(-74, 62, 148, 18, 9), 70, 0, 71);
  bola(g, 0, 26, 36, 34, '#F6E7C4');
  for (let i = 0; i < 9; i++) {
    const a = 0.3 + (i * TAU) / 11;
    elipse(g, Math.cos(a) * 28, 26 + Math.sin(a) * 26, 4.5, 4.5, '#3A3544');
  }
  olho(g, -13, 16, 9, 12);
  olho(g, 13, 16, 9, 12);
  sobrancelhas(g, 2, 24, 5);
  traco(g, 3, () => g.arc(0, 34, 9, 0.3, 2.8));
  // o fone
  forma(g, '#B8432F', () => {
    g.moveTo(-66, -36);
    g.bezierCurveTo(-60, -82, 60, -82, 66, -36);
    g.lineTo(40, -32);
    g.bezierCurveTo(34, -58, -34, -58, -40, -32);
    g.closePath();
  }, 60, 0, -56);
  for (const x of [-54, 54]) bola(g, x, -38, 19, 14, '#B8432F');
  g.save();
  g.strokeStyle = '#3A3544';
  traco(g, 5, () => {
    g.moveTo(-68, -30);
    for (let i = 0; i < 6; i++) g.quadraticCurveTo(-92 + (i % 2) * 14, -18 + i * 13, -74, -10 + i * 13);
  });
  g.restore();
  maos(g, '#2F4668', 52, 24, 34, -10);
}

/** Doutor Telescópio: o tubo com a lente, de jaleco. */
function telescopio(g: G) {
  g.translate(100, 106);
  traco(g, 8, () => {
    g.moveTo(0, 30);
    g.lineTo(-42, 88);
    g.moveTo(0, 30);
    g.lineTo(42, 88);
    g.moveTo(0, 30);
    g.lineTo(0, 92);
  });
  forma(g, '#FFFDF4', () => caminho(g, [-30, -8, 30, -8, 44, 56, -44, 56]), 48, 0, 24);
  forma(g, '#3F8A84', () => caminho(g, [-8, -4, 8, -4, 4, 30, -4, 30]), 18, 0, 12);
  forma(g, '#7A5AA8', () => g.roundRect(-36, -78, 72, 74, 14), 48, 0, -40);
  for (const y of [-78, -18]) forma(g, '#D9A441', () => g.roundRect(-44, y, 88, 14, 6), 44, 0, y + 7);
  olho(g, -13, -48, 11, 15);
  olho(g, 14, -48, 14, 18);
  traco(g, 3.5, () => g.arc(14, -48, 21, 0, TAU));
  sobrancelhas(g, -68, 28, 5);
  traco(g, 3, () => g.arc(0, -34, 10, 0.4, 2.7));
  bola(g, 0, -90, 30, 10, '#D9A441');
  elipse(g, 0, -90, 20, 5, '#AEE8FF');
  maos(g, '#FFFDF4', 34, 16, 42, -22);
}

/** Dona Cratera: uma rocha da lua com coque e brincos. */
function cratera(g: G) {
  g.translate(100, 102);
  bola(g, 0, -66, 24, 20, '#6E668A');
  forma(g, '#B9B2CE', () => {
    const pontos: number[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const r = i % 2 ? 74 : 66;
      pontos.push(Math.cos(a) * r * 1.08, 6 + Math.sin(a) * r * 0.9);
    }
    caminho(g, pontos);
  }, 76, 0, 6);
  for (const [x, y, r] of [[-48, -20, 13], [50, -8, 10], [-36, 40, 9], [40, 42, 14]]) {
    elipse(g, x, y, r, r * 0.8, '#8F87A8');
    elipse(g, x + 2, y + 2, r * 0.55, r * 0.4, '#77708F', false);
  }
  rosto(g, -10, 1.05, { bochecha: true });
  for (const lado of [-1, 1]) {
    bola(g, lado * 66, 8, 7, 7, '#FFD85C');
    elipse(g, lado * 66, 20, 4, 6, '#FFD85C');
  }
  estrela(g, 16, -74, 5, 10, 4.5, '#FFD85C', 17);
  maos(g, '#B9B2CE', 62, 36, 28, -4, 10);
  pes(g, '#6E668A', 30, 76);
}

/** Prefeito Lua Cheia: a lua de cartola e faixa. */
function luaCheia(g: G, noite: boolean) {
  g.translate(135, 122);
  const cor = noite ? '#8F87B8' : '#F2E6B8';
  bola(g, 0, 0, 90, 86, cor);
  for (const [x, y, r] of [[-60, -20, 12], [64, -34, 9], [52, 46, 14], [-46, 50, 8]]) elipse(g, x, y, r, r * 0.85, noite ? '#77709C' : '#D8C990');
  rosto(g, -26, 1.3, { bravo: noite, semBoca: true });
  forma(g, '#5A3A2E', () => {
    g.moveTo(0, -2);
    g.bezierCurveTo(-14, -14, -46, -8, -50, 14);
    g.bezierCurveTo(-34, 2, -16, 18, 0, 6);
    g.bezierCurveTo(16, 18, 34, 2, 50, 14);
    g.bezierCurveTo(46, -8, 14, -14, 0, -2);
  }, 48, 0, 4);
  traco(g, 3.5, () => g.arc(0, 8, 15, 0.4, 2.7));
  // faixa de prefeito
  g.save();
  g.beginPath();
  g.ellipse(0, 0, 90, 86, 0, 0, TAU);
  g.clip();
  forma(g, '#B8432F', () => caminho(g, [-96, 6, -72, -10, 70, 92, 40, 96]), 90, -10, 46);
  g.restore();
  bola(g, 22, 58, 13, 13, '#FFD85C');
  estrela(g, 22, 58, 5, 8, 3.5, '#C9452F', 23);
  forma(g, '#2B2530', () => g.roundRect(-30, -120, 60, 44, 6), 40, 0, -98);
  forma(g, '#D9A441', () => g.rect(-30, -90, 60, 9), 30, 0, -86);
  elipse(g, 0, -78, 52, 9, '#2B2530');
  maos(g, cor, 80, 20, 34, -20, 11);
  if (noite) for (const [x, y] of [[-110, -70], [112, -80], [-116, 56]]) estrela(g, x, y, 4, 11, 4, '#FFF6E0', x + 130);
}

export function criarArea4(cena: Phaser.Scene) {
  textura(cena, 'elite-coelha', 200, 200, coelha);
  textura(cena, 'elite-gancho', 200, 200, gancho);
  textura(cena, 'elite-telescopio', 200, 210, telescopio);
  textura(cena, 'elite-cratera', 200, 200, cratera);
  textura(cena, 'elite-luacheia', 270, 240, (g) => luaCheia(g, false));
  textura(cena, 'elite-luacheia2', 270, 240, (g) => luaCheia(g, true));
}
