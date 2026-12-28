/**
 * O que passa lá embaixo na tempestade: um fundo para cada fase, sempre escuro e apagado para os tiros
 * aparecerem. Sorteios ficam fora de `volta`, para o quadro se repetir sem emenda.
 */
import { elipse, fofura, forma, sorteio, traco } from '../arte';
import { base, casinha, espalhar, sombra, volta, H, VOLTA, W, type G } from '../chao-base';

function risco(g: G, cor: string, largura: number, desenhar: () => void) {
  g.save();
  g.strokeStyle = cor;
  traco(g, largura, desenhar);
  g.restore();
}

/** A chuva por cima de tudo: risquinhos claros e inclinados. */
function garoa(g: G, semente: number, quantos: number, alfa = 0.28) {
  const acaso = sorteio(semente);
  for (let i = 0; i < quantos; i++) {
    const x = acaso() * (W + 40);
    const y = acaso() * H;
    const c = 9 + acaso() * 9;
    volta(g, y, (yy) => risco(g, `rgba(215,230,255,${alfa})`, 1.6, () => {
      g.moveTo(x, yy);
      g.lineTo(x - c * 0.35, yy + c);
    }));
  }
}

/** 5-1: a cidade vista do alto, com ruas molhadas e poças. */
function cidade(g: G) {
  base(g, '#4C5468', ['rgba(130,145,180,.3)', 'rgba(20,18,40,.3)'], 1001);
  const quadra = H / 5;
  for (let l = -1; l <= 5; l++) {
    const linha = ((l % 5) + 5) % 5;
    const y = l * quadra + 26;
    // os quarteirões trocam de divisão a cada fileira, para as ruas não virarem uma grade reta
    const cortes = [[0, 150, 400], [0, 250, 400], [0, 110, 290, 400], [0, 200, 400], [0, 140, 300, 400]][linha];
    for (let c = 0; c < cortes.length - 1; c++) {
      const x = cortes[c] + 17;
      const largo = cortes[c + 1] - cortes[c] - 34;
      g.fillStyle = 'rgba(30,26,48,.35)';
      g.fillRect(x + 8, y + 10, largo, quadra - 54);
      forma(g, '#77707C', () => g.roundRect(x, y, largo, quadra - 54, 8), 60, x + largo / 2, y + 70);
      const telhado = ['#8A5A5C', '#4F6E74', '#6B5A7A', '#7A6650'][(linha + c) % 4];
      const n = Math.max(1, Math.floor(largo / 62));
      for (let k = 0; k < n; k++)
        for (let f = 0; f < 2; f++) {
          const tx = x + 8 + k * ((largo - 16) / n);
          const ty = y + 8 + f * ((quadra - 66) / 2);
          g.fillStyle = telhado;
          g.fillRect(tx + 3, ty + 3, (largo - 16) / n - 6, (quadra - 66) / 2 - 8);
          g.strokeRect(tx + 3, ty + 3, (largo - 16) / n - 6, (quadra - 66) / 2 - 8);
          g.fillStyle = 'rgba(255,236,170,.75)';
          if ((k + f + linha) % 3 === 0) g.fillRect(tx + 9, ty + 10, 8, 10);
        }
    }
  }
  // as poças, com os anéis dos pingos
  espalhar(1009, 170, 190, (x, y, t) => {
    const rx = 24 + t() * 30;
    elipse(g, x, y, rx, rx * 0.5, 'rgba(120,160,200,.5)', false);
    risco(g, 'rgba(225,240,255,.6)', 2, () => g.ellipse(x - rx * 0.2, y, rx * 0.34, rx * 0.16, 0, 0, VOLTA));
    risco(g, 'rgba(225,240,255,.35)', 1.6, () => g.ellipse(x - rx * 0.2, y, rx * 0.6, rx * 0.29, 0, 0, VOLTA));
  });
  garoa(g, 1013, 260);
}

