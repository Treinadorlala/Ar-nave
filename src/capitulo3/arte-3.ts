/** Desenhos do capítulo 3, área 3 (serra gelada): céu, chefes e os tiros deles. Só são criados quando a área é aberta. */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { aquarela, bola, braco, elipse, estrela, fofura, forma, olho, sorteio, textura, traco } from '../arte';
import { sobrancelhas } from '../arte-elites';
import { TAU, caminho, maos, pes, redondo, rosto, type G } from '../capitulo2/pintar';
import { inimigosDaSerra } from './inimigos-3';
import { criarMapaDaSerra } from './mapa-3';

function ceu(g: G) {
  const fundo = g.createLinearGradient(0, 0, 0, 900);
  fundo.addColorStop(0, '#3C5C8A');
  fundo.addColorStop(0.55, '#8FB4D0');
  fundo.addColorStop(1, '#DCE6EA');
  g.fillStyle = fundo;
  g.fillRect(0, 0, 400, 900);
  aquarela(g, 400, 900, ['rgba(255,250,255,.18)', 'rgba(40,60,120,.14)', 'rgba(170,210,235,.16)'], 70, 90, 613);
  const acaso = sorteio(617);
  for (let i = 0; i < 70; i++) elipse(g, acaso() * 400, acaso() * 900, 1.8, 1.8, 'rgba(255,255,255,.75)', false);
}

/** Dona Chaleira: a senhora chaleira de chocolate quente. */
function chaleira(g: G) {
  g.translate(110, 108);
  // alça
  braco(g, '#8A3A2A', [-46, -50, 0, -112, 46, -50], 13);
  // bico
  forma(g, '#C9563A', () => {
    g.moveTo(52, -6);
    g.bezierCurveTo(78, -10, 76, -44, 100, -54);
    g.lineTo(106, -40);
    g.bezierCurveTo(88, -30, 92, 16, 56, 34);
    g.closePath();
  }, 30, 80, -10);
  maos(g, '#C9563A', 52, 22, 36, -16, 9);
  pes(g, '#4A2A22', 28, 74);
  bola(g, 0, 8, 66, 58, '#D8654A');
  // faixa de bolinhas
  forma(g, '#F6E7C4', () => {
    g.moveTo(-64, 24);
    g.quadraticCurveTo(0, 48, 64, 24);
    g.quadraticCurveTo(62, 38, 56, 44);
    g.quadraticCurveTo(0, 66, -56, 44);
    g.closePath();
  }, 50, 0, 40);
  for (const [x, y] of [[-36, 41], [-12, 47], [12, 47], [36, 41]]) elipse(g, x, y, 5, 5, '#3F7F9A', false);
  // tampa
  bola(g, 0, -48, 40, 12, '#E9B23A');
  bola(g, 0, -64, 12, 11, '#8A3A2A');
  rosto(g, -12, 1.15, { bochecha: true });
}

/** Seu Patinho Patinador: gorro, cachecol e patins. */
function patinho(g: G) {
  g.translate(110, 100);
  // patins
  for (const lado of [-1, 1]) {
    forma(g, '#C9452F', () => g.roundRect(lado * 30 - 17, 62, 34, 20, 7), 20, lado * 30, 70);
    traco(g, 4, () => {
      g.moveTo(lado * 30 - 20, 90);
      g.quadraticCurveTo(lado * 30, 94, lado * 30 + 22, 86);
      g.moveTo(lado * 30 - 8, 82);
      g.lineTo(lado * 30 - 8, 91);
      g.moveTo(lado * 30 + 8, 82);
      g.lineTo(lado * 30 + 8, 90);
    });
  }
  // asas abertas
  for (const lado of [-1, 1])
    forma(g, '#F2C230', () => {
      g.moveTo(lado * 34, 6);
      g.quadraticCurveTo(lado * 78, -26, lado * 92, -8);
      g.quadraticCurveTo(lado * 82, -2, lado * 86, 8);
      g.quadraticCurveTo(lado * 74, 10, lado * 74, 22);
      g.quadraticCurveTo(lado * 56, 34, lado * 34, 30);
      g.closePath();
    }, 36, lado * 60, 8);
  bola(g, 0, 24, 46, 46, '#FFD85C');
  bola(g, 0, -28, 40, 37, '#FFE07A');
  // cachecol
  forma(g, '#3F7F9A', () => {
    g.moveTo(-36, -2);
    g.quadraticCurveTo(0, 18, 36, -2);
    g.lineTo(34, 12);
    g.quadraticCurveTo(0, 32, -34, 12);
    g.closePath();
  }, 34, 0, 10);
  forma(g, '#3F7F9A', () => caminho(g, [22, 12, 40, 14, 48, 46, 30, 48]), 20, 34, 30);
  // gorro com pompom
  forma(g, '#C9452F', () => {
    g.moveTo(-36, -44);
    g.bezierCurveTo(-30, -90, 30, -90, 36, -44);
    g.quadraticCurveTo(0, -56, -36, -44);
  }, 34, 0, -64);
  bola(g, 0, -80, 11, 10, '#FFF6E0');
  olho(g, -13, -32, 9, 12);
  olho(g, 13, -32, 9, 12);
  sobrancelhas(g, -46, 24, 6);
  forma(g, '#E9933A', () => g.ellipse(0, -10, 21, 10, 0, 0, TAU), 20, 0, -10);
  traco(g, 2, () => {
    g.moveTo(-17, -10);
    g.quadraticCurveTo(0, -5, 17, -10);
  });
}

