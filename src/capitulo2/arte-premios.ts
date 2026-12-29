/**
 * Desenhos do que o capítulo 2 libera: ícones dos reforços, especiais, equipamentos e pilotos,
 * e os objetos que voam. Ficam no jogo inteiro, porque o que se ganha vale nos dois capítulos.
 */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { bola, braco, elipse, estrela, forma, olho, textura, traco } from '../arte';
import { caminho } from '../arte-elites';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

function quadro(cena: Phaser.Scene, nome: string, lado: number, desenhar: (g: G) => void, grossura = 2.5) {
  textura(cena, nome, lado, lado, (g) => {
    g.translate(lado / 2, lado / 2);
    g.lineWidth = grossura;
    desenhar(g);
  });
}

/** Cor por cima de um traço escuro. */
function fio(g: G, cor: string, grossura: number, desenhar: () => void) {
  for (const [largura, tom] of [[grossura + 4, CORES.tinta], [grossura, cor]] as const) {
    g.strokeStyle = tom;
    traco(g, largura, desenhar);
  }
  g.strokeStyle = CORES.tinta;
}

const bolhaDeSabao = (g: G, r: number) => {
  elipse(g, 0, 0, r, r, 'rgba(190,232,255,.55)');
  elipse(g, -r * 0.4, -r * 0.4, r * 0.22, r * 0.32, 'rgba(255,255,255,.95)', false);
  elipse(g, r * 0.35, r * 0.4, r * 0.14, r * 0.14, 'rgba(240,138,176,.8)', false);
};

const torpedinho = (g: G) => {
  for (const lado of [-1, 1]) forma(g, '#C9452F', () => caminho(g, [lado * 4, 5, lado * 9, 15, lado * 2, 12]), 8, lado * 6, 10);
  bola(g, 0, 0, 6, 14, '#5E7A8A');
  forma(g, '#FFD85C', () => g.rect(-6, -4, 12, 4), 6, 0, -2);
};

const soldadinho = (g: G) => {
  forma(g, '#3A3544', () => g.rect(-8, 14, 6, 10), 6, -5, 19);
  forma(g, '#3A3544', () => g.rect(2, 14, 6, 10), 6, 5, 19);
  forma(g, '#C9452F', () => g.roundRect(-10, -3, 20, 19, 4), 12, 0, 6);
  forma(g, '#F6F1E4', () => g.rect(-10, 9, 20, 4), 10, 0, 11);
  bola(g, 0, -10, 8, 8, '#B9C2D0');
  olho(g, -3, -11, 2.5, 3.5);
  olho(g, 3, -11, 2.5, 3.5);
  forma(g, '#2F4668', () => g.roundRect(-8, -26, 16, 11, 3), 9, 0, -20);
  traco(g, 3, () => {
    g.moveTo(11, 14);
    g.lineTo(11, -22);
  });
};

const esfera = (g: G, r: number, fora: string, dentro: string) => {
  elipse(g, 0, 0, r, r, fora);
  elipse(g, 0, 0, r * 0.62, r * 0.62, dentro, false);
  elipse(g, -r * 0.25, -r * 0.3, r * 0.18, r * 0.24, '#FFFFFF', false);
};

const redemoinhoNegro = (g: G, r: number) => {
  elipse(g, 0, 0, r, r, '#2A1A48');
  g.save();
  g.strokeStyle = '#C9A0FF';
  for (let k = 0; k < 3; k++) traco(g, 2.5, () => g.arc(0, 0, r * (0.78 - k * 0.22), k * 2.1, k * 2.1 + 4));
  g.restore();
  elipse(g, 0, 0, r * 0.18, r * 0.18, '#0A0614', false);
};

const meteoro = (g: G, r: number) => {
  forma(g, '#E9933A', () => caminho(g, [-r, -r * 0.3, -r * 0.4, -r * 1.7, 0, -r * 0.9, r * 0.5, -r * 1.6, r, -r * 0.3]), r, 0, -r);
  bola(g, 0, 0, r, r, '#8A7A8E');
  elipse(g, -r * 0.35, -r * 0.2, r * 0.25, r * 0.22, '#6E5E74');
  elipse(g, r * 0.3, r * 0.35, r * 0.2, r * 0.18, '#6E5E74');
};

