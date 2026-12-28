/** Ferramentas para pintar o que passa lá embaixo: tudo "dá a volta" para o quadro se repetir sem emenda. */
import { LARGURA } from './config';
import { elipse, fofura, forma, sorteio, traco } from './arte';

export type G = CanvasRenderingContext2D;
export type Acaso = () => number;

export const ALTURA_DO_CHAO = 1000;
export const H = ALTURA_DO_CHAO;
export const W = LARGURA;
export const VOLTA = Math.PI * 2;

/** Desenha três vezes, para o que passa da borda de baixo continuar em cima. */
export function volta(g: G, y: number, desenhar: (y: number) => void) {
  for (const d of [-H, 0, H]) desenhar(y + d);
}

/** Sorteio "aquecido": com semente pequena, os primeiros números sairiam quase zero. */
export function dado(semente: number): Acaso {
  const a = sorteio(((semente * 48271) % 2147483646) + 1);
  a();
  a();
  return a;
}

/**
 * Espalha enfeites numa grade sorteada, de cima para baixo para um cobrir o outro.
 * Linhas que se repetem (as que passam da borda) recebem o mesmo sorteio, para não haver emenda.
 */
export function espalhar(semente: number, passoX: number, passoY: number, fazer: (x: number, y: number, t: Acaso) => void) {
  const linhas = Math.round(H / passoY);
  for (let l = -2; l < linhas + 2; l++) {
    const linha = ((l % linhas) + linhas) % linhas;
    const s = dado(semente + linha * 977);
    let coluna = 0;
    for (let x = passoX * (linha % 2 ? 0.2 : 0.7); x < W + passoX / 2; x += passoX, coluna++)
      fazer(x + (s() - 0.5) * passoX * 0.6, l * (H / linhas) + (s() - 0.5) * passoY * 0.6, dado(semente * 31 + linha * 977 + coluna * 89));
  }
}

export function base(g: G, cor: string, manchas: string[], semente: number) {
  g.fillStyle = cor;
  g.fillRect(0, 0, W, H);
  const acaso = sorteio(semente);
  for (let i = 0; i < 130; i++) {
    const x = acaso() * W, y = acaso() * H, r = 25 + acaso() * 70;
    const c = manchas[i % manchas.length];
    volta(g, y, (yy) => {
      const m = g.createRadialGradient(x, yy, 0, x, yy, r);
      m.addColorStop(0, c);
      m.addColorStop(1, c.replace(/[\d.]+\)$/, '0)'));
      g.fillStyle = m;
      g.fillRect(x - r, yy - r, r * 2, r * 2);
    });
  }
}

