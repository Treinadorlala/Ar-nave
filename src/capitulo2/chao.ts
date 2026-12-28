/**
 * O que passa lá embaixo nas áreas 2 a 5 do capítulo 2: um fundo próprio para cada fase,
 * seguindo o nome dela e o desenho do mapa. Sorteios ficam fora de `volta`, para não haver emenda.
 */
import { elipse, estrela, fofura, forma, sorteio, traco } from '../arte';
import { base, casinha, dado, espalhar, faixa, pinheiro, sombra, tufo, volta, H, VOLTA, W, type G } from '../chao-base';

type P = [number, number];

/** Polígono fechado. */
function bloco(g: G, cor: string, p: P[], raio: number, cx: number, cy: number) {
  forma(g, cor, () => {
    g.moveTo(...p[0]);
    for (const q of p.slice(1)) g.lineTo(...q);
    g.closePath();
  }, raio, cx, cy);
}

function caixa(g: G, x: number, y: number, w: number, h: number, cor: string, raio = 4) {
  forma(g, cor, () => g.roundRect(x - w / 2, y - h / 2, w, h, raio), Math.max(w, h) * 0.6, x, y);
}

function disco(g: G, x: number, y: number, r: number, cor: string, contorno = true) {
  elipse(g, x, y, r, r, cor, contorno);
}

/** Traço de uma cor só, sem mexer no resto. */
function risco(g: G, cor: string, largura: number, desenhar: () => void, tracejado: number[] = []) {
  g.save();
  g.strokeStyle = cor;
  g.setLineDash(tracejado);
  traco(g, largura, desenhar);
  g.restore();
}

/** Mancha de luz que some nas beiradas. */
function luz(g: G, x: number, y: number, r: number, cor: string) {
  const m = g.createRadialGradient(x, y, 0, x, y, r);
  m.addColorStop(0, cor);
  m.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = m;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Uma barraca vista de cima: gomos de duas cores. */
function toldo(g: G, x: number, y: number, r: number, a: string, b: string, gomos = 8) {
  sombra(g, x + r * 0.3, y + r * 0.6, r);
  for (let i = 0; i < gomos; i++)
    forma(g, i % 2 ? a : b, () => {
      g.moveTo(x, y);
      g.arc(x, y, r, (i * VOLTA) / gomos, ((i + 1) * VOLTA) / gomos);
      g.closePath();
    }, r, x, y);
  disco(g, x, y, r * 0.16, '#D9B45A');
}

function envelope(g: G, x: number, y: number, w: number, giro: number, papel: string, lacre?: string) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  caixa(g, 0, 0, w, w * 0.65, papel, 3);
  traco(g, 2, () => {
    g.moveTo(-w / 2, -w * 0.32);
    g.lineTo(0, w * 0.06);
    g.lineTo(w / 2, -w * 0.32);
  });
  if (lacre) disco(g, 0, w * 0.05, w * 0.1, lacre);
  g.restore();
}

// ---------- Área 2: Estrada da Aurora ----------

/** 2-1: a estrada separada em três cores. */
function cores(g: G) {
  base(g, '#3E5684', ['rgba(120,150,220,.3)', 'rgba(20,25,70,.4)'], 401);
  [['#C99456', 78], ['#5FA98A', 200], ['#6F98CC', 322]].forEach(([cor, x]) =>
    faixa(g, x as number, 34, 1, [[62, 'rgba(235,244,255,.55)'], [52, cor as string], [3, 'rgba(255,255,255,.45)']], 1));
  espalhar(403, 200, 190, (x, y, t) => {
    if (t() < 0.3) return;
    bloco(g, '#D4E9F6', [[x - 15, y + 12], [x, y - 20], [x + 15, y + 12]], 18, x, y);
    ['#E2B45F', '#7FC9A4', '#8FB4E8'].forEach((cor, i) =>
      risco(g, cor, 4, () => {
        g.moveTo(x + 6, y - 2);
        g.lineTo(x + 38, y - 14 + i * 12);
      }));
  });
}

/** 2-2: bússolas gigantes, placas e pegadas que vão para todo lado. */
function norte(g: G) {
  base(g, '#2E5A62', ['rgba(120,200,190,.25)', 'rgba(5,25,40,.45)'], 409);
  for (const [meio, voltas, fase] of [[110, 1, 0], [280, 2, 2], [200, 3, 4]])
    risco(g, 'rgba(215,235,225,.5)', 5, () => {
      for (let y = 0; y <= H; y += 8) g.lineTo(meio + Math.sin((y / H) * VOLTA * voltas + fase) * 110, y);
    }, [12, 13]);
  for (const [x, y, r] of [[105, 170, 78], [300, 500, 62], [130, 820, 70]])
    volta(g, y, (yy) => {
      disco(g, x, yy, r, '#9FB8B0');
      disco(g, x, yy, r * 0.82, '#C9D6C8');
      for (let i = 0; i < 4; i++) {
        const a = (i * VOLTA) / 4 + x;
        bloco(g, i % 2 ? '#4E7C86' : '#B5705A', [[x + Math.cos(a) * r * 0.78, yy + Math.sin(a) * r * 0.78], [x + Math.cos(a + 1.57) * r * 0.16, yy + Math.sin(a + 1.57) * r * 0.16], [x + Math.cos(a - 1.57) * r * 0.16, yy + Math.sin(a - 1.57) * r * 0.16]], r, x, yy);
      }
      disco(g, x, yy, 7, '#D9B45A');
    });
  espalhar(411, 190, 200, (x, y, t) => {
    if (t() < 0.45) return;
    tufo(g, x, y + 10, 20, '#C4DAD8', 'rgba(5,30,45,.4)');
    caixa(g, x, y - 12, 7, 34, '#7A5A44', 2);
    for (const [dy, l] of [[-24, 1], [-12, -1]])
      bloco(g, '#C99A56', [[x - l * 4, y + dy - 5], [x + l * 18, y + dy - 5], [x + l * 26, y + dy], [x + l * 18, y + dy + 5], [x - l * 4, y + dy + 5]], 18, x, y + dy);
  });
}

