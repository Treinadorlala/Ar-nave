/** Desenhos do capítulo 3, área 4 (deserto): céu, chefes e os tiros deles. Só são criados quando a área é aberta. */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { aquarela, bola, braco, elipse, fofura, forma, olho, sorteio, textura, traco } from '../arte';
import { sobrancelhas } from '../arte-elites';
import { TAU, caminho, maos, pes, redondo, rosto, type G } from '../capitulo2/pintar';
import { inimigosDoDeserto } from './inimigos-4';
import { criarMapaDoDeserto } from './mapa-4';

function ceu(g: G) {
  const fundo = g.createLinearGradient(0, 0, 0, 900);
  fundo.addColorStop(0, '#5C6E96');
  fundo.addColorStop(0.55, '#B8A8A0');
  fundo.addColorStop(1, '#D9C098');
  g.fillStyle = fundo;
  g.fillRect(0, 0, 400, 900);
  aquarela(g, 400, 900, ['rgba(255,240,215,.18)', 'rgba(110,70,90,.14)', 'rgba(220,180,120,.16)'], 70, 90, 713);
  const acaso = sorteio(719);
  for (let i = 0; i < 90; i++) elipse(g, acaso() * 400, acaso() * 900, 1.3, 1.3, 'rgba(255,235,200,.55)', false);
}

/** Seu Camaleão: olhos saltados, rabo enrolado e chapéu de explorador. */
function camaleao(g: G) {
  g.translate(115, 108);
  // o rabo em caracol
  for (const [largura, cor] of [[26, CORES.tinta], [19, '#7FA35A']] as const) {
    g.strokeStyle = cor;
    traco(g, largura, () => {
      g.moveTo(34, 46);
      g.bezierCurveTo(100, 66, 104, -8, 68, 2);
      g.bezierCurveTo(48, 10, 58, 40, 76, 28);
    });
  }
  g.strokeStyle = CORES.tinta;
  maos(g, '#7FA35A', 44, 24, 40, 12, 10);
  pes(g, '#5E7F44', 26, 76);
  bola(g, -4, 26, 50, 48, '#8CB264');
  // barriga e manchas
  elipse(g, -4, 40, 30, 30, '#E6DCA8');
  for (const [x, y, r] of [[-40, 14, 7], [34, 10, 8], [-34, 46, 5], [30, 48, 6]]) elipse(g, x, y, r, r, '#C9883A', false);
  bola(g, -4, -24, 46, 36, '#9CC272');
  // os olhos em torre
  for (const lado of [-1, 1]) {
    bola(g, -4 + lado * 34, -40, 18, 18, '#8CB264');
    olho(g, -4 + lado * 34, -40, 10, 12);
  }
  sobrancelhas(g, -26, 22, 6);
  forma(g, '#4A1420', () => {
    g.moveTo(-30, -12);
    g.quadraticCurveTo(-4, 14, 22, -12);
    g.quadraticCurveTo(-4, -2, -30, -12);
  }, 26, -4, -4);
  // chapéu de explorador
  forma(g, '#D9C79A', () => {
    g.moveTo(-32, -54);
    g.bezierCurveTo(-30, -92, 24, -92, 26, -54);
    g.closePath();
  }, 30, -4, -72);
  bola(g, -3, -53, 46, 7, '#C4AE7C');
  forma(g, '#8A5A38', () => g.rect(-30, -64, 55, 7), 28, -3, -60);
}

/** Dona Cacto: a senhora cacto no vaso, com flor no alto. */
function donaCacto(g: G) {
  g.translate(120, 126);
  for (const lado of [-1, 1]) {
    braco(g, '#4F7A44', [lado * 40, 2, lado * 78, 6, lado * 76, -46], 24);
    bola(g, lado * 76, -52, 14, 16, '#6E9C56');
  }
  bola(g, 0, -12, 48, 70, '#6E9C56');
  traco(g, 2.5, () => {
    for (const x of [-28, 28]) {
      g.moveTo(x, -64);
      g.quadraticCurveTo(x * 1.4, -10, x, 46);
    }
  });
  // espinhos
  for (const [x, y] of [[-44, -30], [44, -30], [-47, 4], [47, 4], [-30, -66], [30, -66], [-86, -40], [86, -40], [-84, -10], [84, -10]])
    traco(g, 2.5, () => {
      g.moveTo(x - 5, y - 4);
      g.lineTo(x, y);
      g.lineTo(x + 5, y - 4);
    });
  // o vaso
  forma(g, '#C9704A', () => caminho(g, [-46, 46, 46, 46, 34, 88, -34, 88]), 44, 0, 66);
  forma(g, '#D8825A', () => g.roundRect(-52, 36, 104, 16, 6), 50, 0, 44);
  for (const x of [-20, 0, 20]) elipse(g, x, 68, 4, 4, '#F6E7C4', false);
  // a flor
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    elipse(g, Math.cos(a) * 14, -84 + Math.sin(a) * 12, 11, 11, '#E8739A');
  }
  bola(g, 0, -84, 10, 9, '#FFD85C');
  rosto(g, -20, 1.2, { bochecha: true });
}

