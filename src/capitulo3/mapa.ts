/** Mapas do capítulo 3 (a folha desdobrada está em `mapa-papel.ts`). Aqui, o litoral da área 1. */
import type * as Phaser from 'phaser';
import { MAPA, PONTOS } from '../mapa-arte';
import { folhaDeMapa, rosaDosVentos, rota } from './mapa-papel';
import { CORES } from '../config';
import { bola, braco, elipse, forma, sorteio, textura, traco } from '../arte';

type G = CanvasRenderingContext2D;
type P = [number, number];
const TAU = Math.PI * 2;

function sombraNoChao(g: G, x: number, y: number, rx: number) {
  elipse(g, x, y, rx, rx * 0.3, 'rgba(40,25,30,.28)', false);
}

function guardaSolEBalde(g: G, x: number, y: number) {
  sombraNoChao(g, x + 6, y + 30, 30);
  traco(g, 4, () => {
    g.moveTo(x, y + 30);
    g.lineTo(x - 4, y - 14);
  });
  const cupula = () => {
    g.moveTo(x - 38, y - 8);
    g.bezierCurveTo(x - 34, y - 50, x + 28, y - 54, x + 32, y - 14);
    g.quadraticCurveTo(x - 4, y - 22, x - 38, y - 8);
  };
  forma(g, '#E2564B', cupula, 40, x - 4, y - 28);
  g.save();
  g.beginPath();
  cupula();
  g.clip();
  g.fillStyle = '#FFF6E0';
  for (const d of [-24, 2]) g.fillRect(x + d, y - 52, 13, 48);
  g.restore();
  g.beginPath();
  cupula();
  g.stroke();
  forma(g, '#3F8AC0', () => {
    g.moveTo(x + 18, y + 16);
    g.lineTo(x + 40, y + 16);
    g.lineTo(x + 36, y + 36);
    g.lineTo(x + 22, y + 36);
    g.closePath();
  }, 14, x + 29, y + 26);
  traco(g, 2.5, () => g.arc(x + 29, y + 17, 11, Math.PI, TAU));
}

function cadeira(g: G, x: number, y: number) {
  sombraNoChao(g, x, y + 34, 30);
  traco(g, 6, () => {
    for (const lado of [-1, 1]) {
      g.moveTo(x + lado * 20, y + 32);
      g.lineTo(x + lado * 10, y - 16);
    }
    g.moveTo(x - 16, y + 12);
    g.lineTo(x + 16, y + 12);
  });
  forma(g, '#E2564B', () => g.roundRect(x - 17, y - 36, 34, 22, 4), 24, x, y - 26);
  forma(g, '#FFF6E0', () => g.roundRect(x - 20, y - 18, 40, 9, 3), 24, x, y - 14);
  traco(g, 3, () => {
    g.moveTo(x + 14, y - 36);
    g.lineTo(x + 14, y - 62);
  });
  forma(g, '#FFD85C', () => {
    g.moveTo(x + 14, y - 62);
    g.lineTo(x + 36, y - 56);
    g.lineTo(x + 14, y - 50);
    g.closePath();
  }, 14, x + 22, y - 56);
}

function coralEAncora(g: G, x: number, y: number) {
  sombraNoChao(g, x, y + 30, 36);
  for (const [dx, cor] of [[-24, '#E2709B'], [-6, '#E9933A']] as const)
    for (const a of [-0.55, 0, 0.55]) {
      for (const [largura, tom] of [[10, '#2B1D17'], [5, cor]] as const) {
        g.strokeStyle = tom;
        traco(g, largura, () => {
          g.moveTo(x + dx, y + 28);
          g.quadraticCurveTo(x + dx + a * 8, y + 6, x + dx + a * 26, y - 10 + Math.abs(a) * 12);
        });
      }
      g.strokeStyle = '#2B1D17';
    }
  for (const [largura, tom] of [[11, '#2B1D17'], [6, '#8A96A8']] as const) {
    g.strokeStyle = tom;
    traco(g, largura, () => {
      g.moveTo(x + 26, y - 22);
      g.lineTo(x + 26, y + 24);
      g.moveTo(x + 14, y - 10);
      g.lineTo(x + 38, y - 10);
      g.moveTo(x + 8, y + 10);
      g.quadraticCurveTo(x + 26, y + 36, x + 44, y + 10);
    });
  }
  g.strokeStyle = '#2B1D17';
  traco(g, 3, () => g.arc(x + 26, y - 28, 6, 0, TAU));
}