/** 2-3: o mar congelado, com placas de gelo rachadas e notas de música. */
function canta(g: G) {
  base(g, '#2A4A72', ['rgba(80,140,200,.28)', 'rgba(5,12,40,.45)'], 419);
  g.strokeStyle = 'rgba(180,220,250,.35)';
  espalhar(421, 70, 55, (x, y) => risco(g, 'rgba(180,220,250,.35)', 2.5, () => {
    g.moveTo(x - 10, y);
    g.quadraticCurveTo(x, y - 7, x + 10, y);
  }));
  g.strokeStyle = 'rgba(43,29,23,.8)';
  espalhar(423, 178, 165, (x, y, t) => {
    const r = 46 + t() * 30;
    const p: P[] = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * VOLTA;
      const k = 0.75 + t() * 0.45;
      return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * 0.75 * k];
    });
    bloco(g, '#7FA9C6', p.map(([a, b]) => [a, b + 12]), r, x, y + 12);
    bloco(g, '#C6DEEC', p, r, x, y);
    risco(g, 'rgba(70,120,165,.6)', 2, () => {
      g.moveTo(x - r * 0.5, y - r * 0.3);
      g.lineTo(x - r * 0.1, y);
      g.lineTo(x + r * 0.1, y + r * 0.4);
      g.moveTo(x - r * 0.1, y);
      g.lineTo(x + r * 0.45, y - r * 0.15);
    });
    if (t() < 0.3) elipse(g, x + r * 0.2, y + r * 0.2, 16, 9, '#24486E');
  });
  espalhar(427, 185, 210, (x, y, t) => {
    if (t() < 0.4) return;
    const cor = t() < 0.5 ? '#E2CE7E' : '#8FD0B4';
    risco(g, cor, 4, () => {
      g.moveTo(x + 7, y);
      g.lineTo(x + 7, y - 24);
      g.quadraticCurveTo(x + 18, y - 20, x + 17, y - 10);
    });
    elipse(g, x, y, 8, 6, cor);
  });
}

/** 2-4: a mata de neve, os rastros em caracol do pião e as guaritas. */
function rodopio(g: G) {
  base(g, '#C3D6E4', ['rgba(250,253,255,.65)', 'rgba(100,140,185,.3)'], 431);
  for (const [x, y, r] of [[120, 130, 78], [300, 420, 66], [90, 660, 60], [270, 890, 80]])
    volta(g, y, (yy) => risco(g, 'rgba(90,125,170,.6)', 7, () => {
      for (let a = 0; a < VOLTA * 3; a += 0.15) g.lineTo(x + Math.cos(a) * (a / (VOLTA * 3)) * r, yy + Math.sin(a) * (a / (VOLTA * 3)) * r * 0.8);
    }, [18, 8]));
  espalhar(433, 96, 92, (x, y, t) => {
    const v = t();
    if (v < 0.42) return;
    if (v < 0.9) {
      for (let i = 0; i < 3; i++) pinheiro(g, x + (i - 1) * 19, y + (i % 2) * 14, 0.75 + t() * 0.3, '#3F6A66', true);
      return;
    }
    sombra(g, x + 8, y + 22, 18);
    caixa(g, x, y, 28, 40, '#E8E2D2', 3);
    for (const d of [-12, 2, 16]) caixa(g, x, y + d, 28, 7, '#A95A48', 1);
    caixa(g, x, y + 8, 12, 22, '#3A3450', 6);
    bloco(g, '#3F5878', [[x - 20, y - 18], [x, y - 40], [x + 20, y - 18]], 22, x, y - 24);
  });
}

/** 2-5: os arcos da Baronesa sobre nuvens de fim de tarde, com cancelas. */
function arcos(g: G) {
  base(g, '#B9866E', ['rgba(240,190,120,.45)', 'rgba(130,90,150,.4)'], 439);
  espalhar(441, 118, 105, (x, y, t) => {
    if (t() < 0.35) return;
    tufo(g, x, y, 22 + t() * 18, t() < 0.5 ? '#EAD9C4' : '#D8C4D4', 'rgba(110,60,90,.3)');
  });
  for (const [x, y, r] of [[130, 150, 96], [280, 480, 110], [110, 800, 88]])
    volta(g, y, (yy) => {
      risco(g, 'rgba(43,29,23,.7)', 50, () => g.arc(x, yy, r - 18, Math.PI, VOLTA));
      ['#B96A52', '#C98E52', '#CBB262', '#6FA07C', '#6488B4', '#7E6AA8'].forEach((cor, i) =>
        risco(g, cor, 8, () => g.arc(x, yy, r - i * 7.4, Math.PI, VOLTA)));
      for (const lado of [-1, 1]) tufo(g, x + lado * (r - 18), yy, 24, '#F0E6D8', 'rgba(110,60,90,.3)');
      for (let i = 0; i < 8; i++) caixa(g, x - 42 + i * 12, yy + 36, 12, 8, i % 2 ? '#E8DFCB' : '#A95A48', 1);
      caixa(g, x + 58, yy + 30, 22, 28, '#D8C9A0', 3);
      bloco(g, '#6E5A98', [[x + 42, yy + 18], [x + 58, yy], [x + 74, yy + 18]], 18, x + 58, yy + 10);
    });
}

