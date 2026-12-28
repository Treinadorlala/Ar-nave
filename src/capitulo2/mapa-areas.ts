/**
 * Mapas das áreas 2 a 5 do capítulo 2: cada área tem o seu tipo de chão e cada fase o seu cenário.
 * Nada pinta o fundo inteiro (o céu da cena aparece em volta) nem passa do alto do desenho,
 * que fica atrás do seletor de áreas.
 */
import { PONTOS, caminho } from '../mapa-arte';
import { bola, elipse, estrela, fofura, forma, olho, sorteio, traco } from '../arte';

type G = CanvasRenderingContext2D;
type P = [number, number];
const TAU = Math.PI * 2;

/** Fecha um polígono pelos pontos dados. */
function poli(g: G, p: P[], dy = 0) {
  g.moveTo(p[0][0], p[0][1] + dy);
  for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1] + dy);
  g.closePath();
}

function volta(cx: number, cy: number, rx: number, ry: number, lados: number, folga: number, semente: number): P[] {
  const acaso = sorteio(semente);
  return Array.from({ length: lados }, (_, i) => {
    const a = (i / lados) * TAU;
    const r = 1 - folga / 2 + acaso() * folga;
    return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
  });
}

/** Um chão que flutua: parede em três tons e o topo por cima. */
function bloco(g: G, p: P[], fundo: number, paredes: [string, string, string], topo: string) {
  g.save();
  g.lineWidth = 7;
  g.beginPath();
  poli(g, p, fundo);
  g.stroke();
  for (let dy = fundo; dy > 0; dy -= 2) {
    g.beginPath();
    poli(g, p, dy);
    g.fillStyle = paredes[dy > fundo * 0.6 ? 0 : dy > fundo * 0.25 ? 1 : 2];
    g.fill();
  }
  g.lineWidth = 3.5;
  g.beginPath();
  poli(g, p);
  g.fillStyle = topo;
  g.fill();
  g.stroke();
  g.restore();
}

/** Pinta só em cima do chão. */
function sobre(g: G, p: P[], desenhar: () => void) {
  g.save();
  g.beginPath();
  poli(g, p);
  g.clip();
  desenhar();
  g.restore();
}

function sombra(g: G, x: number, y: number, rx: number) {
  elipse(g, x, y, rx, rx * 0.28, 'rgba(20,20,50,.28)', false);
}

function caixa(g: G, x: number, y: number, w: number, h: number, cor: string, raio = 4) {
  forma(g, cor, () => g.roundRect(x - w / 2, y - h, w, h, raio), Math.max(w, h), x, y - h / 2);
}

function bico(g: G, x: number, y: number, w: number, h: number, cor: string) {
  forma(g, cor, () => poli(g, [[x - w / 2, y], [x, y - h], [x + w / 2, y]]), Math.max(w, h) / 1.4, x, y - h / 2);
}

function linha(g: G, largura: number, p: P[]) {
  traco(g, largura, () => {
    g.moveTo(...p[0]);
    for (let i = 1; i < p.length; i++) g.lineTo(...p[i]);
  });
}

/** Os chãos das fases de uma área: um por marco, puxado para a beirada; o do chefe é maior. */
function chaos(area: number, fazer: (x: number, y: number, rx: number, ry: number, semente: number) => void) {
  const p = PONTOS[5 + area];
  p.forEach(([x, y], i) => {
    const lado = x > 200 ? 1 : -1;
    const chefe = i === p.length - 1;
    fazer(x + lado * (chefe ? 16 : 28), y + (chefe ? 18 : 14), chefe ? 108 : 76, chefe ? 40 : 30, 300 + area * 31 + i);
  });
}

/** Onde fica o cenário de cada fase: ao lado do marco, para o lado de fora. */
function cenarios(area: number, desenhos: ((x: number, y: number) => void)[]) {
  const p = PONTOS[5 + area];
  desenhos.forEach((desenhar, i) => {
    const [x, y] = p[i];
    desenhar(x + (x > 200 ? 62 : -62), y + 14);
  });
}

// ---------- Área 2: Estrada da Aurora (blocos de gelo, neve e fitas de luz) ----------

function gelo(g: G, x: number, y: number, rx: number, ry: number, semente: number) {
  const p = volta(x, y, rx, ry, 11, 0.3, semente);
  const acaso = sorteio(semente + 5);
  // pingentes por baixo
  for (let i = -3; i <= 3; i++) {
    const px = x + i * (rx / 4.2), h = 16 + acaso() * 20;
    forma(g, '#BFE4F0', () => poli(g, [[px - 7, y + ry * 0.8], [px, y + ry * 0.8 + h + 8], [px + 7, y + ry * 0.8]]), 16, px, y + ry);
  }
  bloco(g, p, 16, ['#4F86A8', '#6FAAC4', '#A6D4E2'], '#EEF8FF');
  sobre(g, p, () => {
    for (let i = 0; i < 6; i++) elipse(g, x + (acaso() - 0.5) * rx * 1.6, y + (acaso() - 0.5) * ry * 1.4, 10 + acaso() * 16, 4 + acaso() * 4, 'rgba(150,200,235,.45)', false);
    g.strokeStyle = 'rgba(95,150,190,.55)';
    linha(g, 2, [[x - rx * 0.5, y - ry * 0.3], [x - rx * 0.2, y], [x - rx * 0.32, y + ry * 0.4]]);
  });
}

