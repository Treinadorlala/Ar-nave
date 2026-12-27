/** Desenhos dos chefes da Ilha do Correio. */
import type * as Phaser from 'phaser';
import { CORES } from './config';
import { bola, elipse, forma, luva, olho, textura, traco } from './arte';

type G = CanvasRenderingContext2D;

function carranca(g: G, y: number, x: number, largura: number) {
  traco(g, largura, () => {
    g.moveTo(-x, y - 6);
    g.lineTo(-5, y + 4);
    g.moveTo(x, y - 6);
    g.lineTo(5, y + 4);
  });
}

function balao(g: G, bravo: boolean) {
  g.translate(95, 90);
  // cordas e cesto
  traco(g, 3, () => {
    for (const [de, ate] of [[-42, -22], [-14, -8], [14, 8], [42, 22]]) {
      g.moveTo(de, 56);
      g.lineTo(ate, 96);
    }
  });
  forma(g, '#A8744A', () => g.roundRect(-28, 94, 56, 34, 8), 34, 0, 110);
  traco(g, 2, () => {
    for (let x = -18; x <= 18; x += 12) {
      g.moveTo(x, 97);
      g.lineTo(x, 125);
    }
  });
  for (const lado of [-1, 1]) bola(g, lado * 36, 106, 9, 12, '#C9A46A');
  const casco = () => {
    g.moveTo(0, 68);
    g.bezierCurveTo(-42, 56, -82, 26, -78, -14);
    g.bezierCurveTo(-74, -96, 74, -96, 78, -14);
    g.bezierCurveTo(82, 26, 42, 56, 0, 68);
  };
  forma(g, '#F6E7C4', casco, 100, 0, -10);
  g.save();
  g.beginPath();
  casco();
  g.clip();
  for (const x of [-52, 52]) forma(g, bravo ? '#C9452F' : '#B8432F', () => g.ellipse(x, -10, 19, 92, 0, 0, Math.PI * 2), 60, x, -10);
  g.restore();
  olho(g, -18, -22, 14, 19);
  olho(g, 18, -22, 14, 19);
  carranca(g, -48, 36, bravo ? 10 : 7);
  if (bravo) forma(g, '#4A1420', () => g.ellipse(0, 24, 22, 17, 0, 0, Math.PI * 2), 22, 0, 24);
  else {
    traco(g, 4, () => g.arc(0, 36, 16, 3.7, 5.7));
    forma(g, '#5A3A2E', () => {
      g.moveTo(0, 8);
      g.quadraticCurveTo(-22, -2, -30, 14);
      g.quadraticCurveTo(-14, 10, 0, 15);
      g.quadraticCurveTo(14, 10, 30, 14);
      g.quadraticCurveTo(22, -2, 0, 8);
    }, 26, 0, 8);
  }
  for (const lado of [-1, 1]) luva(g, lado * 80, 34, 13, lado);
}

function rainha(g: G, bate: boolean) {
  g.translate(105, 96);
  // asas
  for (const lado of [-1, 1]) {
    g.save();
    g.scale(lado, 1);
    g.rotate(bate ? 0.28 : -0.2);
    forma(g, '#4A3566', () => {
      g.moveTo(28, -8);
      g.quadraticCurveTo(62, -52, 100, -34);
      g.quadraticCurveTo(84, -24, 94, -8);
      g.quadraticCurveTo(72, -10, 78, 12);
      g.quadraticCurveTo(56, 2, 54, 26);
      g.quadraticCurveTo(38, 12, 28, 20);
      g.closePath();
    }, 56, 62, -10);
    g.restore();
  }
  for (const x of [-18, 0, 18]) forma(g, '#4A3566', () => g.ellipse(x, 56, 9, 26, -x / 40, 0, Math.PI * 2), 24, x, 56);
  bola(g, 0, 4, 48, 54, '#4A3566');
  bola(g, 0, 26, 26, 24, '#8A6FA8');
  // coroa
  forma(g, '#FFD85C', () => {
    g.moveTo(-28, -44);
    g.lineTo(-34, -78);
    g.lineTo(-13, -62);
    g.lineTo(0, -86);
    g.lineTo(13, -62);
    g.lineTo(34, -78);
    g.lineTo(28, -44);
    g.quadraticCurveTo(0, -56, -28, -44);
  }, 36, 0, -62);
  elipse(g, 0, -58, 5, 6, '#C9452F');
  olho(g, -17, -18, 13, 17);
  olho(g, 17, -18, 13, 17);
  carranca(g, -38, 32, 8);
  forma(g, '#E9A63A', () => {
    g.moveTo(-16, -2);
    g.quadraticCurveTo(0, -8, 16, -2);
    g.quadraticCurveTo(8, 22, 0, 34);
    g.quadraticCurveTo(-8, 22, -16, -2);
  }, 24, 0, 8);
  // uma carta roubada presa no bico
  g.save();
  g.translate(8, 16);
  g.rotate(0.35);
  forma(g, '#FFFDF4', () => g.rect(-12, -8, 28, 19), 16, 2, 2);
  traco(g, 2, () => {
    g.moveTo(-12, -8);
    g.lineTo(2, 3);
    g.lineTo(16, -8);
  });
  g.restore();
}

