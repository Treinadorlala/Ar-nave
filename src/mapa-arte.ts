/** As ilhas do mapa: dioramas pintados em código, com um cenário próprio para cada fase. */
import type * as Phaser from 'phaser';
import { CORES } from './config';
import { aquarela, bola, elipse, estrela, fofura, forma, olho, sorteio, textura, traco } from './arte';

type G = CanvasRenderingContext2D;
type P = [number, number];

export const MAPA = { largura: 400, altura: 600 };

/** Onde fica o marco de cada fase sobre o desenho da ilha, na ordem das fases. */
export const PONTOS: P[][] = [
  [[112, 480], [286, 392], [112, 288], [262, 196]],
  [[284, 492], [112, 424], [276, 354], [110, 280], [152, 178]],
  [[116, 502], [290, 438], [122, 372], [290, 310], [120, 244], [262, 192]],
  [[116, 502], [292, 426], [114, 350], [292, 272], [164, 182]],
  [[110, 510], [292, 458], [126, 390], [292, 330], [110, 270], [288, 212], [168, 150]],
  // capítulo 2
  [[112, 480], [290, 388], [112, 288], [226, 172]],
  [[284, 492], [112, 424], [276, 354], [110, 280], [152, 178]],
  [[116, 502], [290, 438], [122, 372], [290, 310], [120, 244], [262, 192]],
  [[116, 502], [292, 426], [114, 350], [292, 272], [164, 182]],
  [[110, 510], [292, 458], [126, 390], [292, 330], [110, 270], [288, 212], [168, 150]],
  // capítulo 3
  [[112, 480], [288, 390], [112, 290], [244, 184]],
  [[112, 478], [288, 384], [112, 278], [246, 182]],
  [[112, 484], [288, 418], [120, 340], [286, 262], [160, 180]],
  // capítulo 3, área 4
  [[112, 478], [288, 390], [112, 290], [244, 184]],
  // capítulo 3, área 5
  [[112, 484], [288, 418], [120, 340], [286, 262], [160, 180]],
  // capítulo 3, área 6
  [[112, 482], [288, 396], [112, 302], [284, 232], [180, 164]],
];

/** Contorno irregular em volta de um centro, sempre igual para a mesma semente. */
function contorno(cx: number, cy: number, rx: number, ry: number, semente: number, lados = 16): P[] {
  const acaso = sorteio(semente);
  return Array.from({ length: lados }, (_, i) => {
    const a = (i / lados) * Math.PI * 2;
    const r = 0.88 + acaso() * 0.2;
    return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
  });
}

function curva(g: G, p: P[], dy = 0) {
  const meio = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dy];
  g.moveTo(...meio(p[p.length - 1], p[0]));
  p.forEach((ponto, i) => g.quadraticCurveTo(ponto[0], ponto[1] + dy, ...meio(ponto, p[(i + 1) % p.length])));
  g.closePath();
}

/** Um patamar de terra com parede de pedra embaixo, para o mapa ter altura. */
function patamar(g: G, pontos: P[], fundo: number, grama: string, manchas: string[], semente: number) {
  const acaso = sorteio(semente);
  g.beginPath();
  curva(g, pontos, fundo);
  g.lineWidth = 7;
  g.stroke();
  for (let dy = fundo; dy > 0; dy -= 2) {
    g.beginPath();
    curva(g, pontos, dy);
    g.fillStyle = dy > fundo * 0.6 ? '#5E4038' : dy > fundo * 0.25 ? '#805A46' : '#9C7452';
    g.fill();
  }
  // rachaduras na parede
  g.lineWidth = 2;
  for (const [x, y] of pontos) {
    if (y < Math.max(...pontos.map((p) => p[1])) - 90) continue;
    traco(g, 2, () => {
      g.moveTo(x, y + 6);
      g.lineTo(x + 4 - acaso() * 8, y + fundo * (0.45 + acaso() * 0.45));
    });
  }
  g.beginPath();
  curva(g, pontos);
  g.fillStyle = grama;
  g.fill();
  g.save();
  g.clip();
  const xs = pontos.map((p) => p[0]), ys = pontos.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  g.translate(x0, y0);
  aquarela(g, w, h, manchas, Math.round((w * h) / 1500), 30, semente + 3);
  // tufos de capim
  g.strokeStyle = 'rgba(43,29,23,.35)';
  for (let i = 0; i < (w * h) / 2600; i++) {
    const x = acaso() * w, y = acaso() * h;
    traco(g, 1.5, () => {
      g.moveTo(x - 4, y - 4);
      g.lineTo(x, y);
      g.lineTo(x + 1, y - 6);
      g.moveTo(x, y);
      g.lineTo(x + 5, y - 3);
    });
  }
  g.translate(-x0, -y0);
  g.restore();
  g.lineWidth = 3.5;
  g.beginPath();
  curva(g, pontos);
  g.stroke();
  g.save();
  g.strokeStyle = 'rgba(255,246,200,.55)';
  g.beginPath();
  curva(g, pontos, 4);
  g.clip();
  g.lineWidth = 3;
  g.beginPath();
  curva(g, pontos, 4);
  g.stroke();
  g.restore();
}

