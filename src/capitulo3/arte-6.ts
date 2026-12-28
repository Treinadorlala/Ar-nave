/** Desenhos do capítulo 3, área 6 (vulcão): céu, chefes e os tiros deles. Só são criados quando a área é aberta. */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { aquarela, bola, braco, elipse, forma, luva, olho, sorteio, textura, traco } from '../arte';
import { boca } from '../arte-elites';
import { TAU, caminho, maos, pes, redondo, rosto, type G } from '../capitulo2/pintar';
import { inimigosDoVulcao } from './inimigos-6';
import { criarMapaDoVulcao } from './mapa-6';

function ceu(g: G) {
  const fundo = g.createLinearGradient(0, 0, 0, 900);
  fundo.addColorStop(0, '#2A1620');
  fundo.addColorStop(0.55, '#5A2A2A');
  fundo.addColorStop(1, '#8A4A30');
  g.fillStyle = fundo;
  g.fillRect(0, 0, 400, 900);
  aquarela(g, 400, 900, ['rgba(255,170,90,.12)', 'rgba(30,10,20,.24)', 'rgba(180,80,60,.14)'], 80, 90, 913);
  const acaso = sorteio(919);
  for (let i = 0; i < 70; i++) {
    g.fillStyle = `rgba(255,${150 + Math.floor(acaso() * 60)},90,${0.2 + acaso() * 0.25})`;
    g.beginPath();
    g.arc(acaso() * 400, acaso() * 900, 1 + acaso() * 2, 0, TAU);
    g.fill();
  }
}

/** Uma fumacinha de três bolas. */
function fumaca(g: G, x: number, y: number, r: number, cor = '#B9B2AC') {
  bola(g, x - r * 0.8, y + r * 0.2, r * 0.8, r * 0.75, cor);
  bola(g, x + r * 0.8, y + r * 0.1, r * 0.85, r * 0.8, cor);
  bola(g, x, y - r * 0.3, r, r * 0.95, cor);
}

/** Uma rachadura acesa: traço largo escuro e, por dentro, o laranja. */
function rachadura(g: G, pontos: number[]) {
  g.save();
  for (const [cor, largura] of [[CORES.tinta, 7], ['#FF9A3C', 3.5]] as const) {
    g.strokeStyle = cor;
    traco(g, largura, () => {
      g.moveTo(pontos[0], pontos[1]);
      for (let i = 2; i < pontos.length; i += 2) g.lineTo(pontos[i], pontos[i + 1]);
    });
  }
  g.restore();
}

/** Seu Carvão: um pedaço de carvão de chapéu-coco, com brasa nas rachaduras. */
function carvao(g: G) {
  g.translate(120, 122);
  maos(g, '#3A3036', 66, 18, 30, -26, 10);
  pes(g, '#2A2228', 30, 74);
  g.lineWidth = 6;
  forma(g, '#4A3E44', () => caminho(g, [-70, -20, -46, -56, -4, -62, 40, -58, 72, -24, 76, 26, 50, 68, 4, 76, -46, 66, -76, 24]), 80, 0, 8);
  // as faces do carvão
  g.save();
  g.strokeStyle = 'rgba(255,240,230,.18)';
  traco(g, 3, () => {
    g.moveTo(-46, -56);
    g.lineTo(-52, 0);
    g.lineTo(-76, 24);
    g.moveTo(40, -58);
    g.lineTo(52, -6);
    g.lineTo(76, 26);
  });
  g.restore();
  rachadura(g, [-66, 14, -46, 22, -52, 44, -36, 58]);
  rachadura(g, [62, -16, 48, 2, 58, 24]);
  rachadura(g, [8, 74, 14, 56, 34, 54]);
  rosto(g, -10, 1.3, { bravo: true });
  // o chapéu-coco
  forma(g, '#C9452F', () => {
    g.moveTo(-34, -60);
    g.bezierCurveTo(-34, -108, 34, -108, 34, -60);
    g.closePath();
  }, 36, 0, -78);
  forma(g, '#C9452F', () => g.ellipse(0, -59, 52, 9, 0, 0, TAU), 52, 0, -59);
  forma(g, '#2B1D17', () => g.roundRect(-33, -74, 66, 10, 3), 34, 0, -69);
  fumaca(g, 54, -76, 11);
}