function farol(g: G, x: number, y: number) {
  sombraNoChao(g, x + 6, y + 40, 30);
  forma(g, '#FFF6E0', () => {
    g.moveTo(x - 20, y + 40);
    g.lineTo(x - 12, y - 30);
    g.lineTo(x + 12, y - 30);
    g.lineTo(x + 20, y + 40);
    g.closePath();
  }, 40, x, y);
  g.fillStyle = '#E2564B';
  for (const [topo, meia] of [[-12, 14.4], [16, 17.4]]) {
    g.beginPath();
    g.moveTo(x - meia + 0.6, y + topo);
    g.lineTo(x + meia - 0.6, y + topo);
    g.lineTo(x + meia + 1.2, y + topo + 12);
    g.lineTo(x - meia - 1.2, y + topo + 12);
    g.closePath();
    g.fill();
    g.stroke();
  }
  forma(g, '#FFD85C', () => g.rect(x - 10, y - 46, 20, 16), 14, x, y - 38);
  forma(g, '#3F5A8A', () => {
    g.moveTo(x - 16, y - 45);
    g.lineTo(x, y - 60);
    g.lineTo(x + 16, y - 45);
    g.closePath();
  }, 16, x, y - 50);
}

function barco(g: G, x: number, y: number) {
  for (const d of [-20, 4, 26]) traco(g, 2.5, () => g.arc(x + d, y + 18, 10, 0.3, Math.PI - 0.3));
  forma(g, '#C9452F', () => {
    g.moveTo(x - 30, y);
    g.lineTo(x + 30, y);
    g.quadraticCurveTo(x + 18, y + 22, x - 18, y + 18);
    g.closePath();
  }, 30, x, y + 8);
  traco(g, 3, () => {
    g.moveTo(x, y);
    g.lineTo(x, y - 40);
  });
  forma(g, '#FFF6E0', () => {
    g.moveTo(x + 3, y - 38);
    g.quadraticCurveTo(x + 30, y - 18, x + 24, y - 6);
    g.lineTo(x + 3, y - 6);
    g.closePath();
  }, 24, x + 12, y - 20);
}

function estrela(g: G, x: number, y: number, r: number) {
  forma(g, '#E2895B', () => {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const d = i % 2 ? r * 0.45 : r;
      g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.closePath();
  }, r, x, y);
}

/** O litoral: o mar por toda a folha e a areia passando por baixo da rota. */
const COSTA: P[] = [
  [20, 590], [214, 580], [224, 522], [296, 482], [348, 432], [346, 354], [282, 342], [218, 350], [186, 320], [236, 266],
  [330, 236], [380, 190], [360, 100], [282, 104], [214, 128], [188, 188], [148, 222], [70, 232], [20, 262], [20, 334],
  [88, 350], [174, 388], [194, 432], [140, 438], [70, 420], [20, 436],
];

function contornoDaCosta(g: G) {
  const meio = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  g.beginPath();
  g.moveTo(...meio(COSTA[COSTA.length - 1], COSTA[0]));
  COSTA.forEach((p, i) => g.quadraticCurveTo(...p, ...meio(p, COSTA[(i + 1) % COSTA.length])));
  g.closePath();
}

function coqueiro(g: G, x: number, y: number, e: number) {
  sombraNoChao(g, x + 4, y + 2, 16 * e);
  braco(g, '#A8703E', [x, y, x + 8 * e, y - 20 * e, x + 2 * e, y - 40 * e], 7 * e);
  for (const [dx, dy] of [[-24, 4], [-18, -12], [2, -20], [22, -10], [26, 8]])
    forma(g, '#4E9A4A', () => {
      g.moveTo(x + 2 * e, y - 40 * e);
      g.quadraticCurveTo(x + (2 + dx * 0.4) * e, y + (-52 + dy * 0.6) * e, x + (2 + dx) * e, y + (-40 + dy) * e);
      g.quadraticCurveTo(x + (2 + dx * 0.5) * e, y + (-40 + dy * 0.2) * e, x + 2 * e, y - 40 * e);
    }, 24 * e, x, y - 44 * e);
}

