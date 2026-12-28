/** Mapas do capítulo 3: bancos de areia flutuando, com um cenário para cada fase. Nada pinta o fundo inteiro nem encosta na borda. */
import type * as Phaser from 'phaser';
import { MAPA, PONTOS, caminho } from '../mapa-arte';
import { bola, elipse, forma, fofura, sorteio, textura, traco } from '../arte';

type G = CanvasRenderingContext2D;
type P = [number, number];
const TAU = Math.PI * 2;

/** Um banco de areia: água funda embaixo, espuma em volta e areia por cima. */
function banco(g: G, x: number, y: number, rx: number, ry: number, semente: number, areia = '#F0D79C') {
  const acaso = sorteio(semente);
  const pontos: P[] = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * TAU;
    const r = 0.9 + acaso() * 0.16;
    return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r];
  });
  const contorno = (dy: number, escala = 1) => {
    const p = pontos.map(([px, py]): P => [x + (px - x) * escala, y + (py - y) * escala + dy]);
    const meio = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    g.beginPath();
    g.moveTo(...meio(p[p.length - 1], p[0]));
    p.forEach((ponto, i) => g.quadraticCurveTo(...ponto, ...meio(ponto, p[(i + 1) % p.length])));
    g.closePath();
  };
  contorno(26);
  g.lineWidth = 7;
  g.stroke();
  for (let dy = 26; dy > 0; dy -= 2) {
    contorno(dy);
    g.fillStyle = dy > 16 ? '#1F6E86' : dy > 7 ? '#2F8FA4' : '#4FB0BC';
    g.fill();
  }
  // gotas pingando do banco
  g.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const px = x + (acaso() - 0.5) * rx * 1.3;
    elipse(g, px, y + ry * 0.92 + 30 + acaso() * 12, 3, 5, '#4FB0BC');
  }
  g.lineWidth = 3;
  contorno(0);
  g.fillStyle = '#FFF9EA';
  g.fill();
  g.stroke();
  contorno(-1, 0.88);
  g.fillStyle = areia;
  g.fill();
  g.save();
  g.clip();
  for (let i = 0; i < (rx * ry) / 70; i++) elipse(g, x + (acaso() - 0.5) * rx * 1.8, y + (acaso() - 0.5) * ry * 1.8, 1.5, 1.2, 'rgba(150,105,60,.45)', false);
  for (let i = 0; i < 5; i++) elipse(g, x + (acaso() - 0.5) * rx * 1.4, y + (acaso() - 0.5) * ry * 1.4, 14 + acaso() * 16, 5 + acaso() * 6, 'rgba(255,245,205,.6)', false);
  g.restore();
}

function sombraNoChao(g: G, x: number, y: number, rx: number) {
  elipse(g, x, y, rx, rx * 0.3, 'rgba(40,25,30,.28)', false);
}

function guardaSolEBalde(g: G, x: number, y: number) {
  sombraNoChao(g, x + 6, y + 30, 30);
  traco(g, 4, () => {
    g.moveTo(x, y + 30);
    g.lineTo(x - 4, y - 14);
  });
  const cupula = () => {
    g.moveTo(x - 38, y - 8);
    g.bezierCurveTo(x - 34, y - 50, x + 28, y - 54, x + 32, y - 14);
    g.quadraticCurveTo(x - 4, y - 22, x - 38, y - 8);
  };
  forma(g, '#E2564B', cupula, 40, x - 4, y - 28);
  g.save();
  g.beginPath();
  cupula();
  g.clip();
  g.fillStyle = '#FFF6E0';
  for (const d of [-24, 2]) g.fillRect(x + d, y - 52, 13, 48);
  g.restore();
  g.beginPath();
  cupula();
  g.stroke();
  forma(g, '#3F8AC0', () => {
    g.moveTo(x + 18, y + 16);
    g.lineTo(x + 40, y + 16);
    g.lineTo(x + 36, y + 36);
    g.lineTo(x + 22, y + 36);
    g.closePath();
  }, 14, x + 29, y + 26);
  traco(g, 2.5, () => g.arc(x + 29, y + 17, 11, Math.PI, TAU));
}

function cadeira(g: G, x: number, y: number) {
  sombraNoChao(g, x, y + 34, 30);
  traco(g, 6, () => {
    for (const lado of [-1, 1]) {
      g.moveTo(x + lado * 20, y + 32);
      g.lineTo(x + lado * 10, y - 16);
    }
    g.moveTo(x - 16, y + 12);
    g.lineTo(x + 16, y + 12);
  });
  forma(g, '#E2564B', () => g.roundRect(x - 17, y - 36, 34, 22, 4), 24, x, y - 26);
  forma(g, '#FFF6E0', () => g.roundRect(x - 20, y - 18, 40, 9, 3), 24, x, y - 14);
  traco(g, 3, () => {
    g.moveTo(x + 14, y - 36);
    g.lineTo(x + 14, y - 62);
  });
  forma(g, '#FFD85C', () => {
    g.moveTo(x + 14, y - 62);
    g.lineTo(x + 36, y - 56);
    g.lineTo(x + 14, y - 50);
    g.closePath();
  }, 14, x + 22, y - 56);
}

