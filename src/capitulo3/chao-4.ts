/**
 * O que passa lá embaixo no deserto: um fundo para cada fase. A areia é apagada, sem laranja forte,
 * para os tiros e os inimigos aparecerem.
 * Sorteios ficam fora de `volta`, para o quadro se repetir sem emenda.
 */
import { elipse, fofura, forma, sorteio, traco } from '../arte';
import { base, espalhar, faixa, lago, sombra, volta, H, VOLTA, W, type G } from '../chao-base';

function risco(g: G, cor: string, largura: number, desenhar: () => void) {
  g.save();
  g.strokeStyle = cor;
  traco(g, largura, desenhar);
  g.restore();
}

function palmeira(g: G, x: number, y: number, e: number) {
  sombra(g, x + 16 * e, y + 4, 20 * e);
  risco(g, '#2b1d17', 9 * e, () => {
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 8 * e, y - 24 * e, x + 2 * e, y - 46 * e);
  });
  risco(g, '#8A6A45', 5 * e, () => {
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 8 * e, y - 24 * e, x + 2 * e, y - 46 * e);
  });
  for (const a of [-2.9, -2.1, -1.1, -0.2, 0.6]) {
    const cx = x + 2 * e, cy = y - 46 * e;
    const px = cx + Math.cos(a) * 34 * e, py = cy + Math.sin(a) * 22 * e + 6 * e;
    forma(g, '#4F7A52', () => {
      g.moveTo(cx, cy);
      g.quadraticCurveTo((cx + px) / 2, Math.min(cy, py) - 14 * e, px, py);
      g.quadraticCurveTo((cx + px) / 2, (cy + py) / 2 + 2 * e, cx, cy);
    }, 22 * e, px, py);
  }
}

/** 4-1: mar de dunas em cristas compridas, com uma caravana atravessando. */
function dunas(g: G) {
  base(g, '#C9AC80', ['rgba(240,222,180,.45)', 'rgba(140,100,80,.25)'], 901);
  // cada crista atravessa a tela em S: um lado no sol, o outro na sombra
  const cristas = 5;
  const passo = H / cristas;
  for (let n = -1; n <= cristas; n++) {
    const i = ((n % cristas) + cristas) % cristas;
    const y0 = n * passo + 60;
    const sentido = i % 2 ? 1 : -1;
    const onde = (x: number) => y0 + Math.sin((x / W) * VOLTA * 0.8 + i * 1.9) * 46 + sentido * (x / W - 0.5) * 70;
    const contorno = (desce: number) => {
      g.beginPath();
      g.moveTo(-10, onde(-10));
      for (let x = 0; x <= W + 10; x += 10) g.lineTo(x, onde(x));
      // a volta da sombra é mais larga no meio e some nas pontas
      for (let x = W + 10; x >= -10; x -= 10) g.lineTo(x, onde(x) + desce * (0.35 + 0.65 * Math.sin((x / W) * Math.PI * 1.5 + i) ** 2));
      g.closePath();
    };
    g.fillStyle = 'rgba(115,78,82,.3)';
    contorno(62);
    g.fill();
    g.fillStyle = 'rgba(115,78,82,.22)';
    contorno(26);
    g.fill();
    risco(g, 'rgba(255,240,205,.85)', 7, () => {
      g.moveTo(-10, onde(-10) - 4);
      for (let x = 0; x <= W + 10; x += 10) g.lineTo(x, onde(x) - 4);
    });
    risco(g, 'rgba(43,29,23,.55)', 2.5, () => {
      g.moveTo(-10, onde(-10));
      for (let x = 0; x <= W + 10; x += 10) g.lineTo(x, onde(x));
    });
    // as marcas do vento na areia
    for (let k = 0; k < 3; k++) {
      const x = 50 + ((i * 131 + k * 149) % 300);
      risco(g, 'rgba(120,85,65,.35)', 2, () => {
        for (const d of [0, 9, 18]) {
          g.moveTo(x - 22 + d, onde(x) + 92 + d);
          g.quadraticCurveTo(x + d, onde(x) + 84 + d, x + 22 + d, onde(x) + 92 + d);
        }
      });
    }
  }
  // o rastro da caravana e os camelos, pequenos lá embaixo
  const rastro = (y: number) => 110 + Math.sin((y / H) * VOLTA) * 62;
  for (let y = 0; y < H; y += 18)
    for (const lado of [-1, 1]) volta(g, y + lado * 4, (yy) => elipse(g, rastro(y) + lado * 6, yy, 2.6, 3.6, 'rgba(95,65,50,.4)', false));
  for (const y of [150, 205, 260, 315]) volta(g, y, (yy) => camelo(g, rastro(y), yy, y % 2 ? '#B0405A' : '#3F6F86'));
  // coisas perdidas na areia
  volta(g, 640, (y) => {
    // uma caveira de boi
    sombra(g, 318, y + 14, 20);
    for (const lado of [-1, 1]) risco(g, '#E9DEC0', 6, () => {
      g.moveTo(310 + lado * 8, y - 4);
      g.quadraticCurveTo(310 + lado * 28, y - 6, 310 + lado * 24, y - 22);
    });
    forma(g, '#F0E6CC', () => g.ellipse(310, y + 2, 11, 15, 0, 0, VOLTA), 14, 310, y);
    for (const lado of [-1, 1]) elipse(g, 310 + lado * 4.5, y - 2, 3, 4, '#5A4438', false);
  });
  for (const [px, py] of [[332, 160], [240, 470], [350, 850], [190, 930]] as const)
    volta(g, py, (y) => {
      sombra(g, px + 5, y + 6, 16);
      forma(g, '#B39478', () => g.ellipse(px, y, 13, 9, 0.3, 0, VOLTA), 13, px, y);
      forma(g, '#A5866E', () => g.ellipse(px + 15, y + 5, 7, 5, 0, 0, VOLTA), 7, px + 15, y + 5);
    });
}