function pinheiroDeNeve(g: G, x: number, y: number, e = 1) {
  sombra(g, x + 4 * e, y, 15 * e);
  caixa(g, x, y, 6 * e, 9 * e, '#5A3A2E', 1);
  for (const [base, meia] of [[-7, 16], [-18, 13], [-29, 9]]) {
    bico(g, x, y + base * e, meia * 2 * e, 20 * e, '#3F7A72');
    forma(g, '#F4FBFF', () => poli(g, [[x - meia * 0.45 * e, y + (base - 11) * e], [x, y + (base - 20) * e], [x + meia * 0.45 * e, y + (base - 11) * e], [x, y + (base - 8) * e]]), 8 * e, x, y + (base - 14) * e);
  }
}

function pico(g: G, x: number, y: number, e = 1) {
  forma(g, '#9FD0E4', () => poli(g, [[x - 30 * e, y], [x - 12 * e, y - 46 * e], [x, y - 24 * e], [x + 12 * e, y - 38 * e], [x + 30 * e, y]]), 34 * e, x, y - 20 * e);
  forma(g, '#F4FBFF', () => poli(g, [[x - 19 * e, y - 28 * e], [x - 12 * e, y - 46 * e], [x - 5 * e, y - 33 * e], [x - 11 * e, y - 30 * e]]), 9 * e, x - 12 * e, y - 36 * e);
}

/** 2-1: o prisma que separa o caminho em três cores. */
function prisma(g: G, x: number, y: number) {
  g.save();
  for (const [cor, dx] of [['rgba(240,110,150,.85)', -24], ['rgba(255,216,92,.9)', 0], ['rgba(122,224,184,.9)', 24]] as const) {
    g.fillStyle = cor;
    g.beginPath();
    poli(g, [[x - 3, y - 34], [x + dx - 8, y - 82], [x + dx + 8, y - 82]]);
    g.fill();
  }
  g.restore();
  sombra(g, x, y + 2, 24);
  forma(g, '#DDF2FF', () => poli(g, [[x - 20, y], [x, y - 40], [x + 20, y]]), 24, x, y - 16);
  traco(g, 2, () => {
    g.moveTo(x, y - 40);
    g.lineTo(x + 4, y);
  });
}

/** 2-2: bússola doida e placas apontando para todo lado. */
function bussola(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 20);
  caixa(g, x, y, 7, 56, '#8A6248', 2);
  for (const [dy, lado, cor] of [[-20, 1, '#E9A63A'], [-34, -1, '#3F8A84']] as const)
    forma(g, cor, () => poli(g, [[x - lado * 6, y + dy], [x + lado * 22, y + dy], [x + lado * 31, y + dy + 6], [x + lado * 22, y + dy + 12], [x - lado * 6, y + dy + 12]]), 24, x + lado * 10, y + dy + 6);
  bola(g, x, y - 62, 19, 19, '#FFF6E0');
  forma(g, '#C9452F', () => poli(g, [[x - 5, y - 62], [x + 10, y - 77], [x + 5, y - 62]]), 10, x + 3, y - 68);
  forma(g, '#2F4668', () => poli(g, [[x - 5, y - 62], [x - 10, y - 47], [x + 5, y - 62]]), 10, x - 3, y - 56);
}

/** 2-3: o lago congelado que canta. */
function lago(g: G, x: number, y: number) {
  bola(g, x, y - 6, 36, 17, '#7FC4E0');
  elipse(g, x - 6, y - 9, 16, 5, 'rgba(255,255,255,.65)', false);
  elipse(g, x + 11, y - 3, 11, 5, '#1F4A72');
  for (const [dx, dy, cor] of [[-16, -40, '#FFD85C'], [6, -56, '#F08AB0'], [22, -34, '#7AE0B8']] as const) {
    traco(g, 3, () => {
      g.moveTo(x + dx + 5, y + dy);
      g.lineTo(x + dx + 5, y + dy - 17);
      g.quadraticCurveTo(x + dx + 13, y + dy - 14, x + dx + 12, y + dy - 7);
    });
    bola(g, x + dx, y + dy, 6, 5, cor);
  }
}

