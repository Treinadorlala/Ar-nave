/**
 * O que passa lá embaixo na floresta: um fundo para cada fase da Mata dos Recados.
 * Sorteios ficam fora de `volta`, para o quadro se repetir sem emenda.
 */
import { elipse, fofura, forma, sorteio, traco } from '../arte';
import { base, copa, espalhar, faixa, lago, pinheiro, sombra, volta, H, VOLTA, type G } from '../chao-base';

function risco(g: G, cor: string, largura: number, desenhar: () => void) {
  g.save();
  g.strokeStyle = cor;
  traco(g, largura, desenhar);
  g.restore();
}

/** Samambaia vista de cima: uma roseta de folhas compridas. */
function roseta(g: G, x: number, y: number, r: number, cor: string, t: () => number) {
  sombra(g, x + r * 0.3, y + r * 0.6, r * 0.8);
  const giro = t() * VOLTA;
  for (let i = 0; i < 7; i++) {
    const a = giro + (i * VOLTA) / 7;
    const x1 = x + Math.cos(a) * r, y1 = y + Math.sin(a) * r;
    const px = -Math.sin(a) * r * 0.22, py = Math.cos(a) * r * 0.22;
    forma(g, cor, () => {
      g.moveTo(x, y);
      g.quadraticCurveTo((x + x1) / 2 + px, (y + y1) / 2 + py, x1, y1);
      g.quadraticCurveTo((x + x1) / 2 - px, (y + y1) / 2 - py, x, y);
    }, r / 2, (x + x1) / 2, (y + y1) / 2);
  }
  elipse(g, x, y, r * 0.14, r * 0.14, '#C9D96A');
}

function toco(g: G, x: number, y: number, r: number) {
  sombra(g, x + r * 0.5, y + r * 0.6, r * 1.1);
  forma(g, '#8A5A38', () => g.ellipse(x, y + 5, r, r * 0.85, 0, 0, VOLTA), r, x, y);
  forma(g, '#D9B276', () => g.ellipse(x, y, r, r * 0.82, 0, 0, VOLTA), r, x, y);
  risco(g, 'rgba(138,90,56,.8)', 1.6, () => {
    for (const p of [0.65, 0.35]) {
      g.moveTo(x + r * p, y);
      g.ellipse(x, y, r * p, r * p * 0.82, 0, 0, VOLTA);
    }
  });
}

function cogumelinho(g: G, x: number, y: number, r: number, cor: string) {
  sombra(g, x + r * 0.5, y + r * 0.7, r);
  forma(g, cor, () => g.ellipse(x, y, r, r * 0.85, 0, 0, VOLTA), r, x, y);
  for (const [dx, dy, p] of [[-0.35, -0.3, 0.22], [0.3, -0.1, 0.18], [-0.05, 0.35, 0.15]])
    elipse(g, x + r * dx, y + r * dy, r * p, r * p * 0.85, '#FFF6E0', false);
}

const VERDES = ['#3F7A3E', '#4E9A4A', '#2F6A44', '#65A84A'];

/** 2-1: trilha de terra entre samambaias. */
function trilha(g: G) {
  base(g, '#5E8A45', ['rgba(150,190,90,.45)', 'rgba(20,60,35,.45)'], 701);
  faixa(g, 200, 70, 1, [[104, 'rgba(70,100,45,.8)'], [84, '#B8915C'], [52, '#C9A46A']]);
  const s = sorteio(709);
  for (let i = 0; i < 220; i++) {
    const y = s() * H;
    const x = 200 + Math.sin((y / H) * VOLTA) * 70 + Math.sin((y / H) * VOLTA * 3) * 17 + (s() - 0.5) * 70;
    volta(g, y, (yy) => elipse(g, x, yy, 2, 1.6, 'rgba(110,75,45,.5)', false));
  }
  espalhar(719, 92, 92, (x, y, t) => {
    const meio = 200 + Math.sin((y / H) * VOLTA) * 70 + Math.sin((y / H) * VOLTA * 3) * 17;
    if (Math.abs(x - meio) < 72) return;
    const tipo = t();
    if (tipo < 0.72) roseta(g, x, y, 30 + t() * 18, VERDES[Math.floor(t() * VERDES.length)], t);
    else if (tipo < 0.84) toco(g, x, y, 17);
    else if (tipo < 0.93) for (const [dx, dy] of [[-10, 4], [8, -6], [6, 12]]) cogumelinho(g, x + dx, y + dy, 7, '#D8622F');
    else copa(g, x, y, 30, '#2F6A44');
  });
}