/** 5-2: os quintais, com cercas, varais e roupa voando. */
function quintais(g: G) {
  base(g, '#5F7462', ['rgba(150,175,120,.3)', 'rgba(30,40,55,.35)'], 1021);
  const faixaDe = H / 4;
  for (let l = -1; l <= 4; l++) {
    const linha = ((l % 4) + 4) % 4;
    const y = l * faixaDe;
    const meio = [150, 262, 190, 232][linha];
    // o terreno de terra de cada lado e as cercas
    g.fillStyle = 'rgba(140,110,85,.4)';
    g.fillRect(linha % 2 ? 0 : meio, y + 8, linha % 2 ? meio : W - meio, faixaDe - 16);
    for (let x = 4; x < W; x += 17) forma(g, '#9A8468', () => g.roundRect(x, y - 6, 9, 17, 3), 9, x + 4, y + 2);
    for (let yy = y + 20; yy < y + faixaDe - 14; yy += 18) forma(g, '#8A765E', () => g.roundRect(meio - 4, yy, 9, 13, 3), 8, meio, yy + 6);
    casinha(g, linha % 2 ? 56 : W - 62, y + 74, 1.5, '#B9AC98', ['#7A5560', '#55707A', '#80684E', '#655A7E'][linha]);
    // o varal, inclinado, com as roupas penduradas
    const x0 = linha % 2 ? meio + 20 : 20;
    const x1 = linha % 2 ? W - 20 : meio - 20;
    const y0 = y + 118;
    const y1 = y + 176;
    for (const [px, py] of [[x0, y0], [x1, y1]]) {
      sombra(g, px + 6, py + 4, 8);
      elipse(g, px, py, 6, 6, '#8A6A45');
    }
    risco(g, '#D8CBB0', 2.5, () => {
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
    });
    for (let k = 1; k <= 3; k++) {
      const px = x0 + ((x1 - x0) * k) / 4;
      const py = y0 + ((y1 - y0) * k) / 4;
      g.save();
      g.translate(px, py);
      g.rotate(Math.sin(k * 2 + linha) * 0.3);
      const cor = ['#A8626A', '#C9BFA8', '#5F8A96', '#B08E5A'][(k + linha) % 4];
      if ((k + linha) % 2) forma(g, cor, () => g.roundRect(-11, 2, 22, 30, 3), 16, 0, 16);
      else forma(g, cor, () => {
        g.moveTo(-9, 2);
        g.lineTo(9, 2);
        g.lineTo(21, 13);
        g.lineTo(13, 19);
        g.lineTo(10, 15);
        g.lineTo(10, 30);
        g.lineTo(-10, 30);
        g.lineTo(-10, 15);
        g.lineTo(-13, 19);
        g.lineTo(-21, 13);
        g.closePath();
      }, 20, 0, 16);
      g.restore();
    }
  }
  // o que escapou do varal, e as folhas no vento
  espalhar(1027, 190, 230, (x, y, t) => {
    g.save();
    g.translate(x, y);
    g.rotate(t() * VOLTA);
    forma(g, ['#A8626A', '#C9BFA8', '#5F8A96'][Math.floor(t() * 3)], () => g.roundRect(-8, -12, 16, 24, 6), 12, 0, 0);
    g.restore();
    for (let i = 0; i < 4; i++) elipse(g, x + 30 + i * 14, y - 20 + Math.sin(i * 2) * 8, 5, 2.6, '#9CB070', false);
  });
  garoa(g, 1031, 90, 0.2);
}

/** 5-3: o mar de nuvens carregadas, com cortinas de chuva. */
function nuvens(g: G) {
  base(g, '#3E4458', ['rgba(120,130,165,.35)', 'rgba(15,12,30,.35)'], 1041);
  const linhas = 6;
  const passo = H / linhas;
  for (let l = -1; l <= linhas; l++) {
    const i = ((l % linhas) + linhas) % linhas;
    const y = l * passo + 40;
    const desvio = (i * 67) % 120;
    // cada fileira é um banco de nuvem comprido, de ponta a ponta
    for (let x = -60 - desvio; x < W + 80; x += 62) {
      const r = 34 + ((x + desvio + i * 13 + 620) % 26);
      elipse(g, x + 10, y + 26, r * 1.15, r * 0.62, 'rgba(15,12,30,.4)', false);
      fofura(g, ['#6A7088', '#5E647C', '#747A92'][i % 3], [[x - r * 0.6, y + 6, r * 0.62], [x, y - 8, r * 0.82], [x + r * 0.66, y + 4, r * 0.6]], 'rgba(30,24,48,.6)', 2);
    }
  }
  // as cortinas de chuva caindo entre os bancos
  for (const [x, y, largo] of [[70, 90, 90], [260, 300, 110], [120, 560, 80], [310, 760, 90], [40, 880, 70]] as const)
    volta(g, y, (yy) => {
      for (let k = 0; k < largo; k += 9)
        risco(g, 'rgba(190,210,245,.34)', 2.4, () => {
          g.moveTo(x + k, yy + (k % 27));
          g.lineTo(x + k - 26, yy + 92 + (k % 36));
        });
    });
  garoa(g, 1049, 120);
}

