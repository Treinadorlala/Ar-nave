/** Desenhos do capítulo 3, área 1 (praia): céu, chefes e os tiros deles. Só são criados quando o capítulo é aberto. */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { aquarela, bola, braco, elipse, estrela, fofura, forma, olho, sorteio, textura, traco } from '../arte';
import { sobrancelhas } from '../arte-elites';
import { TAU, caminho, maos, pes, redondo, rosto, type G } from '../capitulo2/pintar';
import { inimigosDaCosta } from './inimigos';
import { criarMapaDaCosta } from './mapa';
import { criarAreaDaMata } from './arte-2';
import { criarAreaDaSerra } from './arte-3';
import { criarAreaDoDeserto } from './arte-4';
import { criarAreaDaTempestade } from './arte-5';
import { criarAreaDoVulcao } from './arte-6';

function ceu(g: G) {
  const fundo = g.createLinearGradient(0, 0, 0, 900);
  fundo.addColorStop(0, '#2E86B0');
  fundo.addColorStop(0.55, '#8FD0D8');
  fundo.addColorStop(1, '#F7E3B0');
  g.fillStyle = fundo;
  g.fillRect(0, 0, 400, 900);
  aquarela(g, 400, 900, ['rgba(255,245,215,.2)', 'rgba(20,90,130,.12)', 'rgba(255,200,170,.14)'], 70, 90, 411);
  const acaso = sorteio(419);
  for (let i = 0; i < 12; i++) {
    const x = acaso() * 400, y = 80 + acaso() * 700;
    traco(g, 1.6, () => {
      g.moveTo(x - 7, y - 3);
      g.quadraticCurveTo(x - 3, y - 7, x, y);
      g.quadraticCurveTo(x + 3, y - 7, x + 7, y - 3);
    });
  }
}

/** Dona Concha: uma vieira cheia de pose, com a pérola de enfeite. */
function concha(g: G) {
  g.translate(100, 100);
  // a metade de cima, aberta para trás
  const leque = () => {
    g.moveTo(-22, 2);
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI + 0.25 + (i * (Math.PI - 0.5)) / 6;
      const x = Math.cos(a) * 82, y = Math.sin(a) * 80 - 2;
      if (!i) g.lineTo(x, y);
      else g.quadraticCurveTo(Math.cos(a - 0.21) * 96, Math.sin(a - 0.21) * 94 - 2, x, y);
    }
    g.lineTo(22, 2);
    g.closePath();
  };
  forma(g, '#F2A0BE', leque, 90, 0, -40);
  traco(g, 3, () => {
    for (let i = 1; i < 6; i++) {
      const a = Math.PI + 0.25 + (i * (Math.PI - 0.5)) / 6;
      g.moveTo(Math.cos(a) * 30, Math.sin(a) * 30);
      g.lineTo(Math.cos(a) * 76, Math.sin(a) * 74);
    }
  });
  // a metade de baixo, como um vestido
  forma(g, '#E27FA8', () => {
    g.moveTo(-64, 30);
    g.quadraticCurveTo(0, 10, 64, 30);
    g.quadraticCurveTo(40, 80, 0, 78);
    g.quadraticCurveTo(-40, 80, -64, 30);
  }, 60, 0, 40);
  traco(g, 3, () => {
    for (const x of [-30, 0, 30]) {
      g.moveTo(x, 34);
      g.lineTo(x * 0.55, 72);
    }
  });
  bola(g, 0, 0, 40, 38, '#FFE3D0');
  rosto(g, -6, 0.9, { bochecha: true });
  traco(g, 3, () => {
    for (const lado of [-1, 1]) {
      g.moveTo(lado * 21, -14);
      g.lineTo(lado * 31, -21);
      g.moveTo(lado * 23, -6);
      g.lineTo(lado * 34, -8);
    }
  });
  // colar e pérola na cabeça
  for (let i = -3; i <= 3; i++) bola(g, i * 11, 37 - Math.abs(i) * 3, 5.5, 5.5, '#FFF9F2');
  bola(g, 0, -48, 12, 12, '#FFF9F2');
  maos(g, '#F2A0BE', 40, 14, 34, -14);
}