/** Dona Pimenta: uma pimenta vermelha de laço e avental. */
function pimenta(g: G) {
  g.translate(115, 124);
  maos(g, '#C9452F', 42, 8, 40, -34, 10);
  pes(g, '#7A2A22', 20, 84);
  g.lineWidth = 5;
  forma(g, '#C9452F', () => {
    g.moveTo(-26, -62);
    g.bezierCurveTo(-62, -54, -58, 26, -30, 60);
    g.bezierCurveTo(-8, 88, 30, 82, 46, 96);
    g.bezierCurveTo(48, 66, 58, 30, 52, -20);
    g.bezierCurveTo(46, -58, 18, -70, -26, -62);
  }, 66, 0, 12);
  elipse(g, -34, -18, 7, 26, 'rgba(255,255,255,.45)', false);
  // o cabinho com folhas
  braco(g, '#4F7A3A', [0, -62, 6, -86, 24, -94], 8);
  for (const lado of [-1, 1]) forma(g, '#5E9C4A', () => {
    g.moveTo(0, -62);
    g.quadraticCurveTo(lado * 26, -82, lado * 44, -58);
    g.quadraticCurveTo(lado * 22, -52, 0, -62);
  }, 40, lado * 20, -64);
  // o laço
  for (const l of [-1, 1]) forma(g, '#E9B23A', () => caminho(g, [30, -58, 30 + l * 22, -70, 30 + l * 22, -44]), 14, 30 + l * 12, -58);
  bola(g, 30, -58, 6, 6, '#E9B23A');
  rosto(g, -20, 1.15, { bochecha: true });
  forma(g, '#FFF6E0', () => caminho(g, [-26, 34, 26, 34, 32, 66, -18, 66]), 30, 2, 50);
  forma(g, '#5E9C4A', () => g.roundRect(-10, 44, 20, 14, 3), 10, 0, 51);
}

/** Um dos Irmãos Pedra-Pomes, centrado em (x, 0). */
function pomes(g: G, x: number, cor: string, lado: number) {
  g.save();
  g.translate(x, 0);
  braco(g, cor, [lado * 38, 8, lado * 62, 0, lado * 58, -26], 10);
  luva(g, lado * 58, -26, 14, lado);
  pes(g, '#4A3A36', 18, 56);
  g.lineWidth = 5;
  forma(g, cor, () => caminho(g, [-42, -24, -20, -48, 18, -46, 44, -20, 42, 30, 16, 52, -22, 50, -46, 22]), 50, 0, 2);
  // os furinhos da pedra-pomes
  for (const [px, py, r] of [[-28, -18, 6], [26, -26, 5], [30, 24, 7], [-30, 28, 5], [-4, -36, 4]]) elipse(g, px, py, r, r * 0.8, 'rgba(60,45,40,.55)', false);
  rosto(g, -4, 1, { bravo: lado < 0, bochecha: lado > 0 });
  forma(g, lado < 0 ? '#C9452F' : '#3F6A8A', () => caminho(g, [-36, -34, -4, -56, 36, -36, 0, -40]), 36, 0, -44);
  g.restore();
}

function irmaosPomes(g: G) {
  g.translate(140, 112);
  pomes(g, -62, '#B9A89A', -1);
  pomes(g, 62, '#9E9490', 1);
}