/** Irmãs Miragem: a moça de véu que parece feita de areia e ar. */
function miragem(g: G) {
  g.translate(86, 108);
  // a cauda de vento, no lugar dos pés
  forma(g, '#C99AC0', () => {
    g.moveTo(-44, 24);
    g.bezierCurveTo(-30, 64, -6, 58, 2, 92);
    g.bezierCurveTo(8, 66, 38, 62, 44, 24);
    g.closePath();
  }, 44, 0, 46);
  // o véu
  forma(g, '#7FA8B8', () => {
    g.moveTo(-50, -44);
    g.bezierCurveTo(-44, -110, 44, -110, 50, -44);
    g.bezierCurveTo(58, -8, 66, 14, 60, 40);
    g.bezierCurveTo(50, 20, 42, 26, 36, 6);
    g.quadraticCurveTo(0, 26, -36, 6);
    g.bezierCurveTo(-42, 26, -50, 20, -60, 40);
    g.bezierCurveTo(-66, 14, -58, -8, -50, -44);
  }, 62, 0, -30);
  maos(g, '#E6C0A0', 40, 16, 23, 6, 9);
  bola(g, 0, 18, 34, 30, '#D8A8C8');
  bola(g, 0, -34, 36, 34, '#F0CFAE');
  // a franja e a joia na testa
  forma(g, '#5A3A58', () => {
    g.moveTo(-36, -40);
    g.bezierCurveTo(-32, -82, 32, -82, 36, -40);
    g.quadraticCurveTo(18, -60, 0, -56);
    g.quadraticCurveTo(-18, -60, -36, -40);
  }, 34, 0, -60);
  bola(g, 0, -62, 6, 7, '#5FC7D8');
  olho(g, -13, -34, 8, 11);
  olho(g, 13, -34, 8, 11);
  sobrancelhas(g, -47, 24, 6);
  // o lenço no rosto
  forma(g, '#A8708F', () => {
    g.moveTo(-32, -20);
    g.quadraticCurveTo(0, -12, 32, -20);
    g.quadraticCurveTo(22, 14, 0, 16);
    g.quadraticCurveTo(-22, 14, -32, -20);
  }, 30, 0, -6);
  for (let x = -20; x <= 20; x += 10) elipse(g, x, -11 + Math.abs(x) * -0.12, 3, 3, '#FFD85C', false);
}

/** Dona Duna, chefona da área: o montão de areia com coroa de pedras. */
function duna(g: G) {
  g.translate(140, 138);
  // braços de areia
  for (const lado of [-1, 1]) {
    fofura(g, '#C9A870', [[lado * 80, 8, 24], [lado * 102, -12, 20], [lado * 108, -38, 17]], CORES.tinta, 3.5);
    for (const [dx, dy] of [[-10, -14], [2, -18], [13, -11]]) bola(g, lado * 108 + dx, -38 + dy, 7, 8, '#D9BC85');
  }
  // o monte
  forma(g, '#D9BC85', () => {
    g.moveTo(-116, 96);
    g.bezierCurveTo(-86, 74, -82, -70, -8, -82);
    g.quadraticCurveTo(2, -100, 22, -94);
    g.quadraticCurveTo(14, -86, 16, -80);
    g.bezierCurveTo(82, -62, 84, 72, 116, 96);
    g.quadraticCurveTo(60, 112, 0, 104);
    g.quadraticCurveTo(-60, 112, -116, 96);
  }, 100, 0, 10);
  // as camadas de areia
  g.save();
  g.strokeStyle = 'rgba(120,80,40,.55)';
  for (const [y, l] of [[56, 74], [76, 90]])
    traco(g, 4, () => {
      g.moveTo(-l, y);
      g.quadraticCurveTo(-l / 2, y - 12, 0, y);
      g.quadraticCurveTo(l / 2, y + 12, l, y);
    });
  g.restore();
  // coroa de pedras
  for (const [x, y, r, cor] of [[-38, -68, 11, '#5FC7D8'], [-6, -86, 14, '#E8739A'], [32, -74, 11, '#8AB86A']] as const)
    forma(g, cor, () => caminho(g, [x, y - r * 1.4, x + r, y, x, y + r * 0.7, x - r, y]), r, x, y);
  // o rosto
  for (const lado of [-1, 1]) {
    olho(g, lado * 24, -30, 14, 18);
    traco(g, 3, () => {
      for (const d of [-8, 0, 8]) {
        g.moveTo(lado * 24 + d, -47 - (d ? 0 : 3));
        g.lineTo(lado * 24 + d * 1.4, -55 - (d ? 0 : 3));
      }
    });
  }
  sobrancelhas(g, -58, 44, 9);
  forma(g, '#8A2F3A', () => {
    g.moveTo(-34, 4);
    g.quadraticCurveTo(0, 44, 34, 4);
    g.quadraticCurveTo(0, 16, -34, 4);
  }, 30, 0, 18);
  for (const lado of [-1, 1]) elipse(g, lado * 50, -4, 13, 8, 'rgba(232,115,154,.6)', false);
}