/** Cabo Boneco de Neve: quepe, nariz de cenoura e botões de carvão. */
function boneco(g: G) {
  g.translate(105, 108);
  for (const lado of [-1, 1]) {
    braco(g, '#7A4E30', [lado * 34, 12, lado * 68, 14, lado * 80, -22], 7);
    for (const [dx, dy] of [[12, -8], [4, -18], [-8, -14]]) braco(g, '#7A4E30', [lado * 79, -20, lado * (80 + dx * 0.6), -24, lado * (80 + dx), -22 + dy], 2.5);
  }
  bola(g, 0, 52, 56, 42, '#F4FAFD');
  bola(g, 0, 12, 42, 34, '#F8FCFE');
  for (const y of [12, 40, 60]) bola(g, 0, y, 6, 6, '#3A3544');
  bola(g, 0, -34, 37, 33, '#FFFFFF');
  // cachecol
  forma(g, '#3F8A5A', () => {
    g.moveTo(-32, -12);
    g.quadraticCurveTo(0, 6, 32, -12);
    g.lineTo(31, 2);
    g.quadraticCurveTo(0, 20, -31, 2);
    g.closePath();
  }, 30, 0, 0);
  forma(g, '#3F8A5A', () => caminho(g, [-30, -2, -14, 4, -22, 36, -38, 32]), 18, -26, 16);
  // quepe de cabo
  forma(g, '#3A4A78', () => {
    g.moveTo(-32, -58);
    g.quadraticCurveTo(-30, -90, 0, -92);
    g.quadraticCurveTo(30, -90, 32, -58);
    g.closePath();
  }, 30, 0, -74);
  bola(g, 0, -58, 34, 7, '#2B3356');
  estrela(g, 0, -74, 5, 10, 4.5, '#FFD85C', 3);
  olho(g, -13, -40, 8, 11);
  olho(g, 13, -40, 8, 11);
  sobrancelhas(g, -52, 24, 6);
  forma(g, '#E9833A', () => caminho(g, [-4, -30, 34, -22, -4, -18]), 20, 8, -24);
  for (let i = 0; i < 5; i++) elipse(g, -16 + i * 8, -8 + Math.sin((i / 4) * Math.PI) * 4 - 4, 2.6, 2.6, CORES.tinta, false);
}

