/**
 * O que passa lá embaixo no vulcão: um fundo para cada fase, sempre escuro e apagado para os tiros
 * aparecerem. Sorteios ficam fora de `volta`, para o quadro se repetir sem emenda.
 */
import { elipse, forma, sorteio, traco } from '../arte';
import { base, dado, espalhar, faixa, sombra, volta, H, VOLTA, W, type G } from '../chao-base';

function risco(g: G, cor: string, largura: number, desenhar: () => void) {
  g.save();
  g.strokeStyle = cor;
  traco(g, largura, desenhar);
  g.restore();
}

/** Uma pedra de cantos tortos. */
function pedra(g: G, x: number, y: number, r: number, cor: string, giro: number) {
  forma(g, cor, () => {
    for (let i = 0; i < 6; i++) {
      const a = giro + (i / 6) * VOLTA;
      const k = i % 2 ? 0.82 : 1.08;
      g.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * 0.85);
    }
    g.closePath();
  }, r, x, y);
}

/** Uma rachadura acesa, em zigue-zague. */
function rachadura(g: G, x: number, y: number, t: () => number, e: number) {
  const pontos: [number, number][] = [[x, y]];
  const rumo = t() * VOLTA;
  for (let i = 1; i < 5; i++) {
    const [px, py] = pontos[i - 1];
    pontos.push([px + Math.cos(rumo + (t() - 0.5) * 1.6) * 24 * e, py + Math.sin(rumo + (t() - 0.5) * 1.6) * 24 * e]);
  }
  volta(g, y, (yy) => {
    for (const [cor, largura] of [['#120C0C', 7 * e], ['#8A3E1E', 3 * e], ['#B8602A', 1.2 * e]] as const)
      risco(g, cor, largura, () => pontos.forEach(([px, py], i) => (i ? g.lineTo(px, py - y + yy) : g.moveTo(px, py - y + yy))));
  });
}

/** 6-1: a terra rachada: chão quase preto, placas grandes e rachaduras acesas. */
function rachado(g: G) {
  base(g, '#2C2424', ['rgba(80,60,55,.35)', 'rgba(8,4,6,.45)'], 1201);
  espalhar(1203, 150, 140, (x, y, t) => {
    const r = 26 + t() * 34, giro = t() * VOLTA, cor = ['#342B2A', '#3A302E', '#281F20'][Math.floor(t() * 3)];
    volta(g, y, (yy) => pedra(g, x, yy, r, cor, giro));
  });
  espalhar(1207, 116, 118, (x, y, t) => {
    if (t() < 0.25) return;
    rachadura(g, x, y, t, 0.8 + t() * 0.7);
  });
  // pedrinhas fumegando
  espalhar(1211, 210, 250, (x, y, t) => {
    const r = 9 + t() * 8, giro = t() * VOLTA;
    volta(g, y, (yy) => {
      sombra(g, x + 5, yy + 6, r);
      pedra(g, x, yy, r, '#4A3A36', giro);
      elipse(g, x - 6, yy - r - 8, 9, 7, 'rgba(190,180,175,.25)', false);
      elipse(g, x + 3, yy - r - 17, 7, 6, 'rgba(190,180,175,.18)', false);
    });
  });
}

/** Uma pimenta pendurada, de ponta virada. */
function pimenta(g: G, x: number, y: number, giro: number, e: number, cor: string) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  g.scale(e, e);
  g.lineWidth = 2.2;
  forma(g, cor, () => {
    g.moveTo(-6, 0);
    g.bezierCurveTo(-9, 10, -4, 20, 8, 26);
    g.bezierCurveTo(5, 17, 9, 8, 6, 0);
    g.closePath();
  }, 15, 0, 9);
  forma(g, '#4C6038', () => {
    g.moveTo(-7, 1);
    g.quadraticCurveTo(0, -7, 7, 1);
    g.quadraticCurveTo(0, 5, -7, 1);
  }, 8, 0, 0);
  risco(g, 'rgba(255,225,200,.35)', 2, () => {
    g.moveTo(-3, 5);
    g.quadraticCurveTo(-3, 13, 2, 18);
  });
  g.restore();
}

/** Uma folha pontuda saindo do pé, com o veio no meio. */
function folha(g: G, x: number, y: number, giro: number, comprimento: number, cor: string) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  g.lineWidth = 2;
  const meia = comprimento * 0.36;
  forma(g, cor, () => {
    g.moveTo(0, 0);
    g.quadraticCurveTo(comprimento * 0.45, -meia, comprimento, 0);
    g.quadraticCurveTo(comprimento * 0.45, meia, 0, 0);
  }, comprimento * 0.6, comprimento / 2, 0);
  risco(g, 'rgba(25,30,18,.45)', 1.4, () => {
    g.moveTo(3, 0);
    g.lineTo(comprimento * 0.78, 0);
  });
  g.restore();
}

