/** Desenhos do capítulo 3, área 5 (tempestade): céu, chefes e os tiros deles. Só são criados quando a área é aberta. */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { aquarela, bola, braco, elipse, forma, luva, olho, sorteio, textura, traco } from '../arte';
import { boca, sobrancelhas } from '../arte-elites';
import { TAU, caminho, maos, pes, redondo, rosto, type G } from '../capitulo2/pintar';
import { inimigosDaTempestade } from './inimigos-5';
import { criarMapaDaTempestade } from './mapa-5';

function ceu(g: G) {
  const fundo = g.createLinearGradient(0, 0, 0, 900);
  fundo.addColorStop(0, '#262B45');
  fundo.addColorStop(0.55, '#475069');
  fundo.addColorStop(1, '#6B7488');
  g.fillStyle = fundo;
  g.fillRect(0, 0, 400, 900);
  aquarela(g, 400, 900, ['rgba(200,210,240,.14)', 'rgba(20,16,40,.22)', 'rgba(120,130,180,.14)'], 80, 90, 811);
  const acaso = sorteio(821);
  g.strokeStyle = 'rgba(220,230,255,.3)';
  g.lineWidth = 1.5;
  for (let i = 0; i < 120; i++) {
    const x = acaso() * 420;
    const y = acaso() * 900;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - 5, y + 14);
    g.stroke();
  }
}

/** Um floco de nuvem: várias bolas juntas. */
function nuvem(g: G, cor: string, partes: [number, number, number][]) {
  for (const [x, y, r] of partes) bola(g, x, y, r, r * 0.92, cor);
}

/** Seu Guarda-Chuva do Avesso: a copa virada para cima, como uma taça, e o cabo no alto. */
function avesso(g: G) {
  g.translate(115, 118);
  // o cabo e a ponta em gancho
  braco(g, '#8A5A38', [0, -20, 0, -72, 0, -82], 9);
  g.save();
  g.strokeStyle = CORES.tinta;
  traco(g, 15, () => g.arc(15, -82, 15, Math.PI, Math.PI * 1.95));
  g.strokeStyle = '#8A5A38';
  traco(g, 9, () => g.arc(15, -82, 15, Math.PI, Math.PI * 1.95));
  g.restore();
  maos(g, '#7A4E86', 56, 22, 34, -20, 9);
  pes(g, '#4F3358', 26, 82);
  forma(g, '#8E5A8A', () => {
    g.moveTo(-86, -46);
    g.quadraticCurveTo(-66, -14, -44, -34);
    g.quadraticCurveTo(-22, -6, 0, -28);
    g.quadraticCurveTo(22, -6, 44, -34);
    g.quadraticCurveTo(66, -14, 86, -46);
    g.bezierCurveTo(84, 96, -84, 96, -86, -46);
    g.closePath();
  }, 80, 0, 6);
  // as varetas, duas delas tortas
  traco(g, 3.5, () => {
    for (const [x, y] of [[-44, -34], [0, -28], [44, -34]]) {
      g.moveTo(x, y);
      g.quadraticCurveTo(x * 0.8, 20, x * 0.25, 62);
    }
    g.moveTo(-86, -46);
    g.lineTo(-96, -60);
    g.moveTo(86, -46);
    g.lineTo(94, -64);
  });
  // remendos
  forma(g, '#D9B45E', () => g.roundRect(-58, 22, 22, 20, 4), 12, -47, 32);
  forma(g, '#7FB8A8', () => g.roundRect(34, 30, 20, 18, 4), 11, 44, 39);
  rosto(g, 6, 1.35, { bravo: true });
}

/** Dona Ventania: a senhora do vento, de coque, avental e cauda de redemoinho. */
function ventania(g: G) {
  g.translate(115, 108);
  // a cauda que gira no lugar dos pés
  forma(g, '#AFC9D8', () => {
    g.moveTo(-52, 26);
    g.bezierCurveTo(-48, 64, 34, 46, 14, 70);
    g.bezierCurveTo(2, 82, -18, 78, -14, 92);
    g.bezierCurveTo(30, 96, 62, 66, 52, 26);
    g.closePath();
  }, 56, 0, 52);
  maos(g, '#E6C0A0', 50, 10, 36, -16, 9);
  // o coque
  nuvem(g, '#D8DCE8', [[0, -82, 20], [-26, -64, 19], [26, -64, 19]]);
  bola(g, 0, -24, 52, 50, '#E9C4A4');
  // o cabelo na testa
  nuvem(g, '#D8DCE8', [[-36, -58, 16], [-12, -68, 17], [14, -68, 17], [38, -57, 15]]);
  rosto(g, -26, 1.15, { bochecha: true });
  // o vestido e o avental
  forma(g, '#4F8A8E', () => {
    g.moveTo(-38, 14);
    g.quadraticCurveTo(0, 32, 38, 14);
    g.lineTo(58, 48);
    g.quadraticCurveTo(0, 66, -58, 48);
    g.closePath();
  }, 50, 0, 34);
  forma(g, '#F3E7CC', () => g.roundRect(-22, 24, 44, 30, 6), 24, 0, 38);
  for (const x of [-12, 12]) forma(g, '#C9563A', () => g.roundRect(x - 3, 18, 6, 14, 2), 6, x, 24);
  // os riscos de vento em volta
  g.save();
  g.strokeStyle = 'rgba(255,255,255,.85)';
  traco(g, 4, () => {
    for (const lado of [-1, 1]) {
      g.moveTo(lado * 66, 46);
      g.quadraticCurveTo(lado * 96, 42, lado * 88, 60);
      g.moveTo(lado * 60, -60);
      g.quadraticCurveTo(lado * 88, -72, lado * 92, -52);
    }
  });
  g.restore();
}

