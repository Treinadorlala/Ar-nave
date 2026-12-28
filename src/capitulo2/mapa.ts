/** Mapas do capítulo 2: um cenário para cada área, sempre com o caminho das fases por cima. */
import type * as Phaser from 'phaser';
import { MAPA, PONTOS, caminho } from '../mapa-arte';
import { bola, elipse, forma, fofura, olho, sorteio, textura, traco } from '../arte';
import { cidade, estrada, feira, fim } from './mapa-areas';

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

const MAPAS = [porto, estrada, feira, cidade, fim];
/** Cria o mapa da área (0 a 4). */
export function criarMapaDoCeu(cena: Phaser.Scene, area: number) {
  if (cena.textures.exists(`mapa-${5 + area}`)) return;
  textura(cena, `mapa-${5 + area}`, MAPA.largura, MAPA.altura, MAPAS[area]);
}
