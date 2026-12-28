/** Chefes da Estrada da Aurora (área 2). */
import type * as Phaser from 'phaser';
import { bola, elipse, estrela, forma, olho, textura, traco } from '../arte';
import { TAU, caminho, maos, pes, rosto, sobrancelhas, type G } from './pintar';

/** Dona Prisma: um cristal de três faces, cheio de cores. */
function prisma(g: G) {
  g.translate(100, 104);
  // o raio que entra branco e sai em cores
  g.save();
  g.lineWidth = 0;
  for (const [cor, a] of [['#E2564B', 0.35], ['#F2C230', 0.62], ['#5FC4B0', 0.9]] as const) {
    g.strokeStyle = cor;
    traco(g, 9, () => {
      g.moveTo(34, -18);
      g.lineTo(34 + Math.cos(a - 1) * 66, -18 + Math.sin(a - 1) * 66);
    });
  }
  g.restore();
  forma(g, '#BFE4F0', () => caminho(g, [0, -86, 70, 40, -70, 40]), 76, 0, -6);
  forma(g, '#9FC8E8', () => caminho(g, [0, -86, 70, 40, 26, 58]), 50, 30, 10);
  forma(g, '#D8F0F8', () => caminho(g, [-70, 40, 70, 40, 26, 58, -40, 56]), 40, 0, 48);
  rosto(g, -10, 0.95, { bochecha: true });
  // cílios
  traco(g, 3, () => {
    for (const lado of [-1, 1]) {
      g.moveTo(lado * 23, -18);
      g.lineTo(lado * 33, -24);
      g.moveTo(lado * 25, -10);
      g.lineTo(lado * 36, -12);
    }
  });
  // coroa de pedrinhas
  for (const [x, cor] of [[-14, '#F08AB0'], [0, '#FFD85C'], [14, '#7AE0B8']] as const) forma(g, cor, () => caminho(g, [x, -92, x + 7, -80, x, -72, x - 7, -80]), 9, x, -82);
  maos(g, '#9FC8E8', 46, 16, 34, -18);
  pes(g, '#7A4FA0', 26, 66);
}

/** Professor Bússola: latão, óculos e bigode, com a agulha em cima. */
function bussola(g: G) {
  g.translate(100, 100);
  forma(g, '#B8432F', () => caminho(g, [0, -92, 14, -56, -14, -56]), 20, 0, -70);
  bola(g, 0, -62, 10, 9, '#D9A441');
  bola(g, 0, 0, 68, 68, '#D9A441');
  bola(g, 0, 0, 55, 55, '#FFF3DC');
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    traco(g, i % 3 ? 2 : 4, () => {
      g.moveTo(Math.cos(a) * 46, Math.sin(a) * 46);
      g.lineTo(Math.cos(a) * 53, Math.sin(a) * 53);
    });
  }
  olho(g, -18, -12, 12, 15);
  olho(g, 18, -12, 12, 15);
  traco(g, 3.5, () => {
    g.arc(-18, -12, 19, 0, TAU);
    g.moveTo(37, -12);
    g.arc(18, -12, 19, 0, TAU);
    g.moveTo(1, -14);
    g.lineTo(-1, -14);
  });
  sobrancelhas(g, -34, 32, 6);
  forma(g, '#E9E4DA', () => {
    g.moveTo(0, 14);
    g.bezierCurveTo(-10, 4, -34, 12, -36, 30);
    g.bezierCurveTo(-24, 20, -12, 32, 0, 20);
    g.bezierCurveTo(12, 32, 24, 20, 36, 30);
    g.bezierCurveTo(34, 12, 10, 4, 0, 14);
  }, 34, 0, 20);
  elipse(g, 0, 34, 7, 5, '#4A1420');
  maos(g, '#D9A441', 64, 6, 22, 30);
  pes(g, '#5A3A2E', 26, 78);
}

/** Dona Foca da Aurora: foca roliça com a bola no nariz. */
function foca(g: G) {
  g.translate(100, 100);
  for (const lado of [-1, 1]) forma(g, '#6E7FA8', () => g.ellipse(lado * 34, 72, 30, 13, lado * 0.35, 0, TAU), 30, lado * 34, 72);
  bola(g, 0, 16, 62, 62, '#8FA0C8');
  bola(g, 0, 34, 40, 38, '#DCE4F4');
  bola(g, 0, -24, 46, 40, '#8FA0C8');
  rosto(g, -32, 0.9, { semBoca: true, bochecha: true });
  bola(g, 0, -10, 22, 15, '#DCE4F4');
  bola(g, 0, -18, 8, 6, '#3A3544');
  traco(g, 2, () => {
    for (const lado of [-1, 1])
      for (const dy of [-12, -5, 2]) {
        g.moveTo(lado * 12, -8);
        g.lineTo(lado * 46, dy);
      }
  });
  traco(g, 3, () => g.arc(0, -6, 9, 0.4, 2.7));
  // a bola da aurora equilibrada
  bola(g, 0, -80, 17, 17, '#7AE0B8');
  forma(g, '#F08AB0', () => g.ellipse(0, -80, 7, 17, 0, 0, TAU), 16, 0, -80);
  for (const lado of [-1, 1]) forma(g, '#6E7FA8', () => g.ellipse(lado * 66, 22, 27, 12, lado * -0.6, 0, TAU), 26, lado * 66, 22);
  // laço
  forma(g, '#E2709B', () => caminho(g, [30, -58, 56, -68, 52, -44]), 14, 46, -56);
  forma(g, '#E2709B', () => caminho(g, [30, -58, 14, -76, 40, -76]), 14, 28, -70);
}

