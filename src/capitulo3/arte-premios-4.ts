/** Ícones e objetos dos reforços do deserto e a bolinha d'água da Tapioca: ficam no jogo inteiro. */
import type * as Phaser from 'phaser';
import { bola, elipse, forma, textura, traco } from '../arte';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

function quadro(cena: Phaser.Scene, nome: string, lado: number, desenhar: (g: G) => void, grossura = 2.5) {
  textura(cena, nome, lado, lado, (g) => {
    g.translate(lado / 2, lado / 2);
    g.lineWidth = grossura;
    desenhar(g);
  });
}

function gota(g: G, x: number, y: number, e: number) {
  forma(g, '#5FC7D8', () => {
    g.moveTo(x, y - 12 * e);
    g.bezierCurveTo(x + 11 * e, y + 1 * e, x + 9 * e, y + 11 * e, x, y + 11 * e);
    g.bezierCurveTo(x - 9 * e, y + 11 * e, x - 11 * e, y + 1 * e, x, y - 12 * e);
  }, 11 * e, x, y + 2);
  elipse(g, x - 3 * e, y + 3 * e, 2.2 * e, 3.2 * e, '#E8FAFF', false);
}

function espinho(g: G, angulo: number, de: number, ate: number, largura: number) {
  g.save();
  g.rotate(angulo);
  forma(g, '#B8D48A', () => {
    g.moveTo(-largura, -de);
    g.lineTo(0, -ate);
    g.lineTo(largura, -de);
    g.closePath();
  }, ate - de, 0, -de);
  g.restore();
}

/** A bola de feno: um novelo de palha. */
function feno(g: G, r: number) {
  bola(g, 0, 0, r, r, '#D9B45E');
  g.save();
  g.strokeStyle = '#8A6A2A';
  traco(g, 2, () => {
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7;
      g.moveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9);
      g.quadraticCurveTo(Math.cos(a + 1.6) * r * 0.4, Math.sin(a + 1.6) * r * 0.4, Math.cos(a + 3) * r * 0.95, Math.sin(a + 3) * r * 0.95);
    }
  });
  g.restore();
}

export function criarPremiosDoDeserto(cena: Phaser.Scene) {
  quadro(cena, 'hab-cantil', 56, (g) => {
    forma(g, '#8A6A45', () => g.roundRect(-6, -23, 12, 9, 3), 7, 0, -19);
    bola(g, 0, 2, 17, 18, '#B9874E');
    elipse(g, 0, 3, 8, 9, '#D9B45E');
    gota(g, 14, -14, 0.7);
  }, 3);
  quadro(cena, 'hab-espinhos', 56, (g) => {
    for (let i = 0; i < 8; i++) espinho(g, (i * TAU) / 8, 11, 23, 5);
    bola(g, 0, 0, 12, 12, '#6E9C56');
  }, 3);
  quadro(cena, 'hab-feno', 56, (g) => {
    feno(g, 18);
    traco(g, 3, () => {
      for (const y of [-6, 6, 16]) {
        g.moveTo(-25, y);
        g.lineTo(-20, y);
      }
    });
  }, 3);
  // o jato d'água do cantil: sobe na frente do avião
  textura(cena, 'jato-agua', 36, 230, (g) => {
    g.lineWidth = 2.5;
    forma(g, '#5FC7D8', () => {
      g.moveTo(11, 226);
      for (let y = 210; y >= 22; y -= 24) g.quadraticCurveTo(y % 48 < 24 ? 2 : 9, y + 8, 10, y - 6);
      g.quadraticCurveTo(18, -4, 26, 16);
      for (let y = 38; y <= 210; y += 24) g.quadraticCurveTo(y % 48 < 24 ? 34 : 27, y - 8, 26, y + 6);
      g.closePath();
    }, 14, 18, 110);
    g.save();
    g.strokeStyle = '#E8FAFF';
    traco(g, 3, () => {
      for (let y = 30; y < 200; y += 44) {
        g.moveTo(15, y);
        g.lineTo(15, y + 22);
      }
    });
    g.restore();
  });
  quadro(cena, 'espinho-reforco', 24, (g) => {
    forma(g, '#B8D48A', () => {
      g.moveTo(0, -10);
      g.lineTo(5, 8);
      g.lineTo(0, 5);
      g.lineTo(-5, 8);
      g.closePath();
    }, 8, 0, 0);
  }, 2);
  quadro(cena, 'bola-feno', 56, (g) => feno(g, 22), 3);
  // bolinha da Tapioca com recheio de água
  quadro(cena, 'recheio-4', 18, (g) => {
    bola(g, 0, 0, 5.5, 6.5, '#FFF9EA');
    elipse(g, 0, 1, 2.8, 3.2, '#3FA8C4', false);
  });
}