/** Um camelo visto do alto, carregado, andando para cima. */
function camelo(g: G, x: number, y: number, pano: string) {
  sombra(g, x + 16, y + 8, 12, 17);
  for (const [dx, dy] of [[-9, -9], [9, -9], [-9, 11], [9, 11]]) elipse(g, x + dx, y + dy, 3, 5, '#8A6440', false);
  forma(g, '#B98E58', () => g.ellipse(x, y, 9, 17, 0, 0, VOLTA), 17, x, y);
  forma(g, pano, () => g.roundRect(x - 12, y - 6, 24, 14, 4), 12, x, y);
  risco(g, '#E9C36A', 2, () => {
    g.moveTo(x - 12, y + 1);
    g.lineTo(x + 12, y + 1);
  });
  forma(g, '#B98E58', () => g.ellipse(x, y - 21, 4, 8, 0, 0, VOLTA), 8, x, y - 21);
  forma(g, '#C79C64', () => g.ellipse(x, y - 29, 5, 6, 0, 0, VOLTA), 6, x, y - 29);
}

/** 4-2: o oásis, com lagoas verdes entre palmeiras. */
function oasis(g: G) {
  base(g, '#A5AC76', ['rgba(130,165,100,.45)', 'rgba(130,100,70,.3)'], 921);
  espalhar(927, 190, 200, (x, y, t) => {
    const rx = 44 + t() * 30;
    lago(g, x, y, rx, rx * 0.56, '#5E9C92', '#8FAE6E');
    for (let i = 0; i < 3; i++) elipse(g, x - rx * 0.5 + t() * rx, y - rx * 0.2 + t() * rx * 0.4, 7, 4, '#6E9C56', false);
  });
  espalhar(931, 96, 104, (x, y, t) => {
    const tipo = t();
    if (tipo < 0.3) palmeira(g, x, y, 0.8 + t() * 0.35);
    else if (tipo < 0.55) fofura(g, '#7F9C5A', [[x - 8, y, 7], [x, y - 5, 9], [x + 9, y, 6]], 'rgba(43,29,23,.55)', 2);
  });
}