/** Um dos Gêmeos Trenó: o trenó de madeira com a criança de gorro. */
function treno(g: G, cor: string, gorro: string, laco: boolean) {
  g.translate(80, 82);
  // as lâminas
  for (const [largura, tom] of [[11, CORES.tinta], [5, '#C9CFD8']] as const) {
    g.strokeStyle = tom;
    traco(g, largura, () => {
      g.moveTo(-60, 40);
      g.quadraticCurveTo(-74, 62, -44, 62);
      g.lineTo(44, 62);
      g.quadraticCurveTo(74, 62, 60, 40);
      for (const x of [-30, 30]) {
        g.moveTo(x, 40);
        g.lineTo(x, 60);
      }
    });
  }
  g.strokeStyle = CORES.tinta;
  // a criança
  bola(g, 0, 6, 30, 28, cor);
  bola(g, 0, -28, 28, 26, '#F6D9B0');
  forma(g, gorro, () => {
    g.moveTo(-27, -38);
    g.bezierCurveTo(-22, -74, 22, -74, 27, -38);
    g.quadraticCurveTo(0, -48, -27, -38);
  }, 26, 0, -52);
  bola(g, 0, -66, 9, 8, '#FFF6E0');
  if (laco) {
    for (const lado of [-1, 1]) forma(g, '#FFD85C', () => caminho(g, [lado * 16, -48, lado * 34, -60, lado * 32, -38]), 9, lado * 27, -49);
    bola(g, 0, 0, 1, 1, cor);
  }
  olho(g, -10, -26, 7, 9);
  olho(g, 10, -26, 7, 9);
  sobrancelhas(g, -37, 19, 5);
  forma(g, '#4A1420', () => {
    g.moveTo(-8, -11);
    g.quadraticCurveTo(0, -2, 8, -11);
    g.closePath();
  }, 8, 0, -8);
  // o trenó na frente
  forma(g, '#A8703E', () => g.roundRect(-58, 18, 116, 26, 12), 56, 0, 30);
  traco(g, 2.5, () => {
    g.moveTo(-50, 31);
    g.lineTo(50, 31);
  });
  maos(g, cor, 24, 2, 26, 16, 8);
}

/** Tio Peludão, chefão da área: o grandalhão peludo do alto da serra. */
function peludao(g: G) {
  g.translate(140, 140);
  pes(g, '#8FA8C0', 46, 102);
  // braços grossos
  for (const lado of [-1, 1]) {
    fofura(g, '#E9F2F8', [[lado * 78, -8, 24], [lado * 96, 18, 23], [lado * 100, 46, 22]], CORES.tinta, 3.5);
    bola(g, lado * 102, 66, 22, 18, '#8FA8C0');
    traco(g, 2.5, () => {
      for (const d of [-8, 3]) {
        g.moveTo(lado * 102 + d, 72);
        g.lineTo(lado * 102 + d + 2, 82);
      }
    });
  }
  fofura(g, '#F4FAFD', [
    [-44, -52, 36], [0, -68, 42], [44, -52, 36], [-64, -10, 36], [64, -10, 36], [-58, 34, 36], [58, 34, 36],
    [-30, 66, 36], [30, 66, 36], [0, 12, 70], [0, 72, 34],
  ], CORES.tinta, 4);
  // sombra do pelo
  for (const [x, y] of [[-50, 44], [-16, 78], [34, 70], [56, 24], [-64, -4]])
    traco(g, 2.5, () => {
      g.moveTo(x - 9, y);
      g.quadraticCurveTo(x, y + 10, x + 9, y);
    });
  // chifres
  for (const lado of [-1, 1])
    forma(g, '#B9935A', () => {
      g.moveTo(lado * 34, -86);
      g.bezierCurveTo(lado * 62, -96, lado * 74, -116, lado * 64, -130);
      g.bezierCurveTo(lado * 58, -108, lado * 44, -104, lado * 22, -100);
      g.closePath();
    }, 26, lado * 48, -108);
  // o rosto azulado
  bola(g, 0, -20, 52, 46, '#A9CFE4');
  olho(g, -18, -32, 11, 14);
  olho(g, 18, -32, 11, 14);
  sobrancelhas(g, -50, 34, 8);
  bola(g, 0, -10, 14, 10, '#4F6A86');
  forma(g, '#4A1420', () => {
    g.moveTo(-28, 8);
    g.quadraticCurveTo(0, 36, 28, 8);
    g.quadraticCurveTo(0, 14, -28, 8);
  }, 26, 0, 16);
  for (const lado of [-1, 1]) forma(g, '#FFFDF4', () => caminho(g, [lado * 18, 10, lado * 10, 12, lado * 14, 22]), 6, lado * 14, 14);
  // topete
  fofura(g, '#DCEBF5', [[-14, -74, 13], [4, -82, 15], [20, -72, 11]], CORES.tinta, 3);
}