/** Caminho de pedrinhas passando pelos marcos. */
export function caminho(g: G, pontos: P[]) {
  const trecho = () => {
    g.moveTo(...pontos[0]);
    for (let i = 1; i < pontos.length; i++) {
      const [ax, ay] = pontos[i - 1], [bx, by] = pontos[i];
      const vai = ax < bx ? 1 : -1;
      g.bezierCurveTo(ax + vai * 110, ay + 14, bx - vai * 40, by + 62, bx, by);
    }
  };
  g.save();
  for (const [largura, cor] of [[24, 'rgba(43,29,23,.75)'], [19, '#E8D2A6'], [12, '#F4E4BE']] as const) {
    g.strokeStyle = cor;
    traco(g, largura, trecho);
  }
  g.setLineDash([1, 13]);
  g.strokeStyle = '#B08A62';
  traco(g, 6, trecho);
  g.restore();
}

function sombra(g: G, x: number, y: number, rx: number) {
  elipse(g, x, y, rx, rx * 0.3, 'rgba(30,18,28,.32)', false);
}

function pinheiro(g: G, x: number, y: number, e = 1, cor = '#3F6B52') {
  sombra(g, x + 5 * e, y, 16 * e);
  forma(g, '#5A3A2E', () => g.rect(x - 3 * e, y - 9 * e, 6 * e, 10 * e), 8, x, y);
  for (const [base, meia] of [[-7, 17], [-19, 14], [-31, 10]]) {
    forma(g, cor, () => {
      g.moveTo(x, y + (base - 20) * e);
      g.quadraticCurveTo(x + 6 * e, y + (base - 6) * e, x + meia * e, y + base * e);
      g.quadraticCurveTo(x, y + (base + 6) * e, x - meia * e, y + base * e);
      g.quadraticCurveTo(x - 6 * e, y + (base - 6) * e, x, y + (base - 20) * e);
    }, 22 * e, x, y + base * e);
  }
}

function arvore(g: G, x: number, y: number, e = 1, cor = '#5F8A4A') {
  sombra(g, x + 6 * e, y, 19 * e);
  forma(g, '#7A5138', () => g.rect(x - 4 * e, y - 18 * e, 8 * e, 19 * e), 10, x, y - 8);
  for (const [dx, dy, r] of [[-11, -24, 13], [11, -24, 13], [0, -36, 16]]) bola(g, x + dx * e, y + dy * e, r * e, r * e, cor);
}

function pedra(g: G, x: number, y: number, e = 1) {
  sombra(g, x + 3, y + 6 * e, 14 * e);
  bola(g, x, y, 13 * e, 9 * e, '#A79C92');
  bola(g, x + 12 * e, y + 3 * e, 7 * e, 5 * e, '#948A84');
}

function flores(g: G, x: number, y: number, semente: number, cores = ['#FFF3C4', '#F2A8A0', '#FFD85C']) {
  const acaso = sorteio(semente);
  g.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) {
    const fx = x + acaso() * 40 - 20, fy = y + acaso() * 18 - 9;
    elipse(g, fx, fy, 3, 3, cores[i % cores.length]);
  }
  g.lineWidth = 3.5;
}

function cerca(g: G, x: number, y: number, quantas: number) {
  forma(g, '#C9A46A', () => g.rect(x, y - 11, quantas * 13, 4), 30, x, y);
  for (let i = 0; i <= quantas; i++) forma(g, '#D9B67C', () => g.roundRect(x + i * 13 - 3, y - 18, 6, 19, 3), 10, x + i * 13, y - 8);
}

