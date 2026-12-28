/** Chefes do Fim do Céu (área 5). */
import type * as Phaser from 'phaser';
import { bola, elipse, fofura, forma, luva, olho, textura, traco } from '../arte';
import { TAU, caminho, maos, pes, rosto, sobrancelhas, type G } from './pintar';

/** Senhorita Ampulheta. */
function ampulheta(g: G) {
  g.translate(100, 100);
  forma(g, '#DCEFF6', () => {
    g.moveTo(-50, -72);
    g.lineTo(50, -72);
    g.bezierCurveTo(52, -34, 14, -18, 10, 0);
    g.bezierCurveTo(14, 18, 52, 34, 50, 72);
    g.lineTo(-50, 72);
    g.bezierCurveTo(-52, 34, -14, 18, -10, 0);
    g.bezierCurveTo(-14, -18, -52, -34, -50, -72);
  }, 70, 0, 0);
  forma(g, '#E9C46A', () => caminho(g, [-34, 68, 0, 36, 34, 68]), 30, 0, 56);
  elipse(g, 0, 18, 3, 16, '#E9C46A', false);
  rosto(g, -46, 0.8, { bochecha: true });
  for (const y of [-84, 72]) forma(g, '#8A5A38', () => g.roundRect(-64, y, 128, 14, 7), 64, 0, y + 7);
  traco(g, 6, () => {
    for (const x of [-58, 58]) {
      g.moveTo(x, -70);
      g.lineTo(x, 72);
    }
  });
  bola(g, 0, -90, 12, 9, '#E2709B');
  maos(g, '#8A5A38', 58, 0, 28, -26);
  pes(g, '#E2709B', 28, 92);
}

/** Seu Apontador: o apontador de metal com um lápis atravessado. */
function apontador(g: G) {
  g.translate(100, 104);
  forma(g, '#F2C230', () => g.rect(-12, -92, 24, 44), 24, 0, -70);
  forma(g, '#E2709B', () => g.roundRect(-12, -102, 24, 14, 5), 12, 0, -95);
  forma(g, '#C9CFD8', () => caminho(g, [-70, -46, 70, -46, 56, 68, -56, 68]), 80, 0, 10);
  forma(g, '#8A93A6', () => g.roundRect(-70, -58, 140, 20, 8), 66, 0, -48);
  elipse(g, 0, -52, 17, 5, '#3A3544');
  for (const x of [-46, 46]) bola(g, x, 52, 6, 6, '#6B7280');
  rosto(g, -10, 1.1, { bravo: true });
  // as lascas de lápis em volta
  for (const lado of [-1, 1]) {
    forma(g, '#E9C46A', () => {
      g.moveTo(lado * 72, -30);
      g.quadraticCurveTo(lado * 100, -52, lado * 92, -10);
      g.quadraticCurveTo(lado * 82, -24, lado * 72, -30);
    }, 16, lado * 84, -28);
  }
  maos(g, '#8A93A6', 60, 16, 30, 16);
  pes(g, '#3A3544', 30, 78);
}

/** Uma das Irmãs Cata-Estrela. */
function catadora(g: G, x: number, y: number, r: number, cor: string, laco: string) {
  g.save();
  g.translate(x, y);
  forma(g, cor, () => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2;
      const d = i % 2 ? r * 0.62 : r * 1.2;
      g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    g.closePath();
  }, r, 0, 0);
  rosto(g, -r * 0.08, r / 62, { bochecha: true });
  for (const lado of [-1, 1]) forma(g, laco, () => caminho(g, [0, -r, lado * r * 0.45, -r * 1.3, lado * r * 0.45, -r * 0.76]), r * 0.4, lado * r * 0.3, -r);
  bola(g, 0, -r, r * 0.13, r * 0.13, laco);
  g.restore();
}

