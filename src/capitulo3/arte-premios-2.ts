/** Ícones e objetos dos reforços da mata e as bolinhas recheadas da Tapioca: ficam no jogo inteiro. */
import type * as Phaser from 'phaser';
import { bola, elipse, forma, olho, textura, traco } from '../arte';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

function quadro(cena: Phaser.Scene, nome: string, lado: number, desenhar: (g: G) => void, grossura = 2.5) {
  textura(cena, nome, lado, lado, (g) => {
    g.translate(lado / 2, lado / 2);
    g.lineWidth = grossura;
    desenhar(g);
  });
}

function folha(g: G, x: number, y: number, giro: number, tam: number, cor = '#6FAE4A') {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  forma(g, cor, () => {
    g.moveTo(0, -tam);
    g.quadraticCurveTo(tam * 0.95, -tam * 0.1, 0, tam);
    g.quadraticCurveTo(-tam * 0.95, -tam * 0.1, 0, -tam);
  }, tam, 0, 0);
  traco(g, 1.4, () => {
    g.moveTo(0, -tam * 0.6);
    g.lineTo(0, tam * 0.9);
  });
  g.restore();
}

function pinha(g: G, e: number) {
  forma(g, '#A86C38', () => g.ellipse(0, 1 * e, 8 * e, 11 * e, 0, 0, TAU), 11 * e, 0, 0);
  traco(g, 1.6, () => {
    for (const y of [-4, 2, 8]) {
      g.moveTo(-6 * e, (y - 2) * e);
      g.quadraticCurveTo(-3 * e, (y + 3) * e, 0, (y - 2) * e);
      g.quadraticCurveTo(3 * e, (y + 3) * e, 6 * e, (y - 2) * e);
    }
  });
  folha(g, 0, -12 * e, 1.3, 5 * e);
}

/** Um rolo de cipó em roda. */
function cipo(g: G, r: number) {
  for (const [largura, cor] of [[9, '#2B1D17'], [5, '#4E8A3E']] as const) {
    g.strokeStyle = cor;
    traco(g, largura, () => {
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * TAU;
        const d = r * (1 + Math.sin(a * 6) * 0.12);
        if (!i) g.moveTo(Math.cos(a) * d, Math.sin(a) * d);
        else g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
    });
  }
  g.strokeStyle = '#2B1D17';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    folha(g, Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, a + 1.1, r * 0.17);
  }
}

export function criarPremiosDaMata(cena: Phaser.Scene) {
  quadro(cena, 'hab-trepadeira', 56, (g) => {
    cipo(g, 15);
    bola(g, 0, 0, 7, 8, '#C9904A');
    olho(g, -2.5, -1, 2.2, 3);
    olho(g, 2.5, -1, 2.2, 3);
  }, 3);
  quadro(cena, 'hab-pinhas', 56, (g) => {
    for (const [x, y, e] of [[-9, -7, 0.9], [10, -2, 0.8], [-2, 11, 1]]) {
      g.save();
      g.translate(x, y);
      pinha(g, e);
      g.restore();
    }
  }, 3);
  quadro(cena, 'hab-folhas', 56, (g) => {
    folha(g, -13, 3, -0.6, 13, '#4E9A4A');
    folha(g, 13, 3, 0.6, 13, '#4E9A4A');
    folha(g, 0, -2, 0, 18);
  }, 3);
  quadro(cena, 'trepadeira', 140, (g) => cipo(g, 56), 3);
  quadro(cena, 'pinha-reforco', 30, (g) => pinha(g, 1));
  quadro(cena, 'folha-guarda', 34, (g) => folha(g, 0, 0, 0, 14));
  // bolinhas da Tapioca: 0 simples, 1 com recheio de brisa, 2 de semente (atravessa um)
  for (const [n, miolo] of [[0, '#FFF9EA'], [1, '#9FD8FF'], [2, '#7FBF55']] as const)
    quadro(cena, `recheio-${n}`, 18, (g) => {
      bola(g, 0, 0, 5.5, 6.5, '#FFF9EA');
      elipse(g, 0, 1, 2.8, 3.2, miolo, false);
    }, 2.5);
}