function casa(g: G, x: number, y: number, e: number, parede: string, telhado: string) {
  g.save();
  g.translate(x, y);
  g.scale(e, e);
  g.lineWidth = 3 / e;
  sombra(g, 8, 2, 46);
  forma(g, telhado, () => g.rect(16, -62, 9, 20), 12, 20, -52);
  forma(g, parede, () => g.rect(-32, -38, 64, 40), 40, 0, -20);
  forma(g, telhado, () => {
    g.moveTo(-42, -34);
    g.quadraticCurveTo(-14, -48, 0, -70);
    g.quadraticCurveTo(14, -48, 42, -34);
    g.closePath();
  }, 40, 0, -46);
  forma(g, '#5A3A2E', () => g.roundRect(-9, -24, 18, 26, [9, 9, 0, 0]), 16, 0, -12);
  for (const lado of [-1, 1]) forma(g, '#FFE39A', () => g.rect(lado * 21 - 6, -27, 12, 12), 9, lado * 21, -21);
  forma(g, '#FFFDF4', () => g.rect(-11, -48, 22, 15), 14, 0, -41);
  traco(g, 2 / e, () => {
    g.moveTo(-11, -48);
    g.lineTo(0, -39);
    g.lineTo(11, -48);
  });
  g.restore();
}

/** Árvore seca com o ninho cheio de cartas roubadas. */
function ninho(g: G, x: number, y: number) {
  sombra(g, x + 8, y + 2, 32);
  g.save();
  g.lineCap = 'round';
  const galhos = () => {
    g.moveTo(x, y);
    g.quadraticCurveTo(x - 6, y - 36, x + 4, y - 66);
    g.moveTo(x - 1, y - 30);
    g.quadraticCurveTo(x - 24, y - 40, x - 34, y - 62);
    g.moveTo(x, y - 46);
    g.quadraticCurveTo(x + 24, y - 50, x + 34, y - 76);
    g.moveTo(x + 22, y - 57);
    g.lineTo(x + 40, y - 56);
  };
  traco(g, 14, galhos);
  g.strokeStyle = '#8A6248';
  traco(g, 8, galhos);
  g.restore();
  bola(g, x + 4, y - 68, 24, 12, '#B98A4E');
  traco(g, 2, () => {
    for (let i = -18; i <= 18; i += 9) {
      g.moveTo(x + 4 + i, y - 72);
      g.lineTo(x + i - 4, y - 61);
    }
  });
  forma(g, '#FFFDF4', () => g.rect(x - 8, y - 84, 18, 13), 10, x, y - 78);
  // corvo de vigia
  bola(g, x - 35, y - 72, 11, 12, '#4A3566');
  elipse(g, x - 35, y - 76, 10, 5, CORES.tinta, false);
  olho(g, x - 39, y - 76, 3.5, 4.5);
  olho(g, x - 31, y - 76, 3.5, 4.5);
  forma(g, '#E9A63A', () => {
    g.moveTo(x - 40, y - 70);
    g.lineTo(x - 30, y - 70);
    g.lineTo(x - 35, y - 60);
    g.closePath();
  }, 8, x - 35, y - 66);
}

/** Morro da chuva, com o guarda-chuva rabugento debaixo da nuvem. */
function chuva(g: G, x: number, y: number) {
  sombra(g, x + 6, y + 4, 40);
  elipse(g, x + 4, y - 2, 34, 11, '#6FB0BE');
  traco(g, 6, () => {
    g.moveTo(x, y - 40);
    g.lineTo(x, y - 8);
    g.quadraticCurveTo(x, y + 1, x - 9, y - 4);
  });
  forma(g, '#3F8A84', () => {
    g.moveTo(x - 30, y - 36);
    g.bezierCurveTo(x - 28, y - 76, x + 28, y - 76, x + 30, y - 36);
    for (const d of [15, 0, -15, -30]) g.quadraticCurveTo(x + d + 7, y - 46, x + d, y - 36);
  }, 34, x, y - 52);
  olho(g, x - 8, y - 54, 5.5, 8);
  olho(g, x + 8, y - 54, 5.5, 8);
  fofura(g, '#8D97A6', [[x - 22, y - 100, 13], [x - 4, y - 110, 17], [x + 16, y - 103, 14], [x + 2, y - 96, 13]]);
}