/** Os tiros e objetos dos chefes da serra, sempre com o rosa de perigo. */
function tirosDaSerra(cena: Phaser.Scene) {
  const R = CORES.perigo;
  const claro = '#FFE3EE';
  redondo(cena, 'gota-choco-c3', 26, (g) => {
    forma(g, R, () => {
      g.moveTo(0, -12);
      g.bezierCurveTo(11, 1, 9, 11, 0, 11);
      g.bezierCurveTo(-9, 11, -11, 1, 0, -12);
    }, 11, 0, 2);
    elipse(g, 0, 4, 4.5, 4.5, '#7A4A2A', false);
  });
  redondo(cena, 'sino-c3', 30, (g) => {
    forma(g, R, () => {
      g.moveTo(-11, 7);
      g.bezierCurveTo(-7, 2, -10, -12, 0, -12);
      g.bezierCurveTo(10, -12, 7, 2, 11, 7);
      g.closePath();
    }, 12, 0, -2);
    bola(g, 0, 10, 4, 4, '#FFD85C');
  });
  redondo(cena, 'risco-c3', 24, (g) => {
    forma(g, R, () => caminho(g, [0, -11, 4, -3, 11, 0, 4, 3, 0, 11, -4, 3, -11, 0, -4, -3]), 11, 0, 0);
    elipse(g, 0, 0, 3, 3, claro, false);
  });
  redondo(cena, 'bola-neve-c3', 46, (g) => {
    g.lineWidth = 3;
    fofura(g, R, [[-6, -3, 12], [7, -5, 11], [3, 7, 12], [-8, 8, 9]], CORES.tinta, 3);
    elipse(g, -2, -3, 9, 8, '#FFF2F8', false);
  });
  redondo(cena, 'cenoura-c3', 62, (g) => {
    g.lineWidth = 3;
    // aponta para baixo; o golpe gira para o rumo dele
    forma(g, R, () => caminho(g, [-11, -18, 11, -18, 0, 28]), 22, 0, 0);
    traco(g, 2, () => {
      for (const y of [-8, 3]) {
        g.moveTo(-6, y);
        g.lineTo(2, y + 3);
      }
    });
    for (const x of [-7, 0, 7]) forma(g, '#5E9C4A', () => g.ellipse(x, -24, 4, 8, x / 18, 0, TAU), 8, x, -24);
  });
  redondo(cena, 'cabeca-c3', 62, (g) => {
    g.lineWidth = 3.5;
    bola(g, 0, 0, 26, 25, '#FFFFFF');
    olho(g, -9, -6, 6, 8);
    olho(g, 9, -6, 6, 8);
    sobrancelhas(g, -15, 17, 5);
    forma(g, R, () => caminho(g, [-4, 2, 24, 8, -4, 12]), 14, 6, 7);
    traco(g, 4, () => g.arc(0, 0, 29, 0.3, 2.8));
    g.save();
    g.strokeStyle = R;
    traco(g, 4, () => g.arc(0, 0, 29, 3.6, 5.8));
    g.restore();
  });
  redondo(cena, 'treninho-c3', 62, (g) => {
    g.lineWidth = 3;
    forma(g, R, () => g.roundRect(-24, -9, 48, 18, 8), 24, 0, 0);
    g.save();
    g.strokeStyle = '#C9CFD8';
    traco(g, 4, () => {
      g.moveTo(-24, 15);
      g.quadraticCurveTo(-30, 21, -18, 21);
      g.lineTo(20, 21);
      g.quadraticCurveTo(30, 21, 26, 12);
    });
    g.restore();
    elipse(g, 0, 0, 14, 4, claro, false);
  });
}

export function criarAreaDaSerra(cena: Phaser.Scene) {
  criarChefesDaSerra(cena);
  criarMapaDaSerra(cena);
  if (!cena.textures.exists('ceu-serra')) textura(cena, 'ceu-serra', 400, 900, ceu);
}

/** Chefes, inimigos e tiros (o Arquivo usa sem o mapa nem o céu). */
export function criarChefesDaSerra(cena: Phaser.Scene) {
  if (cena.textures.exists('elite-chaleira')) return;
  inimigosDaSerra(cena);
  tirosDaSerra(cena);
  textura(cena, 'elite-chaleira', 230, 216, chaleira);
  textura(cena, 'elite-patinho', 220, 204, patinho);
  textura(cena, 'elite-boneco', 210, 212, boneco);
  textura(cena, 'elite-treno', 160, 164, (g) => treno(g, '#C9452F', '#3F7F9A', false));
  textura(cena, 'elite-treno2', 160, 164, (g) => treno(g, '#3F8A5A', '#8A5AB0', true));
  textura(cena, 'elite-peludao', 280, 282, peludao);
}
