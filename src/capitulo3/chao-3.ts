/**
 * O que passa lá embaixo na serra: um fundo para cada fase. A neve é sempre acinzentada e azulada,
 * nunca branca pura, para os tiros e os inimigos aparecerem.
 * Sorteios ficam fora de `volta`, para o quadro se repetir sem emenda.
 */
import { elipse, fofura, forma, sorteio, traco } from '../arte';
import { base, casinha, espalhar, faixa, lago, pico, pinheiro, sombra, volta, H, VOLTA, type G } from '../chao-base';

function risco(g: G, cor: string, largura: number, desenhar: () => void) {
  g.save();
  g.strokeStyle = cor;
  traco(g, largura, desenhar);
  g.restore();
}

/** Monte de neve fofa. */
function monte(g: G, x: number, y: number, r: number) {
  elipse(g, x + r * 0.2, y + r * 0.35, r, r * 0.5, 'rgba(50,70,110,.3)', false);
  fofura(g, '#CFDDE8', [[x - r * 0.5, y, r * 0.45], [x, y - r * 0.18, r * 0.6], [x + r * 0.5, y, r * 0.42]], 'rgba(43,29,23,.55)', 2);
}

const PAREDES = ['#B8705A', '#7F93B0', '#C9A46A', '#8A7AA8'];

/** 3-1: telhados com neve e chaminés soltando fumaça. */
function vila(g: G) {
  base(g, '#A99FB4', ['rgba(240,225,225,.5)', 'rgba(80,60,110,.34)'], 801);
  faixa(g, 200, 60, 1, [[62, 'rgba(120,100,95,.55)'], [44, '#A89A92']]);
  espalhar(809, 118, 108, (x, y, t) => {
    const meio = 200 + Math.sin((y / H) * VOLTA) * 60 + Math.sin((y / H) * VOLTA * 3) * 15;
    if (Math.abs(x - meio) < 62) return void monte(g, x, y, 12);
    if (t() < 0.22) return void pinheiro(g, x, y, 0.9, '#3F6A5A', true);
    const cor = PAREDES[Math.floor(t() * PAREDES.length)];
    casinha(g, x, y, 1.15, cor, '#DCE8F0');
    // chaminé e a fumaça que sobe
    forma(g, '#6A4A42', () => g.rect(x + 14, y - 34, 9, 16), 9, x + 18, y - 26);
    for (let i = 0; i < 3; i++) elipse(g, x + 19 + i * 7, y - 42 - i * 11, 5 + i * 2.5, 4 + i * 2, `rgba(235,240,248,${0.7 - i * 0.18})`, false);
  });
}

/** 3-2: o lago congelado, riscado de patins. */
function patinacao(g: G) {
  base(g, '#62AFC9', ['rgba(190,235,245,.45)', 'rgba(20,80,125,.34)'], 821);
  const s = sorteio(823);
  for (let i = 0; i < 46; i++) {
    const x = 30 + s() * 340, y = s() * H, r = 18 + s() * 46, de = s() * VOLTA;
    const cor = i % 4 ? 'rgba(255,255,255,.5)' : 'rgba(40,90,130,.35)';
    volta(g, y, (yy) =>
      risco(g, cor, 2, () => {
        g.moveTo(x + Math.cos(de) * r, yy + Math.sin(de) * r * 0.6);
        g.ellipse(x, yy, r, r * 0.6, 0, de, de + 2.2);
      }),
    );
  }
  // rachaduras e buracos de pescaria
  espalhar(827, 160, 180, (x, y, t) => {
    if (t() < 0.45) return;
    lago(g, x, y, 17, 10, '#2F6080', '#DCEBF5');
    risco(g, 'rgba(255,255,255,.7)', 1.6, () => {
      g.moveTo(x + 18, y);
      g.lineTo(x + 34, y - 8);
      g.lineTo(x + 44, y + 2);
    });
  });
  // as margens de neve, com bandeirinhas
  for (const [x, lado] of [[2, 1], [398, -1]])
    for (let y = 12; y < H; y += 46) {
      const dx = Math.sin((y / H) * VOLTA * 2 + lado) * 9;
      volta(g, y, (yy) => {
        fofura(g, '#CFDDE8', [[x + dx, yy, 26], [x + dx + lado * 13, yy + 20, 18]], 'rgba(43,29,23,.55)', 2);
        if (y % 184 < 46) {
          risco(g, '#4A3A34', 2.5, () => {
            g.moveTo(x + dx + lado * 24, yy);
            g.lineTo(x + dx + lado * 24, yy - 30);
          });
          forma(g, '#C9563A', () => {
            g.moveTo(x + dx + lado * 24, yy - 30);
            g.lineTo(x + dx + lado * 42, yy - 24);
            g.lineTo(x + dx + lado * 24, yy - 18);
            g.closePath();
          }, 10, x + dx + lado * 30, yy - 24);
        }
      });
    }
}