function coralEAncora(g: G, x: number, y: number) {
  sombraNoChao(g, x, y + 30, 36);
  for (const [dx, cor] of [[-24, '#E2709B'], [-6, '#E9933A']] as const)
    for (const a of [-0.55, 0, 0.55]) {
      for (const [largura, tom] of [[10, '#2B1D17'], [5, cor]] as const) {
        g.strokeStyle = tom;
        traco(g, largura, () => {
          g.moveTo(x + dx, y + 28);
          g.quadraticCurveTo(x + dx + a * 8, y + 6, x + dx + a * 26, y - 10 + Math.abs(a) * 12);
        });
      }
      g.strokeStyle = '#2B1D17';
    }
  for (const [largura, tom] of [[11, '#2B1D17'], [6, '#8A96A8']] as const) {
    g.strokeStyle = tom;
    traco(g, largura, () => {
      g.moveTo(x + 26, y - 22);
      g.lineTo(x + 26, y + 24);
      g.moveTo(x + 14, y - 10);
      g.lineTo(x + 38, y - 10);
      g.moveTo(x + 8, y + 10);
      g.quadraticCurveTo(x + 26, y + 36, x + 44, y + 10);
    });
  }
  g.strokeStyle = '#2B1D17';
  traco(g, 3, () => g.arc(x + 26, y - 28, 6, 0, TAU));
}

function farol(g: G, x: number, y: number) {
  sombraNoChao(g, x + 6, y + 40, 30);
  forma(g, '#FFF6E0', () => {
    g.moveTo(x - 20, y + 40);
    g.lineTo(x - 12, y - 30);
    g.lineTo(x + 12, y - 30);
    g.lineTo(x + 20, y + 40);
    g.closePath();
  }, 40, x, y);
  g.fillStyle = '#E2564B';
  for (const [topo, meia] of [[-12, 14.4], [16, 17.4]]) {
    g.beginPath();
    g.moveTo(x - meia + 0.6, y + topo);
    g.lineTo(x + meia - 0.6, y + topo);
    g.lineTo(x + meia + 1.2, y + topo + 12);
    g.lineTo(x - meia - 1.2, y + topo + 12);
    g.closePath();
    g.fill();
    g.stroke();
  }
  forma(g, '#FFD85C', () => g.rect(x - 10, y - 46, 20, 16), 14, x, y - 38);
  forma(g, '#3F5A8A', () => {
    g.moveTo(x - 16, y - 45);
    g.lineTo(x, y - 60);
    g.lineTo(x + 16, y - 45);
    g.closePath();
  }, 16, x, y - 50);
}

function barco(g: G, x: number, y: number) {
  for (const d of [-20, 4, 26]) traco(g, 2.5, () => g.arc(x + d, y + 18, 10, 0.3, Math.PI - 0.3));
  forma(g, '#C9452F', () => {
    g.moveTo(x - 30, y);
    g.lineTo(x + 30, y);
    g.quadraticCurveTo(x + 18, y + 22, x - 18, y + 18);
    g.closePath();
  }, 30, x, y + 8);
  traco(g, 3, () => {
    g.moveTo(x, y);
    g.lineTo(x, y - 40);
  });
  forma(g, '#FFF6E0', () => {
    g.moveTo(x + 3, y - 38);
    g.quadraticCurveTo(x + 30, y - 18, x + 24, y - 6);
    g.lineTo(x + 3, y - 6);
    g.closePath();
  }, 24, x + 12, y - 20);
}

function estrela(g: G, x: number, y: number, r: number) {
  forma(g, '#E2895B', () => {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const d = i % 2 ? r * 0.45 : r;
      g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.closePath();
  }, r, x, y);
}

/** Área 1, Costa dos Ventos. */
function praia(g: G) {
  g.lineWidth = 3;
  banco(g, 250, 172, 118, 66, 71);
  banco(g, 108, 292, 92, 52, 73);
  banco(g, 292, 396, 92, 52, 79);
  banco(g, 120, 486, 100, 56, 83);
  caminho(g, PONTOS[10]);
  guardaSolEBalde(g, 188, 480);
  cadeira(g, 340, 374);
  coralEAncora(g, 62, 246);
  farol(g, 322, 146);
  barco(g, 340, 276);
  estrela(g, 74, 512, 11);
  estrela(g, 262, 424, 9);
  for (const [x, y] of [[52, 372], [352, 494], [200, 566]] as const) {
    bola(g, x, y, 7, 9, '#E2564B');
    elipse(g, x, y - 1, 7, 2.2, '#FFF6E0');
  }
  // nuvenzinhas de enfeite
  for (const [x, y] of [[66, 118], [330, 548]] as const) fofura(g, '#FFF9EA', [[x - 16, y + 4, 11], [x, y - 3, 16], [x + 17, y + 5, 10]], '#7FB0C8', 2);
}

const MAPAS = [praia];

/** As ilhas do capítulo 3 começam na 10. */
export function criarMapaDaCosta(cena: Phaser.Scene, area: number) {
  const nome = `mapa-${10 + area}`;
  if (MAPAS[area] && !cena.textures.exists(nome)) textura(cena, nome, MAPA.largura, MAPA.altura, MAPAS[area]);
}