/** 4-3: a cidade soterrada: uma avenida de colunas, praças redondas e paredes de casas. */
function ruinas(g: G) {
  base(g, '#8E7670', ['rgba(200,170,140,.4)', 'rgba(70,45,75,.35)'], 941);
  // a avenida de lajes no meio
  g.fillStyle = 'rgba(205,190,165,.55)';
  g.fillRect(132, 0, 136, H);
  const acaso = sorteio(953);
  for (let l = 0; l < H / 40; l++)
    for (let c = 0; c < 4; c++) {
      const falta = acaso();
      const x = 134 + c * 33 + (l % 2) * 6, y = l * 40 + 3;
      if (falta < 0.16) continue;
      g.fillStyle = falta < 0.55 ? 'rgba(225,212,188,.55)' : 'rgba(150,128,118,.35)';
      g.fillRect(x, y, 29, 34);
      risco(g, 'rgba(43,29,23,.3)', 1.5, () => g.rect(x, y, 29, 34));
    }
  // as colunas dos dois lados: algumas em pé, outras só o toco, uma caída
  for (let y = 40, n = 0; y < H; y += 120, n++)
    for (const x of [112, 288])
      volta(g, y, (yy) => {
        const caida = (n + (x > 200 ? 3 : 0)) % 5 === 2;
        sombra(g, x + 20, yy + 16, 24);
        forma(g, '#C9B99C', () => g.rect(x - 19, yy - 19, 38, 38), 24, x, yy);
        if (caida) {
          const lado = x < 200 ? -1 : 1;
          for (let k = 1; k <= 3; k++)
            forma(g, '#D9CBAE', () => g.ellipse(x + lado * k * 27, yy + k * 9, 14, 11, lado * 0.3, 0, VOLTA), 14, x + lado * k * 27, yy + k * 9);
          return;
        }
        forma(g, '#E4D8BC', () => g.arc(x, yy, 14, 0, VOLTA), 14, x, yy);
        risco(g, 'rgba(43,29,23,.45)', 1.5, () => {
          g.arc(x, yy, 7, 0, VOLTA);
        });
      });
  // as praças redondas de mosaico, no meio da avenida
  for (const my of [280, 780])
    volta(g, my, (y) => {
      for (const [r, cor] of [[74, '#D3C4A4'], [62, '#7E6E8A'], [50, '#D9C9A0'], [36, '#A8604E'], [20, '#D9C9A0'], [9, '#5F7A8A']] as const)
        elipse(g, 200, y, r, r, cor, r === 74 || r === 9);
      for (let k = 0; k < 8; k++) {
        const a = (k * VOLTA) / 8;
        forma(g, '#D9C9A0', () => {
          g.moveTo(200 + Math.cos(a) * 48, y + Math.sin(a) * 48);
          g.lineTo(200 + Math.cos(a + 0.2) * 22, y + Math.sin(a + 0.2) * 22);
          g.lineTo(200 + Math.cos(a - 0.2) * 22, y + Math.sin(a - 0.2) * 22);
          g.closePath();
        }, 20, 200, y);
      }
      // a areia já cobriu um pedaço: montinhos sem contorno
      for (const [dx, dy, rx, ry] of [[-52, 44, 40, 24], [-30, 62, 30, 17], [-66, 22, 22, 16]])
        elipse(g, 200 + dx, y + dy, rx, ry, 'rgba(184,154,128,.95)', false);
    });
  // as paredes das casas, dos lados
  const parede = (x: number, y: number, w: number, h: number) => {
    g.fillStyle = 'rgba(20,14,30,.28)';
    g.fillRect(x + 6, y + 6, w, h);
    g.fillStyle = '#C2AC90';
    g.fillRect(x, y, w, h);
    risco(g, 'rgba(43,29,23,.7)', 2, () => g.rect(x, y, w, h));
  };
  for (const [x, y0, porta] of [[14, 40, 1], [22, 250, 0], [10, 470, 1], [20, 700, 0], [318, 130, 0], [312, 360, 1], [322, 600, 0], [314, 850, 1]] as const)
    volta(g, y0, (y) => {
      g.fillStyle = 'rgba(70,45,60,.28)';
      g.fillRect(x, y, 66, 110);
      parede(x, y, 66, 11);
      parede(x, y, 11, porta ? 40 : 110);
      if (porta) parede(x, y + 72, 11, 38);
      parede(x + 55, y, 11, porta ? 110 : 62);
      parede(x, y + 99, porta ? 66 : 34, 11);
      elipse(g, x + 33, y + 58, 9, 7, '#A8604E');
      elipse(g, x + 33, y + 56, 4, 3, '#5A3A40', false);
    });
}

/** 4-4: o grande cânion: paredões em camadas e o rio seco lá no fundo. */
function canion(g: G) {
  base(g, '#7A5A62', ['rgba(190,130,110,.35)', 'rgba(45,30,60,.4)'], 961);
  faixa(g, W / 2, 62, 2, [[60, 'rgba(45,30,55,.55)'], [30, '#5A4456'], [12, '#8A6E66']]);
  // as camadas de pedra dos dois lados
  const camadas: [number, string][] = [[118, '#8F6260'], [86, '#A8745E'], [54, '#BC8C68'], [24, '#CCA87E']];
  for (const lado of [-1, 1])
    camadas.forEach(([fundo, cor], n) => {
      const borda = lado < 0 ? 0 : W;
      const onde = (y: number) => borda - lado * (fundo + Math.sin((y / H) * VOLTA * 3 + n + lado) * 16 + Math.sin((y / H) * VOLTA * 9 + n * 2) * 7);
      // sem `forma`: a sombra dela viraria um retângulo escuro numa peça desta altura
      g.beginPath();
      g.moveTo(borda + lado * 30, -40);
      for (let y = -40; y <= H + 40; y += 14) g.lineTo(onde(y), y);
      g.lineTo(borda + lado * 30, H + 40);
      g.closePath();
      g.fillStyle = cor;
      g.fill();
      g.stroke();
    });
  const acaso = sorteio(967);
  for (let i = 0; i < 60; i++) {
    const lado = i % 2 ? 0 : W;
    const x = lado + (lado ? -1 : 1) * (8 + acaso() * 92);
    const y = acaso() * H, r = 3 + acaso() * 5;
    volta(g, y, (yy) => forma(g, '#B8906C', () => g.ellipse(x, yy, r, r * 0.7, 0, 0, VOLTA), r, x, yy));
  }
}

export const chaosDoDeserto = { areia1: dunas, areia2: oasis, areia3: ruinas, areia4: canion };