/** Coreto do Maestro, com cortinas. */
function palco(g: G, x: number, y: number) {
  sombra(g, x + 8, y + 4, 62);
  forma(g, '#B9A58E', () => g.roundRect(x - 54, y - 14, 108, 20, 6), 60, x, y - 4);
  forma(g, '#2E2638', () => g.rect(x - 40, y - 66, 80, 52), 50, x, y - 40);
  for (const lado of [-1, 1]) {
    forma(g, '#A9323A', () => {
      g.moveTo(x + lado * 40, y - 68);
      g.lineTo(x + lado * 8, y - 66);
      g.quadraticCurveTo(x + lado * 34, y - 44, x + lado * 26, y - 14);
      g.lineTo(x + lado * 40, y - 14);
      g.closePath();
    }, 40, x + lado * 26, y - 40);
    forma(g, '#E6D3AE', () => g.rect(x + lado * 45 - 5, y - 70, 10, 58), 20, x + lado * 45, y - 40);
  }
  forma(g, '#6E6A86', () => {
    g.moveTo(x - 60, y - 66);
    g.quadraticCurveTo(x - 20, y - 76, x, y - 108);
    g.quadraticCurveTo(x + 20, y - 76, x + 60, y - 66);
    g.closePath();
  }, 50, x, y - 80);
  g.lineWidth = 2.5;
  estrela(g, x, y - 112, 5, 13, 6, '#FFD85C', 6);
  g.lineWidth = 3.5;
}

/** Plantação em faixas. */
function lavoura(g: G, x: number, y: number, w: number, h: number) {
  g.save();
  forma(g, '#C9973F', () => g.roundRect(x, y, w, h, 12), w, x + w / 2, y + h / 2);
  g.beginPath();
  g.roundRect(x, y, w, h, 12);
  g.clip();
  g.strokeStyle = '#F2CE6B';
  for (let i = 4; i < w + h; i += 11)
    traco(g, 4, () => {
      g.moveTo(x + i, y);
      g.lineTo(x + i - h * 0.6, y + h);
    });
  g.restore();
}

function abobora(g: G, x: number, y: number, e = 1) {
  sombra(g, x + 3, y + 8 * e, 13 * e);
  for (const dx of [-7, 7, 0]) bola(g, x + dx * e, y, 8 * e, 10 * e, '#D9742E');
  forma(g, '#4F7350', () => g.rect(x - 2 * e, y - 15 * e, 4 * e, 7 * e), 5, x, y - 12);
}

function feno(g: G, x: number, y: number) {
  sombra(g, x + 5, y + 12, 22);
  forma(g, '#E3B34F', () => g.roundRect(x - 17, y - 13, 34, 26, 11), 22, x, y);
  traco(g, 2, () => {
    g.arc(x + 8, y, 8, 0, Math.PI * 1.7);
    g.moveTo(x - 12, y - 8);
    g.lineTo(x - 2, y - 8);
    g.moveTo(x - 14, y + 2);
    g.lineTo(x - 4, y + 2);
  });
}

/** Torre do moinho; as pás são uma textura à parte para girar. */
export function torre(g: G, x: number, y: number, e: number) {
  g.save();
  g.translate(x, y);
  g.scale(e, e);
  g.lineWidth = 3 / e;
  sombra(g, 10, 2, 40);
  forma(g, '#E6D3AE', () => {
    g.moveTo(-28, 2);
    g.lineTo(-18, -76);
    g.lineTo(18, -76);
    g.lineTo(28, 2);
    g.closePath();
  }, 46, 0, -36);
  forma(g, '#A9503F', () => {
    g.moveTo(-24, -72);
    g.quadraticCurveTo(0, -108, 24, -72);
    g.closePath();
  }, 26, 0, -84);
  forma(g, '#5A3A2E', () => g.roundRect(-9, -22, 18, 24, [9, 9, 0, 0]), 16, 0, -10);
  forma(g, '#FFE39A', () => g.arc(0, -48, 8, 0, Math.PI * 2), 10, 0, -48);
  g.restore();
}