/** 5-4: o céu escuro dos trovões, com clarões e pautas de música. */
function pautas(g: G) {
  base(g, '#2D2A48', ['rgba(110,90,170,.3)', 'rgba(5,4,18,.4)'], 1061);
  // os clarões ao longe
  for (const [x, y, r] of [[80, 120, 150], [330, 430, 170], [110, 720, 130]] as const)
    volta(g, y, (yy) => {
      const luz = g.createRadialGradient(x, yy, 0, x, yy, r);
      luz.addColorStop(0, 'rgba(255,244,190,.3)');
      luz.addColorStop(1, 'rgba(255,244,190,0)');
      g.fillStyle = luz;
      g.fillRect(x - r, yy - r, r * 2, r * 2);
    });
  // duas pautas largas que serpenteiam de cima a baixo, cruzando uma com a outra
  const pauta = (y: number, lado: number) => 200 + Math.sin((y / H) * VOLTA * 2 + (lado > 0 ? 0 : Math.PI)) * 118;
  for (const lado of [-1, 1]) {
    for (let k = -2; k <= 2; k++)
      risco(g, 'rgba(195,185,240,.42)', 2.2, () => {
        for (let y = -40; y <= H + 40; y += 10) {
          if (y === -40) g.moveTo(pauta(y, lado) + k * 13, y);
          else g.lineTo(pauta(y, lado) + k * 13, y);
        }
      });
    // as notas penduradas nas linhas
    for (let y = lado > 0 ? 40 : 100; y < H; y += 125) {
      const k = ((y / 25) % 5) - 2;
      const x = pauta(y, lado) + k * 13;
      volta(g, y, (yy) => {
        elipse(g, x, yy, 10, 7.5, '#B8AEE0');
        risco(g, '#B8AEE0', 3, () => {
          g.moveTo(x + 9, yy);
          g.lineTo(x + 9, yy - 32);
          g.quadraticCurveTo(x + 24, yy - 24, x + 20, yy - 12);
        });
      });
    }
  }
  // raios distantes
  for (const [x, y] of [[350, 120], [45, 420], [345, 800]] as const)
    volta(g, y, (yy) => risco(g, 'rgba(255,240,170,.6)', 3, () => {
      g.moveTo(x, yy);
      g.lineTo(x - 18, yy + 34);
      g.lineTo(x - 4, yy + 36);
      g.lineTo(x - 24, yy + 76);
    }));
  garoa(g, 1069, 110, 0.18);
}

/** 5-5: o olho: céu calmo no meio e as quatro estações girando em volta. */
function olhoDoFuracao(g: G) {
  base(g, '#3C4660', ['rgba(130,140,180,.3)', 'rgba(15,12,30,.3)'], 1081);
  // o meio calmo, mais claro
  const meio = g.createLinearGradient(60, 0, 340, 0);
  meio.addColorStop(0, 'rgba(150,190,215,0)');
  meio.addColorStop(0.5, 'rgba(150,190,215,.6)');
  meio.addColorStop(1, 'rgba(150,190,215,0)');
  g.fillStyle = meio;
  g.fillRect(60, 0, 280, H);
  // os aros do olho, um depois do outro
  for (const y of [125, 625]) volta(g, y, (yy) => {
    for (const [r, a] of [[118, 0.4], [86, 0.3], [54, 0.22]] as const)
      risco(g, `rgba(235,245,255,${a})`, 7, () => {
        g.ellipse(200, yy, r, r * 0.7, 0, 0.3, 2.5);
        g.moveTo(200 - Math.cos(0.3) * r, yy - Math.sin(0.3) * r * 0.7);
        g.ellipse(200, yy, r, r * 0.7, 0, Math.PI + 0.3, Math.PI + 2.5);
      });
  });
  // as estações em ilhas, dos dois lados: primavera, verão, outono e inverno
  const ilha = (x: number, y: number, chao: string, enfeite: (x: number, y: number, i: number) => void) =>
    volta(g, y, (yy) => {
      elipse(g, x + 12, yy + 18, 74, 66, 'rgba(15,12,30,.3)', false);
      forma(g, chao, () => {
        for (let i = 0; i <= 10; i++) {
          const a = (i / 10) * VOLTA;
          const px = x + Math.cos(a) * 70, py = yy + Math.sin(a) * 68;
          if (!i) g.moveTo(px, py);
          else g.quadraticCurveTo(x + Math.cos(a - 0.3) * 90, yy + Math.sin(a - 0.3) * 86, px, py);
        }
      }, 80, x, yy);
      for (let i = 0; i < 9; i++) enfeite(x + Math.cos(i * 2.4) * (12 + i * 5), yy + Math.sin(i * 2.4) * (12 + i * 5), i);
    });
  ilha(34, 130, '#6E8A60', (x, y, i) => fofura(g, i % 2 ? '#B87890' : '#C9BFA8', [[x - 4, y, 5], [x + 4, y, 5], [x, y - 4, 5]], 'rgba(43,29,23,.5)', 1.6));
  ilha(368, 370, '#A08A64', (x, y, i) => (i ? elipse(g, x, y, 9, 4, '#C4AC78', false) : elipse(g, x, y, 17, 17, '#C99A4A')));
  ilha(32, 630, '#8A6450', (x, y, i) => {
    g.save();
    g.translate(x, y);
    g.rotate(i * 1.3);
    elipse(g, 0, 0, 10, 5.5, ['#B06A44', '#A8854A', '#8A4A4A'][i % 3]);
    g.restore();
  });
  ilha(366, 870, '#A9BCC8', (x, y) => risco(g, '#EEF6FA', 2.6, () => {
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      g.moveTo(x - Math.cos(a) * 8, y - Math.sin(a) * 8);
      g.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
    }
  }));
}

export const chaosDaTempestade = { chuva1: cidade, chuva2: quintais, chuva3: nuvens, chuva4: pautas, chuva5: olhoDoFuracao };