/** Faixa sinuosa de ponta a ponta (rio, estrada, lava). Fecha certinho na repetição. */
export function faixa(g: G, meio: number, balanco: number, voltas: number, camadas: [number, string][], fase = 0) {
  for (const [largura, cor] of camadas) {
    g.save();
    g.strokeStyle = cor;
    traco(g, largura, () => {
      for (let y = -40; y <= H + 40; y += 8) {
        const x = meio + Math.sin((y / H) * VOLTA * voltas + fase) * balanco + Math.sin((y / H) * VOLTA * (voltas * 3) + fase) * balanco * 0.25;
        if (y === -40) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
    });
    g.restore();
  }
}

export const sombra = (g: G, x: number, y: number, rx: number, ry = rx * 0.45) => elipse(g, x, y, rx, ry, 'rgba(20,14,30,.28)', false);

export function copa(g: G, x: number, y: number, r: number, cor: string) {
  sombra(g, x + r * 0.35, y + r * 0.7, r);
  forma(g, cor, () => {
    for (let i = 0; i <= 7; i++) {
      const a = (i / 7) * VOLTA;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.92;
      if (!i) g.moveTo(px, py);
      else g.quadraticCurveTo(x + Math.cos(a - 0.45) * r * 1.32, y + Math.sin(a - 0.45) * r * 1.22, px, py);
    }
  }, r * 1.1, x, y);
}

export function pinheiro(g: G, x: number, y: number, e: number, cor: string, neve = false) {
  sombra(g, x + 9 * e, y + 1, 14 * e);
  for (const [b, m] of [[0, 15], [-11, 12], [-21, 8]]) {
    forma(g, cor, () => {
      g.moveTo(x, y + (b - 19) * e);
      g.lineTo(x + m * e, y + b * e);
      g.quadraticCurveTo(x, y + (b + 5) * e, x - m * e, y + b * e);
      g.closePath();
    }, 20 * e, x, y + b * e);
  }
  if (neve) forma(g, '#F4F8FA', () => {
    g.moveTo(x, y - 40 * e);
    g.lineTo(x + 6 * e, y - 28 * e);
    g.lineTo(x, y - 31 * e);
    g.lineTo(x - 6 * e, y - 28 * e);
    g.closePath();
  }, 10 * e, x, y - 32 * e);
}

export function pico(g: G, x: number, y: number, w: number, h: number, cor: string, topo: string | null) {
  sombra(g, x + w * 0.3, y, w * 0.95, w * 0.3);
  forma(g, cor, () => {
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * 0.35, y - h * 0.45, x, y - h);
    g.quadraticCurveTo(x + w * 0.45, y - h * 0.4, x + w, y);
    g.quadraticCurveTo(x, y + h * 0.18, x - w, y);
  }, h, x, y - h * 0.4);
  // a face na sombra
  g.beginPath();
  g.moveTo(x, y - h);
  g.quadraticCurveTo(x + w * 0.45, y - h * 0.4, x + w, y);
  g.lineTo(x + w * 0.1, y + h * 0.06);
  g.lineTo(x + w * 0.18, y - h * 0.4);
  g.closePath();
  g.fillStyle = 'rgba(30,20,40,.22)';
  g.fill();
  if (!topo) return;
  forma(g, topo, () => {
    g.moveTo(x, y - h);
    g.lineTo(x + w * 0.3, y - h * 0.62);
    g.lineTo(x + w * 0.1, y - h * 0.68);
    g.lineTo(x, y - h * 0.55);
    g.lineTo(x - w * 0.14, y - h * 0.68);
    g.lineTo(x - w * 0.3, y - h * 0.6);
    g.closePath();
  }, h * 0.3, x, y - h * 0.75);
}

export function casinha(g: G, x: number, y: number, e: number, parede: string, telhado: string) {
  sombra(g, x + 8 * e, y + 2, 24 * e);
  forma(g, parede, () => g.rect(x - 17 * e, y - 18 * e, 34 * e, 20 * e), 22 * e, x, y - 8 * e);
  forma(g, telhado, () => {
    g.moveTo(x - 23 * e, y - 16 * e);
    g.lineTo(x, y - 36 * e);
    g.lineTo(x + 23 * e, y - 16 * e);
    g.closePath();
  }, 22 * e, x, y - 22 * e);
  forma(g, '#5A3A2E', () => g.rect(x - 4 * e, y - 10 * e, 8 * e, 12 * e), 8 * e, x, y - 4 * e);
}

export function lago(g: G, x: number, y: number, rx: number, ry: number, agua: string, margem: string) {
  elipse(g, x, y, rx + 7, ry + 6, margem);
  elipse(g, x, y, rx, ry, agua);
  g.save();
  g.strokeStyle = 'rgba(255,255,250,.45)';
  traco(g, 2.5, () => {
    g.moveTo(x - rx * 0.5, y - ry * 0.2);
    g.lineTo(x - rx * 0.1, y - ry * 0.2);
    g.moveTo(x + rx * 0.05, y + ry * 0.3);
    g.lineTo(x + rx * 0.45, y + ry * 0.3);
  });
  g.restore();
}

/** Um tufo de nuvem visto de cima, com a sombra lilás embaixo. */
export function tufo(g: G, x: number, y: number, r: number, cor: string, sombraDe = 'rgba(70,80,130,.32)') {
  elipse(g, x + r * 0.3, y + r * 0.75, r * 1.3, r * 0.5, sombraDe, false);
  // contorno claro: a nuvem é chão, não pode parecer inimigo nem tiro
  fofura(g, cor, [[x - r * 0.75, y + r * 0.15, r * 0.6], [x, y - r * 0.2, r * 0.82], [x + r * 0.78, y + r * 0.12, r * 0.62], [x, y + r * 0.25, r * 0.7]], '#9FB0D2', 2);
  elipse(g, x - r * 0.2, y - r * 0.55, r * 0.42, r * 0.18, 'rgba(255,255,255,.65)', false);
}