/** Capitão Fumaça: uma caldeirinha de canos, de quepe e bigode. */
function capitao(g: G) {
  g.translate(125, 134);
  for (const lado of [-1, 1]) {
    // os canos dos ombros soltando fumaça
    braco(g, '#8A8FA6', [lado * 48, -20, lado * 84, -22, lado * 84, -52], 16);
    forma(g, '#C9A43A', () => g.roundRect(lado * 84 - 13, -62, 26, 12, 4), 13, lado * 84, -56);
    fumaca(g, lado * 84, -84, 12);
    braco(g, '#3F6A6A', [lado * 46, 18, lado * 72, 30, lado * 70, 6], 10);
    luva(g, lado * 70, 6, 14, lado);
  }
  pes(g, '#2A3A44', 28, 74);
  g.lineWidth = 6;
  forma(g, '#3F6A6A', () => g.roundRect(-56, -44, 112, 114, 28), 62, 0, 10);
  // os rebites e o medidor
  for (const x of [-42, 42]) for (const y of [-28, 54]) bola(g, x, y, 5, 5, '#C9A43A');
  bola(g, 0, 44, 18, 18, '#F3E7CC');
  traco(g, 3, () => {
    g.moveTo(0, 44);
    g.lineTo(9, 35);
  });
  bola(g, 0, 44, 3, 3, '#C9452F');
  rosto(g, -14, 1.2, { bravo: true, semBoca: true });
  forma(g, '#F3F1EA', () => {
    g.moveTo(0, 6);
    g.bezierCurveTo(14, -6, 34, 8, 48, -2);
    g.bezierCurveTo(44, 22, 18, 24, 0, 14);
    g.bezierCurveTo(-18, 24, -44, 22, -48, -2);
    g.bezierCurveTo(-34, 8, -14, -6, 0, 6);
  }, 36, 0, 10);
  // o quepe
  forma(g, '#2F4668', () => caminho(g, [-40, -44, -34, -78, 34, -78, 40, -44]), 40, 0, -60);
  forma(g, '#1F2E44', () => g.ellipse(0, -44, 48, 8, 0, 0, TAU), 48, 0, -44);
  bola(g, 0, -62, 10, 10, '#E9B23A');
}

/** Dona Caldeira: uma caldeira enorme, de tampa saltando, coque de vapor e o convite no avental. */
function caldeira(g: G) {
  g.translate(150, 158);
  for (const lado of [-1, 1]) {
    braco(g, '#6A4A52', [lado * 86, -6, lado * 122, -2, lado * 114, -40], 16);
    luva(g, lado * 114, -40, 22, lado);
    // os pés da caldeira e o fogo embaixo
    forma(g, '#4A323A', () => caminho(g, [lado * 40, 74, lado * 74, 68, lado * 84, 104, lado * 52, 106]), 26, lado * 62, 90);
  }
  for (const [x, a] of [[-34, 26], [0, 36], [34, 26]]) {
    forma(g, '#FF9A3C', () => {
      g.moveTo(x - 16, 110);
      g.quadraticCurveTo(x - 20, 110 - a * 0.6, x, 110 - a);
      g.quadraticCurveTo(x + 4, 110 - a * 0.6, x + 16, 110);
      g.closePath();
    }, 18, x, 100);
  }
  g.lineWidth = 7;
  forma(g, '#6A4A52', () => {
    g.moveTo(-86, -38);
    g.bezierCurveTo(-118, 36, -84, 92, 0, 92);
    g.bezierCurveTo(84, 92, 118, 36, 86, -38);
    g.closePath();
  }, 104, 0, 24);
  // o caldo que transborda pela boca
  forma(g, '#F08A2E', () => {
    g.moveTo(-90, -44);
    g.lineTo(90, -44);
    g.bezierCurveTo(92, -14, 70, -8, 66, -24);
    g.bezierCurveTo(56, -40, 44, -10, 32, -22);
    g.bezierCurveTo(20, -36, -24, -30, -36, -16);
    g.bezierCurveTo(-50, -4, -60, -38, -70, -22);
    g.bezierCurveTo(-80, -6, -94, -22, -90, -44);
  }, 80, 0, -30);
  forma(g, '#4A323A', () => g.roundRect(-96, -52, 192, 18, 9), 96, 0, -43);
  rosto(g, 6, 1.7, { bravo: true, semBoca: true });
  boca(g, 52, 22);
  // o convite preso no avental
  forma(g, '#FFF6E0', () => g.roundRect(46, 46, 34, 24, 3), 18, 63, 58);
  traco(g, 2.5, () => {
    g.moveTo(46, 46);
    g.lineTo(63, 60);
    g.lineTo(80, 46);
  });
  bola(g, 63, 60, 5, 5, '#C9452F');
  // a tampa saltando, com o pegador, e o vapor por baixo dela
  fumaca(g, -52, -62, 14, '#E4DCD6');
  fumaca(g, 56, -66, 12, '#E4DCD6');
  g.save();
  g.translate(-6, -78);
  g.rotate(-0.12);
  forma(g, '#C9A43A', () => {
    g.moveTo(-70, 6);
    g.bezierCurveTo(-60, -34, 60, -34, 70, 6);
    g.closePath();
  }, 70, 0, -10);
  forma(g, '#8A6A2A', () => g.roundRect(-76, 2, 152, 12, 6), 76, 0, 8);
  bola(g, 0, -28, 13, 11, '#C9452F');
  g.restore();
  fumaca(g, 4, -132, 12, '#E4DCD6');
}