// ---------- Área 3: Feira dos Cometas ----------

/** 3-1: o caminho de entrada, gramados, bilheterias e cordões de luz. */
function entrada(g: G) {
  base(g, '#56704E', ['rgba(150,170,90,.3)', 'rgba(25,45,40,.4)'], 449);
  faixa(g, 200, 46, 1, [[132, '#5E4634'], [120, '#B59470'], [88, '#C4A580']]);
  for (let y = 0; y < H; y += 40)
    for (let i = -1; i <= 1; i++) elipse(g, 200 + Math.sin((y / H) * VOLTA) * 46 + Math.sin((y / H) * VOLTA * 3) * 11.5 + i * 34 + ((y / 40) % 2) * 10, y + 20, 13, 8, 'rgba(110,80,55,.3)', false);
  espalhar(451, 92, 96, (x, y, t) => {
    if (Math.abs(x - 200) < 120 || t() < 0.35) return;
    if (t() < 0.4) return casinha(g, x, y, 1.05, '#DCCBA4', '#A9503F');
    for (let i = 0; i < 3; i++) disco(g, x + (i - 1) * 17, y + (i % 2) * 8, 11, ['#3F6248', '#4C7250', '#5A7A4A'][i]);
  });
  for (let k = 0; k < 4; k++) {
    const y = 125 + k * 250;
    risco(g, 'rgba(43,29,23,.7)', 2, () => {
      g.moveTo(0, y);
      g.quadraticCurveTo(W / 2, y + 56, W, y);
    });
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const x = t * W, yy = y + 112 * t * (1 - t);
      bloco(g, ['#B8615A', '#D9B45A', '#4E8A84'][i % 3], [[x - 8, yy], [x + 8, yy], [x, yy + 17]], 12, x, yy + 6);
    }
  }
}

/** 3-2: o chão listrado de doce, pirulitos, algodão e barraquinhas. */
function acucar(g: G) {
  g.fillStyle = '#A9CFC2';
  g.fillRect(0, 0, W, H);
  // listras deitadas que se repetem na altura do quadro
  risco(g, '#D9D2BC', 46, () => {
    for (let c = -500; c <= H + 500; c += 125) {
      g.moveTo(-40, c - 40 * 0.8);
      g.lineTo(W + 40, c + (W + 40) * 0.8);
    }
  });
  espalhar(457, 138, 135, (x, y, t) => {
    const v = t();
    if (v < 0.2) return;
    if (v < 0.45) {
      caixa(g, x, y + 22, 7, 44, '#E8DFCB', 3);
      disco(g, x, y, 24, ['#B07A9E', '#6F98B8', '#C49A52'][Math.floor(t() * 3)]);
      risco(g, 'rgba(255,250,240,.75)', 4, () => {
        for (let a = 0; a < VOLTA * 2.4; a += 0.2) g.lineTo(x + Math.cos(a) * a * 1.35, y + Math.sin(a) * a * 1.35);
      });
    } else if (v < 0.75) {
      sombra(g, x + 8, y + 36, 24);
      caixa(g, x, y + 26, 6, 24, '#D9C9A0', 2);
      const cor = t() < 0.5 ? '#C9B0D8' : '#A9CCE0';
      fofura(g, cor, [[x - 18, y + 4, 18], [x, y - 12, 22], [x + 18, y + 4, 18], [x, y + 10, 18]], '#8A74A8', 2.5);
    } else {
      caixa(g, x, y + 10, 58, 28, '#E8DFCB', 3);
      for (let i = 0; i < 5; i++) caixa(g, x - 26 + i * 13, y - 10, 13, 24, i % 2 ? '#E8DFCB' : '#8A5A8E', 5);
    }
  });
}

/** 3-3: a noite dos mistérios: tendas roxas, cartolas, luas e fumaça. */
function misterios(g: G) {
  base(g, '#201A3C', ['rgba(120,80,190,.28)', 'rgba(5,2,20,.5)'], 461);
  for (const [x, voltas, fase] of [[90, 1, 0], [310, 2, 3]]) faixa(g, x, 60, voltas, [[26, 'rgba(150,120,210,.14)'], [8, 'rgba(190,170,240,.16)']], fase);
  espalhar(463, 140, 140, (x, y, t) => {
    const v = t();
    if (v < 0.42) toldo(g, x, y, 30 + t() * 18, '#4A3478', '#6A4E9A', 10);
    else if (v < 0.58) {
      sombra(g, x + 8, y + 22, 26);
      elipse(g, x, y + 16, 26, 8, '#3A3450');
      caixa(g, x, y, 30, 34, '#2C2740', 3);
      caixa(g, x, y + 9, 30, 8, '#8A4A52', 1);
    } else if (v < 0.72) {
      disco(g, x, y, 17, '#B9AD7E');
      disco(g, x + 8, y - 5, 14, '#201A3C', false);
    } else estrela(g, x, y, 5, 9 + t() * 6, 4, '#9C8AC8', 7);
  });
}