/** 2-4: a guarita listrada e o pião de guarda. */
function guarita(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 26);
  caixa(g, x - 6, y, 30, 44, '#F6F1E4', 3);
  for (const dy of [-8, -22, -36]) caixa(g, x - 6, y + dy, 30, 7, '#C9452F', 0);
  caixa(g, x - 6, y - 8, 15, 22, '#2E2638', 7);
  bico(g, x - 6, y - 44, 42, 22, '#2F4668');
  forma(g, '#E9A63A', () => poli(g, [[x + 8, y - 16], [x + 34, y - 16], [x + 21, y + 4]]), 18, x + 21, y - 10);
  bola(g, x + 21, y - 19, 14, 6, '#3F8A84');
  caixa(g, x + 21, y - 22, 5, 9, '#8A6248', 2);
}

/** 2-5: o arco-íris com a cancela do pedágio. */
function arcoIris(g: G, x: number, y: number) {
  const cores = ['#E2506B', '#F08A3C', '#FFD85C', '#6FC27A', '#5FA8E0', '#8A6FC8'];
  g.save();
  g.lineCap = 'butt';
  g.strokeStyle = '#2B1D17';
  traco(g, 46, () => g.arc(x, y + 6, 88, Math.PI, TAU));
  cores.forEach((cor, i) => {
    g.strokeStyle = cor;
    traco(g, 7, () => g.arc(x, y + 6, 106 - i * 7, Math.PI, TAU));
  });
  g.restore();
  fofura(g, '#FDFDFF', [[x - 94, y + 6, 14], [x - 78, y + 10, 11], [x - 108, y + 12, 10]]);
  // a cabine do pedágio
  const cx = x + 112;
  sombra(g, cx, y + 16, 24);
  caixa(g, cx, y + 14, 34, 34, '#F6D0E0', 4);
  caixa(g, cx, y, 18, 14, '#2E2638', 3);
  bico(g, cx, y - 20, 46, 20, '#8A6FC8');
  for (let i = 0; i < 6; i++) caixa(g, cx - 66 + i * 9 + 4, y + 12, 9, 6, i % 2 ? '#FFF6E0' : '#C9452F', 0);
}

export function estrada(g: G) {
  g.strokeStyle = '#2B1D17';
  chaos(1, (x, y, rx, ry, s) => gelo(g, x, y, rx, ry, s));
  caminho(g, PONTOS[6]);
  for (const [x, y, e] of [[52, 548, 0.9], [78, 560, 0.65], [368, 566, 0.8], [372, 300, 0.7], [34, 130, 0.7], [354, 116, 0.6]] as const) pinheiroDeNeve(g, x, y, e);
  for (const [x, y, e] of [[190, 566, 0.8], [362, 250, 0.9], [44, 360, 0.6]] as const) pico(g, x, y, e);
  cenarios(1, [(x, y) => prisma(g, x, y), (x, y) => bussola(g, x, y), (x, y) => lago(g, x, y), (x, y) => guarita(g, x, y)]);
  arcoIris(g, ...PONTOS[6][4]);
}

// ---------- Área 3: Feira dos Cometas (tablados de madeira, lona e lâmpadas) ----------

const LUZES = ['#FFD85C', '#F08AB0', '#7AE0B8'];

function tablado(g: G, x: number, y: number, rx: number, ry: number, semente: number) {
  const p: P[] = [[x - rx, y - ry * 0.35], [x - rx * 0.7, y - ry * 0.85], [x + rx * 0.7, y - ry * 0.85], [x + rx, y - ry * 0.35], [x + rx * 0.82, y + ry * 0.8], [x - rx * 0.82, y + ry * 0.8]];
  bloco(g, p, 14, ['#5E4038', '#805A46', '#9C7452'], '#DDAE6E');
  sobre(g, p, () => {
    g.strokeStyle = 'rgba(90,55,35,.55)';
    for (let i = -rx; i <= rx; i += 17) linha(g, 2, [[x + i, y - ry], [x + i * 1.15, y + ry]]);
  });
  // as lâmpadas na beirada
  const acaso = sorteio(semente);
  for (let i = 0; i < 7; i++) bola(g, x - rx * 0.76 + i * (rx * 1.52) / 6, y + ry * 0.8 + 16 + acaso() * 3, 4, 5, LUZES[i % 3]);
}

function cordao(g: G, x0: number, y0: number, x1: number, y1: number, barriga: number) {
  traco(g, 2, () => {
    g.moveTo(x0, y0);
    g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + barriga * 2, x1, y1);
  });
  for (let i = 1; i < 7; i++) {
    const t = i / 7;
    bola(g, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * barriga * t * (1 - t) + 7, 5, 7, LUZES[i % 3]);
  }
}

function balaoDeFesta(g: G, x: number, y: number, cor: string) {
  g.save();
  traco(g, 1.5, () => {
    g.moveTo(x, y + 12);
    g.quadraticCurveTo(x - 6, y + 24, x + 2, y + 36);
  });
  g.restore();
  bola(g, x, y, 11, 13, cor);
  elipse(g, x - 4, y - 5, 3, 5, 'rgba(255,255,255,.7)', false);
}

