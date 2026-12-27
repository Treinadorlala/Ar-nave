/** Desenhos da Ilha da Caixa Postal: selo voador, carimbo, cartas bravas e a Dona Gaveta. */
import type * as Phaser from 'phaser';
import { CORES } from './config';
import { bola, elipse, forma, luva, olho, textura, traco } from './arte';

type G = CanvasRenderingContext2D;

function sobrancelhas(g: G, y: number, x: number, largura: number) {
  traco(g, largura, () => {
    g.moveTo(-x, y - 4);
    g.lineTo(-3, y + 3);
    g.moveTo(x, y - 4);
    g.lineTo(3, y + 3);
  });
}

function gaveta(g: G, brava: boolean) {
  g.translate(100, 112);
  // poste e pés
  forma(g, '#6B4A3A', () => g.rect(-13, 58, 26, 42), 30, 0, 80);
  for (const lado of [-1, 1]) bola(g, lado * 22, 104, 20, 9, '#5A3A2E');
  forma(g, brava ? '#C9452F' : '#B8432F', () => {
    g.moveTo(-74, 62);
    g.lineTo(-74, -30);
    g.bezierCurveTo(-72, -104, 72, -104, 74, -30);
    g.lineTo(74, 62);
    g.closePath();
  }, 100, 0, -10);
  // bandeirinha
  forma(g, '#6B7280', () => g.rect(70, -52, 7, 56), 20, 73, -24);
  forma(g, '#FFD85C', () => g.rect(75, brava ? -84 : -56, 20, 24), 18, 85, -50);
  olho(g, -23, -42, 15, 20);
  olho(g, 23, -42, 15, 20);
  sobrancelhas(g, -68, 42, brava ? 11 : 8);
  // óculos de balcão
  traco(g, 3, () => {
    g.arc(-23, -40, 23, 0, Math.PI * 2);
    g.moveTo(46, -40);
    g.arc(23, -40, 23, 0, Math.PI * 2);
  });
  // fenda das cartas, que é a boca
  forma(g, '#4A1420', () => g.roundRect(-48, 2, 96, brava ? 34 : 15, brava ? 14 : 7), 60, 0, 12);
  if (brava) {
    for (const x of [-32, -10, 12]) forma(g, '#FFFDF4', () => g.rect(x, 2, 20, 13), 14, x + 10, 8);
  } else {
    forma(g, '#FFFDF4', () => g.rect(-20, 8, 40, 18), 20, 0, 16);
    traco(g, 2, () => {
      g.moveTo(-20, 8);
      g.lineTo(0, 19);
      g.lineTo(20, 8);
    });
  }
  forma(g, '#E6D3AE', () => g.roundRect(-30, 42, 60, 13, 4), 30, 0, 48);
  luva(g, -82, 30, 15, -1);
  luva(g, 82, 30, 15, 1);
}

export function criarInimigosDaCaixa(cena: Phaser.Scene) {
  for (const bate of [0, 1])
    textura(cena, bate ? 'selo2' : 'selo', 76, 68, (g) => {
      g.translate(38, 34);
      g.lineWidth = 3;
      for (const lado of [-1, 1]) {
        g.save();
        g.translate(lado * 22, -4);
        g.rotate(lado * (bate ? 0.55 : -0.25));
        elipse(g, lado * 6, 0, 11, 7, '#FFF6E0');
        g.restore();
      }
      // borda picotada
      for (let i = -18; i <= 18; i += 9) {
        for (const y of [-25, 25]) elipse(g, i, y, 4, 4, '#FFFDF4');
        for (const x of [-20, 20]) elipse(g, x, i * 1.3, 4, 4, '#FFFDF4');
      }
      forma(g, '#FFFDF4', () => g.rect(-20, -25, 40, 50), 30, 0, 0);
      forma(g, '#3F8A84', () => g.rect(-15, -20, 30, 40), 26, 0, 0);
      olho(g, -6, -5, 5.5, 8);
      olho(g, 6, -5, 5.5, 8);
      sobrancelhas(g, -15, 13, 3.5);
      traco(g, 3, () => {
        g.moveTo(-7, 12);
        g.quadraticCurveTo(0, 6, 7, 12);
      });
    });
  textura(cena, 'carimbao', 68, 78, (g) => {
    g.translate(34, 40);
    g.lineWidth = 3;
    bola(g, 0, -27, 12, 10, '#8A5A3E');
    forma(g, '#8A5A3E', () => g.rect(-7, -20, 14, 16), 12, 0, -12);
    forma(g, '#B8432F', () => g.roundRect(-27, -8, 54, 34, 9), 34, 0, 8);
    forma(g, '#2F4668', () => g.rect(-30, 26, 60, 9), 30, 0, 30);
    olho(g, -10, 7, 7, 10);
    olho(g, 10, 7, 7, 10);
    sobrancelhas(g, -4, 20, 4);
  });
  // tiros desta ilha: rosa com contorno escuro, como os outros
  textura(cena, 'envelope', 26, 20, (g) => {
    g.lineWidth = 2.5;
    forma(g, CORES.perigo, () => g.roundRect(2, 2, 22, 16, 3), 14, 13, 10);
    traco(g, 2, () => {
      g.moveTo(3, 3);
      g.lineTo(13, 11);
      g.lineTo(23, 3);
    });
  });
  textura(cena, 'cola', 18, 24, (g) => {
    g.lineWidth = 2.5;
    forma(g, CORES.perigo, () => {
      g.moveTo(9, 2);
      g.bezierCurveTo(13, 9, 16, 12, 16, 16);
      g.bezierCurveTo(16, 25, 2, 25, 2, 16);
      g.bezierCurveTo(2, 12, 5, 9, 9, 2);
    }, 10, 9, 16);
    elipse(g, 6.5, 16, 2, 3, '#FFE3EE', false);
  });
  textura(cena, 'gaveta', 200, 230, (g) => gaveta(g, false));
  textura(cena, 'gaveta-brava', 200, 230, (g) => gaveta(g, true));
}
