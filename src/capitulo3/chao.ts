/**
 * O que passa lá embaixo na praia: um fundo para cada fase da Costa dos Ventos.
 * Sorteios ficam fora de `volta`, para o quadro se repetir sem emenda.
 */
import { elipse, fofura, forma, sorteio, traco } from '../arte';
import { base, dado, espalhar, faixa, sombra, volta, H, VOLTA, type G } from '../chao-base';

function risco(g: G, cor: string, largura: number, desenhar: () => void, tracejado: number[] = []) {
  g.save();
  g.strokeStyle = cor;
  g.setLineDash(tracejado);
  traco(g, largura, desenhar);
  g.restore();
}

/** Guarda-sol visto de cima. */
function guardaSol(g: G, x: number, y: number, r: number, cor: string) {
  sombra(g, x + r * 0.5, y + r * 0.8, r * 1.05);
  for (let i = 0; i < 8; i++)
    forma(g, i % 2 ? '#FFF6E0' : cor, () => {
      g.moveTo(x, y);
      g.arc(x, y, r, (i * VOLTA) / 8, ((i + 1) * VOLTA) / 8);
      g.closePath();
    }, r, x, y);
  elipse(g, x, y, r * 0.14, r * 0.14, '#8A5A38');
}

function toalha(g: G, x: number, y: number, giro: number, cor: string) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  forma(g, cor, () => g.roundRect(-14, -26, 28, 52, 4), 28, 0, 0);
  g.fillStyle = 'rgba(255,246,224,.85)';
  for (const d of [-16, -2, 12]) g.fillRect(-13, d, 26, 6);
  g.restore();
}

function estrelaDoMar(g: G, x: number, y: number, r: number) {
  forma(g, '#E2895B', () => {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      const d = i % 2 ? r * 0.45 : r;
      g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.closePath();
  }, r, x, y);
}

/** Crista de onda: um arco de espuma. */
function crista(g: G, x: number, y: number, l: number, cor: string, largura = 3) {
  volta(g, y, (yy) =>
    risco(g, cor, largura, () => {
      g.moveTo(x - l, yy);
      g.quadraticCurveTo(x - l / 2, yy - l * 0.4, x, yy);
      g.quadraticCurveTo(x + l / 2, yy - l * 0.4, x + l, yy);
    }));
}

/** 1-1: areia com guarda-sóis e toalhas, e o mar só na beirada. */
function areia(g: G) {
  base(g, '#E9CE94', ['rgba(255,238,190,.55)', 'rgba(190,140,80,.25)'], 601);
  // o mar na beirada direita, com duas linhas de espuma
  faixa(g, 408, 26, 3, [[150, 'rgba(255,250,235,.9)'], [132, '#8FD0C8'], [84, '#4FA9B8']]);
  faixa(g, 326, 24, 3, [[5, 'rgba(255,250,235,.7)']], 0.4);
  // grãos e pegadas
  const s = sorteio(613);
  for (let i = 0; i < 260; i++) {
    const x = s() * 290, y = s() * H;
    volta(g, y, (yy) => elipse(g, x, yy, 1.4, 1.4, 'rgba(120,85,50,.4)', false));
  }
  for (let y = 20; y < H; y += 34) {
    const x = 128 + Math.sin((y / H) * VOLTA * 2) * 40;
    elipse(g, x + (Math.round(y / 34) % 2 ? 7 : -7), y, 4, 7, 'rgba(150,105,60,.45)', false);
  }
  const cores = ['#D8622F', '#3F8AC0', '#C9452F', '#5E9C4A', '#8A5AB0'];
  espalhar(617, 150, 165, (x, y, t) => {
    if (x > 265) return;
    const tipo = t();
    const cor = cores[Math.floor(t() * cores.length)];
    if (tipo < 0.34) guardaSol(g, x, y, 24 + t() * 6, cor);
    else if (tipo < 0.6) toalha(g, x, y, (t() - 0.5) * 1.2, cor);
    else if (tipo < 0.75) estrelaDoMar(g, x, y, 9);
    else if (tipo < 0.88) forma(g, '#F4D9D0', () => {
      g.moveTo(x - 9, y);
      g.quadraticCurveTo(x, y - 16, x + 9, y);
      g.lineTo(x, y + 4);
      g.closePath();
    }, 10, x, y - 4);
  });
}