/** Cabeça de piloto com quepe de carteiro, como as do capítulo 1. */
function cabeca(g: G, cor: string, antes: () => void, depois: () => void) {
  antes();
  bola(g, 0, 4, 17, 17, cor);
  olho(g, -6, 0, 5, 7);
  olho(g, 6, 0, 5, 7);
  depois();
  forma(g, '#2F4668', () => g.ellipse(0, -11, 15, 9, 0, Math.PI, TAU), 14, 0, -14);
  forma(g, '#1F2F48', () => g.roundRect(-17, -12, 34, 5, 2), 16, 0, -10);
  elipse(g, 0, -15, 2.5, 2.5, '#FFD85C', false);
}

export function criarPremiosDoCeu(cena: Phaser.Scene) {
  // ---------- reforços da partida ----------
  const hab = (nome: string, desenhar: (g: G) => void) => quadro(cena, `hab-${nome}`, 56, desenhar, 3);
  hab('bolha', (g) => bolhaDeSabao(g, 20));
  hab('torpedeiro', (g) => {
    g.rotate(0.7);
    g.scale(1.45, 1.45);
    torpedinho(g);
  });
  hab('rede', (g) => {
    fio(g, '#A8652F', 4, () => {
      g.moveTo(-18, 20);
      g.lineTo(-2, 4);
    });
    elipse(g, 7, -6, 16, 16, 'rgba(255,246,224,.9)');
    traco(g, 1.6, () => {
      for (const d of [-7, 1, 9]) {
        g.moveTo(7 + d - 1, -20);
        g.lineTo(7 + d - 1, 8);
        g.moveTo(-7, -6 + d - 1);
        g.lineTo(21, -6 + d - 1);
      }
    });
  });
  hab('soldado', soldadinho);
  hab('arco', (g) => {
    fio(g, '#AEE8FF', 4, () => {
      g.moveTo(-18, 14);
      g.lineTo(-6, -4);
      g.lineTo(2, 8);
      g.lineTo(18, -16);
    });
    for (const [x, y] of [[-18, 14], [18, -16]]) bola(g, x, y, 6, 6, '#FFD85C');
  });
  hab('plasma', (g) => esfera(g, 19, '#C070E0', '#F6C0FF'));
  hab('miniburaco', (g) => redemoinhoNegro(g, 20));

  // ---------- especiais ----------
  const especial = (nome: string, desenhar: (g: G) => void) => quadro(cena, `especial-${nome}`, 48, desenhar);
  especial('eletrica', (g) => {
    bola(g, 0, 0, 20, 20, '#2F4668');
    forma(g, '#FFD85C', () => caminho(g, [4, -18, -10, 3, -1, 3, -5, 18, 11, -5, 2, -5]), 16, 0, 0);
  });
  especial('esfera', (g) => esfera(g, 19, '#4FB0C6', '#BFF4FF'));
  especial('buraconegro', (g) => redemoinhoNegro(g, 20));
  especial('meteoros', (g) => {
    for (const [x, y, r] of [[-9, 9, 8], [10, 10, 6], [4, -5, 9]]) {
      g.save();
      g.translate(x, y);
      meteoro(g, r);
      g.restore();
    }
  });

  // ---------- equipamentos ----------
  const item = (nome: string, desenhar: (g: G) => void) => quadro(cena, `item-${nome}`, 48, desenhar);
  item('lastro', (g) => {
    fio(g, '#C9A46A', 3, () => g.arc(0, -12, 7, Math.PI, 0));
    forma(g, '#6B7280', () => caminho(g, [-11, -10, 11, -10, 17, 18, -17, 18]), 18, 0, 6);
    estrela(g, 0, 5, 5, 8, 3.5, '#FFD85C', 3);
  });
  item('apito', (g) => {
    bola(g, -4, 4, 13, 13, '#D9A441');
    forma(g, '#D9A441', () => g.rect(-2, -9, 22, 11), 12, 8, -4);
    elipse(g, -4, 4, 4.5, 4.5, '#3A3544');
    traco(g, 3, () => {
      for (const [x, y, dx, dy] of [[-14, -12, -4, -6], [-5, -16, 0, -6], [4, -15, 4, -5]]) {
        g.moveTo(x, y);
        g.lineTo(x + dx, y + dy);
      }
    });
  });
  item('reserva', (g) => {
    traco(g, 1.8, () => {
      for (const x of [-16, 0, 16]) {
        g.moveTo(x, -4);
        g.lineTo(0, 14);
      }
    });
    forma(g, '#C9452F', () => {
      g.moveTo(-19, -3);
      g.bezierCurveTo(-17, -28, 17, -28, 19, -3);
      g.quadraticCurveTo(10, -9, 0, -3);
      g.quadraticCurveTo(-10, -9, -19, -3);
    }, 20, 0, -12);
    forma(g, '#C9A46A', () => g.roundRect(-8, 10, 16, 12, 3), 9, 0, 16);
  });

  // ---------- pilotos ----------
  const piloto = (nome: string, desenhar: (g: G) => void) => quadro(cena, `piloto-${nome}`, 48, desenhar);
  piloto('calma', (g) =>
    cabeca(g, '#B8834F', () => {
      for (const x of [-14, 14]) bola(g, x, -8, 5, 6, '#8A5A38');
    }, () => {
      bola(g, 0, 13, 11, 8, '#D9AC78');
      for (const x of [-4, 4]) elipse(g, x, 11, 1.6, 2, '#4A1420', false);
      traco(g, 2, () => g.arc(0, 14, 4, 0.4, 2.7));
    }));
  piloto('lupita', (g) =>
    cabeca(g, '#D8432F', () => {
      for (const [x, cor] of [[-8, '#3F8AC0'], [0, '#FFD85C'], [8, '#5E9C4A']] as const) forma(g, cor, () => g.ellipse(x * 1.5, -16, 4, 10, x / 16, 0, TAU), 8, x * 1.5, -16);
    }, () => {
      for (const x of [-6, 6]) traco(g, 2, () => g.ellipse(x, 0, 7, 8.5, 0, 0, TAU));
      forma(g, '#F6E7C4', () => caminho(g, [-7, 9, 7, 9, 3, 20, 0, 15]), 8, 0, 13);
    }));
  piloto('tatu', (g) =>
    cabeca(g, '#C9A07A', () => {
      for (const x of [-13, 13]) forma(g, '#A87A58', () => g.ellipse(x, -12, 5, 10, x / 22, 0, TAU), 8, x, -12);
    }, () => {
      traco(g, 1.6, () => {
        for (const y of [9, 13, 17]) g.arc(0, y - 18, 17, 1.0, 2.14);
      });
      bola(g, 0, 13, 6, 7, '#E2A88A');
      for (const x of [-2, 2]) elipse(g, x, 14, 1, 1.6, '#4A1420', false);
    }));
  piloto('neco', (g) =>
    cabeca(g, '#4A3F68', () => {
      for (const lado of [-1, 1]) {
        forma(g, '#4A3F68', () => caminho(g, [lado * 8, -8, lado * 22, -22, lado * 20, 2]), 12, lado * 16, -10);
        braco(g, '#6A5A8A', [lado * 14, 8, lado * 24, 0, lado * 22, 18], 4);
      }
    }, () => {
      elipse(g, 0, 10, 4, 3, '#E2709B');
      for (const x of [-3.5, 3.5]) forma(g, '#FFFDF4', () => caminho(g, [x - 2.5, 14, x + 2.5, 14, x, 20]), 3, x, 16);
    }));

  // ---------- o que voa ----------
  quadro(cena, 'anel', 64, (g) => {
    g.save();
    g.strokeStyle = '#FFFFFF';
    traco(g, 4, () => g.arc(0, 0, 29, 0, TAU));
    g.restore();
  });
  quadro(cena, 'soldado', 56, soldadinho);
  quadro(cena, 'plasma', 56, (g) => esfera(g, 22, '#C070E0', '#F6C0FF'));
  quadro(cena, 'esfera', 128, (g) => esfera(g, 60, 'rgba(95,200,220,.85)', 'rgba(210,248,255,.8)'), 3.5);
  quadro(cena, 'miniburaco', 96, (g) => redemoinhoNegro(g, 42), 3);
  quadro(cena, 'torpedo-tiro', 36, torpedinho);
  // uma barra reta, só com a ponta e o final arredondados
  quadro(cena, 'laser-tiro', 56, (g) => {
    for (const [meia, alto, cor] of [[5.5, 25, '#8FD83A'], [3, 22, '#FFF0A0'], [1.3, 19, '#FFFFFF']] as const) {
      g.beginPath();
      g.roundRect(-meia, -alto, meia * 2, alto * 2, meia);
      g.fillStyle = cor;
      g.fill();
      if (meia > 5) g.stroke();
    }
  });
  quadro(cena, 'pedra-tiro', 22, (g) => {
    bola(g, 0, 0, 8.5, 8, '#E9C46A');
    elipse(g, -2.5, -2.5, 2.4, 1.8, '#FFF6E0', false);
  });
  quadro(cena, 'meteoro', 48, (g) => meteoro(g, 12));
}