function baleia(g: G, x: number, y: number) {
  forma(g, '#4A6FA5', () => {
    g.moveTo(x - 24, y);
    g.bezierCurveTo(x - 22, y - 22, x + 16, y - 22, x + 20, y - 2);
    g.lineTo(x + 32, y - 12);
    g.quadraticCurveTo(x + 30, y - 1, x + 36, y + 3);
    g.quadraticCurveTo(x + 24, y + 3, x + 20, y + 3);
    g.closePath();
  }, 26, x, y - 8);
  elipse(g, x - 12, y - 8, 2.4, 3, CORES.tinta, false);
  traco(g, 1.6, () => g.arc(x - 13, y - 4, 5, 0.4, 2));
  g.strokeStyle = '#EAF8FB';
  traco(g, 2.5, () => {
    g.moveTo(x - 6, y - 19);
    g.quadraticCurveTo(x - 14, y - 34, x - 20, y - 26);
    g.moveTo(x - 6, y - 19);
    g.quadraticCurveTo(x + 2, y - 34, x + 8, y - 26);
  });
  g.strokeStyle = CORES.tinta;
}

/** Área 1, Costa dos Ventos. */
function praia(g: G) {
  const acaso = sorteio(71);
  g.fillStyle = '#6FBFCB';
  g.fillRect(0, 0, MAPA.largura, MAPA.altura);
  // ondinhas desenhadas a bico de pena
  g.strokeStyle = 'rgba(234,248,251,.8)';
  for (let y = 98; y < 548; y += 26)
    for (let x = 62 + ((y / 26) % 2) * 17; x < 350; x += 36) {
      const dx = x + (acaso() - 0.5) * 10;
      traco(g, 2, () => {
        g.moveTo(dx - 8, y);
        g.quadraticCurveTo(dx - 4, y - 5, dx, y);
        g.quadraticCurveTo(dx + 4, y + 5, dx + 8, y);
      });
    }
  g.strokeStyle = CORES.tinta;
  // a espuma, a areia e o contorno
  for (const [largura, cor] of [[20, '#BFE6EA'], [11, '#FFF9EA'], [3, CORES.tinta]] as const) {
    g.strokeStyle = cor;
    g.lineWidth = largura;
    contornoDaCosta(g);
    g.stroke();
  }
  g.strokeStyle = CORES.tinta;
  contornoDaCosta(g);
  g.fillStyle = '#F0D79C';
  g.fill();
  g.save();
  g.clip();
  for (let i = 0; i < 900; i++) elipse(g, 40 + acaso() * 320, 74 + acaso() * 480, 1.4, 1.1, 'rgba(150,105,60,.4)', false);
  for (let i = 0; i < 16; i++) elipse(g, 40 + acaso() * 320, 74 + acaso() * 480, 16 + acaso() * 18, 6 + acaso() * 6, 'rgba(255,245,205,.6)', false);
  // tufos de capim de praia
  g.strokeStyle = '#7FA94E';
  for (const [x, y] of [[72, 462], [160, 532], [262, 462], [318, 444], [80, 296], [160, 252], [226, 140], [344, 214], [196, 458]] as const)
    traco(g, 2.5, () => {
      for (const d of [-7, 0, 7]) {
        g.moveTo(x, y);
        g.quadraticCurveTo(x + d * 0.4, y - 8, x + d, y - 12);
      }
    });
  g.restore();
  g.strokeStyle = CORES.tinta;
  g.lineWidth = 3;
}

/** O que fica em pé sobre a folha; alguns passam um pouco da beirada. */
function marcosDaPraia(g: G) {
  g.lineWidth = 3;
  rosaDosVentos(g, 88, 390, 30);
  barco(g, 306, 290);
  baleia(g, 312, 520);
  coqueiro(g, 52, 508, 1);
  coqueiro(g, 340, 344, 0.8);
  coqueiro(g, 126, 232, 0.75);
  guardaSolEBalde(g, 188, 484);
  cadeira(g, 322, 404);
  coralEAncora(g, 70, 246);
  farol(g, 318, 148);
  estrela(g, 96, 530, 11);
  estrela(g, 262, 428, 9);
  for (const [x, y] of [[230, 312], [132, 186], [252, 534]] as const) {
    bola(g, x, y, 6, 8, '#E2564B');
    elipse(g, x, y - 1, 6, 2, '#FFF6E0');
  }
}

const desenhoDaCosta = (g: G) => {
  folhaDeMapa(g, praia);
  rota(g, PONTOS[10]);
  marcosDaPraia(g);
};

const MAPAS = [desenhoDaCosta];

/** As ilhas do capítulo 3 começam na 10. */
export function criarMapaDaCosta(cena: Phaser.Scene, area: number) {
  const nome = `mapa-${10 + area}`;
  if (MAPAS[area] && !cena.textures.exists(nome)) textura(cena, nome, MAPA.largura, MAPA.altura, MAPAS[area]);
}