/** 3-4: por cima da lona do circo: gomos, remendos, cordas e mastros. */
function lonas(g: G) {
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? '#B9A58A' : '#8E4C44';
    g.fillRect(i * 50, 0, 50, H);
    g.fillStyle = 'rgba(30,15,25,.18)';
    g.fillRect(i * 50 + 36, 0, 14, H);
    risco(g, 'rgba(43,29,23,.55)', 2, () => {
      g.moveTo(i * 50, -10);
      g.lineTo(i * 50, H + 10);
    });
  }
  espalhar(467, 160, 150, (x, y, t) => {
    const v = t();
    if (v < 0.3) {
      caixa(g, x, y, 34, 30, '#A98A62', 2);
      risco(g, 'rgba(43,29,23,.7)', 2, () => g.rect(x - 13, y - 11, 26, 22), [4, 4]);
    } else if (v < 0.5) estrela(g, x, y, 5, 22, 10, '#C9A85A', 3);
  });
  for (const [x, y] of [[100, 200], [300, 560], [160, 880]])
    volta(g, y, (yy) => {
      for (let i = 0; i < 8; i++) {
        const a = (i * VOLTA) / 8;
        risco(g, '#5A3E34', 3, () => {
          g.moveTo(x, yy);
          g.lineTo(x + Math.cos(a) * 120, yy + Math.sin(a) * 120);
        });
      }
      toldo(g, x, yy, 34, '#C9B79A', '#7A3E3A');
      caixa(g, x, yy - 22, 6, 44, '#6E5240', 2);
      bloco(g, '#D9B45A', [[x + 3, yy - 44], [x + 28, yy - 37], [x + 3, yy - 30]], 18, x + 12, yy - 37);
    });
}

/** 3-5: rodas-gigantes e carrosséis acesos na noite azul. */
function rodas(g: G) {
  base(g, '#243860', ['rgba(100,150,220,.25)', 'rgba(5,8,30,.45)'], 479);
  espalhar(481, 200, 125, (x, y) => luz(g, x, y, 70, 'rgba(255,220,150,.14)'));
  for (const [x, y, r] of [[115, 180, 88], [290, 520, 74], [130, 840, 82]])
    volta(g, y, (yy) => {
      risco(g, '#2B1D17', 9, () => {
        g.moveTo(x - r * 0.6, yy + r * 1.15);
        g.lineTo(x, yy);
        g.lineTo(x + r * 0.6, yy + r * 1.15);
      });
      risco(g, '#B89A62', 7, () => g.arc(x, yy, r, 0, VOLTA));
      risco(g, '#8A7AA8', 3, () => {
        g.arc(x, yy, r * 0.62, 0, VOLTA);
        for (let i = 0; i < 12; i++) {
          g.moveTo(x, yy);
          g.lineTo(x + Math.cos((i * VOLTA) / 12) * r, yy + Math.sin((i * VOLTA) / 12) * r);
        }
      });
      for (let i = 0; i < 12; i++) caixa(g, x + Math.cos((i * VOLTA) / 12) * r, yy + Math.sin((i * VOLTA) / 12) * r + 8, 17, 15, i % 2 ? '#4E8A84' : '#8E5A78', 6);
      disco(g, x, yy, 12, '#D9B45A');
    });
  for (const [x, y] of [[320, 190], [75, 510], [320, 850]])
    volta(g, y, (yy) => toldo(g, x, yy, 46, '#A9645A', '#D9CBAE', 12));
}

/** 3-6: os picadeiros de serragem, com focos de luz e arquibancadas. */
function picadeiro(g: G) {
  base(g, '#B48A54', ['rgba(235,195,120,.4)', 'rgba(120,70,40,.4)'], 487);
  const acaso = sorteio(491);
  for (let i = 0; i < 260; i++) {
    const x = acaso() * W, y = acaso() * H;
    volta(g, y, (yy) => elipse(g, x, yy, 3, 1.6, 'rgba(110,70,35,.35)', false));
  }
  for (const [x, y, r] of [[200, 250, 140], [200, 750, 140]])
    volta(g, y, (yy) => {
      risco(g, '#2B1D17', 26, () => g.arc(x, yy, r, 0, VOLTA));
      risco(g, '#8E4C44', 20, () => g.arc(x, yy, r, 0, VOLTA));
      risco(g, '#D9CBAE', 20, () => g.arc(x, yy, r, 0, VOLTA), [30, 30]);
      luz(g, x, yy, r, 'rgba(255,236,170,.4)');
      estrela(g, x, yy, 5, 52, 23, '#8A5A8E', 3);
    });
  for (let k = 0; k < 10; k++)
    for (const x of [14, W - 14]) {
      const y = 50 + k * 100;
      caixa(g, x, y, 40, 72, '#6A4A6E', 6);
      for (const d of [-22, 0, 22]) disco(g, x, y + d, 8, '#8E6E92');
    }
}

// ---------- Área 4: Cidade da Lua ----------

/** 4-1: as hortas de prata, com canteiros e cercas. */
function quintais(g: G) {
  base(g, '#A4A6BC', ['rgba(240,240,255,.4)', 'rgba(80,80,130,.3)'], 499);
  espalhar(503, 196, 165, (x, y, t) => {
    const horta = t() < 0.75;
    caixa(g, x, y, 156, 112, horta ? '#7E6A78' : '#8C90A8', 14);
    if (horta) {
      for (let l = 0; l < 3; l++) {
        risco(g, 'rgba(50,35,45,.45)', 3, () => {
          g.moveTo(x - 66, y - 26 + l * 34);
          g.lineTo(x + 66, y - 26 + l * 34);
        });
        for (let i = 0; i < 5; i++) {
          const px = x - 56 + i * 28, py = y - 30 + l * 34;
          if (l === 1) bloco(g, '#B9824E', [[px - 6, py], [px + 6, py], [px, py + 15]], 10, px, py + 5);
          for (const lado of [-1, 1]) elipse(g, px + lado * 4, py - 5, 3.5, 8, '#6E9A86');
        }
      }
    } else {
      casinha(g, x - 30, y + 14, 1.3, '#D8D6E4', '#6E6A98');
      disco(g, x + 34, y + 6, 24, '#7FA0B8');
    }
    for (let i = 0; i <= 10; i++) caixa(g, x - 80 + i * 16, y + 62, 6, 20, '#E0DEEA', 3);
  });
}

