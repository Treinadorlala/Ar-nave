/**
 * O que passa lá embaixo em cada fase. Cada mundo é um quadro que se repete de cima para baixo:
 * tudo é desenhado "dando a volta", e as cores ficam mais apagadas que as dos aviões e dos tiros.
 */
import type * as Phaser from 'phaser';
import { LARGURA } from './config';
import { elipse, fofura, forma, sorteio, textura, traco } from './arte';

type G = CanvasRenderingContext2D;
type Acaso = () => number;

export const ALTURA_DO_CHAO = 1000;
const H = ALTURA_DO_CHAO;
const W = LARGURA;
const VOLTA = Math.PI * 2;

export type Mundo =
  | 'floresta' | 'mar' | 'montanhas' | 'trigal' | 'penhascos' | 'deserto'
  | 'outono' | 'cidade' | 'neve' | 'vulcao' | 'telhados'
  | 'aboboral' | 'porto' | 'retalhos'
  | 'festival' | 'bambuzal' | 'carpas' | 'arraial' | 'fogueiras'
  | 'sotao' | 'pantano' | 'biblioteca' | 'cristais' | 'engrenagens' | 'abismo' | 'vortice'
  // capítulo 2
  | 'marnuvens' | 'arcoiris' | 'granizal' | 'aerodromo'
  | `aurora${1 | 2 | 3 | 4 | 5}` | `feira${1 | 2 | 3 | 4 | 5 | 6}` | `lua${1 | 2 | 3 | 4 | 5}` | `fim${1 | 2 | 3 | 4 | 5 | 6 | 7}`;

/** Desenha três vezes, para o que passa da borda de baixo continuar em cima. */
function volta(g: G, y: number, desenhar: (y: number) => void) {
  for (const d of [-H, 0, H]) desenhar(y + d);
}

/** Sorteio "aquecido": com semente pequena, os primeiros números sairiam quase zero. */
function dado(semente: number): Acaso {
  const a = sorteio(((semente * 48271) % 2147483646) + 1);
  a();
  a();
  return a;
}

/**
 * Espalha enfeites numa grade sorteada, de cima para baixo para um cobrir o outro.
 * Linhas que se repetem (as que passam da borda) recebem o mesmo sorteio, para não haver emenda.
 */
function espalhar(semente: number, passoX: number, passoY: number, fazer: (x: number, y: number, t: Acaso) => void) {
  const linhas = Math.round(H / passoY);
  for (let l = -2; l < linhas + 2; l++) {
    const linha = ((l % linhas) + linhas) % linhas;
    const s = dado(semente + linha * 977);
    let coluna = 0;
    for (let x = passoX * (linha % 2 ? 0.2 : 0.7); x < W + passoX / 2; x += passoX, coluna++)
      fazer(x + (s() - 0.5) * passoX * 0.6, l * (H / linhas) + (s() - 0.5) * passoY * 0.6, dado(semente * 31 + linha * 977 + coluna * 89));
  }
}