/** Uma lona com gomos, mastro e bandeira. */
function lona(g: G, x: number, y: number, w: number, parede: number, teto: number, cor: string, outra: string) {
  sombra(g, x, y + 2, w * 0.62);
  caixa(g, x, y, w, parede, outra, 2);
  for (let i = 0; i < 2; i++) caixa(g, x - w / 2 + w * (0.2 + i * 0.6), y, w / 6, parede, cor, 0);
  const alto = y - parede;
  forma(g, cor, () => poli(g, [[x - w * 0.62, alto], [x, alto - teto], [x + w * 0.62, alto]]), w * 0.7, x, alto - teto / 2);
  for (const d of [-0.3, 0.3]) forma(g, outra, () => poli(g, [[x + w * (d - 0.09), alto], [x, alto - teto], [x + w * (d + 0.09), alto]]), teto, x, alto - teto / 2);
  forma(g, '#2E2638', () => poli(g, [[x - w * 0.16, y], [x, y - parede * 1.1], [x + w * 0.16, y]]), parede, x, y - parede / 2);
  linha(g, 3, [[x, alto - teto], [x, alto - teto - 16]]);
  bico(g, x + 8, alto - teto - 8, 16, 9, '#FFD85C');
}

/** 3-1: o portão da feira e a bilheteria. */
function portao(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 36);
  for (const lado of [-30, 30]) caixa(g, x + lado, y, 9, 54, '#C9452F', 3);
  g.save();
  g.lineCap = 'butt';
  g.strokeStyle = '#2B1D17';
  traco(g, 17, () => g.arc(x, y - 52, 30, Math.PI, TAU));
  g.strokeStyle = '#E9A63A';
  traco(g, 11, () => g.arc(x, y - 52, 30, Math.PI, TAU));
  g.restore();
  for (let i = 0; i <= 6; i++) bola(g, x - Math.cos((i * Math.PI) / 6) * 30, y - 52 - Math.sin((i * Math.PI) / 6) * 30, 4, 4, LUZES[i % 3]);
  caixa(g, x, y, 24, 24, '#3F8A84', 3);
  caixa(g, x, y - 8, 14, 9, '#FFE39A', 2);
}

/** 3-2: a barraca de algodão-doce. */
function barraca(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 36);
  for (const lado of [-27, 27]) linha(g, 5, [[x + lado, y], [x + lado, y - 46]]);
  caixa(g, x, y, 62, 22, '#F6D0E0', 4);
  for (let i = 0; i < 6; i++) forma(g, i % 2 ? '#FFF6E0' : '#E2569B', () => g.ellipse(x - 27.5 + i * 11, y - 46, 6, 9, 0, 0, Math.PI), 9, x - 27.5 + i * 11, y - 42);
  caixa(g, x, y - 46, 68, 13, '#E2569B', 6);
  for (const [dx, cor] of [[-16, '#F9B8D4'], [4, '#A9DDF2'], [21, '#F9B8D4']] as const) {
    linha(g, 3, [[x + dx, y - 22], [x + dx, y - 31]]);
    fofura(g, cor, [[x + dx, y - 37, 7], [x + dx - 5, y - 33, 5], [x + dx + 5, y - 33, 5]]);
  }
}

/** 3-3: a tenda dos mistérios e a cartola. */
function misterio(g: G, x: number, y: number) {
  lona(g, x - 6, y, 44, 26, 34, '#5A3E96', '#7A5CB8');
  for (const [dx, dy] of [[-30, -52], [22, -62], [28, -40]]) estrela(g, x + dx, y + dy, 5, 8, 4, '#FFD85C', 5);
  caixa(g, x + 26, y + 4, 28, 5, '#2E2638', 2);
  caixa(g, x + 26, y, 18, 19, '#2E2638', 2);
  caixa(g, x + 26, y - 3, 18, 5, '#C9452F', 0);
}

/** 3-4: os postes do trapézio, lá no alto da lona. */
function trapezio(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 34);
  for (const lado of [-28, 28]) {
    caixa(g, x + lado, y, 7, 74, '#A9503F', 2);
    caixa(g, x + lado, y - 62, 18, 6, '#FFD85C', 2);
    bola(g, x + lado, y - 76, 5, 5, '#C9452F');
  }
  traco(g, 2.5, () => {
    g.moveTo(x - 28, y - 68);
    g.lineTo(x + 28, y - 68);
    g.moveTo(x - 7, y - 68);
    g.lineTo(x - 11, y - 38);
    g.moveTo(x + 7, y - 68);
    g.lineTo(x + 11, y - 38);
  });
  caixa(g, x, y - 34, 30, 5, '#E9A63A', 2);
  g.save();
  g.strokeStyle = 'rgba(255,246,224,.8)';
  for (let i = -22; i <= 22; i += 11) linha(g, 1.5, [[x + i, y - 14], [x + i * 0.4, y - 3]]);
  linha(g, 2, [[x - 28, y - 14], [x, y - 7], [x + 28, y - 14]]);
  g.restore();
}