/** 4-2: os fios, os postes e as mesas da telefonista. */
function telefones(g: G) {
  base(g, '#3A466A', ['rgba(120,140,200,.25)', 'rgba(8,10,35,.45)'], 509);
  for (let k = 0; k < 5; k++) {
    const y = 100 + k * 200;
    for (const d of [-9, 9])
      risco(g, 'rgba(200,205,235,.55)', 2.5, () => {
        g.moveTo(0, y + d);
        g.quadraticCurveTo(100, y + d + 44, 200, y + d);
        g.quadraticCurveTo(300, y + d + 44, 400, y + d);
      });
    for (const x of [14, 200, 386]) {
      caixa(g, x, y + 10, 10, 62, '#7A5A4A', 3);
      caixa(g, x, y - 9, 38, 8, '#8E6C56', 2);
    }
  }
  espalhar(511, 200, 200, (x, y, t) => {
    const v = t();
    if (v < 0.25) return;
    if (v < 0.62) {
      caixa(g, x, y, 86, 56, '#4E6A78', 8);
      for (let i = 0; i < 12; i++) disco(g, x - 27 + (i % 4) * 18, y - 14 + Math.floor(i / 4) * 14, 4, ['#C9A85A', '#7FAE98', '#8A94BC'][i % 3]);
      risco(g, '#B9705A', 3, () => {
        g.moveTo(x - 27, y - 14);
        g.quadraticCurveTo(x - 5, y + 40, x + 27, y);
      });
    } else {
      disco(g, x, y, 34, '#8E94B4');
      disco(g, x, y, 12, '#D8D6E4');
      for (let i = 0; i < 9; i++) disco(g, x + Math.cos(i * 0.6) * 23, y + Math.sin(i * 0.6) * 23, 5.5, '#3A466A');
    }
  });
}

/** 4-3: o mapa do céu do observatório: órbitas, constelações e cúpulas. */
function estrelas(g: G) {
  base(g, '#171C3A', ['rgba(90,110,200,.22)', 'rgba(0,0,10,.45)'], 521);
  for (const [x, y, r] of [[90, 120, 105], [300, 480, 130], [110, 830, 95]])
    volta(g, y, (yy) => {
      risco(g, 'rgba(190,200,245,.3)', 2, () => {
        for (const k of [1, 0.66, 0.34]) {
          g.moveTo(x + r * k, yy);
          g.arc(x, yy, r * k, 0, VOLTA);
        }
      }, [7, 7]);
      disco(g, x + r * 0.66, yy, 10, '#8A7AB8');
      disco(g, x - r, yy, 7, '#B9AD7E');
    });
  espalhar(523, 150, 145, (x, y, t) => {
    const p: P[] = Array.from({ length: 4 }, () => [x + (t() - 0.5) * 100, y + (t() - 0.5) * 90]);
    risco(g, 'rgba(170,190,240,.4)', 1.5, () => {
      g.moveTo(...p[0]);
      for (const q of p.slice(1)) g.lineTo(...q);
    });
    for (const [a, b] of p) estrela(g, a, b, 4, 7, 2.5, '#C4C8E8', 5);
  });
  for (const [x, y] of [[300, 180], [95, 470], [290, 800]])
    volta(g, y, (yy) => {
      sombra(g, x + 14, yy + 34, 52);
      caixa(g, x, yy + 16, 76, 38, '#8E90AC', 5);
      forma(g, '#56789C', () => g.ellipse(x, yy - 3, 44, 40, 0, Math.PI, VOLTA), 44, x, yy - 24);
      g.save();
      g.translate(x + 6, yy - 28);
      g.rotate(-0.7);
      caixa(g, 28, 0, 56, 20, '#B9925A', 4);
      caixa(g, 58, 0, 14, 28, '#3F5678', 4);
      g.restore();
      disco(g, x - 20, yy + 16, 7, '#C9B46A');
      disco(g, x + 20, yy + 16, 7, '#C9B46A');
    });
}

/** 4-4: crateras enormes, algumas com casas dentro. */
function crateras(g: G) {
  base(g, '#B9B3C2', ['rgba(245,240,250,.45)', 'rgba(110,95,125,.3)'], 541);
  espalhar(547, 172, 150, (x, y, t) => {
    const r = 40 + t() * 34;
    elipse(g, x, y, r + 9, (r + 9) * 0.68, '#D4CFDA');
    elipse(g, x, y + 3, r, r * 0.62, '#8A8298');
    elipse(g, x + 5, y + r * 0.16, r * 0.74, r * 0.4, '#6E667E', false);
    if (t() < 0.4) {
      forma(g, ['#8FA4B8', '#B0909E', '#9A92BC'][Math.floor(t() * 3)], () => g.ellipse(x, y + 12, 23, 27, 0, Math.PI, VOLTA), 27, x, y);
      disco(g, x, y, 7, '#D9C478');
    }
  });
  espalhar(557, 90, 80, (x, y, t) => {
    if (t() < 0.6) return;
    forma(g, '#A29CAC', () => g.ellipse(x, y, 11, 8, 0, 0, VOLTA), 11, x, y);
  });
}

