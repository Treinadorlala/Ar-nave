/** Ícones e objetos dos reforços da tempestade: ficam no jogo inteiro. */
import type * as Phaser from 'phaser';
import { bola, braco, elipse, forma, olho, textura, traco } from '../arte';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

function quadro(cena: Phaser.Scene, nome: string, lado: number, desenhar: (g: G) => void, grossura = 2.5) {
  textura(cena, nome, lado, lado, (g) => {
    g.translate(lado / 2, lado / 2);
    g.lineWidth = grossura;
    desenhar(g);
  });
}

function faisca(g: G, x: number, y: number, e: number) {
  forma(g, '#FFD85C', () => {
    g.moveTo(x + 3 * e, y - 12 * e);
    g.lineTo(x - 7 * e, y + 2 * e);
    g.lineTo(x - 1 * e, y + 2 * e);
    g.lineTo(x - 4 * e, y + 12 * e);
    g.lineTo(x + 7 * e, y - 3 * e);
    g.lineTo(x + 1 * e, y - 3 * e);
    g.closePath();
  }, 11 * e, x, y);
}

/** Uma nuvenzinha de cara contente; com `chuva`, os pingos embaixo. */
function nuvenzinha(g: G, chuva: boolean) {
  for (const [x, y, r] of [[-12, -3, 10], [11, -3, 10], [0, -9, 12]]) bola(g, x, y, r, r, '#E4ECF4');
  elipse(g, 0, 0, 19, 9, '#E4ECF4', false);
  olho(g, -5, -4, 3.5, 4.5);
  olho(g, 6, -4, 3.5, 4.5);
  traco(g, 2, () => g.arc(1, 2, 3.5, 0.15, Math.PI - 0.15));
  if (!chuva) return;
  for (const [x, y] of [[-11, 15], [1, 20], [12, 14]]) elipse(g, x, y, 2.5, 4.5, '#5FC7D8');
}

export function criarPremiosDaTempestade(cena: Phaser.Scene) {
  quadro(cena, 'hab-pararaios', 56, (g) => {
    braco(g, '#8A8FA6', [0, 22, 0, 4, 0, -14], 4);
    bola(g, 0, -17, 5, 5, '#E9B23A');
    forma(g, '#8A5A38', () => g.roundRect(-12, 17, 24, 7, 3), 12, 0, 20);
    faisca(g, -14, -6, 0.75);
    faisca(g, 14, 2, 0.75);
  }, 3);
  quadro(cena, 'hab-calmaria', 56, (g) => {
    traco(g, 3, () => g.arc(0, 0, 23, 0.2, Math.PI * 0.9));
    traco(g, 3, () => g.arc(0, 0, 23, Math.PI + 0.2, TAU - 0.3));
    forma(g, '#DCEFF6', () => {
      g.moveTo(-18, 0);
      g.quadraticCurveTo(0, -17, 18, 0);
      g.quadraticCurveTo(0, 17, -18, 0);
      g.closePath();
    }, 18, 0, 0);
    bola(g, 0, 0, 8, 8, '#5C7FA8');
    elipse(g, 0, 0, 3.5, 3.5, '#2B1D17', false);
  }, 3);
  quadro(cena, 'hab-estimacao', 56, (g) => {
    g.translate(0, -3);
    nuvenzinha(g, true);
  }, 2.5);
  quadro(cena, 'nuvem-estimacao', 52, (g) => nuvenzinha(g, false));
  quadro(cena, 'nuvem-estimacao2', 52, (g) => nuvenzinha(g, true));
  // o para-raios fincado, com o círculo do alcance
  quadro(cena, 'para-raios', 168, (g) => {
    g.save();
    g.strokeStyle = 'rgba(255,216,92,.8)';
    g.setLineDash([9, 8]);
    traco(g, 3, () => g.arc(0, 0, 80, 0, TAU));
    g.restore();
    braco(g, '#8A8FA6', [0, 26, 0, 4, 0, -18], 4);
    bola(g, 0, -22, 7, 7, '#E9B23A');
    forma(g, '#8A5A38', () => g.roundRect(-15, 22, 30, 8, 3), 15, 0, 26);
  });
  quadro(cena, 'olho-calmo', 188, (g) => {
    g.fillStyle = 'rgba(220,239,246,.14)';
    g.beginPath();
    g.arc(0, 0, 90, 0, TAU);
    g.fill();
    g.save();
    g.strokeStyle = 'rgba(255,255,255,.75)';
    for (const r of [90, 66]) traco(g, 3, () => {
      for (let i = 0; i < 4; i++) {
        const a = (i * TAU) / 4 + r / 40;
        g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        g.arc(0, 0, r, a, a + 0.9);
      }
    });
    g.restore();
  });
}