/** Rio que desce e vira cachoeira na beirada. */
function rio(g: G, pontos: [number, number, number, number, number, number], queda: P) {
  const [x0, y0, cx, cy, x1, y1] = pontos;
  g.save();
  for (const [largura, cor] of [[26, CORES.tinta], [20, '#5C9AA6'], [8, '#8FC6C9']] as const) {
    g.strokeStyle = cor;
    traco(g, largura, () => {
      g.moveTo(x0, y0);
      g.quadraticCurveTo(cx, cy, x1, y1);
    });
  }
  g.restore();
  const [qx, qy] = queda;
  const agua = g.createLinearGradient(0, qy, 0, qy + 96);
  agua.addColorStop(0, '#8FC6C9');
  agua.addColorStop(1, 'rgba(230,244,240,0)');
  g.fillStyle = agua;
  g.fillRect(qx - 11, qy, 22, 96);
  g.save();
  g.strokeStyle = 'rgba(255,255,250,.8)';
  traco(g, 2.5, () => {
    for (const d of [-6, 1, 7]) {
      g.moveTo(qx + d, qy + 4 + Math.abs(d));
      g.lineTo(qx + d, qy + 50 + d * 3);
    }
  });
  g.restore();
  fofura(g, '#F4FBF7', [[qx - 11, qy + 8, 5], [qx, qy + 10, 7], [qx + 11, qy + 8, 5]]);
}

function ponte(g: G, x: number, y: number, giro: number) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  forma(g, '#A8744A', () => g.roundRect(-22, -15, 44, 30, 5), 30, 0, 0);
  traco(g, 2, () => {
    for (let i = -14; i <= 14; i += 7) {
      g.moveTo(i, -15);
      g.lineTo(i, 15);
    }
  });
  for (const lado of [-15, 15]) forma(g, '#7A5138', () => g.roundRect(-26, lado - 3, 52, 6, 3), 20, 0, lado);
  g.restore();
}

function correio(g: G) {
  g.strokeStyle = CORES.tinta;
  patamar(g, contorno(200, 350, 182, 190, 5), 46, '#8C9754', ['rgba(214,196,110,.45)', 'rgba(60,96,72,.4)'], 17);
  patamar(g, contorno(212, 160, 152, 104, 23), 30, '#7E9150', ['rgba(214,196,110,.35)', 'rgba(50,90,70,.45)'], 41);
  rio(g, [232, 244, 130, 345, 368, 470], [366, 474]);
  caminho(g, PONTOS[0]);
  ponte(g, 213, 322, -0.62);

  for (const [x, y, e] of [[96, 148, 1], [122, 128, 0.9], [72, 184, 0.85], [150, 112, 0.8], [330, 118, 0.9], [352, 146, 1], [340, 190, 0.75]] as const)
    pinheiro(g, x, y, e);
  palco(g, 196, 158);
  flores(g, 332, 232, 8);
  pedra(g, 116, 226);

  chuva(g, 48, 310);
  arvore(g, 186, 270, 0.9);
  arvore(g, 156, 244, 0.7, '#6F8F48');

  ninho(g, 342, 352);
  pinheiro(g, 372, 394, 0.8);

  casa(g, 196, 444, 1.05, '#E6D3AE', '#A9503F');
  cerca(g, 238, 500, 7);
  flores(g, 176, 528, 31);
  flores(g, 62, 400, 77);
  arvore(g, 52, 452, 1.05);
  arvore(g, 68, 486, 0.8, '#6F8F48');
  pedra(g, 262, 532, 0.9);
  pinheiro(g, 322, 488, 0.9);
  // caixa postal na beira do caminho
  forma(g, '#6B4A3A', () => g.rect(160, 492, 7, 22), 12, 163, 500);
  forma(g, '#B8432F', () => g.roundRect(146, 472, 36, 24, [12, 12, 3, 3]), 24, 164, 484);
  elipse(g, 164, 484, 11, 3, CORES.tinta, false);
}