/** 2-2: rio escuro cheio de vitórias-régias. */
function rio(g: G) {
  base(g, '#1F5058', ['rgba(60,140,110,.35)', 'rgba(5,30,45,.5)'], 731);
  faixa(g, 130, 50, 2, [[30, 'rgba(120,200,180,.1)']], 1);
  faixa(g, 280, 40, 1, [[46, 'rgba(120,200,180,.08)']], 3);
  espalhar(739, 130, 120, (x, y, t) => {
    if (t() < 0.3) return;
    const r = 20 + t() * 24;
    const a = t() * VOLTA;
    elipse(g, x + 6, y + 9, r, r * 0.8, 'rgba(5,25,30,.45)', false);
    forma(g, t() < 0.5 ? '#5E9C4A' : '#4E8A48', () => {
      g.moveTo(x, y);
      g.arc(x, y, r, a + 0.35, a + VOLTA);
      g.closePath();
    }, r, x, y);
    risco(g, 'rgba(225,245,180,.5)', 1.6, () => {
      for (let i = 1; i < 7; i++) {
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a + 0.35 + (i * (VOLTA - 0.35)) / 7) * r * 0.8, y + Math.sin(a + 0.35 + (i * (VOLTA - 0.35)) / 7) * r * 0.8);
      }
    });
    if (t() < 0.3) {
      const fx = x + r * 0.3, fy = y - r * 0.2;
      for (let i = 0; i < 6; i++) elipse(g, fx + Math.cos((i * VOLTA) / 6) * 8, fy + Math.sin((i * VOLTA) / 6) * 6, 6, 4.5, '#F2A0BE');
      elipse(g, fx, fy, 4, 3.5, '#FFD85C');
    }
  });
  // as margens de mato
  for (const [x, lado] of [[6, 1], [394, -1]])
    for (let y = 10; y < H; y += 40) {
      const dx = Math.sin((y / H) * VOLTA * 3 + lado) * 10;
      volta(g, y, (yy) => fofura(g, lado > 0 ? '#3F7A3E' : '#4A8A44', [[x + dx, yy, 24], [x + dx + lado * 14, yy + 16, 17]], 'rgba(43,29,23,.7)', 2.5));
    }
}

/** 2-3: clareira com a roda de cogumelos. */
function clareira(g: G) {
  base(g, '#86A854', ['rgba(200,220,120,.5)', 'rgba(50,90,40,.4)'], 751);
  // duas rodas de cogumelos por volta do fundo
  for (const [cy, cx, raio] of [[250, 215, 120], [740, 175, 105]] as const) {
    volta(g, cy, (yy) => {
      elipse(g, cx, yy, raio * 0.92, raio * 0.72, 'rgba(235,225,150,.35)', false);
      for (let i = 0; i < 14; i++) {
        const a = (i * VOLTA) / 14;
        cogumelinho(g, cx + Math.cos(a) * raio, yy + Math.sin(a) * raio * 0.8, i % 3 ? 11 : 15, i % 2 ? '#C9452F' : '#8A5AB0');
      }
    });
  }
  const s = sorteio(757);
  for (let i = 0; i < 160; i++) {
    const x = s() * 400, y = s() * H;
    const cor = ['#FFF6E0', '#F2A0BE', '#FFD85C'][i % 3];
    volta(g, y, (yy) => elipse(g, x, yy, 2.6, 2.6, cor, false));
  }
  // o mato fecha a clareira pelos lados
  for (const x of [8, 392])
    for (let y = 30; y < H; y += 58) volta(g, y + (x > 200 ? 29 : 0), (yy) => copa(g, x + Math.sin(y) * 12, yy, 32, VERDES[Math.floor(y / 58) % VERDES.length]));
}

/** 2-4: raízes gigantes e a luz passando pelas folhas. */
function raizes(g: G) {
  base(g, '#3A4A32', ['rgba(120,150,70,.35)', 'rgba(10,20,15,.55)'], 761);
  const grossas: [number, number, number, number][] = [[90, 70, 1, 0], [310, 60, 2, 2], [200, 130, 1, 4]];
  grossas.forEach(([meio, balanco, voltas, fase], i) => {
    const grossura = i === 2 ? 26 : 46;
    faixa(g, meio, balanco, voltas, [[grossura + 8, 'rgba(43,29,23,.85)'], [grossura, '#7A5236'], [grossura * 0.45, '#8F6442'], [4, 'rgba(60,40,26,.6)']], fase);
  });
  espalhar(769, 120, 110, (x, y, t) => {
    const tipo = t();
    if (tipo < 0.35) pinheiro(g, x, y, 0.9 + t() * 0.3, '#2F5A3A');
    else if (tipo < 0.6) roseta(g, x, y, 22 + t() * 10, '#3F7A3E', t);
    else if (tipo < 0.75) lago(g, x, y, 20, 12, '#4F8A88', '#2A3A28');
    else if (tipo < 0.85) cogumelinho(g, x, y, 9, '#E2895B');
  });
  // fachos de sol
  faixa(g, 120, 50, 1, [[54, 'rgba(255,240,170,.09)'], [22, 'rgba(255,240,170,.11)']], 2);
  faixa(g, 300, 40, 1, [[38, 'rgba(255,240,170,.09)']], 5);
}

export const chaosDaMata = { mata1: trilha, mata2: rio, mata3: clareira, mata4: raizes };
