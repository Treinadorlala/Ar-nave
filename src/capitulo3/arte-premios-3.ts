/** Ícones e objetos dos reforços da serra, a Muralha de gelo e a bolinha de fogo da Tapioca: ficam no jogo inteiro. */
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

function chama(g: G, x: number, y: number, e: number) {
  forma(g, '#E2702F', () => {
    g.moveTo(x, y - 14 * e);
    g.bezierCurveTo(x + 4 * e, y - 6 * e, x + 12 * e, y - 4 * e, x + 9 * e, y + 6 * e);
    g.bezierCurveTo(x + 7 * e, y + 13 * e, x - 7 * e, y + 13 * e, x - 9 * e, y + 6 * e);
    g.bezierCurveTo(x - 12 * e, y - 3 * e, x - 3 * e, y - 2 * e, x, y - 14 * e);
  }, 13 * e, x, y);
  elipse(g, x, y + 5 * e, 4.5 * e, 5.5 * e, '#FFD85C', false);
}

/** Um bloco de gelo com brilho. */
function bloco(g: G, x: number, y: number, w: number, h: number) {
  forma(g, '#BFE4F4', () => g.roundRect(x, y, w, h, 5), Math.max(w, h) / 2, x + w / 2, y + h / 2);
  g.save();
  g.strokeStyle = 'rgba(255,255,255,.95)';
  traco(g, 2, () => {
    g.moveTo(x + 5, y + h * 0.55);
    g.lineTo(x + 5, y + 5);
    g.lineTo(x + w * 0.5, y + 5);
  });
  g.restore();
}

export function criarPremiosDaSerra(cena: Phaser.Scene) {
  quadro(cena, 'hab-fogo', 56, (g) => {
    g.rotate(0.5);
    chama(g, 0, 8, 1.2);
    bola(g, 0, -8, 11, 11, '#FFD85C');
    elipse(g, 0, -8, 5, 5, '#FFF6E0', false);
  }, 3);
  quadro(cena, 'hab-brasas', 56, (g) => {
    for (const [x, y, e] of [[-11, 4, 0.8], [11, 4, 0.8], [0, -6, 1]]) chama(g, x, y, e);
  }, 3);
  quadro(cena, 'hab-fogareiro', 56, (g) => {
    chama(g, 0, -7, 0.9);
    forma(g, '#6A6E86', () => g.roundRect(-16, 6, 32, 13, 4), 16, 0, 12);
    traco(g, 3, () => {
      for (const x of [-11, 11]) {
        g.moveTo(x, 19);
        g.lineTo(x * 1.2, 24);
      }
    });
  }, 3);
  quadro(cena, 'especial-muralha', 48, (g) => {
    elipse(g, 0, 0, 20, 20, '#2F4668');
    bloco(g, -15, -2, 14, 12);
    bloco(g, 1, -2, 14, 12);
    bloco(g, -8, -14, 16, 12);
  });
  quadro(cena, 'bola-fogo', 28, (g) => {
    bola(g, 0, 0, 10, 10, '#F08A2E');
    elipse(g, -1, -1, 5, 5, '#FFD85C', false);
    elipse(g, -2.5, -2.5, 2, 2, '#FFF6E0', false);
  });
  quadro(cena, 'brasa-solta', 22, (g) => {
    bola(g, 0, 0, 6.5, 7, '#E2702F');
    elipse(g, 0, 1, 3, 3.5, '#FFD85C', false);
  });
  // o calor em volta do avião
  textura(cena, 'calor', 160, 160, (g) => {
    const luz = g.createRadialGradient(80, 80, 30, 80, 80, 76);
    luz.addColorStop(0, 'rgba(255,180,80,0)');
    luz.addColorStop(0.75, 'rgba(255,160,60,.28)');
    luz.addColorStop(1, 'rgba(255,140,40,0)');
    g.fillStyle = luz;
    g.fillRect(0, 0, 160, 160);
    g.strokeStyle = 'rgba(240,138,46,.85)';
    g.setLineDash([6, 12]);
    traco(g, 3, () => g.arc(80, 80, 70, 0, TAU));
  });
  textura(cena, 'muralha', 166, 44, (g) => {
    g.lineWidth = 3;
    for (let i = 0; i < 5; i++) bloco(g, 4 + i * 32, 9 + (i % 2) * 3, 30, 26);
  });
  // bolinha da Tapioca com recheio de fogo
  quadro(cena, 'recheio-3', 18, (g) => {
    bola(g, 0, 0, 5.5, 6.5, '#FFF9EA');
    elipse(g, 0, 1, 2.8, 3.2, '#F08A2E', false);
  });
}