function baleia(g: G, brava: boolean) {
  g.translate(105, 90);
  // cauda
  forma(g, '#3F5F88', () => {
    g.moveTo(56, 8);
    g.quadraticCurveTo(82, -8, 76, -40);
    g.quadraticCurveTo(90, -30, 102, -46);
    g.quadraticCurveTo(108, -8, 78, 2);
    g.quadraticCurveTo(84, 22, 58, 32);
    g.closePath();
  }, 40, 84, -20);
  // esguicho
  g.save();
  g.strokeStyle = '#DFF4F8';
  traco(g, 6, () => {
    for (const d of [-22, 0, 22]) {
      g.moveTo(-8, -52);
      g.quadraticCurveTo(-8 + d * 0.5, -88, -8 + d * 1.4, -70);
    }
  });
  g.restore();
  bola(g, -8, 6, 80, 58, '#4C719C');
  g.save();
  g.beginPath();
  g.ellipse(-8, 6, 78, 56, 0, 0, Math.PI * 2);
  g.clip();
  forma(g, '#DCEBEE', () => g.ellipse(-8, 56, 74, 34, 0, 0, Math.PI * 2), 70, -8, 48);
  traco(g, 2, () => {
    for (let x = -52; x <= 36; x += 17) {
      g.moveTo(x, 36);
      g.lineTo(x + 3, 62);
    }
  });
  g.restore();
  olho(g, -40, -8, 13, 17);
  olho(g, 2, -8, 13, 17);
  traco(g, brava ? 9 : 7, () => {
    g.moveTo(-58, -36);
    g.lineTo(-28, brava ? -20 : -27);
    g.moveTo(22, -36);
    g.lineTo(-10, brava ? -20 : -27);
  });
  if (brava) {
    forma(g, '#4A1420', () => g.ellipse(-19, 26, 30, 17, 0, 0, Math.PI * 2), 30, -19, 26);
    for (const x of [-38, -22, -6]) forma(g, '#FFFDF4', () => g.rect(x, 10, 12, 9), 9, x + 6, 14);
  } else traco(g, 4, () => g.arc(-19, 38, 20, 3.8, 5.6));
  // quepe de capitão
  forma(g, '#FFFDF4', () => g.ellipse(-20, -54, 34, 16, -0.12, Math.PI, Math.PI * 2), 30, -20, -60);
  forma(g, '#2F4668', () => g.roundRect(-56, -55, 72, 12, 5), 36, -20, -49);
  elipse(g, -20, -60, 6, 6, '#FFD85C');
  luva(g, -82, 40, 14, -1);
  luva(g, 56, 46, 14, 1);
}

export function criarChefesDoCorreio(cena: Phaser.Scene) {
  textura(cena, 'balao', 190, 224, (g) => balao(g, false));
  textura(cena, 'balao-bravo', 190, 224, (g) => balao(g, true));
  textura(cena, 'rainha', 210, 190, (g) => rainha(g, false));
  textura(cena, 'rainha-2', 210, 190, (g) => rainha(g, true));
  textura(cena, 'baleia', 214, 170, (g) => baleia(g, false));
  textura(cena, 'baleia-brava', 214, 170, (g) => baleia(g, true));
  textura(cena, 'pena', 14, 28, (g) => {
    g.lineWidth = 2.5;
    forma(g, CORES.perigo, () => {
      g.moveTo(7, 2);
      g.bezierCurveTo(16, 9, 12, 21, 7, 26);
      g.bezierCurveTo(2, 21, -2, 9, 7, 2);
    }, 11, 7, 12);
    traco(g, 1.5, () => {
      g.moveTo(7, 5);
      g.lineTo(7, 25);
    });
  });
  textura(cena, 'bolha', 24, 24, (g) => {
    g.lineWidth = 2.5;
    elipse(g, 12, 12, 9.5, 9.5, CORES.perigo);
    elipse(g, 9, 9, 3.5, 3.5, '#FFE3EE', false);
  });
}
