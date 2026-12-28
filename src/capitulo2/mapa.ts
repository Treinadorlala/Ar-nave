/** Mapas do capítulo 2: um cenário para cada área, sempre com o caminho das fases por cima. */
import type * as Phaser from 'phaser';
import { MAPA, PONTOS, caminho } from '../mapa-arte';
import { bola, elipse, forma, fofura, olho, sorteio, textura, traco } from '../arte';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

/** Um tapete de nuvens: várias bolas unidas, com sombra embaixo. */
function nuvem(g: G, x: number, y: number, rx: number, ry: number, cor: string, semente: number) {
  const acaso = sorteio(semente);
  const bolas: [number, number, number][] = [[x, y, ry]];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    bolas.push([x + Math.cos(a) * rx * 0.76, y + Math.sin(a) * ry * 0.55, ry * (0.42 + acaso() * 0.22)]);
  }
  for (let i = 0; i < 6; i++) bolas.push([x + (i - 2.5) * (rx / 4), y, ry * 0.75]);
  fofura(g, '#A9B6D6', bolas.map(([bx, by, r]) => [bx, by + 12, r]));
  fofura(g, cor, bolas);
  for (let i = 0; i < 9; i++) {
    const px = x + (acaso() - 0.5) * rx * 1.4;
    const py = y - ry * 0.15 + (acaso() - 0.5) * ry * 0.7;
    elipse(g, px, py, 12 + acaso() * 14, 4 + acaso() * 4, 'rgba(255,255,255,.6)', false);
  }
}

function balao(g: G, x: number, y: number, e: number, cor: string) {
  g.save();
  g.translate(x, y);
  g.scale(e, e);
  g.lineWidth = 3 / e;
  traco(g, 2 / e, () => {
    for (const lado of [-1, 1]) {
      g.moveTo(lado * 14, 14);
      g.lineTo(lado * 5, 34);
    }
  });
  bola(g, 0, -6, 24, 27, cor);
  forma(g, '#FFF6E0', () => g.ellipse(0, -6, 8, 27, 0, 0, TAU), 24, 0, -6);
  forma(g, '#8A5A38', () => g.roundRect(-8, 32, 16, 12, 2), 10, 0, 38);
  g.restore();
}

function caixaDeCorreio(g: G, x: number, y: number) {
  forma(g, '#5A3A2E', () => g.rect(x - 3, y - 6, 6, 26), 14, x, y);
  forma(g, '#C9452F', () => g.roundRect(x - 17, y - 28, 34, 24, [12, 12, 3, 3]), 22, x, y - 16);
  traco(g, 2.5, () => {
    g.moveTo(x - 9, y - 19);
    g.lineTo(x + 9, y - 19);
  });
}

function porto(g: G) {
  // cordas entre as ilhas de nuvem
  traco(g, 3, () => {
    g.moveTo(90, 470);
    g.quadraticCurveTo(190, 440, 300, 395);
    g.moveTo(290, 385);
    g.quadraticCurveTo(200, 360, 116, 292);
    g.moveTo(120, 285);
    g.quadraticCurveTo(180, 250, 240, 180);
  });
  nuvem(g, 232, 150, 124, 50, '#E9DDF2', 11);
  nuvem(g, 108, 298, 100, 44, '#F4F1FA', 23);
  nuvem(g, 292, 398, 96, 42, '#F4F1FA', 37);
  nuvem(g, 120, 492, 108, 48, '#FBF7F0', 41);
  caminho(g, PONTOS[5]);
  // farol-correio no alto, com o mastro dos balões
  forma(g, '#E9DCC0', () => {
    g.moveTo(268, 158);
    g.lineTo(274, 92);
    g.lineTo(300, 92);
    g.lineTo(308, 158);
    g.closePath();
  }, 40, 288, 124);
  for (const y of [106, 132]) forma(g, '#C9452F', () => g.rect(272, y, 32, 11), 16, 288, y + 5);
  forma(g, '#2F4668', () => caminho2(g, [266, 94, 287, 64, 308, 94]), 22, 287, 82);
  bola(g, 287, 100, 7, 8, '#FFD85C');
  olho(g, 281, 120, 5, 7);
  olho(g, 295, 120, 5, 7);
  balao(g, 60, 150, 1, '#C9452F');
  balao(g, 352, 250, 0.85, '#E9A63A');
  balao(g, 40, 396, 0.7, '#3F8A84');
  balao(g, 196, 66, 0.6, '#7A4FA0');
  caixaDeCorreio(g, 52, 478);
  caixaDeCorreio(g, 352, 376);
  nuvem(g, 326, 532, 66, 28, '#E9DDF2', 53);
  nuvem(g, 44, 560, 58, 24, '#E9DDF2', 59);
}