/** 6-2: o campo de pimentas: cinza, canteiros tortos e pimenteiras carregadas. */
function pimentas(g: G) {
  base(g, '#78716C', ['rgba(175,165,155,.4)', 'rgba(70,58,56,.32)'], 1221);
  const fileiras = [48, 152, 252, 356];
  const balanco = 17;
  const centro = (meio: number, y: number, fase: number) =>
    meio + Math.sin((y / H) * VOLTA * 2 + fase) * balanco + Math.sin((y / H) * VOLTA * 6 + fase) * balanco * 0.25;
  // os canteiros de terra escura, com a beirada de cinza
  fileiras.forEach((meio, i) =>
    faixa(g, meio, balanco, 2, [[50, 'rgba(178,170,160,.5)'], [40, '#5E504A'], [12, 'rgba(40,30,28,.35)']], i * 1.3),
  );
  // cinza, pedrinhas e pimentas caídas entre os canteiros
  espalhar(1223, 96, 90, (x, y, t) => {
    const sorte = t(), giro = t() * VOLTA, r = 4 + t() * 5;
    volta(g, y, (yy) => {
      if (sorte < 0.35) pimenta(g, x, yy, giro, 0.55, '#7E3428');
      else if (sorte < 0.65) pedra(g, x, yy, r, '#655C58', giro);
      else elipse(g, x, yy, r * 3.2, r * 1.2, 'rgba(195,188,178,.3)', false);
    });
  });
  // as pimenteiras, de cima para baixo para a de baixo cobrir a de cima
  const pes: { x: number; y: number; e: number; n: number }[] = [];
  fileiras.forEach((meio, i) => {
    for (let k = 0; k < 9; k++) {
      const t = dado(1229 + i * 101 + k * 13);
      const y = k * (H / 9) + i * 41 + (t() - 0.5) * 28;
      const yy = ((y % H) + H) % H;
      pes.push({ x: centro(meio, yy, i * 1.3), y: yy, e: (k + i * 2) % 7 === 0 ? 1.55 : 0.85 + t() * 0.3, n: i * 9 + k });
    }
  });
  pes.sort((a, b) => a.y - b.y);
  for (const p of pes)
    volta(g, p.y, (y) => {
      const t = dado(1231 + p.n * 89);
      const { x, e } = p;
      sombra(g, x + 6 * e, y + 9 * e, 27 * e, 15 * e);
      const giro = t() * VOLTA;
      for (let f = 0; f < 7; f++)
        folha(g, x, y, giro + (f * VOLTA) / 7, (23 + t() * 8) * e, f % 2 ? '#556842' : '#65784E');
      for (let f = 0; f < 4; f++) folha(g, x, y - 3 * e, giro + 0.5 + (f * VOLTA) / 4, 15 * e, '#74865A');
      const frutos = 3 + Math.floor(t() * 2);
      const cor = t() < 0.22 ? '#96682A' : '#8C382A';
      for (let f = 0; f < frutos; f++) {
        const a = (f * VOLTA) / frutos + t() * 0.5;
        pimenta(g, x + Math.cos(a) * 16 * e, y + Math.sin(a) * 9 * e - 5 * e, (t() - 0.5) * 0.9 - Math.cos(a) * 0.4, 0.82 * e, cor);
      }
    });
}

/** 6-3: o rio de lava: margens escuras, a corrente alaranjada e as pedras soltas. */
function rio(g: G) {
  base(g, '#4A241E', ['rgba(120,60,40,.3)', 'rgba(20,8,10,.4)'], 1231);
  espalhar(1233, 90, 96, (x, y, t) => {
    const r = 12 + t() * 20, giro = t() * VOLTA;
    volta(g, y, (yy) => pedra(g, x, yy, r, ['#3A1E1C', '#552E26'][Math.floor((x + y) / 7) % 2 ? 0 : 1], giro));
  });
  faixa(g, 200, 62, 1, [[214, '#1E0E0E'], [196, '#7A3416'], [128, '#8E4418'], [52, '#A45A20']]);
  faixa(g, 200, 62, 1, [[5, 'rgba(230,150,70,.45)']], 0.5);
  const meio = (y: number) => 200 + Math.sin((y / H) * VOLTA) * 62 + Math.sin((y / H) * VOLTA * 3) * 15.5;
  const acaso = sorteio(1237);
  for (let y = 30; y < H; y += 62) {
    const x = meio(y) + (acaso() - 0.5) * 130, r = 11 + acaso() * 17, giro = acaso() * VOLTA;
    volta(g, y, (yy) => {
      elipse(g, x, yy + 3, r * 1.45, r * 1.2, 'rgba(230,140,60,.35)', false);
      pedra(g, x, yy, r, '#3E2A2A', giro);
    });
  }
}