/** 3-5: a roda-gigante. */
function rodaGigante(g: G, x: number, y: number) {
  const cy = y - 46, r = 32;
  sombra(g, x, y + 2, 30);
  linha(g, 5, [[x - 18, y], [x, cy], [x + 18, y]]);
  g.save();
  g.strokeStyle = '#D9A441';
  traco(g, 4, () => {
    g.arc(x, cy, r, 0, TAU);
    for (let i = 0; i < 8; i++) {
      g.moveTo(x, cy);
      g.lineTo(x + Math.cos((i * TAU) / 8) * r, cy + Math.sin((i * TAU) / 8) * r);
    }
  });
  g.restore();
  for (let i = 0; i < 8; i++) bola(g, x + Math.cos((i * TAU) / 8) * r, cy + Math.sin((i * TAU) / 8) * r, 6, 6, i % 2 ? '#3F8A84' : '#C9452F');
  bola(g, x, cy, 7, 7, '#FFD85C');
}

export function feira(g: G) {
  g.strokeStyle = '#2B1D17';
  cordao(g, -6, 74, 138, 68, 16);
  chaos(2, (x, y, rx, ry, s) => tablado(g, x, y, rx, ry, s));
  caminho(g, PONTOS[7]);
  cordao(g, 250, 556, 404, 528, 12);
  cordao(g, 300, 88, 406, 70, 12);
  for (const [x, y, cor] of [[332, 362, '#C9452F'], [356, 374, '#FFD85C'], [344, 348, '#3F8A84'], [44, 156, '#E2569B'], [62, 170, '#7AE0B8'], [220, 552, '#8A6FC8']] as const) balaoDeFesta(g, x, y, cor);
  for (const [x, y] of [[372, 250], [198, 80], [40, 444], [366, 494]]) estrela(g, x, y, 8, 11, 5, '#FFD85C', x);
  cenarios(2, [(x, y) => portao(g, x, y), (x, y) => barraca(g, x, y), (x, y) => misterio(g, x, y), (x, y) => trapezio(g, x, y), (x, y) => rodaGigante(g, x, y)]);
  // o grande picadeiro ao lado do chefe
  const [x, y] = PONTOS[7][5];
  lona(g, x + 92, y + 14, 74, 40, 52, '#C9452F', '#FFF0D0');
  bola(g, x - 72, y + 12, 24, 9, '#E9A63A');
  estrela(g, x - 72, y + 9, 5, 9, 4, '#FFF6E0', 9);
}

// ---------- Área 4: Cidade da Lua (rochas com crateras) ----------

function cratera(g: G, x: number, y: number, rx: number) {
  elipse(g, x, y, rx, rx * 0.45, '#8F89A8');
  elipse(g, x, y + rx * 0.1, rx * 0.72, rx * 0.28, '#6E6890', false);
}

function rocha(g: G, x: number, y: number, rx: number, ry: number, semente: number) {
  const acaso = sorteio(semente);
  bola(g, x - rx * 0.3, y + ry + 12, rx * 0.3, ry * 0.55, '#57527A');
  bola(g, x + rx * 0.35, y + ry + 6, rx * 0.26, ry * 0.5, '#57527A');
  const p = volta(x, y, rx, ry, 18, 0.2, semente);
  bloco(g, p, 18, ['#3E3A5A', '#57527A', '#726C94'], '#CFCADC');
  sobre(g, p, () => {
    for (let i = 0; i < 5; i++) cratera(g, x + (acaso() - 0.5) * rx * 1.6, y + (acaso() - 0.5) * ry * 1.3, 6 + acaso() * 9);
  });
}

function janela(g: G, x: number, y: number, r = 6) {
  elipse(g, x, y, r, r, '#FFE39A');
}

function casinha(g: G, x: number, y: number, e: number, cor: string) {
  forma(g, cor, () => g.ellipse(x, y, 20 * e, 24 * e, 0, Math.PI, TAU), 22 * e, x, y - 12 * e);
  janela(g, x, y - 10 * e, 6 * e);
  linha(g, 2, [[x, y - 24 * e], [x, y - 33 * e]]);
  bola(g, x, y - 35 * e, 3 * e, 3 * e, '#C9452F');
}

/** 4-1: a horta de prata, com cenouras e cerca. */
function horta(g: G, x: number, y: number) {
  bola(g, x, y - 5, 36, 14, '#8A6248');
  for (const [dx, dy] of [[-20, -8], [-4, -3], [13, -9], [24, -2]]) {
    bico(g, x + dx, y + dy - 6, 6, -13, '#E9873A');
    for (const lado of [-1, 0, 1]) bola(g, x + dx + lado * 4, y + dy - 14 + Math.abs(lado) * 3, 3, 8, '#7AC0A0');
  }
  for (let i = 0; i < 5; i++) caixa(g, x - 28 + i * 14, y + 14, 6, 17, '#E6E2F0', 3);
  caixa(g, x, y + 7, 64, 4, '#E6E2F0', 1);
}