function caminho2(g: G, p: number[]) {
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.closePath();
}

/** Fundo comum: tapetes de nuvem (ou rochas, ou papel) sob cada trecho do caminho. */
function patamares(g: G, area: number, cores: string[]) {
  const p = PONTOS[5 + area];
  p.forEach(([x, y], i) => nuvem(g, x + (i % 2 ? 14 : -14), y + 16, i === p.length - 1 ? 108 : 78, i === p.length - 1 ? 46 : 34, cores[i % cores.length], 61 + area * 17 + i));
}

/** Estrada da Aurora: fitas de luz, gelo flutuando e um observatório de neve. */
function estrada(g: G) {
  for (const [y, cor, fase] of [[70, 'rgba(122,224,184,.55)', 0], [120, 'rgba(240,138,176,.45)', 2], [250, 'rgba(159,216,255,.4)', 4]] as const) {
    g.save();
    g.strokeStyle = cor;
    traco(g, 26, () => {
      for (let x = -20; x <= 420; x += 10) g.lineTo(x, y + Math.sin(x / 55 + fase) * 22);
    });
    g.restore();
  }
  patamares(g, 1, ['#E4F0FA', '#F4F8FF', '#D8E6F6']);
  caminho(g, PONTOS[6]);
  for (const [x, y, e] of [[40, 330, 1], [360, 190, 0.8], [360, 480, 1.1], [44, 180, 0.7]]) {
    forma(g, '#BFE4F0', () => caminho2(g, [x - 22 * e, y, x - 8 * e, y - 44 * e, x + 4 * e, y - 20 * e, x + 14 * e, y - 36 * e, x + 26 * e, y]), 30 * e, x, y - 20 * e);
  }
  // o observatório lá no alto
  forma(g, '#F4F8FA', () => g.roundRect(258, 118, 58, 46, 6), 34, 287, 140);
  forma(g, '#5E8AB8', () => g.ellipse(287, 118, 30, 24, 0, Math.PI, TAU), 30, 287, 106);
  forma(g, '#FFD85C', () => g.rect(282, 92, 10, 26), 12, 287, 104);
  olho(g, 278, 134, 5, 7);
  olho(g, 296, 134, 5, 7);
}

/** Feira dos Cometas: tendas, roda-gigante e cordões de lâmpadas. */
function feira(g: G) {
  patamares(g, 2, ['#B7A6DA', '#C9B4E0', '#A894CC']);
  caminho(g, PONTOS[7]);
  const tenda = (x: number, y: number, e: number, cor: string) => {
    forma(g, '#FFF0D0', () => g.rect(x - 22 * e, y - 22 * e, 44 * e, 24 * e), 26 * e, x, y - 10 * e);
    forma(g, cor, () => caminho2(g, [x - 30 * e, y - 22 * e, x, y - 56 * e, x + 30 * e, y - 22 * e]), 30 * e, x, y - 34 * e);
    forma(g, '#FFD85C', () => caminho2(g, [x, y - 68 * e, x + 14 * e, y - 62 * e, x, y - 56 * e]), 8 * e, x, y - 62 * e);
  };
  g.save();
  g.strokeStyle = '#D9A441';
  traco(g, 4, () => {
    g.arc(324, 108, 58, 0, TAU);
    for (let i = 0; i < 8; i++) {
      g.moveTo(324, 108);
      g.lineTo(324 + Math.cos((i * TAU) / 8) * 58, 108 + Math.sin((i * TAU) / 8) * 58);
    }
  });
  g.restore();
  for (let i = 0; i < 8; i++) bola(g, 324 + Math.cos((i * TAU) / 8) * 58, 108 + Math.sin((i * TAU) / 8) * 58, 9, 8, ['#C9452F', '#3F8A84'][i % 2]);
  tenda(52, 320, 1, '#C9452F');
  tenda(352, 370, 0.85, '#3F8A84');
  tenda(56, 180, 0.7, '#E2569B');
  for (const y of [40, 230]) {
    traco(g, 2, () => {
      g.moveTo(0, y);
      g.quadraticCurveTo(130, y + 46, 250, y - 6);
    });
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      const x = 2 * (1 - t) * t * 130 + t * t * 250;
      bola(g, x, (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + 46) + t * t * (y - 6) + 8, 5, 6, ['#FFD85C', '#F08AB0', '#7AE0B8'][i % 3]);
    }
  }
}