/** 6-4: a velha fornalha: chapas de ferro, canos, engrenagens e brasas. */
function fornalha(g: G) {
  base(g, '#2E566E', ['rgba(100,150,175,.25)', 'rgba(8,22,36,.4)'], 1241);
  for (let y = 0; y < H; y += 125)
    for (let x = -20; x < W; x += 110) {
      risco(g, 'rgba(10,16,22,.5)', 3, () => g.rect(x, y, 110, 125));
      for (const [dx, dy] of [[9, 9], [101, 9], [9, 116], [101, 116]]) elipse(g, x + dx, y + dy, 3, 3, '#6E7C84', false);
    }
  // as engrenagens paradas no chão
  espalhar(1243, 190, 210, (x, y, t) => {
    const r = 26 + t() * 26, giro = t() * VOLTA, cor = t() > 0.5 ? '#55606A' : '#6A5A48';
    volta(g, y, (yy) => {
      sombra(g, x + 6, yy + 9, r * 1.1);
      forma(g, cor, () => {
        for (let i = 0; i < 20; i++) {
          const a = giro + (i / 20) * VOLTA;
          const k = i % 2 ? r : r * 1.2;
          for (const d of [-0.1, 0.1]) g.lineTo(x + Math.cos(a + d) * k, yy + Math.sin(a + d) * k);
        }
        g.closePath();
      }, r * 1.2, x, yy);
      elipse(g, x, yy, r * 0.42, r * 0.42, '#2A323A');
    });
  });
  // os canos, com as junções
  for (const x of [46, 262, 356]) {
    for (const [cor, largura] of [['#14181E', 26], ['#6A5650', 19], ['rgba(200,170,150,.3)', 5]] as const)
      risco(g, cor, largura, () => {
        g.moveTo(x, -10);
        g.lineTo(x, H + 10);
      });
    for (let y = 60; y < H; y += 250) forma(g, '#8A6A4A', () => g.roundRect(x - 16, y, 32, 14, 4), 16, x, y + 7);
  }
  // as grelhas com brasa
  for (const [x, y] of [[150, 90], [190, 410], [110, 640], [214, 860]])
    volta(g, y, (yy) => {
      forma(g, '#1E1618', () => g.roundRect(x - 30, yy - 22, 60, 44, 8), 32, x, yy);
      elipse(g, x, yy, 22, 15, 'rgba(200,96,40,.55)', false);
      for (let d = -18; d <= 18; d += 12) risco(g, '#14181E', 4, () => {
        g.moveTo(x + d, yy - 20);
        g.lineTo(x + d, yy + 20);
      });
    });
}

/** Uma cratera vista de cima: a saia escura, a parede, o lago de lava e o anel de pedras. */
function buraco(g: G, cx: number, cy: number, r: number, semente: number) {
  const t = dado(semente);
  const ry = r * 0.9;
  for (const [k, a] of [[1.42, 0.16], [1.28, 0.2], [1.16, 0.3]]) elipse(g, cx, cy + r * 0.05, r * k, ry * k, `rgba(24,8,30,${a})`, false);
  elipse(g, cx, cy, r, ry, '#24101F');
  elipse(g, cx, cy + r * 0.05, r * 0.86, ry * 0.84, '#3F1C2A', false);
  // o lago, mais claro no meio
  for (const [k, cor] of [[0.72, '#5E2420'], [0.64, '#74321C'], [0.45, '#86401C'], [0.27, '#984E20']] as const)
    elipse(g, cx, cy + r * 0.08, r * k, ry * k, cor, false);
  // as placas de lava fria boiando, e os fios acesos
  const placas = Math.round(r / 11);
  for (let i = 0; i < placas; i++) {
    const a = (i / placas) * VOLTA + t() * 0.6, d = r * (0.34 + t() * 0.3), giro = t() * VOLTA;
    pedra(g, cx + Math.cos(a) * d, cy + r * 0.08 + Math.sin(a) * d * 0.9, r * (0.05 + t() * 0.07), '#3A1A22', giro);
  }
  for (let i = 0; i < placas; i++) {
    const a = t() * VOLTA, d = r * (0.2 + t() * 0.45);
    elipse(g, cx + Math.cos(a) * d, cy + r * 0.08 + Math.sin(a) * d * 0.9, r * 0.025, r * 0.02, '#C0702A', false);
  }
  // o anel de pedras, as de trás primeiro
  const quantas = Math.max(12, Math.round(r / 6.5));
  const anel = Array.from({ length: quantas }, (_, i) => {
    const a = (i / quantas) * VOLTA;
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * ry, r: r * (0.11 + t() * 0.07), giro: t() * VOLTA };
  }).sort((a, b) => a.y - b.y);
  for (const p of anel) {
    sombra(g, p.x + 4, p.y + p.r * 0.7, p.r);
    pedra(g, p.x, p.y, p.r, p.r > r * 0.145 ? '#62405C' : '#4E2E4C', p.giro);
    elipse(g, p.x - p.r * 0.25, p.y - p.r * 0.35, p.r * 0.3, p.r * 0.16, 'rgba(235,200,220,.2)', false);
  }
}