/** Uma das Irmãs Gota, centrada em (x, 0). */
function irma(g: G, x: number, cor: string, laco: string, lado: number) {
  g.save();
  g.translate(x, 0);
  braco(g, cor, [lado * 34, 20, lado * 56, 14, lado * 54, -10], 9);
  luva(g, lado * 54, -10, 13, lado);
  pes(g, '#2F6E92', 18, 74);
  forma(g, cor, () => {
    g.moveTo(0, -80);
    g.bezierCurveTo(14, -48, 52, -10, 48, 26);
    g.bezierCurveTo(44, 84, -44, 84, -48, 26);
    g.bezierCurveTo(-52, -10, -14, -48, 0, -80);
  }, 56, 0, 14);
  elipse(g, -27, 6, 7, 18, 'rgba(255,255,255,.7)', false);
  for (const l of [-1, 1]) forma(g, laco, () => caminho(g, [0, -66, l * 24, -80, l * 24, -54]), 14, l * 14, -66);
  bola(g, 0, -66, 7, 7, laco);
  rosto(g, 8, 1, { bochecha: true });
  g.restore();
}

/** Irmãs Gota: duas gotas de laço, de mãos dadas. */
function gotas(g: G) {
  g.translate(130, 108);
  // as mãos dadas no meio
  braco(g, '#6FB4D4', [-22, 30, 0, 52, 22, 30], 9);
  irma(g, -52, '#7CC0DC', '#C9563A', -1);
  irma(g, 52, '#8FD0C8', '#E9B23A', 1);
}

/** O Coral dos Trovões: três nuvens de gravata que cantam juntas. */
function coral(g: G) {
  g.translate(140, 112);
  // o raio que marca o compasso
  forma(g, '#FFD85C', () => caminho(g, [6, 40, -16, 74, -2, 72, -14, 98, 22, 60, 6, 61, 20, 40]), 34, 0, 68);
  for (const lado of [-1, 1]) {
    nuvem(g, '#6E7394', [[lado * 92, 14, 27], [lado * 66, -4, 30], [lado * 66, 24, 28]]);
    olho(g, lado * 72 - 10, 0, 7, 9);
    olho(g, lado * 72 + 10, 0, 7, 9);
    forma(g, '#4A1420', () => g.ellipse(lado * 72, 24, 9, 12, 0, 0, TAU), 12, lado * 72, 24);
    forma(g, '#C9563A', () => caminho(g, [lado * 72 - 13, 38, lado * 72 + 13, 50, lado * 72 + 13, 38, lado * 72 - 13, 50]), 13, lado * 72, 44);
  }
  nuvem(g, '#8B90B2', [[-34, -20, 34], [34, -20, 34], [0, -42, 40], [-26, 14, 34], [26, 14, 34]]);
  elipse(g, 0, -10, 44, 34, '#8B90B2', false);
  olho(g, -16, -24, 11, 14);
  olho(g, 16, -24, 11, 14);
  sobrancelhas(g, -40, 30, 6);
  forma(g, '#4A1420', () => g.ellipse(0, 14, 16, 20, 0, 0, TAU), 20, 0, 14);
  elipse(g, 0, 26, 8, 5, '#E8739A', false);
  forma(g, '#E9B23A', () => caminho(g, [-20, 36, 20, 54, 20, 36, -20, 54]), 20, 0, 45);
  // a batuta
  braco(g, '#8B90B2', [44, -46, 62, -70, 74, -76], 7);
  traco(g, 4, () => {
    g.moveTo(74, -76);
    g.lineTo(100, -90);
  });
}