/** 4-2: postes, fios e a mesa da telefonista. */
function central(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 36);
  for (const lado of [-28, 28]) {
    caixa(g, x + lado, y, 6, 72, '#8A6248', 2);
    for (const dy of [-66, -54]) caixa(g, x + lado, y + dy, 22, 5, '#8A6248', 1);
  }
  for (const dy of [-70, -58])
    traco(g, 1.5, () => {
      g.moveTo(x - 36, y + dy);
      g.quadraticCurveTo(x, y + dy + 14, x + 36, y + dy);
    });
  caixa(g, x, y, 32, 30, '#2F4668', 6);
  for (const dx of [-8, 0, 8]) for (const dy of [-22, -13]) elipse(g, x + dx, y + dy, 3, 3, LUZES[(dx + 8) / 8], false);
  forma(g, '#C9452F', () => g.ellipse(x, y - 33, 17, 8, 0, Math.PI, TAU), 17, x, y - 37);
  for (const lado of [-13, 13]) bola(g, x + lado, y - 32, 6, 5, '#C9452F');
}

/** 4-3: a cúpula do observatório com a luneta. */
function observatorio(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 34);
  caixa(g, x, y, 50, 30, '#E6E2F0', 3);
  forma(g, '#5E8AB8', () => g.ellipse(x, y - 30, 29, 27, 0, Math.PI, TAU), 29, x, y - 42);
  g.save();
  g.translate(x + 4, y - 46);
  g.rotate(-0.7);
  forma(g, '#E9A63A', () => g.roundRect(0, -7, 38, 14, 3), 22, 19, 0);
  forma(g, '#2F4668', () => g.roundRect(34, -10, 9, 20, 3), 12, 38, 0);
  g.restore();
  caixa(g, x, y, 14, 20, '#2E2638', 7);
  janela(g, x - 17, y - 15, 5);
  janela(g, x + 17, y - 15, 5);
}

/** 4-4: as casas dentro das crateras. */
function bairro(g: G, x: number, y: number) {
  cratera(g, x - 14, y - 2, 25);
  casinha(g, x - 14, y - 2, 0.9, '#B88AA8');
  cratera(g, x + 20, y + 9, 20);
  casinha(g, x + 20, y + 9, 0.72, '#7A9AB8');
  casinha(g, x + 14, y - 26, 0.6, '#8F87B8');
}

/** 4-5: a prefeitura, com colunas e relógio. */
function prefeitura(g: G, x: number, y: number) {
  sombra(g, x, y + 4, 60);
  caixa(g, x, y + 4, 100, 9, '#A79FBC', 2);
  caixa(g, x, y - 5, 86, 44, '#E6E2F0', 2);
  for (const dx of [-32, -13, 13, 32]) caixa(g, x + dx, y - 6, 8, 40, '#FFFDF4', 3);
  caixa(g, x, y - 5, 16, 26, '#2E2638', 8);
  bico(g, x, y - 49, 98, 26, '#8F87B8');
  caixa(g, x, y - 68, 30, 30, '#E6E2F0', 3);
  bola(g, x, y - 83, 10, 10, '#FFF6E0');
  linha(g, 2, [[x, y - 89], [x, y - 83], [x + 5, y - 80]]);
  bico(g, x, y - 98, 40, 20, '#C9452F');
}

export function cidade(g: G) {
  g.strokeStyle = '#2B1D17';
  chaos(3, (x, y, rx, ry, s) => rocha(g, x, y, rx, ry, s));
  caminho(g, PONTOS[8]);
  // os pedregulhos soltos (a lua grande é do céu da cena)
  for (const [x, y, r] of [[334, 550, 15], [364, 532, 8], [34, 440, 11], [374, 344, 10], [30, 252, 13], [368, 100, 9], [210, 88, 7]]) {
    bola(g, x, y, r, r * 0.75, '#8F89A8');
    cratera(g, x + r * 0.2, y - r * 0.1, r * 0.4);
  }
  for (const [x, y] of [[120, 92], [296, 150], [190, 560], [372, 228]]) estrela(g, x, y, 4, 10, 3, '#FFF6E0', x);
  cenarios(3, [(x, y) => horta(g, x, y), (x, y) => central(g, x, y), (x, y) => observatorio(g, x, y), (x, y) => bairro(g, x, y)]);
  const [x, y] = PONTOS[8][4];
  prefeitura(g, x + 130, y + 12);
  casinha(g, x - 86, y + 8, 0.9, '#8F87B8');
}