function moinho(g: G) {
  g.strokeStyle = CORES.tinta;
  patamar(g, contorno(200, 352, 184, 192, 91), 46, '#B8934A', ['rgba(240,205,110,.5)', 'rgba(150,85,45,.35)'], 57);
  patamar(g, contorno(182, 156, 150, 104, 67), 30, '#A87F42', ['rgba(240,205,110,.4)', 'rgba(130,70,45,.4)'], 63);
  lavoura(g, 40, 468, 138, 70);
  lavoura(g, 250, 372, 112, 58);
  rio(g, [180, 244, 250, 330, 42, 372], [34, 372]);
  caminho(g, PONTOS[1]);
  ponte(g, 188, 342, 0.5);

  const outono = ['#C9672F', '#D99A2B', '#A9503F'];
  for (const [x, y, e, c] of [[70, 140, 0.9, 0], [96, 118, 0.8, 1], [62, 192, 0.8, 2], [278, 108, 0.9, 1], [306, 138, 1, 0], [294, 196, 0.75, 2]] as const)
    arvore(g, x, y, e, outono[c]);
  // o grande moinho do Barão
  torre(g, 214, 188, 1.15);
  feno(g, 100, 232);
  cerca(g, 214, 232, 5);

  torre(g, 356, 300, 0.72);
  abobora(g, 214, 292);
  abobora(g, 236, 306, 0.8);
  abobora(g, 228, 278, 0.6);

  casa(g, 66, 334, 0.85, '#D9C7A6', '#7A3B2E');
  arvore(g, 190, 410, 0.9, outono[1]);
  feno(g, 168, 442);
  feno(g, 196, 456);
  flores(g, 62, 438, 13, ['#FFF3C4', '#D9742E', '#FFD85C']);
  casa(g, 352, 480, 0.8, '#E6D3AE', '#B8432F');
  arvore(g, 232, 536, 0.9, outono[0]);
  pedra(g, 340, 530, 0.8);
  abobora(g, 190, 520);
}

/** Poste de luz da vila. */
function poste(g: G, x: number, y: number) {
  sombra(g, x + 4, y, 10);
  forma(g, '#2E2638', () => g.rect(x - 2.5, y - 44, 5, 44), 8, x, y - 22);
  forma(g, '#FFE39A', () => g.roundRect(x - 7, y - 58, 14, 15, 4), 10, x, y - 50);
  forma(g, '#2E2638', () => {
    g.moveTo(x - 10, y - 57);
    g.lineTo(x, y - 67);
    g.lineTo(x + 10, y - 57);
    g.closePath();
  }, 10, x, y - 60);
}

/** Caixa de coleta; `e` grande faz o balcão da Dona Gaveta. */
function coletora(g: G, x: number, y: number, e: number, cor = '#B8432F') {
  g.save();
  g.translate(x, y);
  g.scale(e, e);
  g.lineWidth = 3 / e;
  sombra(g, 5, 2, 24);
  forma(g, '#6B4A3A', () => g.rect(-4, -12, 8, 14), 10, 0, -6);
  forma(g, cor, () => {
    g.moveTo(-18, -10);
    g.lineTo(-18, -34);
    g.bezierCurveTo(-16, -56, 16, -56, 18, -34);
    g.lineTo(18, -10);
    g.closePath();
  }, 30, 0, -30);
  elipse(g, 0, -30, 11, 3, CORES.tinta, false);
  forma(g, '#FFD85C', () => g.rect(17, -46, 7, 11), 8, 20, -40);
  g.restore();
}

function monteDeCartas(g: G, x: number, y: number) {
  sombra(g, x + 4, y + 8, 22);
  for (const [dx, dy, giro] of [[-10, 2, -0.3], [9, 4, 0.25], [0, -6, 0.05]]) {
    g.save();
    g.translate(x + dx, y + dy);
    g.rotate(giro);
    forma(g, '#FFFDF4', () => g.rect(-12, -8, 24, 16), 12, 0, 0);
    traco(g, 1.8, () => {
      g.moveTo(-12, -8);
      g.lineTo(0, 2);
      g.lineTo(12, -8);
    });
    g.restore();
  }
}