/** 4-5: a cidade em volta da prefeitura: ruas, quarteirões e a praça. */
function praca(g: G) {
  base(g, '#B5A48E', ['rgba(235,220,190,.4)', 'rgba(120,90,80,.3)'], 563);
  g.fillStyle = '#77687A';
  for (let i = 0; i <= 4; i++) g.fillRect(0, i * 250 - 24, W, 48);
  g.fillRect(176, 0, 48, H);
  risco(g, 'rgba(245,230,190,.65)', 3, () => {
    for (let i = 0; i <= 4; i++) {
      g.moveTo(0, i * 250);
      g.lineTo(W, i * 250);
    }
    g.moveTo(200, 0);
    g.lineTo(200, H);
  }, [12, 13]);
  for (let l = 0; l < 4; l++)
    [88, 312].forEach((x, c) => {
      const t = dado(569 + l * 7 + c);
      const y = l * 250 + 125;
      if ((l + c) % 3 === 0) {
        // a praça com o chafariz
        disco(g, x, y, 74, '#CFC0A4');
        disco(g, x, y, 34, '#8FA4BC');
        disco(g, x, y, 12, '#E0DEEA');
        for (let i = 0; i < 8; i++) disco(g, x + Math.cos((i * VOLTA) / 8) * 58, y + Math.sin((i * VOLTA) / 8) * 58, 9, '#6E8A7E');
      } else if ((l + c) % 3 === 1) {
        caixa(g, x, y + 22, 128, 96, '#D9D4DE', 4);
        for (let i = 0; i < 5; i++) caixa(g, x - 46 + i * 23, y + 34, 10, 62, '#F2EEE2', 4);
        bloco(g, '#6E6A98', [[x - 74, y - 24], [x, y - 78], [x + 74, y - 24]], 70, x, y - 36);
        disco(g, x, y - 46, 13, '#F2EAD0');
      } else {
        for (const [dx, dy] of [[-36, -38], [36, -38], [-36, 46], [36, 46]]) casinha(g, x + dx, y + dy, 1.55, '#D9CBB0', ['#4E7C86', '#7A5A86', '#6A7AA0'][Math.floor(t() * 3)]);
      }
    });
}

// ---------- Área 5: O Fim do Céu ----------

/** 5-1: a última hora: areia, relógios e ampulhetas. */
function horas(g: G) {
  base(g, '#C2A67C', ['rgba(240,215,165,.45)', 'rgba(130,85,65,.35)'], 577);
  espalhar(579, 130, 66, (x, y) => risco(g, 'rgba(120,80,50,.35)', 3, () => {
    g.moveTo(x - 36, y);
    g.quadraticCurveTo(x, y - 16, x + 36, y);
  }));
  espalhar(587, 180, 190, (x, y, t) => {
    if (t() < 0.55) {
      const r = 38 + t() * 26;
      sombra(g, x + 9, y + r * 0.8, r);
      disco(g, x, y, r, '#8A6A50');
      disco(g, x, y, r * 0.82, '#E6D9BA');
      for (let i = 0; i < 12; i++) disco(g, x + Math.cos((i * VOLTA) / 12) * r * 0.66, y + Math.sin((i * VOLTA) / 12) * r * 0.66, 2.5, '#5A4638', false);
      const a = t() * VOLTA;
      risco(g, '#3A2C26', 5, () => {
        g.moveTo(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4);
        g.lineTo(x, y);
        g.lineTo(x + Math.cos(a + 2.2) * r * 0.62, y + Math.sin(a + 2.2) * r * 0.62);
      });
    } else {
      sombra(g, x + 8, y + 36, 24);
      bloco(g, '#D4E4E4', [[x - 20, y - 32], [x + 20, y - 32], [x + 4, y], [x + 20, y + 32], [x - 20, y + 32], [x - 4, y]], 34, x, y);
      bloco(g, '#B9925A', [[x - 15, y + 30], [x, y + 13], [x + 15, y + 30]], 15, x, y + 24);
      for (const d of [-36, 36]) caixa(g, x, y + d, 52, 10, '#7A5A44', 3);
    }
  });
}

/** 5-2: a folha pautada, com lápis gigantes e lascas. */
function lascas(g: G) {
  g.fillStyle = '#D6CA9C';
  g.fillRect(0, 0, W, H);
  risco(g, 'rgba(80,105,160,.45)', 2.5, () => {
    for (let y = 25; y < H; y += 50) {
      g.moveTo(0, y);
      g.lineTo(W, y);
    }
  });
  risco(g, 'rgba(160,85,60,.55)', 3, () => {
    g.moveTo(52, 0);
    g.lineTo(52, H);
  });
  espalhar(593, 104, 100, (x, y, t) => {
    const v = t();
    if (v < 0.45) return;
    const a = t() * VOLTA, r = 13 + t() * 14;
    forma(g, '#C99C68', () => {
      g.arc(x, y, r, a, a + 4.2);
      for (let k = 4.2; k >= 0; k -= 0.6) g.quadraticCurveTo(x + Math.cos(a + k - 0.15) * r * 0.2, y + Math.sin(a + k - 0.15) * r * 0.2, x + Math.cos(a + k - 0.6) * r * 0.45, y + Math.sin(a + k - 0.6) * r * 0.45);
      g.closePath();
    }, r, x, y);
    risco(g, '#8E5A48', 3, () => g.arc(x, y, r, a, a + 4.2));
  });
  for (const [x, y, giro, cor] of [[120, 130, 0.6, '#C9A046'], [285, 390, -0.9, '#4E8A84'], [150, 640, 2.3, '#8A5A8E'], [280, 880, 0.3, '#A9604E']] as const)
    volta(g, y, (yy) => {
      g.save();
      g.translate(x, yy);
      g.rotate(giro);
      caixa(g, 0, 0, 180, 34, cor, 3);
      risco(g, 'rgba(43,29,23,.45)', 3, () => {
        g.moveTo(-90, 0);
        g.lineTo(90, 0);
      });
      bloco(g, '#D9BC92', [[90, -17], [132, 0], [90, 17]], 28, 100, 0);
      bloco(g, '#3A2E30', [[118, -6], [132, 0], [118, 6]], 9, 122, 0);
      caixa(g, -100, 0, 20, 34, '#A8B0BC', 2);
      caixa(g, -120, 0, 22, 34, '#B98A8E', 9);
      g.restore();
    });
}