// ---------- Área 5: O Fim do Céu (montes de papel e o céu sendo apagado) ----------

function folha(g: G, x: number, y: number, w: number, h: number, giro: number, cor: string, riscos = true) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  forma(g, cor, () => g.rect(-w / 2, -h / 2, w, h), Math.max(w, h), 0, 0);
  if (riscos) {
    g.strokeStyle = 'rgba(90,80,140,.45)';
    for (let d = -h / 2 + 7; d < h / 2 - 4; d += 7) linha(g, 1.2, [[-w / 2 + 6, d], [w / 2 - 8 - ((d + h) % 3) * 6, d]]);
  }
  g.restore();
}

function monte(g: G, x: number, y: number, rx: number, ry: number, semente: number) {
  const acaso = sorteio(semente);
  for (const [dy, cor] of [[20, '#B9AFCB'], [13, '#D5CCDF'], [6, '#E9E2F0']] as const) folha(g, x + (acaso() - 0.5) * 12, y + dy, rx * 1.75, ry * 1.6, (acaso() - 0.5) * 0.2, cor, false);
  folha(g, x, y, rx * 1.8, ry * 1.65, (acaso() - 0.5) * 0.12, '#FBF6E8');
}

/** 5-1: a ampulheta gigante. */
function ampulheta(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 28);
  forma(g, '#DDF2FF', () => poli(g, [[x - 20, y - 64], [x + 20, y - 64], [x + 4, y - 36], [x + 20, y - 8], [x - 20, y - 8], [x - 4, y - 36]]), 30, x, y - 36);
  forma(g, '#E9C36A', () => poli(g, [[x - 16, y - 9], [x, y - 23], [x + 16, y - 9]]), 18, x, y - 14);
  forma(g, '#E9C36A', () => poli(g, [[x - 11, y - 52], [x + 11, y - 52], [x, y - 38]]), 14, x, y - 46);
  for (const dy of [-64, 0]) caixa(g, x, y + dy, 52, 9, '#8A6248', 3);
  for (const lado of [-23, 23]) linha(g, 4, [[x + lado, y - 64], [x + lado, y - 8]]);
}

/** 5-2: o lápis e as lascas. */
function lapis(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 30);
  g.save();
  g.translate(x - 4, y - 6);
  g.rotate(0.32);
  forma(g, '#FFD85C', () => g.rect(-11, -62, 22, 52), 40, 0, -36);
  linha(g, 2, [[0, -62], [0, -10]]);
  caixa(g, 0, -62, 22, 9, '#B9C3CF', 1);
  caixa(g, 0, -70, 22, 12, '#F6A8C0', 6);
  forma(g, '#E9C9A0', () => poli(g, [[-11, -10], [11, -10], [0, 12]]), 16, 0, -2);
  forma(g, '#2E2638', () => poli(g, [[-4, 4], [4, 4], [0, 12]]), 6, 0, 7);
  g.restore();
  for (const [dx, dy] of [[22, 2], [30, -16], [14, 12]]) fofura(g, '#E9C9A0', [[x + dx, y + dy, 5], [x + dx + 6, y + dy + 2, 3.5], [x + dx - 5, y + dy + 3, 3]]);
}

/** 5-3: a rede que apanha estrelas. */
function redeDeEstrelas(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 34);
  for (const lado of [-28, 28]) caixa(g, x + lado, y, 6, 62, '#8A6248', 3);
  g.save();
  g.strokeStyle = 'rgba(60,40,90,.8)';
  for (let i = 0; i <= 4; i++)
    traco(g, 1.5, () => {
      g.moveTo(x - 28, y - 58 + i * 9);
      g.quadraticCurveTo(x, y - 40 + i * 10, x + 28, y - 58 + i * 9);
    });
  for (let dx = -18; dx <= 18; dx += 9) linha(g, 1.5, [[x + dx, y - 51], [x + dx, y - 12]]);
  g.restore();
  for (const [dx, dy, r] of [[-10, -36, 10], [12, -28, 8], [2, -18, 7]]) estrela(g, x + dx, y + dy, 5, r, r * 0.45, '#FFD85C', 3);
}

/** 5-4: a estante das caixas esquecidas. */
function deposito(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 36);
  for (const lado of [-30, 30]) caixa(g, x + lado, y, 6, 66, '#5E4038', 2);
  for (const dy of [0, -32, -62]) caixa(g, x, y + dy, 66, 6, '#805A46', 1);
  for (const [dx, dy, w, h, cor] of [[-14, -6, 22, 20, '#C9A06A'], [10, -6, 18, 15, '#B98A5A'], [-6, -38, 26, 17, '#B98A5A'], [18, -38, 13, 21, '#C9A06A']] as const) {
    caixa(g, x + dx, y + dy, w, h, cor, 2);
    linha(g, 2, [[x + dx, y + dy - h], [x + dx, y + dy - h * 0.55]]);
  }
  g.save();
  g.strokeStyle = 'rgba(255,255,255,.85)';
  for (const [a, b] of [[0, 20], [12, 18], [20, 8], [21, 0]]) linha(g, 1.2, [[x + 27, y - 59], [x + 27 - a, y - 59 + b]]);
  g.restore();
}