/** Sargento Siri: siri azul de quepe e apito. */
function siri(g: G) {
  g.translate(105, 96);
  for (const lado of [-1, 1]) {
    for (const [y, dx] of [[20, 70], [34, 62], [46, 48]] as const) braco(g, '#3F6B9A', [lado * 34, y - 8, lado * dx, y, lado * (dx - 2), y + 24], 6);
    braco(g, '#4F86BC', [lado * 40, -2, lado * 76, -8, lado * 72, -32], 9);
    // as pinças
    forma(g, '#5E9CD0', () => {
      g.moveTo(lado * 68, -28);
      g.bezierCurveTo(lado * 104, -30, lado * 102, -82, lado * 82, -82);
      g.lineTo(lado * 76, -58);
      g.lineTo(lado * 68, -76);
      g.bezierCurveTo(lado * 46, -66, lado * 46, -34, lado * 68, -28);
    }, 34, lado * 74, -52);
  }
  forma(g, '#4F86BC', () => {
    g.moveTo(-60, 6);
    g.quadraticCurveTo(-48, -36, 0, -34);
    g.quadraticCurveTo(48, -36, 60, 6);
    g.quadraticCurveTo(46, 50, 0, 50);
    g.quadraticCurveTo(-46, 50, -60, 6);
  }, 62, 0, 4);
  rosto(g, -4, 1, { bravo: true, semBoca: true });
  forma(g, '#2F4668', () => g.ellipse(0, -36, 34, 18, 0, Math.PI, TAU), 34, 0, -44);
  forma(g, '#1F2F48', () => g.roundRect(-40, -38, 80, 9, 4), 40, 0, -34);
  estrela(g, 0, -46, 5, 8, 3.5, '#FFD85C', 7);
  // bigode e apito
  forma(g, '#2B1D17', () => caminho(g, [-24, 18, -4, 14, 4, 14, 24, 18, 10, 26, 0, 20, -10, 26]), 20, 0, 18);
  bola(g, 0, 34, 9, 9, '#D9A441');
  forma(g, '#D9A441', () => g.rect(3, 26, 18, 9), 10, 12, 30);
}

/** Capitão Baiacu: redondo, espinhudo e de quepe de capitão. */
function baiacu(g: G) {
  g.translate(100, 102);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + 0.1;
    if (a > 4.2 && a < 5.2) continue; // o quepe cobre o alto da cabeça
    const x = Math.cos(a), y = Math.sin(a);
    forma(g, '#E9933A', () => caminho(g, [x * 58 - y * 10, y * 56 + x * 10, x * 88, y * 84, x * 58 + y * 10, y * 56 - x * 10]), 18, x * 68, y * 66);
  }
  // barbatanas
  for (const lado of [-1, 1])
    forma(g, '#E9C46A', () => {
      g.moveTo(lado * 56, 8);
      g.quadraticCurveTo(lado * 96, -2, lado * 90, 26);
      g.quadraticCurveTo(lado * 76, 36, lado * 54, 28);
      g.closePath();
    }, 26, lado * 72, 16);
  bola(g, 0, 0, 66, 63, '#C9C25A');
  g.save();
  g.beginPath();
  g.ellipse(0, 0, 66, 63, 0, 0, TAU);
  g.clip();
  elipse(g, 0, 46, 62, 36, '#FFF3D6');
  g.restore();
  for (const [x, y] of [[-46, -12], [48, -6], [-38, 24], [42, 26]]) elipse(g, x, y, 5, 4, '#8E8A3A', false);
  rosto(g, -14, 1.05, { bravo: true, semBoca: true });
  forma(g, '#D8622F', () => g.ellipse(0, 22, 15, 10, 0, 0, TAU), 15, 0, 22);
  elipse(g, 0, 22, 7, 4, '#4A1420', false);
  // bigodes de capitão
  forma(g, '#FFFDF4', () => caminho(g, [-4, 14, -34, 14, -46, 30, -24, 24, -8, 26]), 26, -24, 20);
  forma(g, '#FFFDF4', () => caminho(g, [4, 14, 34, 14, 46, 30, 24, 24, 8, 26]), 26, 24, 20);
  forma(g, '#FFF6E0', () => g.ellipse(0, -55, 36, 20, 0, Math.PI, TAU), 36, 0, -66);
  forma(g, '#2F4668', () => g.roundRect(-38, -57, 76, 12, 4), 38, 0, -51);
  elipse(g, 0, -51, 5, 5, '#FFD85C');
}