/** 1-2: mar raso e claro, com boias, pranchas e manchas de areia no fundo. */
function marRaso(g: G) {
  base(g, '#63B9BE', ['rgba(235,215,160,.5)', 'rgba(30,110,140,.35)', 'rgba(150,225,215,.45)'], 631);
  espalhar(641, 110, 74, (x, y, t) => crista(g, x, y, 12 + t() * 14, 'rgba(255,250,235,.6)', 2.5));
  // a corda de raia com bolinhas, serpenteando
  faixa(g, 200, 120, 1, [[2.5, 'rgba(245,240,225,.9)']]);
  for (let y = 0; y < H; y += 26) {
    const x = 200 + Math.sin((y / H) * VOLTA) * 120 + Math.sin((y / H) * VOLTA * 3) * 30;
    volta(g, y, (yy) => elipse(g, x, yy, 6, 6, Math.round(y / 26) % 2 ? '#E2564B' : '#FFF6E0'));
  }
  espalhar(643, 190, 190, (x, y, t) => {
    const tipo = t();
    if (tipo < 0.3) {
      // boia de pneu
      sombra(g, x + 8, y + 14, 18);
      for (let i = 0; i < 6; i++)
        forma(g, i % 2 ? '#FFF6E0' : '#E2564B', () => {
          g.arc(x, y, 17, (i * VOLTA) / 6, ((i + 1) * VOLTA) / 6);
          g.arc(x, y, 7, ((i + 1) * VOLTA) / 6, (i * VOLTA) / 6, true);
          g.closePath();
        }, 17, x, y);
    } else if (tipo < 0.55) {
      g.save();
      g.translate(x, y);
      g.rotate((t() - 0.5) * 1.6);
      elipse(g, 9, 10, 10, 34, 'rgba(10,50,80,.25)', false);
      forma(g, '#F2C230', () => g.ellipse(0, 0, 11, 36, 0, 0, VOLTA), 36, 0, 0);
      risco(g, '#C9452F', 4, () => {
        g.moveTo(0, -30);
        g.lineTo(0, 30);
      });
      g.restore();
    } else if (tipo < 0.75) {
      // peixinhos
      for (let i = 0; i < 3; i++) elipse(g, x + i * 15 - 14, y + (i % 2) * 11, 7, 3.5, 'rgba(25,75,100,.55)', false);
    }
  });
}

function coral(g: G, x: number, y: number, e: number, cor: string, t: () => number) {
  const galho = (x0: number, y0: number, a: number, l: number, nivel: number) => {
    const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l;
    for (const [largura, tom] of [[nivel * 3 + 4, 'rgba(43,29,23,.75)'], [nivel * 3 + 1, cor]] as const)
      risco(g, tom, largura, () => {
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
      });
    if (nivel > 1) for (const d of [-0.6, 0.6]) galho(x1, y1, a + d + (t() - 0.5) * 0.4, l * 0.7, nivel - 1);
    else elipse(g, x1, y1, 3.5, 3.5, cor, false);
  };
  for (const a of [-2.2, -1.5, -0.8]) galho(x, y, a, 17 * e, 3);
}