/** Tenente Pião: um pião listrado, de quepe e dragonas. */
function piao(g: G) {
  g.translate(100, 96);
  traco(g, 8, () => {
    g.moveTo(0, 60);
    g.lineTo(0, 92);
  });
  const corpo = () => {
    g.moveTo(-68, -12);
    g.bezierCurveTo(-72, -58, 72, -58, 68, -12);
    g.bezierCurveTo(60, 30, 16, 56, 0, 72);
    g.bezierCurveTo(-16, 56, -60, 30, -68, -12);
  };
  forma(g, '#C9452F', corpo, 72, 0, -4);
  g.save();
  g.beginPath();
  corpo();
  g.clip();
  g.fillStyle = '#F2C230';
  g.fillRect(-80, 16, 160, 13);
  g.fillStyle = '#3F8A84';
  g.fillRect(-80, 34, 160, 13);
  g.restore();
  g.beginPath();
  corpo();
  g.stroke();
  rosto(g, -14, 1, { bravo: true });
  forma(g, '#2F4668', () => g.ellipse(0, -52, 38, 22, 0, Math.PI, TAU), 34, 0, -62);
  forma(g, '#1F2F48', () => g.roundRect(-44, -54, 88, 11, 5), 40, 0, -49);
  estrela(g, 0, -63, 5, 10, 4.5, '#FFD85C', 5);
  for (const lado of [-1, 1]) {
    bola(g, lado * 62, -22, 17, 9, '#FFD85C');
    traco(g, 2.5, () => {
      for (let i = -1; i <= 1; i++) {
        g.moveTo(lado * 62 + i * 8, -16);
        g.lineTo(lado * 62 + i * 9, -6);
      }
    });
  }
  maos(g, '#C9452F', 60, -2, 24, -30);
}

/** Baronesa Arco-Íris: dama larga diante de um arco-íris, de coroa e leque. */
function baronesa(g: G, brava: boolean) {
  g.translate(135, 118);
  g.save();
  ['#E2564B', '#E9933A', '#F2C230', '#5E9C4A', '#4F8AC0', '#7A4FA0'].forEach((cor, i) => {
    g.strokeStyle = cor;
    traco(g, 10, () => g.arc(0, -4, 108 - i * 10, Math.PI, TAU));
  });
  g.restore();
  traco(g, 3, () => {
    g.arc(0, -4, 113, Math.PI, TAU);
  });
  forma(g, brava ? '#8A3A6A' : '#B85A94', () => {
    g.moveTo(-34, 0);
    g.bezierCurveTo(-90, 34, -96, 76, -80, 86);
    g.quadraticCurveTo(-40, 72, 0, 90);
    g.quadraticCurveTo(40, 72, 80, 86);
    g.bezierCurveTo(96, 76, 90, 34, 34, 0);
    g.closePath();
  }, 90, 0, 46);
  for (const [x, y, cor] of [[-46, 56, '#FFD85C'], [0, 66, '#7AE0B8'], [46, 56, '#9FD8FF']] as const) bola(g, x, y, 9, 9, cor);
  bola(g, 0, -16, 48, 46, '#F6D9C0');
  forma(g, '#C9A0E0', () => {
    g.moveTo(-48, -14);
    g.bezierCurveTo(-60, -80, 60, -80, 48, -14);
    g.bezierCurveTo(34, -44, 18, -34, 0, -50);
    g.bezierCurveTo(-18, -34, -34, -44, -48, -14);
  }, 50, 0, -54);
  rosto(g, -18, 0.95, { bravo: brava, bochecha: true });
  forma(g, '#FFD85C', () => caminho(g, [-30, -62, -34, -94, -16, -76, 0, -102, 16, -76, 34, -94, 30, -62]), 34, 0, -76);
  elipse(g, 0, -72, 6, 6, '#E2564B');
  maos(g, '#B85A94', 52, 22, 44, -14, 10);
  // o leque na mão direita
  forma(g, '#FFF0D0', () => {
    g.moveTo(92, 6);
    g.arc(92, 6, 34, -2.4, -0.5);
    g.closePath();
  }, 30, 92, -12);
  traco(g, 2, () => {
    for (let a = -2.1; a < -0.5; a += 0.4) {
      g.moveTo(92, 6);
      g.lineTo(92 + Math.cos(a) * 34, 6 + Math.sin(a) * 34);
    }
  });
  if (brava) for (const x of [-68, 68]) estrela(g, x, -84, 4, 12, 5, '#FFF6E0', x + 80);
}

export function criarArea2(cena: Phaser.Scene) {
  textura(cena, 'elite-prisma', 200, 200, prisma);
  textura(cena, 'elite-bussola', 200, 200, bussola);
  textura(cena, 'elite-foca', 200, 200, foca);
  textura(cena, 'elite-piao', 200, 200, piao);
  textura(cena, 'elite-baronesa', 270, 220, (g) => baronesa(g, false));
  textura(cena, 'elite-baronesa2', 270, 220, (g) => baronesa(g, true));
}