/** Dona Maré Cheia: uma onda grande de vestido de espuma e coroa de conchas. */
function mare(g: G) {
  g.translate(130, 118);
  const espuma = (pontos: [number, number, number][]) => fofura(g, '#FFFDF4', pontos, CORES.tinta, 3);
  // a crista enrolando atrás
  forma(g, '#2F7A9A', () => {
    g.moveTo(-60, 40);
    g.bezierCurveTo(-118, -20, -70, -100, 8, -90);
    g.bezierCurveTo(70, -84, 96, -40, 82, -14);
    g.bezierCurveTo(70, -44, 40, -52, 34, -34);
    g.bezierCurveTo(64, -10, 66, 20, 60, 40);
    g.closePath();
  }, 110, -10, -30);
  espuma([[86, -16, 10], [78, -36, 13], [62, -56, 14], [40, -72, 14], [14, -84, 13], [-14, -86, 11]]);
  forma(g, '#4FA9C0', () => {
    g.moveTo(-96, 66);
    g.quadraticCurveTo(-52, 30, -44, -14);
    g.quadraticCurveTo(-30, -56, 0, -56);
    g.quadraticCurveTo(30, -56, 44, -14);
    g.quadraticCurveTo(52, 30, 96, 66);
    g.closePath();
  }, 100, 0, 0);
  traco(g, 3, () => {
    for (const [x, y] of [[-52, 44], [-18, 52], [18, 52], [52, 44]]) g.arc(x, y, 13, 3.5, 5.9);
  });
  espuma([[-92, 68, 12], [-68, 72, 14], [-42, 70, 13], [-16, 76, 15], [12, 72, 13], [38, 76, 15], [66, 70, 14], [92, 68, 12]]);
  rosto(g, -20, 1, { bochecha: true });
  traco(g, 3, () => {
    for (const lado of [-1, 1]) {
      g.moveTo(lado * 23, -28);
      g.lineTo(lado * 34, -36);
      g.moveTo(lado * 26, -20);
      g.lineTo(lado * 38, -23);
    }
  });
  // coroa de conchas
  for (const [x, y, r, cor] of [[-22, -60, 11, '#F2A0BE'], [0, -68, 15, '#FFD85C'], [22, -60, 11, '#F2A0BE']] as const) {
    forma(g, cor, () => {
      g.moveTo(x, y + r * 0.6);
      g.bezierCurveTo(x - r * 1.6, y - r * 0.4, x - r * 0.5, y - r * 1.4, x, y - r);
      g.bezierCurveTo(x + r * 0.5, y - r * 1.4, x + r * 1.6, y - r * 0.4, x, y + r * 0.6);
    }, r, x, y - 4);
    traco(g, 1.8, () => {
      for (const d of [-0.5, 0, 0.5]) {
        g.moveTo(x, y + r * 0.5);
        g.lineTo(x + d * r, y - r * 0.7);
      }
    });
  }
  maos(g, '#4FA9C0', 44, 14, 46, -26, 9);
  estrela(g, -34, 30, 5, 10, 4.5, '#E2895B', 11);
  pes(g, '#2F7A9A', 30, 86);
}