function catadoras(g: G) {
  g.translate(135, 100);
  // a rede entre as duas
  g.save();
  g.strokeStyle = '#F6E7C4';
  traco(g, 2.5, () => {
    for (let x = -36; x <= 36; x += 12) {
      g.moveTo(x, 14);
      g.quadraticCurveTo(x * 0.8, 62, x * 0.4, 72);
    }
    for (const y of [30, 46, 62]) {
      g.moveTo(-36 + (y - 30) * 0.4, y);
      g.quadraticCurveTo(0, y + 10, 36 - (y - 30) * 0.4, y);
    }
  });
  g.restore();
  traco(g, 7, () => {
    g.moveTo(-44, 12);
    g.lineTo(44, 12);
  });
  catadora(g, -76, -4, 52, '#FFD85C', '#E2709B');
  catadora(g, 76, 8, 46, '#9FD8FF', '#7A4FA0');
  luva(g, -40, 14, 12, 1);
  luva(g, 40, 14, 12, -1);
}

/** Capitão Poeira: uma nuvem de pó de quepe e cachimbo. */
function poeira(g: G) {
  g.translate(100, 106);
  fofura(g, '#BFAE98', [[-44, 16, 30], [-28, -24, 32], [8, -36, 34], [40, -14, 30], [44, 24, 30], [12, 44, 32], [-24, 42, 28], [0, 6, 46]]);
  for (const [x, y, r] of [[-78, 44, 11], [-90, 14, 7], [80, 52, 9], [88, -36, 8]]) fofura(g, '#BFAE98', [[x, y, r]]);
  rosto(g, -4, 1.05, { bravo: true, semBoca: true });
  forma(g, '#8A8272', () => {
    g.moveTo(0, 20);
    g.bezierCurveTo(-12, 8, -40, 16, -46, 36);
    g.bezierCurveTo(-30, 26, -14, 40, 0, 26);
    g.bezierCurveTo(14, 40, 30, 26, 46, 36);
    g.bezierCurveTo(40, 16, 12, 8, 0, 20);
  }, 44, 0, 24);
  forma(g, '#3A3544', () => caminho(g, [-42, -56, -30, -84, 0, -72, 30, -84, 42, -56]), 40, 0, -68);
  forma(g, '#FFF6E0', () => g.ellipse(0, -66, 9, 8, 0, 0, TAU), 9, 0, -66);
  maos(g, '#A89878', 56, 16, 30, -30, 10);
}

/** Dom Envelope Negro. */
function envelope(g: G, aberto: boolean) {
  g.translate(135, 100);
  if (aberto) forma(g, '#4A3F68', () => caminho(g, [-92, -40, 0, -100, 92, -40]), 90, 0, -60);
  forma(g, '#2B2545', () => g.roundRect(-96, -44, 192, 116, 10), 110, 0, 14);
  traco(g, 3, () => {
    g.moveTo(-94, 68);
    g.lineTo(-30, 18);
    g.moveTo(94, 68);
    g.lineTo(30, 18);
  });
  if (!aberto) forma(g, '#4A3F68', () => caminho(g, [-96, -44, 96, -44, 0, 26]), 90, 0, -20);
  olho(g, -30, aberto ? -8 : -22, 14, 18);
  olho(g, 30, aberto ? -8 : -22, 14, 18);
  sobrancelhas(g, aberto ? -30 : -44, 50, 8);
  bola(g, 0, aberto ? 32 : 22, 25, 23, '#B8325E');
  traco(g, 3, () => g.arc(0, aberto ? 44 : 34, 10, 3.6, 5.8));
  forma(g, '#2B2530', () => g.roundRect(-26, -96, 52, 38, 5), 32, 0, -78);
  forma(g, '#B8325E', () => g.rect(-26, -70, 52, 8), 26, 0, -66);
  elipse(g, 0, -58, 44, 7, '#2B2530');
  maos(g, '#4A3F68', 96, 14, 26, 24, 10);
  pes(g, '#2B2530', 40, 82);
}