/** Mestre Cata-Tempo: um velho de bigode preso no meio do catavento das quatro estações. */
function cataTempo(g: G) {
  g.translate(140, 134);
  // as quatro pás, uma por estação
  const estacoes = ['#E8A07C', '#8FBF6A', '#C98A4A', '#BFE0EE'];
  estacoes.forEach((cor, i) => {
    g.save();
    g.rotate((i * TAU) / 4 + 0.35);
    forma(g, cor, () => {
      g.moveTo(8, -30);
      g.quadraticCurveTo(6, -110, 62, -100);
      g.quadraticCurveTo(58, -56, 30, -30);
      g.closePath();
    }, 60, 28, -70);
    traco(g, 2.5, () => {
      g.moveTo(18, -44);
      g.quadraticCurveTo(24, -80, 48, -90);
    });
    g.restore();
  });
  maos(g, '#5C5480', 54, 28, 34, -22, 10);
  pes(g, '#3C3660', 24, 82);
  // o casaco
  forma(g, '#5C5480', () => caminho(g, [-48, 16, 48, 16, 40, 78, -40, 78]), 52, 0, 46);
  for (const y of [42, 60]) bola(g, 0, y, 5, 5, '#E9B23A');
  bola(g, 0, -10, 54, 50, '#E9C4A4');
  rosto(g, -18, 1.15, { bravo: true, semBoca: true });
  // o bigode
  forma(g, '#F3F1EA', () => {
    g.moveTo(0, 4);
    g.bezierCurveTo(16, -10, 40, 6, 62, -8);
    g.bezierCurveTo(56, 24, 22, 26, 0, 14);
    g.bezierCurveTo(-22, 26, -56, 24, -62, -8);
    g.bezierCurveTo(-40, 6, -16, -10, 0, 4);
  }, 40, 0, 8);
  boca(g, 24, 10);
  // o chapéu de ponta
  forma(g, '#3C3660', () => {
    g.moveTo(-42, -48);
    g.quadraticCurveTo(-8, -68, 6, -108);
    g.quadraticCurveTo(20, -72, 42, -48);
    g.closePath();
  }, 40, 0, -70);
  bola(g, 0, -47, 52, 8, '#4C4574');
  bola(g, 7, -108, 8, 8, '#FFD85C');
}

/** Os tiros e objetos dos chefes da tempestade, sempre com o rosa de perigo. */
function tirosDaTempestade(cena: Phaser.Scene) {
  const R = CORES.perigo;
  const claro = '#FFE3EE';
  redondo(cena, 'vareta-c3', 30, (g) => {
    g.rotate(0.6);
    forma(g, R, () => caminho(g, [0, -13, 4, -3, 2, 13, -2, 13, -4, -3]), 13, 0, 0);
    elipse(g, 0, -5, 2, 4, claro, false);
  });
  redondo(cena, 'chuvisco-c3', 24, (g) => {
    bola(g, 0, 0, 9, 9, R);
    elipse(g, -2, -3, 3, 3, claro, false);
  });
  redondo(cena, 'pregador-c3', 30, (g) => {
    for (const l of [-1, 1]) forma(g, R, () => g.roundRect(l * 2 - 3 + l * 2, -12, 6, 24, 3), 12, l * 4, 0);
    bola(g, 0, -2, 4, 4, claro);
  });
  // a camisa que escapou do varal
  redondo(cena, 'roupa-c3', 58, (g) => {
    g.lineWidth = 3;
    forma(g, R, () => caminho(g, [-10, -22, 10, -22, 25, -10, 18, 0, 12, -4, 12, 22, -12, 22, -12, -4, -18, 0, -25, -10]), 24, 0, 0);
    elipse(g, 0, -22, 6, 4, claro);
    for (const y of [-6, 4, 14]) elipse(g, 0, y, 2.5, 2.5, claro, false);
  });
  // a gota grande, feita das pequenas
  redondo(cena, 'gotona-c3', 62, (g) => {
    g.lineWidth = 3;
    forma(g, R, () => {
      g.moveTo(0, -28);
      g.bezierCurveTo(10, -12, 27, 0, 23, 11);
      g.bezierCurveTo(16, 31, -16, 31, -23, 11);
      g.bezierCurveTo(-27, 0, -10, -12, 0, -28);
    }, 28, 0, 4);
    elipse(g, -10, 5, 4, 9, claro, false);
  });
  redondo(cena, 'colcheia-c3', 30, (g) => {
    traco(g, 4, () => {
      g.moveTo(3, 7);
      g.lineTo(3, -11);
      g.quadraticCurveTo(12, -8, 11, 0);
    });
    bola(g, -3, 8, 7, 6, R);
    elipse(g, -5, 6, 2, 2, claro, false);
  });
  redondo(cena, 'seta-c3', 30, (g) => {
    forma(g, R, () => caminho(g, [0, 13, -10, -1, -4, -1, -4, -12, 4, -12, 4, -1, 10, -1]), 13, 0, 0);
    elipse(g, 0, -4, 2, 4, claro, false);
  });
}

export function criarAreaDaTempestade(cena: Phaser.Scene) {
  criarChefesDaTempestade(cena);
  criarMapaDaTempestade(cena);
  if (!cena.textures.exists('ceu-tempestade')) textura(cena, 'ceu-tempestade', 400, 900, ceu);
}

/** Chefes, inimigos e tiros (o Arquivo usa sem o mapa nem o céu). */
export function criarChefesDaTempestade(cena: Phaser.Scene) {
  if (cena.textures.exists('elite-avesso')) return;
  inimigosDaTempestade(cena);
  tirosDaTempestade(cena);
  textura(cena, 'elite-avesso', 230, 236, avesso);
  textura(cena, 'elite-ventania', 230, 226, ventania);
  textura(cena, 'elite-gotas', 260, 214, gotas);
  textura(cena, 'elite-coral', 280, 236, coral);
  textura(cena, 'elite-catatempo', 280, 270, cataTempo);
}
