/** Retratos dos pilotos, ícones dos equipamentos e os da barra do menu. */
import type * as Phaser from 'phaser';
import { CORES } from './config';
import { bola, elipse, forma, olho, textura, traco } from './arte';

type G = CanvasRenderingContext2D;

const TAU = Math.PI * 2;

function icone(cena: Phaser.Scene, nome: string, desenhar: (g: G) => void) {
  textura(cena, nome, 48, 48, (g) => {
    g.lineWidth = 2.5;
    g.translate(24, 24);
    desenhar(g);
  });
}

function caminho(g: G, pontos: number[]) {
  g.moveTo(pontos[0], pontos[1]);
  for (let i = 2; i < pontos.length; i += 2) g.lineTo(pontos[i], pontos[i + 1]);
  g.closePath();
}

/** Cabeça de bicho com quepe de carteiro. */
function cabeca(g: G, cor: string, extra: () => void) {
  bola(g, 0, 4, 17, 17, cor);
  olho(g, -6, 0, 5, 7);
  olho(g, 6, 0, 5, 7);
  extra();
  forma(g, '#2F4668', () => g.ellipse(0, -11, 15, 9, 0, Math.PI, TAU), 14, 0, -14);
  forma(g, '#1F2F48', () => g.roundRect(-17, -12, 34, 5, 2), 16, 0, -10);
  elipse(g, 0, -15, 2.5, 2.5, '#FFD85C', false);
}

const bico = (g: G, cor: string, largura = 7) => forma(g, cor, () => caminho(g, [-largura, 9, largura, 9, 0, 19]), 8, 0, 12);