/** Os tiros e objetos dos chefes da praia, sempre com o rosa de perigo. */
function tirosDaCosta(cena: Phaser.Scene) {
  const R = CORES.perigo;
  const claro = '#FFE3EE';
  redondo(cena, 'perola-c3', 22, (g) => {
    bola(g, 0, 0, 8.5, 8.5, R);
    elipse(g, -3, -3, 2.6, 3, claro, false);
  });
  redondo(cena, 'gota-c3', 24, (g) => {
    forma(g, R, () => {
      g.moveTo(0, -10);
      g.bezierCurveTo(4, -5, 8, -1, 8, 3);
      g.bezierCurveTo(8, 13, -8, 13, -8, 3);
      g.bezierCurveTo(-8, -1, -4, -5, 0, -10);
    }, 10, 0, 0);
    elipse(g, -3, 2, 2, 3, claro, false);
  });
  redondo(cena, 'espinho-c3', 24, (g) => {
    estrela(g, 0, 0, 5, 11, 5, R, 53);
    elipse(g, 0, 0, 3, 3, '#FFD85C', false);
  });
  redondo(cena, 'conchinha-c3', 24, (g) => {
    forma(g, R, () => {
      g.moveTo(0, 8);
      g.bezierCurveTo(-18, -2, -8, -14, 0, -9);
      g.bezierCurveTo(8, -14, 18, -2, 0, 8);
    }, 12, 0, -2);
    traco(g, 1.6, () => {
      for (const d of [-5, 0, 5]) {
        g.moveTo(0, 7);
        g.lineTo(d, -7);
      }
    });
  });
  redondo(cena, 'boia-c3', 30, (g) => {
    bola(g, 0, 0, 11, 11, R);
    elipse(g, 0, 0, 4.5, 4.5, claro);
  });
  redondo(cena, 'ondinha-c3', 56, (g) => {
    g.lineWidth = 3;
    forma(g, R, () => {
      g.moveTo(-24, 14);
      g.quadraticCurveTo(-20, -22, 8, -20);
      g.quadraticCurveTo(24, -18, 22, -4);
      g.quadraticCurveTo(10, -12, 4, -4);
      g.quadraticCurveTo(20, 4, 24, 14);
      g.closePath();
    }, 26, 0, 0);
    fofura(g, claro, [[10, -17, 4], [18, -11, 4], [-2, -19, 3.5]], CORES.tinta, 1.5);
  });
  redondo(cena, 'pinca-c3', 62, (g) => {
    g.lineWidth = 3;
    forma(g, R, () => {
      g.moveTo(-20, 12);
      g.bezierCurveTo(-34, -22, 4, -34, 26, -16);
      g.lineTo(4, -10);
      g.lineTo(28, 0);
      g.bezierCurveTo(18, 24, -10, 26, -20, 12);
    }, 30, 0, -4);
    olho(g, -8, -4, 5, 7);
    sobrancelhas(g, -13, 10, 4);
  });
  redondo(cena, 'sirizinho-c3', 66, (g) => {
    g.lineWidth = 3;
    for (const lado of [-1, 1]) {
      braco(g, R, [lado * 12, 8, lado * 26, 14, lado * 24, 26], 4);
      braco(g, R, [lado * 14, -2, lado * 28, -6, lado * 24, -18], 4);
      bola(g, lado * 24, -20, 8, 7, R);
    }
    bola(g, 0, 2, 20, 16, R);
    olho(g, -7, -3, 5, 7);
    olho(g, 7, -3, 5, 7);
    sobrancelhas(g, -12, 14, 4);
  });
  redondo(cena, 'baiacu-bola-c3', 104, (g) => {
    g.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      forma(g, '#FFD85C', () => caminho(g, [Math.cos(a - 0.2) * 36, Math.sin(a - 0.2) * 36, Math.cos(a) * 49, Math.sin(a) * 49, Math.cos(a + 0.2) * 36, Math.sin(a + 0.2) * 36]), 10, 0, 0);
    }
    bola(g, 0, 0, 39, 39, R);
    rosto(g, -6, 0.7, { bravo: true });
  });
}

export function criarCapitulo3(cena: Phaser.Scene, area: number) {
  if (area === 1) return criarAreaDaMata(cena);
  if (area === 2) return criarAreaDaSerra(cena);
  if (area === 3) return criarAreaDoDeserto(cena);
  if (area === 4) return criarAreaDaTempestade(cena);
  if (area === 5) return criarAreaDoVulcao(cena);
  criarChefesDaCosta(cena);
  criarMapaDaCosta(cena, area);
  if (!cena.textures.exists('ceu-costa')) textura(cena, 'ceu-costa', 400, 900, ceu);
}

/** Chefes, inimigos e tiros (o Arquivo usa sem o mapa nem o céu). */
export function criarChefesDaCosta(cena: Phaser.Scene) {
  if (cena.textures.exists('elite-concha')) return;
  inimigosDaCosta(cena);
  tirosDaCosta(cena);
  textura(cena, 'elite-concha', 200, 190, concha);
  textura(cena, 'elite-siri', 210, 186, siri);
  textura(cena, 'elite-baiacu', 200, 196, baiacu);
  textura(cena, 'elite-mare', 260, 230, mare);
}