/** 5-3: as redes de apanhar estrelas sobre o céu violeta. */
function redes(g: G) {
  base(g, '#2E2654', ['rgba(150,120,220,.28)', 'rgba(8,4,30,.45)'], 599);
  for (const [x, y, rx, ry, giro] of [[100, 140, 130, 90, 0.3], [310, 430, 120, 100, -0.4], [120, 690, 140, 85, -0.2], [290, 920, 115, 80, 0.5]] as const)
    volta(g, y, (yy) => {
      g.save();
      g.beginPath();
      g.ellipse(x, yy, rx, ry, giro, 0, VOLTA);
      g.clip();
      risco(g, 'rgba(200,185,160,.55)', 2.5, () => {
        for (let d = -300; d <= 300; d += 26) {
          g.moveTo(x + d - 150, yy - 150);
          g.lineTo(x + d + 150, yy + 150);
          g.moveTo(x + d + 150, yy - 150);
          g.lineTo(x + d - 150, yy + 150);
        }
      });
      g.restore();
      risco(g, '#8E6E56', 7, () => g.ellipse(x, yy, rx, ry, giro, 0, VOLTA));
      risco(g, '#6E5240', 9, () => {
        g.moveTo(x + rx * 0.9, yy + ry * 0.5);
        g.lineTo(x + rx * 1.35, yy + ry * 1.15);
      });
      for (const [dx, dy, r] of [[-0.35, -0.2, 17], [0.3, 0.1, 12], [-0.05, 0.4, 9]]) {
        luz(g, x + dx * rx, yy + dy * ry, r * 2.6, 'rgba(255,230,150,.3)');
        estrela(g, x + dx * rx, yy + dy * ry, 5, r, r * 0.46, '#C9B466', 5);
      }
    });
  espalhar(601, 110, 105, (x, y, t) => {
    if (t() > 0.4) estrela(g, x, y, 4, 4 + t() * 4, 1.8, '#9C92C4', 3);
  });
}

/** 5-4: o assoalho do depósito, com caixas empilhadas e teias. */
function esquecidos(g: G) {
  base(g, '#6C5C52', ['rgba(170,145,115,.3)', 'rgba(30,20,20,.4)'], 607);
  risco(g, 'rgba(40,26,20,.55)', 3, () => {
    for (let x = 40; x < W; x += 52) {
      g.moveTo(x, -10);
      g.lineTo(x, H + 10);
    }
    for (let i = 0, x = 40; x < W + 52; x += 52, i++)
      for (let y = 40 + ((i * 87) % 200); y < H; y += 200) {
        g.moveTo(x - 52, y);
        g.lineTo(x, y);
      }
  });
  espalhar(613, 150, 140, (x, y, t) => {
    if (t() < 0.3) return;
    const n = 1 + Math.floor(t() * 3);
    sombra(g, x + 14, y + 30, 46);
    for (let i = 0; i < n; i++) {
      const cx = x + (i - (n - 1) / 2) * 26 + (t() - 0.5) * 20, cy = y - i * 14, w = 40 + t() * 24;
      caixa(g, cx, cy, w, w * 0.75, ['#A9875E', '#96764E', '#B39468'][Math.floor(t() * 3)], 3);
      risco(g, 'rgba(60,40,25,.6)', 5, () => {
        g.moveTo(cx, cy - w * 0.37);
        g.lineTo(cx, cy + w * 0.37);
      });
    }
  });
  for (const [x, y, lado] of [[0, 90, 1], [400, 370, -1], [0, 640, 1], [400, 900, -1]])
    volta(g, y, (yy) => risco(g, 'rgba(235,230,225,.55)', 1.8, () => {
      for (let i = 0; i <= 5; i++) {
        const a = -Math.PI / 2 + (i / 5) * Math.PI;
        g.moveTo(x, yy);
        g.lineTo(x + Math.cos(a) * 100 * lado, yy + Math.sin(a) * 100);
      }
      for (const r of [30, 55, 80]) {
        g.moveTo(x, yy - r);
        g.quadraticCurveTo(x + r * 1.25 * lado, yy, x, yy + r);
      }
    }));
}

/** 5-5: um mar de cartas fechadas com lacre. */
function fechadas(g: G) {
  base(g, '#3C2E50', ['rgba(140,90,160,.28)', 'rgba(10,4,18,.45)'], 617);
  espalhar(619, 96, 78, (x, y, t) => {
    if (t() < 0.25) return;
    sombra(g, x + 6, y + 18, 26);
    envelope(g, x, y, 48 + t() * 30, (t() - 0.5) * 1.6, ['#5A4A70', '#6E5A80', '#4E3E66'][Math.floor(t() * 3)], '#B99A52');
  });
  for (const [x, y, giro] of [[115, 220, -0.15], [285, 720, 0.2]])
    volta(g, y, (yy) => {
      sombra(g, x + 16, yy + 66, 90);
      envelope(g, x, yy, 170, giro, '#2C2440', '#C9A85A');
    });
}