/** Os tiros e objetos dos chefes do deserto, sempre com o rosa de perigo. */
function tirosDoDeserto(cena: Phaser.Scene) {
  const R = CORES.perigo;
  const claro = '#FFE3EE';
  redondo(cena, 'escama-c3', 26, (g) => {
    forma(g, R, () => caminho(g, [0, -11, 9, 0, 0, 11, -9, 0]), 11, 0, 0);
    elipse(g, 0, 0, 3.5, 4.5, '#D6F0B0', false);
  });
  redondo(cena, 'flor-c3', 32, (g) => {
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      elipse(g, Math.cos(a) * 7, Math.sin(a) * 7, 6.5, 6.5, R);
    }
    bola(g, 0, 0, 5, 5, '#FFD85C');
  });
  redondo(cena, 'reflexo-c3', 26, (g) => {
    bola(g, 0, 0, 10, 10, R);
    elipse(g, -2, -2, 5, 5, claro, false);
    elipse(g, 1, 1, 3, 3, R, false);
  });
  redondo(cena, 'pedrinha-c3', 24, (g) => {
    forma(g, R, () => caminho(g, [-8, -5, 1, -10, 9, -3, 7, 8, -3, 10, -10, 3]), 11, 0, 0);
    elipse(g, -2, -2, 3, 2.5, claro, false);
  });
  // o braço da Dona Cacto, que varre de um lado a outro
  redondo(cena, 'braco-c3', 62, (g) => {
    g.lineWidth = 3;
    forma(g, '#6E9C56', () => g.roundRect(-24, -11, 48, 22, 11), 24, 0, 0);
    for (const x of [-15, 0, 15])
      for (const lado of [-1, 1]) forma(g, R, () => caminho(g, [x - 5, lado * 10, x, lado * 22, x + 5, lado * 10]), 6, x, lado * 14);
  });
  redondo(cena, 'redemoinho-c3', 66, (g) => {
    g.lineWidth = 3;
    forma(g, '#D9BC85', () => caminho(g, [-27, -25, 27, -25, 6, 27, -6, 27]), 28, 0, -4);
    g.save();
    g.strokeStyle = R;
    traco(g, 4, () => {
      for (const [y, l] of [[-19, 22], [-7, 17], [5, 11], [16, 6]]) {
        g.moveTo(-l, y);
        g.quadraticCurveTo(0, y + 9, l, y - 3);
      }
    });
    g.restore();
  });
}

export function criarAreaDoDeserto(cena: Phaser.Scene) {
  criarChefesDoDeserto(cena);
  criarMapaDoDeserto(cena);
  if (!cena.textures.exists('ceu-deserto')) textura(cena, 'ceu-deserto', 400, 900, ceu);
}

/** Chefes, inimigos e tiros (o Arquivo usa sem o mapa nem o céu). */
export function criarChefesDoDeserto(cena: Phaser.Scene) {
  if (cena.textures.exists('elite-camaleao')) return;
  inimigosDoDeserto(cena);
  tirosDoDeserto(cena);
  textura(cena, 'elite-camaleao', 230, 220, camaleao);
  textura(cena, 'elite-cacto', 240, 240, donaCacto);
  textura(cena, 'elite-miragem', 172, 220, miragem);
  textura(cena, 'elite-duna', 280, 270, duna);
}