export function criarEquipe(cena: Phaser.Scene) {
  icone(cena, 'piloto-nenhum', (g) => traco(g, 3, () => g.arc(0, 0, 14, 0, TAU)));
  icone(cena, 'piloto-pardal', (g) => cabeca(g, '#A8744A', () => bico(g, '#F2B93B', 5)));
  icone(cena, 'piloto-gansa', (g) => cabeca(g, '#F6F1E4', () => bico(g, '#EE8A2E', 10)));
  icone(cena, 'piloto-rato', (g) => {
    for (const x of [-16, 16]) bola(g, x, -8, 9, 9, '#9AA0AC');
    cabeca(g, '#B7BDC9', () => {
      elipse(g, 0, 11, 3, 3, '#E8447A');
      traco(g, 1.5, () => {
        for (const l of [-1, 1]) for (const dy of [10, 15]) {
          g.moveTo(l * 5, 12);
          g.lineTo(l * 20, dy);
        }
      });
    });
  });
  icone(cena, 'piloto-coruja', (g) => {
    cabeca(g, '#8A6A55', () => {
      bico(g, '#F2B93B', 4);
      traco(g, 2, () => {
        for (const x of [-6, 6]) g.ellipse(x, 0, 7, 8, 0, 0, TAU);
      });
    });
  });
  icone(cena, 'item-nenhum', (g) => traco(g, 3, () => {
    g.moveTo(-10, 0);
    g.lineTo(10, 0);
  }));
  icone(cena, 'item-helice', (g) => {
    for (const giro of [0, Math.PI]) {
      g.save();
      g.rotate(giro - 0.5);
      forma(g, '#D08A4A', () => g.ellipse(0, -11, 7, 13, 0, 0, TAU), 12, 0, -11);
      g.restore();
    }
    bola(g, 0, 0, 5, 5, '#8A5A38');
  });
  icone(cena, 'item-tinta', (g) => {
    forma(g, '#4E8F87', () => g.roundRect(-13, -6, 26, 23, 6), 16, 0, 5);
    forma(g, '#C9A46A', () => g.rect(-7, -15, 14, 9), 8, 0, -10);
    forma(g, CORES.creme, () => g.rect(-9, 1, 18, 9), 10, 0, 5);
  });
  icone(cena, 'item-colete', (g) => {
    forma(g, '#C9A46A', () => caminho(g, [-9, -18, 0, -6, 9, -18, 18, -10, 13, -2, 13, 18, -13, 18, -13, -2, -18, -10]), 20, 0, 0);
    traco(g, 2, () => {
      g.moveTo(0, -6);
      g.lineTo(0, 18);
    });
  });
  icone(cena, 'item-lata', (g) => {
    forma(g, '#B8432F', () => g.roundRect(-13, -11, 26, 29, 5), 18, 0, 3);
    forma(g, '#C9CFD8', () => g.rect(-5, -18, 10, 7), 6, 0, -14);
    forma(g, '#FFD85C', () => caminho(g, [3, -5, -7, 6, 0, 6, -3, 14, 8, 2, 1, 2]), 10, 0, 4);
  });
  icone(cena, 'item-parachoque', (g) => {
    forma(g, '#C9A46A', () => g.roundRect(-20, -4, 40, 18, 9), 22, 0, 4);
    for (const [x, y] of [[-12, 2], [-3, 8], [6, 1], [13, 7]]) elipse(g, x, y, 2, 1.6, '#8A5A38', false);
    for (const x of [-11, 11]) forma(g, '#B8432F', () => g.rect(x - 3, -12, 6, 9), 6, x, -8);
  });
  icone(cena, 'item-galochas', (g) => {
    for (const [x, cor] of [[-9, '#2F7F79'], [7, '#3F9A92']] as const) {
      forma(g, cor, () => caminho(g, [x - 7, -16, x + 5, -16, x + 5, 4, x + 13, 9, x + 13, 16, x - 7, 16]), 18, x, 0);
      forma(g, '#FFD85C', () => g.rect(x - 8, -18, 14, 6), 8, x - 1, -15);
    }
  });
  // especiais
  const disco = (g: G, cor: string) => bola(g, 0, 0, 20, 20, cor);
  icone(cena, 'item-lanterna', (g) => {
    traco(g, 3, () => g.arc(0, -13, 7, Math.PI, TAU));
    forma(g, '#3A3544', () => g.roundRect(-11, -13, 22, 6, 2), 12, 0, -10);
    elipse(g, 0, 3, 17, 15, 'rgba(255,216,92,.35)', false);
    bola(g, 0, 3, 9, 11, '#FFD85C');
    traco(g, 2, () => {
      g.moveTo(0, -7);
      g.lineTo(0, 13);
    });
    forma(g, '#3A3544', () => g.roundRect(-11, 13, 22, 6, 2), 12, 0, 16);
  });
  icone(cena, 'especial-torpedo', (g) => {
    for (const [x, y, e] of [[-13, 5, 0.65], [13, 5, 0.65], [0, -1, 1]]) {
      forma(g, '#C9452F', () => caminho(g, [x - 8 * e, y + 17 * e, x, y + 5 * e, x + 8 * e, y + 17 * e]), 9, x, y + 12 * e);
      bola(g, x, y, 6 * e, 17 * e, '#5E7A8A');
      elipse(g, x, y - 2 * e, 5 * e, 2.5 * e, '#FFD85C', false);
    }
  });
  icone(cena, 'especial-carimbaco', (g) => {
    disco(g, '#FFD85C');
    forma(g, '#B8432F', () => caminho(g, [0, -15, 4, -5, 14, -5, 6, 2, 9, 13, 0, 7, -9, 13, -6, 2, -14, -5, -4, -5]), 14, 0, 0);
  });
  icone(cena, 'especial-guarda', (g) => {
    disco(g, '#BFE4E0');
    traco(g, 3, () => {
      g.moveTo(0, -2);
      g.lineTo(0, 11);
      g.quadraticCurveTo(0, 16, -6, 13);
    });
    forma(g, '#2F7F79', () => {
      g.arc(0, 0, 15, Math.PI, TAU);
      g.closePath();
    }, 14, 0, -8);
  });
  icone(cena, 'especial-curativo', (g) => {
    disco(g, '#D9F2C8');
    forma(g, '#B8432F', () => caminho(g, [-5, -13, 5, -13, 5, -5, 13, -5, 13, 5, 5, 5, 5, 13, -5, 13, -5, 5, -13, 5, -13, -5, -5, -5]), 14, 0, 0);
  });
  icone(cena, 'especial-trovao', (g) => {
    disco(g, '#4E5A86');
    forma(g, '#FFD85C', () => caminho(g, [5, -17, -10, 3, -1, 3, -5, 17, 11, -5, 2, -5]), 14, 0, 0);
  });
  icone(cena, 'especial-rajada', (g) => {
    disco(g, '#F6C7A1');
    for (const [x, y] of [[-9, 2], [0, -6], [9, 2]]) forma(g, '#B8432F', () => g.ellipse(x, y, 3.5, 9, 0, 0, TAU), 8, x, y);
  });
  icone(cena, 'especial-revoada', (g) => {
    disco(g, '#9FC9E8');
    for (const [x, y] of [[-7, 4], [7, 6], [1, -9]]) forma(g, CORES.creme, () => caminho(g, [x, y - 8, x + 7, y + 6, x, y + 2, x - 7, y + 6]), 8, x, y);
  });
  icone(cena, 'especial-relogio', (g) => {
    disco(g, '#8A5A38');
    elipse(g, 0, 0, 14, 14, CORES.creme);
    traco(g, 3, () => {
      g.moveTo(0, -10);
      g.lineTo(0, 0);
      g.lineTo(8, 4);
    });
  });
  icone(cena, 'especial-mala', (g) => {
    disco(g, '#E9DCC0');
    forma(g, '#C9A46A', () => g.roundRect(-14, -8, 28, 19, 3), 14, 0, 2);
    traco(g, 2, () => {
      g.moveTo(-14, -8);
      g.lineTo(0, 3);
      g.lineTo(14, -8);
    });
  });
  // abas do menu
  icone(cena, 'aba-hangar', (g) => {
    forma(g, '#C9A46A', () => {
      g.moveTo(-20, 17);
      g.lineTo(-20, 0);
      g.quadraticCurveTo(0, -28, 20, 0);
      g.lineTo(20, 17);
      g.closePath();
    }, 22, 0, 0);
    forma(g, '#5A3A2E', () => g.roundRect(-11, 0, 22, 17, 3), 12, 0, 8);
  });
  icone(cena, 'aba-arquivo', (g) => {
    for (const [x, cor, h] of [[-16, '#B8432F', 32], [-5, '#4E8F87', 36], [6, '#E9A63A', 28]] as const)
      forma(g, cor, () => g.roundRect(x, 18 - h, 10, h, 2), 18, x + 5, 0);
  });
}