/** 1-3: recife de água verde, com corais, pedras e cardumes. */
function recife(g: G) {
  base(g, '#2E8A73', ['rgba(120,210,160,.35)', 'rgba(5,50,55,.45)'], 653);
  // fachos de luz tortos na água
  faixa(g, 120, 44, 2, [[34, 'rgba(220,255,220,.09)'], [12, 'rgba(235,255,225,.12)']], 1);
  faixa(g, 300, 36, 2, [[26, 'rgba(220,255,220,.09)']], 3);
  const cores = ['#E2709B', '#E9933A', '#C9544F', '#9A6BC0'];
  espalhar(659, 135, 125, (x, y, t) => {
    const tipo = t();
    if (tipo < 0.45) {
      elipse(g, x, y + 8, 34, 14, 'rgba(10,40,40,.35)', false);
      fofura(g, '#4E6E66', [[x - 16, y + 4, 12], [x + 2, y, 16], [x + 18, y + 6, 10]], 'rgba(43,29,23,.7)', 2);
      coral(g, x, y - 4, 0.8 + t() * 0.5, cores[Math.floor(t() * cores.length)], t);
    } else if (tipo < 0.7) {
      const cor = t() < 0.5 ? '#F2C230' : '#8FD0E8';
      const lado = t() < 0.5 ? 1 : -1;
      for (let i = 0; i < 4; i++) {
        const px = x + i * 14 - 20, py = y + ((i * 7) % 16) - 8;
        forma(g, cor, () => g.ellipse(px, py, 7, 4.5, 0, 0, VOLTA), 8, px, py);
        forma(g, cor, () => {
          g.moveTo(px - 6 * lado, py);
          g.lineTo(px - 12 * lado, py - 4);
          g.lineTo(px - 12 * lado, py + 4);
          g.closePath();
        }, 6, px, py);
      }
    } else if (tipo < 0.85)
      // alga ondulando
      for (const d of [-8, 0, 8])
        risco(g, '#7DBB5C', 4, () => {
          g.moveTo(x + d, y + 20);
          g.bezierCurveTo(x + d - 10, y + 6, x + d + 10, y - 4, x + d, y - 20);
        });
    else for (let i = 0; i < 3; i++) elipse(g, x + i * 7, y - i * 11, 3 + i, 3 + i, 'rgba(220,250,240,.45)');
  });
}

/** 1-4: mar bravo e escuro, com o píer de madeira correndo por um lado. */
function pier(g: G) {
  base(g, '#2C5C7A', ['rgba(90,150,180,.35)', 'rgba(10,20,50,.5)'], 661);
  espalhar(673, 120, 92, (x, y, t) => {
    crista(g, x, y, 22 + t() * 20, 'rgba(230,245,250,.75)', 4);
    crista(g, x + 6, y + 9, 14, 'rgba(230,245,250,.35)', 2.5);
  });
  // as estacas, as tábuas e os corrimãos
  for (let y = 24; y < H; y += 100)
    for (const x of [44, 132]) {
      elipse(g, x, y + 14, 17, 9, 'rgba(230,245,250,.6)', false);
      forma(g, '#5A3A2E', () => g.ellipse(x, y, 10, 10, 0, 0, VOLTA), 12, x, y);
    }
  g.fillStyle = 'rgba(10,20,40,.35)';
  g.fillRect(122, 0, 26, H);
  const tom = dado(677);
  for (let y = 0; y < H; y += 20) {
    const cor = ['#A87448', '#986640', '#B58154'][Math.floor(tom() * 3)];
    forma(g, cor, () => g.roundRect(46, y + 1, 84, 18, 3), 60, 88, y + 10);
    for (const x of [54, 122]) elipse(g, x, y + 10, 1.8, 1.8, '#3A2A20', false);
  }
  for (const x of [46, 130])
    risco(g, '#5A3A2E', 6, () => {
      g.moveTo(x, -10);
      g.lineTo(x, H + 10);
    });
  // caixotes, cordas e o que sobrou na tábua
  espalhar(683, 400, 250, (_, y, t) => {
    const x = 64 + t() * 48;
    if (t() < 0.5) {
      forma(g, '#C9A46A', () => g.roundRect(x - 13, y - 13, 26, 26, 3), 20, x, y);
      traco(g, 2, () => {
        g.moveTo(x - 13, y - 13);
        g.lineTo(x + 13, y + 13);
      });
    } else for (const r of [13, 8, 3]) risco(g, '#E4CFA0', 3.5, () => g.arc(x, y, r, 0, VOLTA));
  });
  // boias soltas no mar
  espalhar(691, 300, 280, (x, y, t) => {
    if (x < 190 || t() < 0.4) return;
    elipse(g, x, y + 9, 16, 7, 'rgba(230,245,250,.6)', false);
    forma(g, '#E2564B', () => g.ellipse(x, y, 10, 13, 0, 0, VOLTA), 13, x, y);
    elipse(g, x, y - 1, 10, 3, '#FFF6E0');
  });
}

export const chaosDaCosta = { praia1: areia, praia2: marRaso, praia3: recife, praia4: pier };