/** Cidade da Lua: crateras, casinhas redondas e uma lua enorme ao fundo. */
function cidade(g: G) {
  bola(g, 316, 96, 72, 70, '#F2E6B8');
  for (const [x, y, r] of [[292, 70, 12], [338, 112, 16], [300, 132, 8]]) elipse(g, x, y, r, r * 0.8, '#D8C990');
  patamares(g, 3, ['#C9C4D6', '#B9B2CE', '#D6D2E2']);
  caminho(g, PONTOS[8]);
  const casa = (x: number, y: number, e: number, cor: string) => {
    forma(g, cor, () => g.ellipse(x, y, 26 * e, 24 * e, 0, Math.PI, TAU), 26 * e, x, y - 10 * e);
    forma(g, '#FFD85C', () => g.ellipse(x, y - 9 * e, 7 * e, 7 * e, 0, 0, TAU), 7 * e, x, y - 9 * e);
  };
  casa(48, 330, 1.1, '#8F87B8');
  casa(358, 450, 0.9, '#7A9AB8');
  casa(56, 190, 0.8, '#B88AA8');
  casa(358, 250, 0.7, '#8F87B8');
  for (const [x, y] of [[40, 90], [120, 44], [210, 70], [30, 450], [370, 340], [200, 560]]) {
    bola(g, x, y, 16, 9, '#A79FBC');
    elipse(g, x, y - 2, 9, 4, '#77708F', false);
  }
}

/** O Fim do Céu: folhas rasgadas, envelopes perdidos e a borracha lá no alto. */
function fim(g: G) {
  const acaso = sorteio(733);
  for (let i = 0; i < 26; i++) {
    const x = acaso() * 400, y = acaso() * 600, w = 18 + acaso() * 40;
    g.save();
    g.translate(x, y);
    g.rotate(acaso() * 6);
    forma(g, i % 2 ? '#F6F1E4' : '#E4DCE8', () => caminho2(g, [-w, -w * 0.5, w * 0.7, -w * 0.7, w, w * 0.4, w * 0.2, w * 0.3, -w * 0.6, w * 0.7]), w, 0, 0);
    traco(g, 1.2, () => {
      for (const d of [-0.2, 0.1]) {
        g.moveTo(-w * 0.6, w * d);
        g.lineTo(w * 0.5, w * d);
      }
    });
    g.restore();
  }
  patamares(g, 4, ['#F4F0FA', '#E9E2F0', '#FDFAF4']);
  caminho(g, PONTOS[9]);
  // a borracha gigante fica de lado, para não se confundir com a dona dela
  g.save();
  g.translate(92, 8);
  forma(g, '#F6A8C0', () => g.roundRect(196, 40, 84, 58, 18), 46, 238, 66);
  forma(g, '#8FA8E0', () => g.roundRect(196, 82, 84, 34, 8), 40, 238, 98);
  olho(g, 224, 64, 8, 11);
  olho(g, 252, 64, 8, 11);
  g.restore();
}

const MAPAS = [porto, estrada, feira, cidade, fim];
const FUNDOS: [string, string][] = [['', ''], ['#2F4A7A', '#8FB6D2'], ['#3A2A66', '#B86A8A'], ['#141B38', '#4D4A78'], ['#6E6488', '#E9E2F0']];

/** Cria o mapa da área (0 a 4). */
export function criarMapaDoCeu(cena: Phaser.Scene, area: number) {
  if (cena.textures.exists(`mapa-${5 + area}`)) return;
  textura(cena, `mapa-${5 + area}`, MAPA.largura, MAPA.altura, (g) => {
    const [alto, baixo] = FUNDOS[area];
    if (alto) {
      const f = g.createLinearGradient(0, 0, 0, MAPA.altura);
      f.addColorStop(0, alto);
      f.addColorStop(1, baixo);
      g.fillStyle = f;
      g.fillRect(0, 0, MAPA.largura, MAPA.altura);
    }
    MAPAS[area](g);
  });
}