function caixaPostal(g: G) {
  g.strokeStyle = CORES.tinta;
  patamar(g, contorno(200, 352, 184, 192, 131), 46, '#8E8A86', ['rgba(190,180,170,.5)', 'rgba(80,70,100,.35)'], 71);
  patamar(g, contorno(208, 158, 150, 104, 109), 30, '#77738A', ['rgba(180,170,200,.4)', 'rgba(60,50,90,.4)'], 79);
  rio(g, [190, 240, 90, 300, 40, 392], [32, 392]);
  caminho(g, PONTOS[2]);
  ponte(g, 160, 270, -0.55);

  // o balcão da Dona Gaveta, com os postes do salão
  for (const [x, y] of [[92, 150], [132, 116], [300, 112], [342, 156]]) casa(g, x, y + 20, 0.62, '#D9C7A6', '#4E4A78');
  coletora(g, 206, 188, 2.1);
  poste(g, 162, 222);
  poste(g, 312, 222);
  monteDeCartas(g, 340, 214);

  casa(g, 334, 310, 0.95, '#E6D3AE', '#A9503F');
  casa(g, 62, 346, 0.8, '#D9C7A6', '#3F6B72');
  coletora(g, 208, 352, 0.9);
  coletora(g, 234, 366, 0.75, '#3F8A84');
  monteDeCartas(g, 186, 386);
  poste(g, 362, 392);
  arvore(g, 356, 356, 0.8, '#5F7A5A');

  casa(g, 210, 468, 1, '#E6D3AE', '#4E4A78');
  cerca(g, 250, 512, 6);
  coletora(g, 60, 470, 0.9, '#3F8A84');
  arvore(g, 66, 440, 0.85, '#5F7A5A');
  monteDeCartas(g, 158, 530);
  poste(g, 340, 500);
  flores(g, 300, 530, 23);
  pedra(g, 92, 520, 0.8);
}

/** Cordão de lanternas entre dois postes. */
function cordao(g: G, x0: number, y0: number, x1: number, y1: number) {
  poste(g, x0, y0 + 50);
  poste(g, x1, y1 + 50);
  traco(g, 2, () => {
    g.moveTo(x0, y0 - 14);
    g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 22, x1, y1 - 14);
  });
  for (let i = 1; i < 6; i++) {
    const k = i / 6;
    elipse(g, x0 + (x1 - x0) * k, y0 - 14 + (y1 - y0) * k + 72 * k * (1 - k) + 7, 6, 8, ['#E9A63A', '#E06A4A', '#F2D06E'][i % 3]);
  }
}

function festival(g: G) {
  g.strokeStyle = CORES.tinta;
  patamar(g, contorno(200, 352, 184, 192, 149), 46, '#7E6A8E', ['rgba(220,140,120,.4)', 'rgba(60,35,90,.4)'], 83);
  patamar(g, contorno(196, 160, 152, 106, 157), 30, '#6E5A86', ['rgba(240,170,110,.35)', 'rgba(50,30,80,.4)'], 89);
  rio(g, [330, 230, 260, 320, 372, 390], [368, 390]);
  caminho(g, PONTOS[3]);
  // o palco dos rojões
  forma(g, '#8A4A38', () => g.rect(214, 150, 110, 26), 60, 269, 163);
  for (let i = 0; i < 4; i++) forma(g, ['#C9452F', '#3F8A84', '#E9A63A', '#6E4AA8'][i], () => g.roundRect(228 + i * 24, 112 + (i % 2) * 10, 12, 40 - (i % 2) * 10, 4), 20, 234 + i * 24, 132);
  for (const [x, y, c] of [[250, 84, '#FFD85C'], [306, 100, '#F08AB0'], [96, 100, '#9FD8D0']] as const) estrela(g, x, y, 9, 17, 6, c, 17);
  cordao(g, 78, 150, 190, 118);
  cordao(g, 44, 296, 156, 290);
  cordao(g, 232, 372, 350, 356);
  casa(g, 76, 232, 0.75, '#D9C7A6', '#A9503F');
  casa(g, 212, 320, 0.85, '#E6D3AE', '#3F6B72');
  casa(g, 60, 436, 0.9, '#C9967A', '#6E4A7A');
  casa(g, 208, 470, 1, '#E6D3AE', '#A9503F');
  casa(g, 352, 492, 0.75, '#D9C7A6', '#4E4A78');
  for (const [x, y] of [[356, 210], [48, 386], [356, 440], [192, 404]]) pinheiro(g, x, y, 0.8, '#3F5A52');
  flores(g, 232, 530, 41);
  flores(g, 68, 498, 43);
  cerca(g, 228, 512, 5);
}