/** Carteiro do Amanhã: capacete de vidro, óculos e a bolsa brilhante. */
function amanha(g: G) {
  g.translate(100, 106);
  bola(g, 0, 36, 40, 42, '#5FB8D0');
  forma(g, '#C9CFD8', () => caminho(g, [-40, 26, 40, 46, 38, 58, -42, 38]), 40, 0, 42);
  bola(g, 28, 56, 20, 18, '#D9A441');
  elipse(g, 28, 50, 12, 6, '#FFF6E0');
  bola(g, 0, -28, 46, 44, '#E9D8C0');
  forma(g, '#3A3544', () => g.roundRect(-42, -52, 84, 34, 15), 42, 0, -35);
  for (const x of [-19, 19]) {
    bola(g, x, -35, 15, 13, '#AEE8FF');
    olho(g, x, -35, 7, 9);
  }
  traco(g, 3, () => g.arc(0, -12, 12, 0.3, 2.8));
  forma(g, '#2F4668', () => g.ellipse(0, -60, 36, 20, 0, Math.PI, TAU), 32, 0, -70);
  forma(g, '#1F2F48', () => g.roundRect(-42, -62, 84, 10, 5), 38, 0, -57);
  traco(g, 4, () => {
    g.moveTo(0, -80);
    g.lineTo(0, -94);
  });
  bola(g, 0, -96, 6, 6, '#7AE0B8');
  g.save();
  g.globalAlpha = 0.4;
  traco(g, 2.5, () => g.arc(0, -30, 62, 0, TAU));
  g.restore();
  maos(g, '#5FB8D0', 36, 28, 40, -18, 9);
  pes(g, '#1F2F48', 24, 82);
}

/** Madame Borracha: a borracha enorme, de colar e cílios. */
function borracha(g: G, brava: boolean) {
  g.translate(135, 124);
  forma(g, '#F6A8C0', () => g.roundRect(-72, -84, 144, 108, 34), 90, 0, -30);
  forma(g, '#8FA8E0', () => caminho(g, [-76, 14, 76, 14, 68, 86, -68, 86]), 90, 0, 50);
  forma(g, '#FDFAF4', () => g.rect(-76, 10, 152, 16), 76, 0, 18);
  rosto(g, -44, 1.3, { bravo: brava, semBoca: true, bochecha: true });
  traco(g, 3.5, () => {
    for (const lado of [-1, 1])
      for (const [x, y] of [[36, -58], [40, -46]]) {
        g.moveTo(lado * 30, -52);
        g.lineTo(lado * x, y);
      }
  });
  if (brava) forma(g, '#8A1F3F', () => g.ellipse(0, -2, 18, 14, 0, 0, TAU), 18, 0, -2);
  else forma(g, '#B8325E', () => {
    g.moveTo(-18, -8);
    g.quadraticCurveTo(-8, -16, 0, -10);
    g.quadraticCurveTo(8, -16, 18, -8);
    g.quadraticCurveTo(0, 14, -18, -8);
  }, 20, 0, -2);
  for (let x = -48; x <= 48; x += 16) bola(g, x, 34 + Math.cos(x / 30) * 8, 8, 8, '#FFFDF4');
  forma(g, '#7A4FA0', () => g.ellipse(0, -88, 56, 22, 0, Math.PI, TAU), 46, 0, -98);
  fofura(g, '#E2709B', [[26, -108, 13], [42, -98, 11], [12, -98, 10]]);
  maos(g, '#F6A8C0', 74, 20, 42, -28, 12);
  // farelos caindo
  for (const [x, y] of [[-108, 60], [-96, 84], [100, 70], [116, 40], [-116, -50], [112, -66]]) elipse(g, x, y, 7, 4, '#F6A8C0');
}

export function criarArea5(cena: Phaser.Scene) {
  textura(cena, 'elite-ampulheta', 200, 210, ampulheta);
  textura(cena, 'elite-apontador', 200, 210, apontador);
  textura(cena, 'elite-catadoras', 270, 190, catadoras);
  textura(cena, 'elite-poeira', 200, 200, poeira);
  textura(cena, 'elite-envelope', 270, 200, (g) => envelope(g, false));
  textura(cena, 'elite-envelope2', 270, 200, (g) => envelope(g, true));
  textura(cena, 'elite-amanha', 200, 210, amanha);
  textura(cena, 'elite-borracha', 270, 240, (g) => borracha(g, false));
  textura(cena, 'elite-borracha2', 270, 240, (g) => borracha(g, true));
}