/** 5-5: a carta preta, fechada com lacre. */
function cartaFechada(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 36);
  caixa(g, x, y - 6, 66, 46, '#3A3352', 4);
  forma(g, '#4C446C', () => poli(g, [[x - 33, y - 52], [x, y - 22], [x + 33, y - 52]]), 36, x, y - 42);
  g.save();
  g.strokeStyle = '#726C94';
  linha(g, 2, [[x - 31, y - 9], [x - 10, y - 28]]);
  linha(g, 2, [[x + 31, y - 9], [x + 10, y - 28]]);
  g.restore();
  bola(g, x, y - 24, 9, 9, '#C9452F');
  estrela(g, x, y - 24, 5, 5, 2.5, '#FFD85C', 2);
}

/** 5-6: a mala do carteiro e a folha do calendário de amanhã. */
function amanha(g: G, x: number, y: number) {
  sombra(g, x, y + 2, 34);
  caixa(g, x + 8, y - 26, 34, 40, '#FFFDF4', 3);
  caixa(g, x + 8, y - 56, 34, 10, '#C9452F', 3);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) elipse(g, x - 1 + j * 9, y - 48 + i * 8, 2.5, 2.5, i === 1 && j === 2 ? '#C9452F' : '#B9AFCB', false);
  traco(g, 4, () => g.arc(x - 10, y - 20, 17, Math.PI, TAU));
  caixa(g, x - 10, y, 36, 26, '#8A5A38', 9);
  caixa(g, x - 10, y - 14, 36, 13, '#A8744A', 6);
  bola(g, x - 10, y - 13, 4, 4, '#FFD85C');
  folha(g, x + 14, y - 2, 20, 13, -0.3, '#FFF6E0', false);
}

/** Um pedaço do céu já apagado: buraco branco com as bordas borradas. */
function apagado(g: G, x: number, y: number, r: number) {
  g.save();
  g.fillStyle = 'rgba(255,253,244,.92)';
  g.beginPath();
  for (const [dx, dy, k] of [[0, 0, 1], [0.8, -0.2, 0.7], [-0.7, 0.3, 0.6], [0.2, 0.5, 0.6]]) {
    g.moveTo(x + dx * r + r * k, y + dy * r);
    g.arc(x + dx * r, y + dy * r, r * k, 0, TAU);
  }
  g.fill();
  g.setLineDash([3, 7]);
  g.strokeStyle = 'rgba(90,80,140,.7)';
  traco(g, 2, () => g.ellipse(x, y, r * 1.75, r * 1.25, -0.2, 0, TAU));
  g.restore();
}

/** 5-7: a borracha gigante onde o céu acaba. */
function borrachaGigante(g: G, x: number, y: number) {
  apagado(g, x - 8, y + 2, 24);
  g.save();
  g.translate(x, y - 26);
  g.rotate(-0.22);
  forma(g, '#F6A8C0', () => g.roundRect(-44, -30, 88, 34, 14), 46, 0, -16);
  forma(g, '#8FA8E0', () => g.roundRect(-44, -2, 88, 30, 8), 40, 0, 12);
  caixa(g, 0, 18, 90, 12, '#FFF6E0', 2);
  olho(g, -14, -14, 8, 11);
  olho(g, 14, -14, 8, 11);
  g.restore();
  for (const [dx, dy] of [[-46, 8], [-34, 16], [40, 12]]) elipse(g, x + dx, y + dy, 7, 3.5, '#F6A8C0');
}

export function fim(g: G) {
  g.strokeStyle = '#2B1D17';
  for (const [x, y, r] of [[344, 546, 17], [34, 340, 14], [366, 392, 11], [62, 112, 16]]) apagado(g, x, y, r);
  chaos(4, (x, y, rx, ry, s) => monte(g, x, y, rx, ry, s));
  caminho(g, PONTOS[9]);
  for (const [x, y, giro] of [[360, 562, 0.5], [30, 452, -0.4], [378, 270, 0.8], [30, 190, 0.3], [352, 92, -0.5], [214, 70, 0.2], [206, 560, -0.2]]) folha(g, x, y, 30, 22, giro, '#FDFAF4');
  cenarios(4, [(x, y) => ampulheta(g, x, y), (x, y) => lapis(g, x, y), (x, y) => redeDeEstrelas(g, x, y), (x, y) => deposito(g, x, y), (x, y) => cartaFechada(g, x, y), (x, y) => amanha(g, x, y)]);
  const [x, y] = PONTOS[9][6];
  borrachaGigante(g, x + 140, y + 8);
}