/** Torre torta feita de coisas perdidas. */
function torreta(g: G, x: number, y: number, e: number) {
  g.save();
  g.translate(x, y);
  g.scale(e, e);
  g.lineWidth = 3 / e;
  sombra(g, 8, 2, 30);
  forma(g, '#56486E', () => {
    g.moveTo(-20, 0);
    g.lineTo(-12, -72);
    g.lineTo(14, -70);
    g.lineTo(22, 0);
    g.closePath();
  }, 40, 0, -36);
  forma(g, '#3A2E52', () => {
    g.moveTo(-22, -70);
    g.lineTo(4, -108);
    g.lineTo(24, -68);
    g.closePath();
  }, 26, 0, -82);
  for (const [dx, dy] of [[-4, -52], [6, -30], [-6, -14]]) forma(g, '#E9C36A', () => g.rect(dx - 4, dy - 5, 8, 10), 7, dx, dy);
  g.restore();
}

function extravio(g: G) {
  g.strokeStyle = CORES.tinta;
  patamar(g, contorno(200, 350, 184, 184, 163), 46, '#5E5A72', ['rgba(150,120,170,.4)', 'rgba(25,20,50,.45)'], 97);
  patamar(g, contorno(196, 150, 156, 104, 167), 34, '#4A4462', ['rgba(140,100,150,.4)', 'rgba(20,15,40,.5)'], 101);
  rio(g, [60, 232, 130, 300, 34, 344], [36, 344]);
  caminho(g, PONTOS[4]);
  // o redemoinho de cartas do Conde e as torres em volta
  g.save();
  g.strokeStyle = 'rgba(210,150,200,.7)';
  traco(g, 6, () => {
    for (let i = 0; i <= 60; i++) {
      const a = i * 0.2;
      const r = 5 + i * 1.1;
      if (!i) g.moveTo(170 + Math.cos(a) * r, 108 + Math.sin(a) * r * 0.55);
      else g.lineTo(170 + Math.cos(a) * r, 108 + Math.sin(a) * r * 0.55);
    }
  });
  g.restore();
  torreta(g, 70, 190, 0.85);
  torreta(g, 308, 150, 0.9);
  torreta(g, 346, 214, 0.65);
  monteDeCartas(g, 236, 128);
  monteDeCartas(g, 100, 140);
  torreta(g, 204, 300, 0.7);
  torreta(g, 58, 476, 0.7);
  torreta(g, 354, 410, 0.8);
  casa(g, 210, 480, 0.8, '#8E8A9E', '#3A2E52');
  for (const [x, y] of [[188, 420], [64, 420], [352, 500], [200, 236], [240, 530]]) monteDeCartas(g, x, y);
  for (const [x, y] of [[52, 300], [354, 290], [180, 534]]) pinheiro(g, x, y, 0.75, '#3A4452');
  poste(g, 232, 390);
  poste(g, 66, 340);
  pedra(g, 300, 530, 0.9);
}

export function criarMapas(cena: Phaser.Scene) {
  textura(cena, 'mapa-3', MAPA.largura, MAPA.altura, festival);
  textura(cena, 'mapa-4', MAPA.largura, MAPA.altura, extravio);
  textura(cena, 'mapa-2', MAPA.largura, MAPA.altura, caixaPostal);
  textura(cena, 'mapa-0', MAPA.largura, MAPA.altura, correio);
  textura(cena, 'mapa-1', MAPA.largura, MAPA.altura, moinho);
  textura(cena, 'pas', 130, 130, (g) => {
    g.translate(65, 65);
    for (let i = 0; i < 4; i++) {
      g.save();
      g.rotate((i * Math.PI) / 2);
      forma(g, '#EFE2C4', () => g.rect(9, -13, 52, 14), 30, 34, -6);
      traco(g, 2, () => {
        for (let x = 20; x < 60; x += 10) {
          g.moveTo(x, -13);
          g.lineTo(x, 1);
        }
      });
      traco(g, 4, () => {
        g.moveTo(0, 0);
        g.lineTo(62, 1);
      });
      g.restore();
    }
    bola(g, 0, 0, 9, 9, '#A9503F');
  });
  textura(cena, 'medalhao', 72, 72, (g) => {
    g.translate(36, 36);
    g.lineWidth = 4;
    bola(g, 0, 0, 31, 31, '#D9B67C');
    for (let i = 0; i < 8; i++) elipse(g, Math.cos((i * Math.PI) / 4) * 26, Math.sin((i * Math.PI) / 4) * 26, 2.2, 2.2, CORES.tinta, false);
  });
}