function base(g: G, cor: string, manchas: string[], semente: number) {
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
function faixa(g: G, meio: number, balanco: number, voltas: number, camadas: [number, string][], fase = 0) {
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

const sombra = (g: G, x: number, y: number, rx: number, ry = rx * 0.45) => elipse(g, x, y, rx, ry, 'rgba(20,14,30,.28)', false);

function copa(g: G, x: number, y: number, r: number, cor: string) {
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

function pinheiro(g: G, x: number, y: number, e: number, cor: string, neve = false) {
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

function pico(g: G, x: number, y: number, w: number, h: number, cor: string, topo: string | null) {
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

function casinha(g: G, x: number, y: number, e: number, parede: string, telhado: string) {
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

function lago(g: G, x: number, y: number, rx: number, ry: number, agua: string, margem: string) {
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
function tufo(g: G, x: number, y: number, r: number, cor: string, sombraDe = 'rgba(70,80,130,.32)') {
  elipse(g, x + r * 0.3, y + r * 0.75, r * 1.3, r * 0.5, sombraDe, false);
  // contorno claro: a nuvem é chão, não pode parecer inimigo nem tiro
  fofura(g, cor, [[x - r * 0.75, y + r * 0.15, r * 0.6], [x, y - r * 0.2, r * 0.82], [x + r * 0.78, y + r * 0.12, r * 0.62], [x, y + r * 0.25, r * 0.7]], '#9FB0D2', 2);
  elipse(g, x - r * 0.2, y - r * 0.55, r * 0.42, r * 0.18, 'rgba(255,255,255,.65)', false);
}

/** Ilha de nuvem (ou de gelo) com um enfeite em cima: a base dos mundos das áreas 2 a 5. */
function ilhotas(semente: number, g: G, passoX: number, passoY: number, chance: number, cores: string[], contornoSombra: string, enfeite?: (x: number, y: number, t: Acaso) => void) {
  espalhar(semente, passoX, passoY, (x, y, t) => {
    if (t() < chance) return;
    tufo(g, x, y, 24 + t() * 20, cores[Math.floor(t() * cores.length)], contornoSombra);
    enfeite?.(x, y, t);
  });
}

/** Área 2, Estrada da Aurora: nuvens de neve, gelo e o brilho das luzes lá embaixo. */
function aurora(g: G, n: number) {
  base(g, ['#6E94BC', '#5E84B4', '#7A9AC4', '#54749E', '#8AA8CC'][n - 1], ['rgba(122,224,184,.3)', 'rgba(240,138,176,.22)', 'rgba(240,248,255,.35)'], 241 + n);
  // o caminho de luz que dá nome à estrada
  faixa(g, 200, 90, 1 + (n % 2), [[46, 'rgba(122,224,184,.22)'], [20, 'rgba(159,216,255,.3)']], n);
  ilhotas(251 + n * 7, g, 104, 96, 0.34, ['#EAF4FC', '#DCEAF8', '#F4F8FF'], 'rgba(40,70,120,.34)', (x, y, t) => {
    const v = t();
    if (v < 0.16) pinheiro(g, x, y, 0.8, '#3F6A72', true);
    else if (v < 0.26 + n * 0.02) forma(g, '#AFD4EA', () => {
      g.moveTo(x - 20, y + 4);
      g.lineTo(x - 7, y - 30);
      g.lineTo(x + 3, y - 12);
      g.lineTo(x + 11, y - 24);
      g.lineTo(x + 22, y + 4);
      g.closePath();
    }, 24, x, y - 10);
    else if (v > 0.93) casinha(g, x, y, 0.7, '#D8E4F0', '#5E7AB0');
  });
}

/** Área 3, Feira dos Cometas: barracas, carrosséis e cordões de lâmpadas na noite. */
function feira(g: G, n: number) {
  base(g, ['#4A3A72', '#5A3A6E', '#40346A', '#6A3E6E', '#382C60', '#523262'][n - 1], ['rgba(240,150,120,.22)', 'rgba(20,10,50,.35)', 'rgba(150,110,210,.25)'], 263 + n);
  faixa(g, 200, 120, 1, [[30, 'rgba(233,192,110,.18)'], [10, 'rgba(255,224,150,.3)']], n * 1.7);
  ilhotas(271 + n * 11, g, 112, 108, 0.3, ['#8F7AB8', '#A489BE', '#7E6AA8'], 'rgba(10,5,30,.45)', (x, y, t) => {
    const v = t();
    if (v < 0.3) {
      const cor = ['#B8433A', '#3F7A74', '#B85A8A'][Math.floor(t() * 3)];
      forma(g, '#E9DCC0', () => g.rect(x - 17, y - 18, 34, 18), 22, x, y - 8);
      forma(g, cor, () => {
        g.moveTo(x - 24, y - 18);
        g.lineTo(x, y - 44);
        g.lineTo(x + 24, y - 18);
        g.closePath();
      }, 24, x, y - 26);
    } else if (v < 0.4 + n * 0.015) {
      // carrossel visto de cima
      for (let i = 0; i < 8; i++)
        forma(g, i % 2 ? '#C9645A' : '#E9DCC0', () => {
          g.moveTo(x, y - 8);
          g.arc(x, y - 8, 25, (i * VOLTA) / 8, ((i + 1) * VOLTA) / 8);
          g.closePath();
        }, 25, x, y - 8);
      elipse(g, x, y - 8, 6, 6, '#E9C36A');
    } else {
      for (let i = -2; i <= 2; i++) elipse(g, x + i * 15, y - 14 + Math.abs(i) * 3, 3.5, 4, ['#E9C36A', '#D98AB0', '#8ACAB8'][(i + 2) % 3], false);
    }
  });
}

/** Área 4, Cidade da Lua: o chão claro e esburacado, com casas redondas e antenas. */
function lua(g: G, n: number) {
  base(g, ['#8A86A4', '#7E7A9C', '#928CAC', '#6E6A8E', '#847E9E'][n - 1], ['rgba(230,225,250,.3)', 'rgba(50,45,90,.3)', 'rgba(180,170,210,.3)'], 281 + n);
  espalhar(283 + n * 5, 96, 92, (x, y, t) => {
    if (t() < 0.3) return;
    const r = 10 + t() * 22;
    elipse(g, x, y, r, r * 0.62, '#77738F');
    elipse(g, x + 2, y + r * 0.12, r * 0.7, r * 0.38, '#63607C', false);
  });
  faixa(g, 120 + n * 34, 70, 1, [[26, '#6A6684'], [16, '#9A94B4']], n);
  espalhar(293 + n * 13, 150, 160, (x, y, t) => {
    const v = t();
    if (v < 0.35) return;
    sombra(g, x + 8, y + 2, 26);
    forma(g, ['#B8B2CE', '#9AAAC4', '#BCA0BC'][Math.floor(t() * 3)], () => g.ellipse(x, y, 24, 22, 0, Math.PI, VOLTA), 24, x, y - 10);
    forma(g, '#E9C36A', () => g.ellipse(x, y - 8, 6, 6, 0, 0, VOLTA), 6, x, y - 8);
    if (v > 0.7) {
      traco(g, 2.5, () => {
        g.moveTo(x + 18, y - 14);
        g.lineTo(x + 26, y - 40);
      });
      elipse(g, x + 27, y - 42, 5, 5, '#C9645A');
    }
  });
}

/** Área 5, O Fim do Céu: o mundo vai virando papel em branco, com restos de cartas. */
function fim(g: G, n: number) {
  base(g, ['#9A92B4', '#A8A0BE', '#B4ACC6', '#BEB8CE', '#C8C2D4', '#D0CCDA', '#D8D4E0'][n - 1], ['rgba(255,253,248,.5)', 'rgba(90,70,130,.22)', 'rgba(255,240,245,.3)'], 307 + n);
  ilhotas(311 + n * 17, g, 120, 112, 0.25 + n * 0.05, ['#F4F0F4', '#E9E4EE', '#FBF8F2'], 'rgba(60,45,100,.26)');
  espalhar(313 + n * 19, 130, 120, (x, y, t) => {
    const v = t();
    if (v < 0.4) return;
    g.save();
    g.translate(x, y);
    g.rotate(t() * VOLTA);
    if (v < 0.7) {
      forma(g, '#EDE6D6', () => {
        g.moveTo(-20, -14);
        g.lineTo(14, -18);
        g.lineTo(22, 10);
        g.lineTo(4, 7);
        g.lineTo(-16, 18);
        g.closePath();
      }, 24, 0, 0);
      g.strokeStyle = 'rgba(70,60,110,.4)';
      for (const d of [-6, 1]) traco(g, 1.4, () => {
        g.moveTo(-12, d);
        g.lineTo(12, d - 2);
      });
    } else if (v < 0.86) {
      forma(g, '#E4DAC2', () => g.rect(-15, -10, 30, 20), 18, 0, 0);
      traco(g, 1.6, () => {
        g.moveTo(-15, -10);
        g.lineTo(0, 2);
        g.lineTo(15, -10);
      });
    } else {
      // um risco de borracha, apagando o que estava ali
      for (let i = 0; i < 5; i++) elipse(g, -26 + i * 13, Math.sin(i) * 7, 15, 9, 'rgba(253,250,244,.85)', false);
    }
    g.restore();
  });
}

const repetidos = <K extends string>(nome: K, quantos: number, pintar: (g: G, n: number) => void) =>
  Object.fromEntries(Array.from({ length: quantos }, (_, i) => [`${nome}${i + 1}`, (g: G) => pintar(g, i + 1)]));

const pintores = {
  marnuvens(g) {
    base(g, '#8FB6D2', ['rgba(250,248,255,.6)', 'rgba(90,120,180,.35)'], 211);
    espalhar(223, 92, 78, (x, y, t) => {
      if (t() < 0.22) return;
      tufo(g, x, y, 22 + t() * 22, ['#F4F2FA', '#E6E4F4', '#FBF6EE'][Math.floor(t() * 3)]);
    });
    // uma ou outra casinha sobre a nuvem
    espalhar(227, 210, 330, (x, y, t) => {
      if (t() < 0.5) return;
      tufo(g, x, y, 34, '#FBF7F0');
      casinha(g, x, y, 0.8, '#E9DCC0', '#C9645A');
    });
  },

  arcoiris(g) {
    base(g, '#A9C4DC', ['rgba(255,240,250,.55)', 'rgba(130,120,190,.3)'], 229);
    ['#D98A86', '#E3B27C', '#E6D48C', '#A6CC9C', '#94BED6', '#B3A2D2'].forEach((cor, i) => faixa(g, 118 + i * 17, 58, 1, [[18, cor]]));
    espalhar(233, 100, 96, (x, y, t) => {
      const meio = 160 + Math.sin((y / H) * VOLTA) * 58;
      if (Math.abs(x - meio) < 70 && t() < 0.8) return;
      tufo(g, x, y, 20 + t() * 24, ['#FFF6F4', '#F4ECF8'][Math.floor(t() * 2)]);
    });
  },

  granizal(g) {
    base(g, '#6E88AC', ['rgba(210,235,250,.45)', 'rgba(30,45,90,.35)'], 239);
    espalhar(241, 96, 90, (x, y, t) => {
      const sorte = t();
      if (sorte < 0.3) return tufo(g, x, y, 24 + t() * 18, '#D8E4F2', 'rgba(30,40,80,.35)');
      if (sorte < 0.55) return pico(g, x, y + 22, 26 + t() * 18, 36 + t() * 26, '#8FAECB', '#F0F8FC');
      for (let i = 0; i < 4; i++) {
        const px = x + (t() - 0.5) * 60, py = y + (t() - 0.5) * 50;
        forma(g, '#CFE4F0', () => g.ellipse(px, py, 5, 5, 0, 0, VOLTA), 6, px, py);
      }
    });
  },

  aerodromo(g) {
    base(g, '#B89AB8', ['rgba(255,214,170,.55)', 'rgba(70,55,120,.35)'], 251);
    espalhar(257, 98, 86, (x, y, t) => {
      if (t() < 0.3) return;
      tufo(g, x, y, 22 + t() * 22, ['#FBE6D8', '#F2D6E2', '#FFF0E0'][Math.floor(t() * 3)]);
    });
    // cais de madeira presos nas nuvens, com um balãozinho amarrado
    espalhar(263, 190, 250, (x, y, t) => {
      const vira = t() < 0.5 ? -1 : 1;
      elipse(g, x + 8, y + 26, 46, 9, 'rgba(70,55,120,.3)', false);
      forma(g, '#A87452', () => g.rect(x - 40, y, 80, 16), 40, x, y + 8);
      traco(g, 1.5, () => {
        for (let k = -28; k < 40; k += 13) {
          g.moveTo(x + k, y);
          g.lineTo(x + k, y + 16);
        }
        g.moveTo(x + vira * 34, y);
        g.lineTo(x + vira * 48, y - 34);
      });
      forma(g, ['#C9645A', '#5E9CA8', '#D9A84E'][Math.floor(t() * 3)], () => g.ellipse(x + vira * 48, y - 48, 14, 17, 0, 0, VOLTA), 16, x + vira * 48, y - 48);
    });
  },


  festival(g) {
    base(g, '#3A2A4E', ['rgba(150,80,130,.35)', 'rgba(15,10,35,.45)'], 131);
    faixa(g, 200, 40, 1, [[64, '#2A1F38'], [52, '#8A6A62']]);
    espalhar(137, 96, 88, (x, y, t) => {
      if (Math.abs(x - 200 - Math.sin((y / H) * VOLTA) * 50) < 66) return;
      casinha(g, x, y, 0.9 + t() * 0.4, ['#D9C7A6', '#C9967A'][Math.floor(t() * 2)], ['#A9503F', '#3F6B72', '#6E4A7A'][Math.floor(t() * 3)]);
    });
    // fios de lanternas atravessando a rua
    for (let l = 0; l < 5; l++)
      volta(g, l * 200 + 70, (yy) => {
        traco(g, 2, () => {
          g.moveTo(90, yy);
          g.quadraticCurveTo(200, yy + 46, 310, yy);
        });
        for (let i = 1; i < 8; i++) {
          const k = i / 8;
          elipse(g, 90 + 220 * k, yy + 92 * k * (1 - k) + 8, 7, 9, ['#E9A63A', '#E06A4A', '#F2D06E'][(i + l) % 3]);
        }
      });
  },

  bambuzal(g) {
    base(g, '#56764A', ['rgba(140,170,90,.4)', 'rgba(25,55,40,.45)'], 139);
    faixa(g, 180, 80, 1, [[30, '#3F5A36'], [22, '#B9A877']], 3);
    espalhar(149, 62, 80, (x, y, t) => {
      if (Math.abs(x - 180 - Math.sin((y / H) * VOLTA + 3) * 80) < 40 || t() < 0.2) return;
      for (let i = 0; i < 3; i++) {
        const bx = x + i * 11 - 11;
        const alto = 34 + t() * 30;
        forma(g, ['#8FAF5A', '#6F9448', '#A9B862'][i], () => g.roundRect(bx - 4, y - alto, 8, alto, 3), alto / 2, bx, y - alto / 2);
        traco(g, 1.5, () => {
          g.moveTo(bx - 4, y - alto * 0.5);
          g.lineTo(bx + 4, y - alto * 0.5);
        });
        elipse(g, bx + 9, y - alto, 10, 3.5, '#7FA84E');
      }
    });
  },

  carpas(g) {
    base(g, '#3F7C80', ['rgba(130,200,190,.35)', 'rgba(20,50,75,.45)'], 151);
    espalhar(157, 130, 115, (x, y, t) => {
      const r = 14 + t() * 18;
      elipse(g, x, y, r, r * 0.8, '#5E9A58');
      traco(g, 2, () => {
        g.moveTo(x, y);
        g.lineTo(x + r, y - r * 0.2);
      });
      if (t() < 0.4) for (let i = 0; i < 5; i++) elipse(g, x + Math.cos(i * 1.26) * 7, y - 4 + Math.sin(i * 1.26) * 6, 6, 4, '#F2A8B8');
      if (t() < 0.45) {
        const px = x + 40, py = y + 34;
        elipse(g, px, py, 7, 15, t() < 0.5 ? '#E9833A' : '#EDE6D6');
        forma(g, '#E9833A', () => {
          g.moveTo(px, py + 13);
          g.lineTo(px - 9, py + 25);
          g.lineTo(px + 9, py + 25);
          g.closePath();
        }, 8, px, py + 20);
      }
    });
  },

  arraial(g) {
    base(g, '#7A5540', ['rgba(190,140,80,.35)', 'rgba(70,35,55,.4)'], 163);
    espalhar(167, 120, 125, (x, y, t) => {
      if (t() < 0.35) return copa(g, x, y, 18 + t() * 8, '#4F6B42');
      // barraca listrada
      const cor = ['#B8432F', '#3F8A84', '#D99A2B'][Math.floor(t() * 3)];
      forma(g, '#C9A46A', () => g.rect(x - 24, y, 48, 24), 28, x, y + 12);
      for (let i = 0; i < 6; i++)
        forma(g, i % 2 ? '#F2E3C2' : cor, () => {
          g.moveTo(x, y - 30);
          g.lineTo(x - 30 + i * 10, y + 2);
          g.lineTo(x - 20 + i * 10, y + 2);
          g.closePath();
        }, 24, x, y - 8);
    });
    for (let l = 0; l < 6; l++)
      volta(g, l * 166 + 40, (yy) => {
        traco(g, 1.5, () => {
          g.moveTo(0, yy);
          g.quadraticCurveTo(200, yy + 40, 400, yy);
        });
        for (let i = 1; i < 16; i++) {
          const k = i / 16;
          forma(g, ['#E06A4A', '#F2D06E', '#5E93A0'][i % 3], () => {
            const bx = 400 * k, by = yy + 80 * k * (1 - k);
            g.moveTo(bx - 6, by);
            g.lineTo(bx + 6, by);
            g.lineTo(bx, by + 14);
            g.closePath();
          }, 8, 400 * k, yy + 80 * k * (1 - k));
        }
      });
  },

  fogueiras(g) {
    base(g, '#241C3A', ['rgba(100,70,140,.35)', 'rgba(5,5,20,.5)'], 173);
    espalhar(179, 88, 90, (x, y, t) => {
      if (t() < 0.6) return copa(g, x, y, 14 + t() * 10, ['#2F4A3E', '#384A55'][Math.floor(t() * 2)]);
      if (t() < 0.6) return casinha(g, x, y, 0.9, '#5A4A6A', '#3A2E4E');
      elipse(g, x, y, 26, 14, 'rgba(240,160,60,.28)', false);
      for (const [cor, e] of [['#C9452F', 1], ['#E9A63A', 0.65], ['#FFE39A', 0.35]] as const)
        forma(g, cor, () => {
          g.moveTo(x, y - 24 * e);
          g.quadraticCurveTo(x + 15 * e, y, x, y + 6 * e);
          g.quadraticCurveTo(x - 15 * e, y, x, y - 24 * e);
        }, 16 * e, x, y - 6);
    });
  },

  sotao(g) {
    base(g, '#6E5244', ['rgba(150,110,80,.35)', 'rgba(35,20,35,.45)'], 181);
    traco(g, 2, () => {
      for (let x = 40; x < W; x += 40) {
        g.moveTo(x, 0);
        g.lineTo(x, H);
      }
    });
    espalhar(191, 118, 104, (x, y, t) => {
      const w = 34 + t() * 30;
      const h = 26 + t() * 26;
      forma(g, ['#A9845A', '#8A5C46', '#5E7A72', '#8A6A8A'][Math.floor(t() * 4)], () => g.roundRect(x - w / 2, y - h / 2, w, h, 5), w, x, y);
      traco(g, 3, () => {
        g.moveTo(x, y - h / 2);
        g.lineTo(x, y + h / 2);
      });
      if (t() < 0.5) forma(g, '#E9DCC0', () => g.rect(x - 9, y + h / 2 + 4, 24, 15), 14, x + 3, y + h / 2 + 11);
    });
  },

  pantano(g) {
    base(g, '#3E5A44', ['rgba(130,160,80,.3)', 'rgba(20,30,45,.5)'], 193);
    for (const [x, y, rx] of [[120, 160, 90], [290, 470, 100], [130, 790, 84]]) volta(g, y, (yy) => lago(g, x, yy, rx, rx * 0.62, '#4A6E62', '#5E6B3E'));
    espalhar(197, 92, 84, (x, y, t) => {
      if (t() < 0.45) return copa(g, x, y, 10 + t() * 12, '#59733F');
      for (let i = 0; i < 4; i++) {
        const bx = x + i * 7 - 10;
        traco(g, 2.5, () => {
          g.moveTo(bx, y + 12);
          g.lineTo(bx + (i - 1.5) * 3, y - 14);
        });
        elipse(g, bx + (i - 1.5) * 3, y - 18, 3, 7, '#8A5C46');
      }
    });
  },

  biblioteca(g) {
    base(g, '#4A3548', ['rgba(130,90,110,.3)', 'rgba(15,8,25,.45)'], 199);
    for (let l = 0; l < 8; l++) {
      const t = dado(211 + l);
      const y = l * 125 + 90;
      const vao = 80 + t() * 240;
      const cores = Array.from({ length: 30 }, () => ['#A9503F', '#3F6B72', '#C99A3D', '#6E628A', '#D9C7A6'][Math.floor(t() * 5)]);
      const altos = Array.from({ length: 30 }, () => 26 + t() * 30);
      volta(g, y, (yy) => {
        forma(g, '#7A5138', () => g.rect(-10, yy, 420, 14), 200, 200, yy + 7);
        for (let i = 0; i < 27; i++) {
          const x = i * 15 + 2;
          if (Math.abs(x - vao) < 36) continue;
          forma(g, cores[i], () => g.rect(x, yy - altos[i], 12, altos[i]), altos[i] / 2, x + 6, yy - altos[i] / 2);
        }
      });
    }
  },

  cristais(g) {
    base(g, '#7C92B4', ['rgba(225,240,255,.5)', 'rgba(60,60,120,.4)'], 223);
    faixa(g, 160, 90, 1, [[40, '#C3D8EA'], [28, '#6E93B8']], 1);
    espalhar(227, 104, 100, (x, y, t) => {
      if (Math.abs(x - 160 - Math.sin((y / H) * VOLTA + 1) * 90) < 52) return;
      const e = 0.8 + t() * 0.7;
      for (const [dx, h, cor] of [[-11, 26, '#A9D8E8'], [11, 20, '#B8B0E0'], [0, 38, '#D8F0F8']] as const)
        forma(g, cor, () => {
          g.moveTo(x + dx * e, y + 10);
          g.lineTo(x + (dx - 7) * e, y - h * e * 0.6);
          g.lineTo(x + dx * e, y - h * e);
          g.lineTo(x + (dx + 7) * e, y - h * e * 0.6);
          g.closePath();
        }, h * e * 0.6, x + dx * e, y - h * e * 0.5);
    });
  },

  engrenagens(g) {
    base(g, '#5A5660', ['rgba(150,120,90,.3)', 'rgba(20,20,35,.45)'], 229);
    espalhar(233, 132, 124, (x, y, t) => {
      const r = 22 + t() * 26;
      const cor = ['#8C8478', '#A87F52', '#6E7A84'][Math.floor(t() * 3)];
      const dentes = 8 + Math.floor(t() * 5);
      for (let i = 0; i < dentes; i++) {
        const a = (i / dentes) * VOLTA;
        elipse(g, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.19, r * 0.19, cor);
      }
      forma(g, cor, () => g.ellipse(x, y, r, r, 0, 0, VOLTA), r, x, y);
      elipse(g, x, y, r * 0.35, r * 0.35, '#3A3844');
    });
  },

  abismo(g) {
    base(g, '#2C2444', ['rgba(120,80,160,.35)', 'rgba(0,0,12,.55)'], 239);
    espalhar(241, 140, 150, (x, y, t) => {
      const w = 26 + t() * 26;
      forma(g, '#56486E', () => {
        g.moveTo(x - w, y);
        g.quadraticCurveTo(x, y - w * 0.45, x + w, y);
        g.lineTo(x + w * 0.2, y + w * 1.2);
        g.closePath();
      }, w, x, y);
      elipse(g, x, y - w * 0.12, w * 0.9, w * 0.26, '#6E5E86');
      if (t() < 0.5) forma(g, '#3A2E52', () => g.rect(x - 7, y - w - 14, 14, w + 8), w / 2, x, y - w / 2);
      if (t() < 0.6) elipse(g, x, y - w - 6, 3.5, 4.5, '#E9C36A');
    });
  },

  vortice(g) {
    base(g, '#2A1E36', ['rgba(170,70,120,.3)', 'rgba(20,60,80,.4)'], 251);
    for (let l = 0; l < 3; l++)
      volta(g, l * 333 + 160, (yy) => {
        const x = [120, 290, 190][l];
        g.save();
        for (let braco = 0; braco < 3; braco++) {
          g.strokeStyle = ['rgba(200,120,170,.45)', 'rgba(120,150,220,.4)', 'rgba(230,200,150,.35)'][braco];
          traco(g, 9, () => {
            for (let i = 0; i <= 36; i++) {
              const a = i * 0.17 + braco * 2.09;
              const r = 8 + i * 4;
              if (!i) g.moveTo(x + Math.cos(a) * r, yy + Math.sin(a) * r * 0.75);
              else g.lineTo(x + Math.cos(a) * r, yy + Math.sin(a) * r * 0.75);
            }
          });
        }
        g.restore();
      });
    espalhar(257, 120, 130, (x, y, t) => {
      g.save();
      g.translate(x, y);
      g.rotate(t() * VOLTA);
      forma(g, '#D9CFC0', () => g.rect(-10, -7, 20, 14), 12, 0, 0);
      traco(g, 1.5, () => {
        g.moveTo(-10, -7);
        g.lineTo(0, 2);
        g.lineTo(10, -7);
      });
      g.restore();
    });
  },

  aboboral(g) {
    base(g, '#6E5A3C', ['rgba(150,110,55,.4)', 'rgba(50,40,55,.45)'], 101);
    faixa(g, 200, 70, 1, [[30, '#4A3524'], [22, '#B99A6C']], 2);
    espalhar(103, 70, 62, (x, y, t) => {
      if (Math.abs(x - 200 - Math.sin((y / H) * VOLTA) * 70) < 40 || t() < 0.2) return;
      const e = 0.8 + t() * 0.6;
      if (t() < 0.2) return copa(g, x, y, 14 * e, '#5F6B3E');
      traco(g, 2.5, () => {
        g.moveTo(x - 18 * e, y + 10 * e);
        g.quadraticCurveTo(x - 6, y + 20, x + 4, y + 9 * e);
      });
      for (const dx of [-7, 7, 0]) forma(g, '#B8692F', () => g.ellipse(x + dx * e, y, 7 * e, 9 * e, 0, 0, VOLTA), 9 * e, x + dx * e, y);
      forma(g, '#4F6B42', () => g.rect(x - 2, y - 13 * e, 4, 6 * e), 5, x, y - 11);
    });
    for (const [x, y] of [[330, 260], [74, 760]]) volta(g, y, (yy) => casinha(g, x, yy, 1.1, '#8A5C46', '#4A3450'));
  },

  porto(g) {
    base(g, '#35607A', ['rgba(100,160,180,.35)', 'rgba(20,35,75,.5)'], 107);
    g.strokeStyle = 'rgba(220,240,245,.45)';
    espalhar(109, 80, 66, (x, y) => traco(g, 2.5, () => {
      g.moveTo(x - 12, y);
      g.quadraticCurveTo(x - 6, y - 6, x, y);
      g.quadraticCurveTo(x + 6, y - 6, x + 12, y);
    }));
    g.strokeStyle = '#2B1D17';
    for (let l = 0; l < 4; l++) {
      const y = 90 + l * 250;
      const dir = l % 2;
      const t = dado(113 + l);
      volta(g, y, (yy) => {
        const x = dir ? W - 190 : -10;
        forma(g, '#9A7048', () => g.rect(x, yy, 200, 46), 120, x + 100, yy + 23);
        traco(g, 2, () => {
          for (let i = 22; i < 200; i += 22) {
            g.moveTo(x + i, yy);
            g.lineTo(x + i, yy + 46);
          }
        });
        for (let i = 0; i < 4; i++) {
          const cx = x + 24 + i * 44;
          forma(g, ['#C9A46A', '#A9503F', '#3F8A84', '#D9C7A6'][(i + l) % 4], () => g.roundRect(cx, yy + 8 + (i % 2) * 8, 26, 24, 4), 20, cx + 13, yy + 20);
        }
        const bx = dir ? 70 + t() * 60 : 280 + t() * 40;
        forma(g, '#8A4A38', () => {
          g.moveTo(bx - 34, yy + 118);
          g.lineTo(bx + 34, yy + 118);
          g.lineTo(bx + 20, yy + 140);
          g.lineTo(bx - 20, yy + 140);
          g.closePath();
        }, 36, bx, yy + 128);
        forma(g, '#EFE2C4', () => g.rect(bx - 12, yy + 100, 24, 18), 16, bx, yy + 108);
      });
    }
  },

  retalhos(g) {
    base(g, '#6D5468', ['rgba(150,110,140,.3)', 'rgba(35,20,55,.35)'], 127);
    const panos = ['#8E5560', '#4F6F7A', '#9A7A4C', '#5E7452', '#6E628A'];
    const lado = 100;
    for (let l = 0; l < H / lado; l++)
      for (let c = 0; c < W / lado; c++) {
        const t = dado(131 + l * 7 + c);
        const x = c * lado, y = l * lado;
        g.fillStyle = panos[Math.floor(t() * panos.length)];
        g.fillRect(x + 4, y + 4, lado - 8, lado - 8);
        g.save();
        g.setLineDash([7, 7]);
        g.strokeStyle = 'rgba(250,240,215,.55)';
        g.strokeRect(x + 10, y + 10, lado - 20, lado - 20);
        g.restore();
        if (t() < 0.3) {
          forma(g, '#D9C7A6', () => g.ellipse(x + 50, y + 50, 14, 14, 0, 0, VOLTA), 14, x + 50, y + 50);
          for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) elipse(g, x + 50 + dx, y + 50 + dy, 2, 2, '#4A2E22', false);
        }
      }
  },

  floresta(g) {
    base(g, '#4F7352', ['rgba(130,160,80,.35)', 'rgba(30,70,60,.45)'], 3);
    faixa(g, 250, 80, 1, [[40, '#2B3A2E'], [34, '#C9B27E'], [24, '#4F8E9A'], [8, '#7FB4BA']]);
    for (const [x, y] of [[90, 260], [330, 760]])
      volta(g, y, (yy) => {
        elipse(g, x, yy, 58, 36, '#8E9C55');
        casinha(g, x, yy + 6, 1.1, '#C9A46A', '#8A4A38');
      });
    espalhar(5, 62, 54, (x, y, t) => {
      const rio = 250 + Math.sin((y / H) * VOLTA) * 80 + Math.sin((y / H) * VOLTA * 3) * 20;
      const clareira = [[90, 260], [330, 760]].some(([cx, cy]) => Math.hypot(x - cx, ((((y - cy) % H) + H * 1.5) % H) - H / 2) < 80);
      if (Math.abs(x - rio) < 42 || clareira || t() < 0.12) return;
      if (t() < 0.3) pinheiro(g, x, y, 0.9 + t() * 0.4, '#355E4A');
      else copa(g, x, y, 17 + t() * 9, ['#5C8A52', '#487A50', '#6F9150'][Math.floor(t() * 3)]);
    });
  },

  mar(g) {
    base(g, '#3F7488', ['rgba(110,180,185,.35)', 'rgba(20,50,85,.45)'], 7);
    g.strokeStyle = 'rgba(220,245,240,.5)';
    espalhar(11, 76, 62, (x, y) => traco(g, 2.5, () => {
      g.moveTo(x - 14, y);
      g.quadraticCurveTo(x - 7, y - 7, x, y);
      g.quadraticCurveTo(x + 7, y - 7, x + 14, y);
    }));
    g.strokeStyle = '#2B1D17';
    for (const [x, y, r] of [[84, 150, 46], [312, 470, 62], [110, 790, 38]])
      volta(g, y, (yy) => {
        elipse(g, x, yy + 8, r * 1.35, r * 0.8, 'rgba(170,225,215,.45)', false);
        forma(g, '#D9C28E', () => g.ellipse(x, yy, r, r * 0.6, 0, 0, VOLTA), r, x, yy);
        forma(g, '#7E9355', () => g.ellipse(x - 4, yy - 6, r * 0.66, r * 0.34, 0, 0, VOLTA), r * 0.7, x - 4, yy - 6);
        copa(g, x - r * 0.3, yy - 12, 12, '#4F7A50');
        copa(g, x + r * 0.2, yy - 8, 9, '#5C8A52');
      });
    for (const [x, y, lado] of [[268, 180, 1], [80, 430, -1], [300, 850, 1]])
      volta(g, y, (yy) => {
        elipse(g, x - lado * 4, yy + 22, 26, 6, 'rgba(230,250,245,.5)', false);
        forma(g, '#8A5A3E', () => {
          g.moveTo(x - 26, yy + 6);
          g.lineTo(x + 26, yy + 6);
          g.lineTo(x + 16, yy + 19);
          g.lineTo(x - 16, yy + 19);
          g.closePath();
        }, 26, x, yy + 12);
        traco(g, 3, () => {
          g.moveTo(x, yy + 6);
          g.lineTo(x, yy - 34);
        });
        forma(g, '#EFE6D2', () => {
          g.moveTo(x, yy - 32);
          g.quadraticCurveTo(x + lado * 30, yy - 10, x + lado * 22, yy);
          g.lineTo(x, yy);
          g.closePath();
        }, 26, x + lado * 10, yy - 12);
      });
    // baleia espiando
    volta(g, 640, (y) => {
      elipse(g, 130, y + 14, 52, 12, 'rgba(230,250,245,.5)', false);
      forma(g, '#4A5A78', () => g.ellipse(130, y, 40, 19, 0, Math.PI, VOLTA), 40, 130, y - 8);
      elipse(g, 112, y - 8, 3, 3, '#2B1D17', false);
      g.save();
      g.strokeStyle = 'rgba(235,250,250,.8)';
      traco(g, 3, () => {
        for (const d of [-12, 0, 12]) {
          g.moveTo(140, y - 20);
          g.quadraticCurveTo(140 + d, y - 48, 140 + d * 1.8, y - 30);
        }
      });
      g.restore();
    });
  },

  montanhas(g) {
    base(g, '#7A7F5C', ['rgba(150,120,90,.4)', 'rgba(60,85,75,.45)'], 13);
    faixa(g, 200, 70, 1, [[30, '#4A4A3C'], [22, '#5E93A0'], [6, '#8FC0C4']], 2);
    espalhar(17, 140, 118, (x, y, t) => {
      const rio = 200 + Math.sin((y / H) * VOLTA + 2) * 70;
      if (Math.abs(x - rio) < 76) {
        for (let i = 0; i < 3; i++) pinheiro(g, x + (i - 1) * 24 + (x < rio ? -30 : 30), y + (i % 2) * 14, 0.8, '#466650');
        return;
      }
      pico(g, x, y + 30, 52 + t() * 26, 64 + t() * 42, ['#8A7868', '#7D7170', '#918064'][Math.floor(t() * 3)], '#EDF0EC');
      pinheiro(g, x - 46, y + 46, 0.8, '#466650');
      pinheiro(g, x + 50, y + 50, 0.7, '#466650');
    });
  },

  trigal(g) {
    base(g, '#B59A55', ['rgba(240,205,110,.4)', 'rgba(120,90,45,.35)'], 19);
    const cores = ['#C9A248', '#A98F45', '#D7B45A', '#8E9A52', '#B57C45'];
    // retalhos de plantação, em linhas que fecham na altura do quadro
    for (let l = -1; l <= 8; l++) {
      const t = dado(31 + (((l % 8) + 8) % 8));
      let x = -30 + t() * 40;
      while (x < W) {
        const w = 90 + t() * 90;
        const y = l * 125;
        const cor = cores[Math.floor(t() * cores.length)];
        const deitado = t() < 0.5;
        forma(g, cor, () => g.roundRect(x, y + 6, w - 10, 113, 14), w, x + w / 2, y + 62);
        g.save();
        g.beginPath();
        g.roundRect(x, y + 6, w - 10, 113, 14);
        g.clip();
        g.strokeStyle = 'rgba(70,45,20,.3)';
        traco(g, 3, () => {
          for (let i = 8; i < (deitado ? 118 : w); i += 12) {
            if (deitado) {
              g.moveTo(x, y + i);
              g.lineTo(x + w, y + i);
            } else {
              g.moveTo(x + i, y);
              g.lineTo(x + i, y + 125);
            }
          }
        });
        g.restore();
        x += w;
      }
    }
    faixa(g, 190, 60, 2, [[26, '#5A4128'], [20, '#D9C095']]);
    for (const [x, y] of [[70, 210], [320, 580], [110, 870]])
      volta(g, y, (yy) => casinha(g, x, yy, 1.5, '#A9503F', '#6E3A30'));
    espalhar(23, 190, 170, (x, y) => {
      sombra(g, x + 8, y + 12, 17);
      forma(g, '#E3B34F', () => g.roundRect(x - 13, y - 10, 26, 21, 9), 18, x, y);
    });
  },

  penhascos(g) {
    base(g, '#3F6C7E', ['rgba(120,180,190,.35)', 'rgba(15,40,70,.5)'], 29);
    const borda = (lado: number, y: number) => {
      const f = (y / H) * VOLTA;
      return (lado < 0 ? 112 : W - 112) + lado * -1 * (Math.sin(f * 2 + lado) * 34 + Math.sin(f * 7) * 14 + Math.sin(f * 13 + lado) * 6);
    };
    for (const lado of [-1, 1]) {
      const fora = lado < 0 ? -20 : W + 20;
      // paredão em degraus e, por cima, o planalto
      for (const [recuo, cor] of [[30, '#6E4A3E'], [18, '#8A5C46'], [7, '#A9734F'], [-6, '#B9945E']] as const) {
        g.beginPath();
        g.moveTo(fora, -20);
        for (let y = -20; y <= H + 20; y += 10) g.lineTo(borda(lado, y) - lado * recuo, y);
        g.lineTo(fora, H + 20);
        g.closePath();
        g.fillStyle = cor;
        g.fill();
        g.stroke();
      }
      for (let i = 0; i < 26; i++) {
        const y = (i + 0.5) * (H / 26);
        const x = borda(lado, y);
        traco(g, 2, () => {
          g.moveTo(x - lado * 20, y - 8);
          g.lineTo(x - lado * 26, y + 8);
        });
        const t = dado(i * 7 + lado + 9);
        const px = lado < 0 ? t() * Math.max(10, x - 40) : W - t() * Math.max(10, W - x - 40);
        volta(g, y, (yy) => (t() < 0.6 ? copa(g, px, yy, 9 + t() * 8, '#7C8250') : forma(g, '#A89078', () => g.ellipse(px, yy, 14, 9, 0, 0, VOLTA), 14, px, yy)));
      }
    }
    g.strokeStyle = 'rgba(230,250,245,.5)';
    for (let i = 0; i < 24; i++) {
      const y = i * (H / 24);
      const x = 160 + ((i * 53) % 80);
      traco(g, 2.5, () => {
        g.moveTo(x, y + 8);
        g.quadraticCurveTo(x + 8, y + 1, x + 16, y + 8);
      });
    }
  },

  deserto(g) {
    base(g, '#CBA468', ['rgba(245,215,150,.45)', 'rgba(160,95,60,.35)'], 37);
    espalhar(41, 180, 90, (x, y) => {
      forma(g, '#D8B474', () => {
        g.moveTo(x - 78, y + 16);
        g.quadraticCurveTo(x - 20, y - 34, x + 26, y - 10);
        g.quadraticCurveTo(x + 58, y + 6, x + 82, y + 16);
        g.quadraticCurveTo(x, y + 2, x - 78, y + 16);
      }, 70, x, y - 10);
    });
    espalhar(43, 150, 125, (x, y, t) => {
      if (t() < 0.55) {
        sombra(g, x + 14, y + 2, 18);
        g.save();
        for (const [l, c] of [[13, '#2B1D17'], [8, '#5E8A58']] as const) {
          g.strokeStyle = c;
          traco(g, l, () => {
            g.moveTo(x, y);
            g.lineTo(x, y - 34);
            g.moveTo(x, y - 14);
            g.quadraticCurveTo(x - 15, y - 14, x - 15, y - 27);
            g.moveTo(x, y - 20);
            g.quadraticCurveTo(x + 14, y - 20, x + 14, y - 32);
          });
        }
        g.restore();
      } else pico(g, x, y, 34, 30 + t() * 20, '#A96E4C', null);
    });
    volta(g, 540, (y) => {
      lago(g, 290, y, 46, 24, '#5E93A0', '#8E9C55');
      copa(g, 244, y - 14, 14, '#4F7A50');
      copa(g, 338, y - 8, 11, '#5C8A52');
    });
  },

  outono(g) {
    base(g, '#9A7A45', ['rgba(210,150,70,.4)', 'rgba(110,60,45,.4)'], 47);
    faixa(g, 120, 50, 1, [[22, '#5A4128'], [16, '#CDB283']], 1);
    for (const [x, y, rx] of [[292, 240, 62], [262, 720, 78]]) volta(g, y, (yy) => lago(g, x, yy, rx, rx * 0.6, '#557F93', '#B9A06A'));
    espalhar(53, 74, 66, (x, y, t) => {
      const yy = ((y % H) + H) % H;
      const estrada = 120 + Math.sin((y / H) * VOLTA + 1) * 50;
      const naAgua = Math.hypot((x - 292) / 1.4, yy - 240) < 62 || Math.hypot((x - 262) / 1.4, yy - 720) < 74;
      if (Math.abs(x - estrada) < 36 || naAgua || t() < 0.3) return;
      copa(g, x, y, 13 + t() * 11, ['#C9672F', '#D99A2B', '#A9503F', '#7E8B4E'][Math.floor(t() * 4)]);
    });
    for (const [x, y] of [[52, 420], [190, 930]]) volta(g, y, (yy) => casinha(g, x, yy, 1.1, '#E6D3AE', '#7A3B2E'));
  },

  cidade(g) {
    base(g, '#8F8A86', ['rgba(190,180,170,.35)', 'rgba(70,60,90,.35)'], 59);
    const ruas = 8;
    const passo = H / ruas;
    g.fillStyle = '#5C5662';
    for (let i = 0; i <= ruas; i++) g.fillRect(0, i * passo - 17, W, 34);
    for (const x of [134, 266]) g.fillRect(x - 17, 0, 34, H);
    g.save();
    g.setLineDash([10, 12]);
    g.strokeStyle = 'rgba(245,230,190,.7)';
    traco(g, 2.5, () => {
      for (const x of [134, 266]) {
        g.moveTo(x, 0);
        g.lineTo(x, H);
      }
    });
    g.restore();
    const telhas = ['#A9503F', '#3F6B72', '#8A5C46', '#6E6A86', '#B57C45'];
    for (let l = 0; l < ruas; l++)
      [[-6, 117], [151, 249], [283, 406]].forEach(([de, ate], c) => {
        const t = dado(61 + l * 5 + c);
        const y = l * passo + 17;
        const alto = passo - 34;
        if (t() < 0.14) {
          forma(g, '#7E9355', () => g.roundRect(de + 4, y + 4, ate - de - 8, alto - 8, 14), 70, (de + ate) / 2, y + alto / 2);
          for (let i = 0; i < 4; i++) copa(g, de + 22 + t() * (ate - de - 44), y + 20 + t() * (alto - 40), 11, '#4F7A50');
          return;
        }
        const meio = de + (ate - de) * (0.4 + t() * 0.2);
        for (const [a, b] of [[de, meio], [meio, ate]]) {
          const h = alto * (0.7 + t() * 0.25);
          const w = b - a - 8;
          forma(g, '#D9C7A6', () => g.rect(a + 4, y + alto - h * 0.45, w, h * 0.45 - 4), w, a + w / 2, y + alto);
          forma(g, telhas[Math.floor(t() * telhas.length)], () => g.roundRect(a + 4, y + alto - h, w, h * 0.6, 5), w, a + w / 2, y + alto - h * 0.7);
          for (let x = a + 11; x < b - 13; x += 14) elipse(g, x + 3, y + alto - h * 0.22, 3.5, 4.5, '#5A4A5A', false);
          forma(g, '#8A5C46', () => g.rect(a + 12, y + alto - h - 5, 9, 14), 9, a + 16, y + alto - h);
        }
      });
    for (const [x, y, c] of [[126, 180, '#B8432F'], [274, 430, '#3F8A84'], [142, 700, '#D99A2B'], [258, 900, '#6E6A86']] as const)
      forma(g, c, () => g.roundRect(x - 8, y - 14, 16, 28, 6), 18, x, y);
  },

  neve(g) {
    base(g, '#C3D3DC', ['rgba(250,252,255,.6)', 'rgba(110,140,175,.35)'], 67);
    for (const [x, y, rx] of [[110, 180, 70], [290, 660, 86]]) volta(g, y, (yy) => lago(g, x, yy, rx, rx * 0.55, '#8FBACB', '#E8F0F4'));
    faixa(g, 240, 70, 1, [[16, 'rgba(110,135,165,.55)'], [10, '#AFC3D0']], 4);
    espalhar(71, 150, 140, (x, y, t) => {
      const yy = ((y % H) + H) % H;
      if (Math.hypot(x - 110, yy - 180) < 100 || Math.hypot(x - 290, yy - 660) < 115) return;
      if (t() < 0.25) pico(g, x, y + 20, 48, 62, '#8E9CB0', '#F7FAFC');
      else for (let i = 0; i < 4; i++) pinheiro(g, x + (i % 2) * 30 - 24 + i * 5, y + i * 14 - 18, 0.85, '#3F6660', true);
    });
    for (const [x, y] of [[330, 340], [70, 560], [210, 930]]) volta(g, y, (yy) => casinha(g, x, yy, 1.2, '#8A5C46', '#EDF2F5'));
  },

  vulcao(g) {
    base(g, '#3E343C', ['rgba(110,80,75,.45)', 'rgba(15,8,20,.5)'], 73);
    const lava: [number, string][] = [[34, '#1F1418'], [27, '#8E3A22'], [17, '#C9672F'], [5, '#E9A63A']];
    faixa(g, 96, 46, 1, lava);
    faixa(g, 318, 40, 2, lava.map(([l, c]) => [l * 0.6, c]), 2);
    espalhar(79, 140, 130, (x, y, t) => {
      const perto = Math.abs(x - 96 - Math.sin((y / H) * VOLTA) * 46) < 62 || Math.abs(x - 318 - Math.sin((y / H) * VOLTA * 2 + 2) * 40) < 46;
      if (perto) return forma(g, '#54454A', () => g.ellipse(x, y, 13, 8, 0, 0, VOLTA), 13, x, y);
      const w = 40 + t() * 22, h = 34 + t() * 30;
      pico(g, x, y + 20, w, h, '#62505A', null);
      elipse(g, x, y + 20 - h + 6, w * 0.22, 6, '#C9672F');
    });
  },

  telhados(g) {
    base(g, '#232B48', ['rgba(90,100,160,.3)', 'rgba(10,8,25,.4)'], 83);
    for (let l = 0; l < 10; l++) {
      const t = dado(89 + l);
      let x = -30 + t() * 30;
      while (x < W) {
        const w = 52 + t() * 46;
        const h = 62 + t() * 24;
        const y = l * 100 + 92;
        const parede = ['#3A3F63', '#453A5A', '#33465C'][Math.floor(t() * 3)];
        const tipo = t();
        volta(g, y, (yy) => {
          forma(g, parede, () => g.rect(x, yy - h * 0.5, w - 8, h * 0.5), w, x + w / 2, yy);
          forma(g, '#2C3252', () => {
            g.moveTo(x - 4, yy - h * 0.5);
            if (tipo < 0.5) g.lineTo(x + w / 2 - 4, yy - h);
            else g.bezierCurveTo(x, yy - h, x + w - 12, yy - h, x + w - 4, yy - h * 0.5);
            g.lineTo(x + w - 4, yy - h * 0.5);
            g.closePath();
          }, w, x + w / 2, yy - h * 0.7);
          const s = dado(97 + Math.round(x) + l * 31);
          for (let jx = x + 8; jx < x + w - 20; jx += 17)
            for (let jy = yy - h * 0.4; jy < yy - 10; jy += 15) {
              g.fillStyle = s() < 0.45 ? '#E9C36A' : '#1C2038';
              g.fillRect(jx, jy, 8, 9);
            }
        });
        x += w;
      }
    }
  },
  ...repetidos('aurora', 5, aurora),
  ...repetidos('feira', 6, feira),
  ...repetidos('lua', 5, lua),
  ...repetidos('fim', 7, fim),
} as Record<Mundo, (g: G) => void>;

/** Cria o quadro do mundo pedido e solta os outros, que ocupam muita memória. */
export function texturaDoChao(cena: Phaser.Scene, mundo: Mundo) {
  const nome = `chao-${mundo}`;
  for (const outro of Object.keys(pintores))
    if (outro !== mundo && cena.textures.exists(`chao-${outro}`)) cena.textures.remove(`chao-${outro}`);
  if (!cena.textures.exists(nome))
    textura(cena, nome, W, H, (g) => {
      g.lineWidth = 2.5;
      g.strokeStyle = 'rgba(43,29,23,.8)';
      pintores[mundo](g);
      // um véu claro afasta o chão, para os aviões e os tiros ficarem na frente
      g.fillStyle = ['telhados', 'vulcao', 'festival', 'fogueiras', 'biblioteca', 'abismo', 'vortice'].includes(mundo) || mundo.startsWith('feira') ? 'rgba(150,150,200,.08)' : 'rgba(225,232,235,.2)';
      g.fillRect(0, 0, W, H);
    });
  return nome;
}
