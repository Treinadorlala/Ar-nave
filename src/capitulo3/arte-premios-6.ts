/** Ícones e objetos dos reforços de gelo do vulcão e a bolinha gelada da Tapioca: ficam no jogo inteiro. */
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

function floco(g: G, x: number, y: number, r: number) {
  g.save();
  g.strokeStyle = '#FFFFFF';
  traco(g, 2.4, () => {
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
  });
  g.restore();
}

function cristal(g: G, x: number, y: number, e: number) {
  forma(g, '#9FDCF2', () => {
    g.moveTo(x, y - 18 * e);
    g.lineTo(x + 10 * e, y - 5 * e);
    g.lineTo(x + 7 * e, y + 14 * e);
    g.lineTo(x, y + 18 * e);
    g.lineTo(x - 7 * e, y + 14 * e);
    g.lineTo(x - 10 * e, y - 5 * e);
    g.closePath();
  }, 16 * e, x, y);
  traco(g, 1.6, () => {
    g.moveTo(x, y - 18 * e);
    g.lineTo(x - 3 * e, y - 3 * e);
    g.lineTo(x, y + 18 * e);
  });
  elipse(g, x - 4 * e, y - 4 * e, 2 * e, 5 * e, '#FFFFFF', false);
}

function cubo(g: G, e: number) {
  forma(g, '#9FDCF2', () => g.roundRect(-17 * e, -13 * e, 34 * e, 30 * e, 6 * e), 20 * e, 0, 2);
  forma(g, '#D8F4FC', () => {
    g.moveTo(-17 * e, -9 * e);
    g.lineTo(-9 * e, -19 * e);
    g.lineTo(21 * e, -19 * e);
    g.lineTo(17 * e, -9 * e);
    g.closePath();
  }, 16 * e, 2, -14 * e);
  elipse(g, -9 * e, -2 * e, 3 * e, 6 * e, '#FFFFFF', false);
}

/** Seu Jabuti: o casco atrás da cabeça e o quepe de carteiro. */
function jabuti(g: G) {
  forma(g, '#8A6A3A', () => g.ellipse(0, 9, 22, 14, 0, 0, TAU), 18, 0, 9);
  traco(g, 1.6, () => {
    for (const x of [-13, 13]) {
      g.moveTo(x, -1);
      g.lineTo(x * 1.45, 9);
      g.lineTo(x, 20);
    }
  });
  bola(g, 0, 3, 14, 16, '#9DBA6A');
  olho(g, -5.5, -1, 4.5, 6);
  olho(g, 5.5, -1, 4.5, 6);
  forma(g, '#C9D89A', () => g.ellipse(0, 11, 8, 5.5, 0, 0, TAU), 7, 0, 11);
  traco(g, 1.8, () => g.arc(0, 9, 4, 0.45, 2.7));
  forma(g, '#2F4668', () => g.ellipse(0, -11, 14, 9, 0, Math.PI, TAU), 13, 0, -14);
  forma(g, '#1F2F48', () => g.roundRect(-16, -12, 32, 5, 2), 15, 0, -10);
  elipse(g, 0, -15, 2.5, 2.5, '#FFD85C', false);
}

export function criarPremiosDoVulcao(cena: Phaser.Scene) {
  quadro(cena, 'piloto-jabuti', 48, jabuti);
  quadro(cena, 'hab-sopgelo', 56, (g) => {
    forma(g, '#CDEEFB', () => {
      g.moveTo(0, 22);
      g.lineTo(-22, -18);
      g.quadraticCurveTo(0, -30, 22, -18);
      g.closePath();
    }, 26, 0, -6);
    floco(g, -8, -13, 6);
    floco(g, 9, -10, 5);
    floco(g, 1, 3, 5);
  }, 3);
  quadro(cena, 'hab-cristalgelo', 56, (g) => {
    cristal(g, -10, 4, 0.8);
    cristal(g, 9, -2, 1.05);
  }, 3);
  quadro(cena, 'hab-blocogelo', 56, (g) => {
    g.translate(0, 2);
    cubo(g, 1.15);
  }, 3);
  // o cone do sopro: a ponta fica no pé do desenho, onde está o avião
  textura(cena, 'sopro-gelado', 200, 250, (g) => {
    g.globalAlpha = 0.5;
    g.fillStyle = '#CDEEFB';
    g.beginPath();
    g.moveTo(100, 246);
    g.lineTo(6, 40);
    g.quadraticCurveTo(100, -22, 194, 40);
    g.closePath();
    g.fill();
    g.globalAlpha = 0.9;
    for (const [x, y, r] of [[60, 66, 9], [128, 52, 11], [96, 112, 8], [146, 104, 6], [70, 142, 6], [112, 170, 7], [100, 212, 5]]) floco(g, x, y, r);
  });
  quadro(cena, 'cristal-gelo', 52, (g) => cristal(g, 0, 0, 1.15));
  quadro(cena, 'bloco-gelo', 56, (g) => cubo(g, 1.2), 3);
  // bolinha da Tapioca com recheio de gelo
  quadro(cena, 'recheio-6', 18, (g) => {
    bola(g, 0, 0, 5.5, 6.5, '#FFF9EA');
    forma(g, '#7FC8EA', () => {
      for (let i = 0; i < 6; i++) g.lineTo(Math.cos((i * TAU) / 6) * 3.4, Math.sin((i * TAU) / 6) * 3.4 + 1);
      g.closePath();
    }, 4, 0, 1);
  });
}