/** 3-3: pinheiros cobertos de neve e pegadas. */
function bosque(g: G) {
  base(g, '#ADBDD0', ['rgba(228,236,248,.55)', 'rgba(70,70,130,.32)'], 841);
  // a trilha de pegadas serpenteando
  for (let i = 0; i < H; i += 34) {
    const x = 200 + Math.sin((i / H) * VOLTA * 2) * 80;
    for (const lado of [-1, 1]) volta(g, i + lado * 8, (yy) => elipse(g, x + lado * 11, yy, 6, 9, 'rgba(70,90,130,.4)', false));
  }
  espalhar(853, 64, 66, (x, y, t) => {
    const trilha = 200 + Math.sin((y / H) * VOLTA * 2) * 80;
    if (Math.abs(x - trilha) < 46) return;
    const tipo = t();
    if (tipo < 0.76) pinheiro(g, x, y, 0.95 + t() * 0.45, t() < 0.5 ? '#2F5A50' : '#3F6A5A', true);
    else if (tipo < 0.9) monte(g, x, y, 15 + t() * 8);
  });
}

/** 3-4: a pista de trenó em curvas. */
function pista(g: G) {
  base(g, '#7C8FB6', ['rgba(196,208,240,.45)', 'rgba(35,45,100,.38)'], 861);
  faixa(g, 200, 100, 2, [[136, 'rgba(43,29,23,.6)'], [130, '#C9452F'], [116, '#D3E2EE'], [70, '#C2D5E6']]);
  // os dois sulcos das lâminas
  for (const dx of [-20, 20]) faixa(g, 200 + dx, 100, 2, [[4, 'rgba(80,110,150,.55)']]);
  espalhar(863, 92, 96, (x, y, t) => {
    const meio = 200 + Math.sin((y / H) * VOLTA * 2) * 100 + Math.sin((y / H) * VOLTA * 6) * 25;
    if (Math.abs(x - meio) < 96) return;
    if (t() < 0.6) pinheiro(g, x, y, 0.8 + t() * 0.3, '#3F6A5A', true);
    else monte(g, x, y, 14);
  });
}

/** 3-5: o cume, com nuvens abaixo e varais de bandeiras. */
function cume(g: G) {
  base(g, '#5A6E92', ['rgba(150,175,215,.4)', 'rgba(25,30,70,.45)'], 881);
  espalhar(883, 150, 165, (x, y, t) => {
    const tipo = t();
    if (tipo < 0.62) pico(g, x, y + 40, 100 + t() * 60, 86 + t() * 44, t() < 0.5 ? '#6A6E86' : '#585C76', '#DCE8F0');
    else {
      elipse(g, x, y + 14, 46, 15, 'rgba(225,232,248,.35)', false);
      fofura(g, 'rgba(225,232,248,.6)', [[x - 24, y, 16], [x, y - 7, 22], [x + 25, y, 15]], 'rgba(225,232,248,.25)', 3);
    }
  });
  // varais de bandeirinhas atravessando
  for (const [y, desce] of [[190, 34], [520, -30], [840, 26]] as const)
    volta(g, y, (yy) => {
      risco(g, 'rgba(43,29,23,.8)', 2, () => {
        g.moveTo(-10, yy);
        g.quadraticCurveTo(200, yy + desce * 2, 410, yy);
      });
      for (let i = 1; i < 12; i++) {
        const k = i / 12;
        const x = -10 + 420 * k;
        const py = yy + 4 * desce * k * (1 - k);
        forma(g, ['#C9563A', '#E9B23A', '#3F8A84', '#F4FAFD'][i % 4], () => {
          g.moveTo(x - 9, py);
          g.lineTo(x + 9, py);
          g.lineTo(x, py + 18);
          g.closePath();
        }, 10, x, py + 8);
      }
    });
  sombra(g, -40, -40, 1);
}

export const chaosDaSerra = { serra1: vila, serra2: patinacao, serra3: bosque, serra4: pista, serra5: cume };