/** Um córrego de lava escorrendo pela encosta. */
function corrego(g: G, pontos: [number, number][], largura: number) {
  volta(g, 0, (d) => {
    for (const [cor, k] of [['#1E0A18', 1.9], ['#6A2A1C', 1.2], ['#8E461E', 0.65], ['rgba(216,130,52,.55)', 0.2]] as const)
      risco(g, cor, largura * k, () => {
        g.moveTo(pontos[0][0], pontos[0][1] + d);
        for (let i = 1; i < pontos.length - 1; i++) {
          const [x, y] = pontos[i], [px, py] = pontos[i + 1];
          g.quadraticCurveTo(x, y + d, (x + px) / 2, (y + py) / 2 + d);
        }
        const fim = pontos[pontos.length - 1];
        g.lineTo(fim[0], fim[1] + d);
      });
  });
}

/** 6-5: a boca do vulcão vista de cima, com o convite numa ilha no meio do lago. */
function cratera(g: G) {
  base(g, '#3A1C40', ['rgba(140,85,130,.24)', 'rgba(18,6,28,.42)'], 1251);
  // as dobras da encosta
  espalhar(1253, 74, 82, (x, y, t) => {
    const rumo = (t() - 0.5) * 0.9, comprimento = 18 + t() * 30;
    volta(g, y, (yy) => {
      risco(g, 'rgba(16,4,22,.45)', 5, () => {
        g.moveTo(x, yy);
        g.quadraticCurveTo(x + rumo * 24, yy + comprimento * 0.5, x + rumo * 8, yy + comprimento);
      });
      risco(g, 'rgba(190,140,180,.14)', 2, () => {
        g.moveTo(x - 4, yy);
        g.quadraticCurveTo(x + rumo * 24 - 4, yy + comprimento * 0.5, x + rumo * 8 - 4, yy + comprimento);
      });
    });
  });
  corrego(g, [[214, 340], [268, 560], [196, 690], [262, 850], [184, 1000], [200, 1330]], 13);
  corrego(g, [[160, 420], [104, 560], [132, 660], [78, 760]], 9);
  corrego(g, [[270, 390], [356, 540], [330, 700], [420, 800]], 8);
  corrego(g, [[322, 900], [300, 970], [246, 1060], [226, 1200]], 7);
  espalhar(1257, 112, 118, (x, y, t) => {
    if (t() < 0.35) return;
    const r = 7 + t() * 12, giro = t() * VOLTA;
    volta(g, y, (yy) => {
      sombra(g, x + 5, yy + 7, r);
      pedra(g, x, yy, r, '#553058', giro);
    });
  });
  volta(g, 330, (y) => {
    buraco(g, 200, y, 168, 1261);
    // a ilha com o convite
    sombra(g, 206, y + 46, 66, 24);
    pedra(g, 200, y + 14, 58, '#4A2640', 0.4);
    elipse(g, 200, y + 4, 52, 38, 'rgba(240,190,110,.22)', false);
    g.save();
    g.translate(200, y + 2);
    g.rotate(-0.12);
    g.lineWidth = 3;
    forma(g, '#C2B498', () => g.roundRect(-40, -26, 80, 52, 6), 42, 0, 0);
    risco(g, 'rgba(43,29,23,.7)', 2.5, () => {
      g.moveTo(-38, -24);
      g.lineTo(0, 7);
      g.lineTo(38, -24);
      g.moveTo(-38, 24);
      g.lineTo(-13, 0);
      g.moveTo(38, 24);
      g.lineTo(13, 0);
    });
    elipse(g, 0, 7, 10, 10, '#8A3830');
    elipse(g, -3, 4, 3, 3, 'rgba(255,220,200,.4)', false);
    g.restore();
  });
  volta(g, 770, (y) => buraco(g, 76, y, 56, 1263));
  volta(g, 905, (y) => buraco(g, 326, y, 44, 1267));
}

export const chaosDoVulcao = { vulcao1: rachado, vulcao2: pimentas, vulcao3: rio, vulcao4: fornalha, vulcao5: cratera };