/** 5-6: o mapa da entrega: rotas tracejadas, caixas de correio e folhas de calendário. */
function rotas(g: G) {
  base(g, '#6E98A4', ['rgba(200,235,230,.35)', 'rgba(30,60,90,.35)'], 631);
  risco(g, 'rgba(225,240,240,.28)', 1.5, () => {
    for (let x = 50; x < W; x += 100) {
      g.moveTo(x, 0);
      g.lineTo(x, H);
    }
    for (let y = 50; y < H; y += 100) {
      g.moveTo(0, y);
      g.lineTo(W, y);
    }
  });
  for (const [meio, voltas, fase] of [[130, 2, 1], [270, 1, 4]])
    risco(g, '#8A4E42', 6, () => {
      for (let y = 0; y <= H; y += 8) g.lineTo(meio + Math.sin((y / H) * VOLTA * voltas + fase) * 100, y);
    }, [16, 14]);
  espalhar(641, 168, 180, (x, y, t) => {
    const v = t();
    if (v < 0.22) return;
    if (v < 0.55) {
      sombra(g, x + 8, y + 24, 30);
      caixa(g, x, y, 52, 58, '#EDE6D4', 4);
      caixa(g, x, y - 21, 52, 16, '#A9604E', 4);
      for (let i = 0; i < 9; i++) disco(g, x - 15 + (i % 3) * 15, y - 4 + Math.floor(i / 3) * 12, 3.5, i === 5 ? '#A9604E' : '#9AA0B4', false);
    } else if (v < 0.78) {
      sombra(g, x + 10, y + 34, 22);
      caixa(g, x, y + 20, 8, 34, '#6E5240', 2);
      forma(g, '#A9604E', () => g.roundRect(x - 24, y - 18, 48, 30, [15, 15, 4, 4]), 26, x, y - 4);
      caixa(g, x, y - 2, 26, 5, '#3A2C30', 2);
    } else {
      risco(g, 'rgba(60,45,80,.6)', 3, () => {
        g.arc(x, y, 30, 0, VOLTA);
        g.moveTo(x + 22, y);
        g.arc(x, y, 22, 0, VOLTA);
        for (let i = -1; i <= 1; i++) {
          g.moveTo(x + 24, y + i * 10);
          g.quadraticCurveTo(x + 44, y + i * 10 - 8, x + 66, y + i * 10);
        }
      });
    }
  });
}

/** 5-7: onde o céu acaba: o papel em branco, desenhos pela metade e o que já foi apagado. */
function apagado(g: G) {
  base(g, '#D9D5DC', ['rgba(255,253,248,.7)', 'rgba(130,110,160,.18)'], 643);
  risco(g, 'rgba(110,120,170,.2)', 1.5, () => {
    for (let x = 40; x < W; x += 40) {
      g.moveTo(x, 0);
      g.lineTo(x, H);
    }
    for (let y = 20; y < H; y += 40) {
      g.moveTo(0, y);
      g.lineTo(W, y);
    }
  });
  espalhar(647, 156, 150, (x, y, t) => {
    const v = t();
    g.save();
    g.globalAlpha = 0.6;
    risco(g, '#5C5478', 2.5, () => {
      if (v < 0.25) {
        g.moveTo(x - 34, y + 12);
        for (const [cx, cy, px, py] of [[-44, -14, -14, -10], [0, -38, 18, -12], [46, -14, 34, 12]]) g.quadraticCurveTo(x + cx, y + cy, x + px, y + py);
        g.lineTo(x - 6, y + 12);
      } else if (v < 0.45) {
        g.moveTo(x - 24, y + 24);
        g.lineTo(x - 24, y - 6);
        g.lineTo(x, y - 30);
        g.lineTo(x + 24, y - 6);
        g.lineTo(x + 24, y + 6);
        g.moveTo(x - 24, y + 24);
        g.lineTo(x + 4, y + 24);
      } else if (v < 0.6) {
        for (let i = 0; i <= 10; i++) {
          const a = -Math.PI / 2 + (i / 10) * VOLTA, r = i % 2 ? 13 : 31;
          if (i < 9) g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
      }
    }, [14, 5]);
    g.restore();
    if (v >= 0.6 && v < 0.85) {
      const r = 26 + t() * 20;
      fofura(g, '#F4F1EC', [[x, y, r], [x + r * 0.8, y - r * 0.2, r * 0.65], [x - r * 0.7, y + r * 0.3, r * 0.6]], '#A49CBC', 2);
      for (let i = 0; i < 4; i++) elipse(g, x + (t() - 0.5) * r * 3.4, y + r * 0.9 + t() * 16, 6, 3, '#B0929C');
    }
  });
  for (const [x, y] of [[345, 160], [60, 560]])
    volta(g, y, (yy) => {
      g.save();
      g.translate(x, yy);
      g.rotate(-0.4);
      caixa(g, 0, -14, 78, 30, '#B7969E', 12);
      caixa(g, 0, 14, 78, 28, '#8E9CBC', 6);
      caixa(g, 0, 1, 82, 10, '#E8E2D2', 2);
      g.restore();
    });
}

export const chaosDoCeu = {
  aurora1: cores, aurora2: norte, aurora3: canta, aurora4: rodopio, aurora5: arcos,
  feira1: entrada, feira2: acucar, feira3: misterios, feira4: lonas, feira5: rodas, feira6: picadeiro,
  lua1: quintais, lua2: telefones, lua3: estrelas, lua4: crateras, lua5: praca,
  fim1: horas, fim2: lascas, fim3: redes, fim4: esquecidos, fim5: fechadas, fim6: rotas, fim7: apagado,
};