/** Os tiros e objetos dos chefes do vulcão, sempre com o rosa de perigo. */
function tirosDoVulcao(cena: Phaser.Scene) {
  const R = CORES.perigo;
  const claro = '#FFE3EE';
  redondo(cena, 'brasa-c3f', 26, (g) => {
    forma(g, R, () => {
      g.moveTo(0, -11);
      g.quadraticCurveTo(3, -4, 8, 1);
      g.bezierCurveTo(10, 12, -10, 12, -8, 1);
      g.quadraticCurveTo(-3, -4, 0, -11);
    }, 10, 0, 1);
    elipse(g, 0, 3, 3, 4, claro, false);
  });
  redondo(cena, 'semente-c3f', 24, (g) => {
    forma(g, R, () => g.ellipse(0, 0, 7, 10, 0.5, 0, TAU), 10, 0, 0);
    elipse(g, -2, -3, 2, 3, claro, false);
  });
  // a pimentinha que persegue: a ponta vai na frente
  redondo(cena, 'pimenta-c3f', 40, (g) => {
    g.lineWidth = 3;
    forma(g, R, () => {
      g.moveTo(-9, -10);
      g.bezierCurveTo(-13, 3, -5, 12, 2, 18);
      g.bezierCurveTo(6, 8, 12, 0, 10, -10);
      g.bezierCurveTo(4, -15, -4, -15, -9, -10);
    }, 16, 0, 2);
    braco(g, '#5E9C4A', [0, -13, 0, -16, 3, -18], 4);
    olho(g, -4, -5, 2.5, 3.5);
    olho(g, 4, -5, 2.5, 3.5);
  });
  redondo(cena, 'pedrona-c3f', 62, (g) => {
    g.lineWidth = 3;
    forma(g, R, () => caminho(g, [-24, -10, -12, -26, 10, -27, 25, -12, 26, 10, 12, 26, -12, 25, -26, 9]), 28, 0, 0);
    for (const [x, y, r] of [[-11, -10, 5], [10, 4, 6], [-6, 13, 3.5], [12, -13, 3]]) elipse(g, x, y, r, r * 0.8, claro, false);
  });
  redondo(cena, 'engrenagem-c3f', 56, (g) => {
    g.lineWidth = 3;
    forma(g, R, () => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        const r = i % 2 ? 17 : 25;
        for (const d of [-0.13, 0.13]) g.lineTo(Math.cos(a + d) * r, Math.sin(a + d) * r);
      }
      g.closePath();
    }, 25, 0, 0);
    bola(g, 0, 0, 8, 8, claro);
  });
  redondo(cena, 'fumo-c3f', 26, (g) => {
    g.lineWidth = 2;
    for (const [x, y, r] of [[-4, 2, 6], [4, 3, 6], [0, -3, 7]]) bola(g, x, y, r, r, R);
    elipse(g, -2, -4, 2.5, 2.5, claro, false);
  });
}

export function criarAreaDoVulcao(cena: Phaser.Scene) {
  criarChefesDoVulcao(cena);
  criarMapaDoVulcao(cena);
  if (!cena.textures.exists('ceu-vulcao')) textura(cena, 'ceu-vulcao', 400, 900, ceu);
}

/** Chefes, inimigos e tiros (o Arquivo usa sem o mapa nem o céu). */
export function criarChefesDoVulcao(cena: Phaser.Scene) {
  if (cena.textures.exists('elite-carvao')) return;
  inimigosDoVulcao(cena);
  tirosDoVulcao(cena);
  textura(cena, 'elite-carvao', 240, 240, carvao);
  textura(cena, 'elite-pimenta', 230, 240, pimenta);
  textura(cena, 'elite-pomes', 280, 224, irmaosPomes);
  textura(cena, 'elite-fumaca', 250, 244, capitao);
  textura(cena, 'elite-caldeira', 300, 292, caldeira);
}
