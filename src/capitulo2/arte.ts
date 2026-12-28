/**
 * Desenhos do capítulo 2 (acima das nuvens). Só são criados quando o capítulo é aberto,
 * para não pesar na entrada do jogo.
 */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { aquarela, bola, braco, elipse, estrela, fofura, forma, luva, olho, sorteio, textura, traco } from '../arte';
import { boca, caminho, sobrancelhas } from '../arte-elites';
import { criarMapaDoCeu } from './mapa';
import { tirosDoCeu } from './pintar';
import { inimigosDoCeu } from './inimigos';
import { criarArea2 } from './arte-2';
import { criarArea3 } from './arte-3';
import { criarArea4 } from './arte-4';
import { criarArea5 } from './arte-5';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

// ---------- céu e neblina ----------

function ceu(g: G) {
  const fundo = g.createLinearGradient(0, 0, 0, 900);
  fundo.addColorStop(0, '#274B8A');
  fundo.addColorStop(0.5, '#5E9CC4');
  fundo.addColorStop(1, '#D8D3E4');
  g.fillStyle = fundo;
  g.fillRect(0, 0, 400, 900);
  aquarela(g, 400, 900, ['rgba(255,240,225,.18)', 'rgba(40,70,130,.14)', 'rgba(190,170,225,.18)'], 70, 90, 131);
  const acaso = sorteio(311);
  for (let i = 0; i < 40; i++) elipse(g, acaso() * 400, acaso() * 330, 0.8 + acaso(), 0.8 + acaso(), 'rgba(255,250,230,.7)', false);
}

/** Banco de neblina: macio nas bordas, para os tiros aparecerem aos poucos. */
function nevoa(g: G) {
  const acaso = sorteio(977);
  for (let i = 0; i < 18; i++) {
    const x = 70 + acaso() * 180;
    const y = 55 + acaso() * 50;
    const r = 34 + acaso() * 22;
    const m = g.createRadialGradient(x, y, 0, x, y, r);
    m.addColorStop(0, 'rgba(232,236,246,.42)');
    m.addColorStop(0.6, 'rgba(216,222,238,.24)');
    m.addColorStop(1, 'rgba(216,222,238,0)');
    g.fillStyle = m;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

// ---------- inimigos comuns: os "gêmeos" do céu ----------

/** Gotinha de neblina (no lugar da nuvenzinha). */
function gotinha(g: G) {
  g.translate(46, 38);
  for (const x of [-11, 11]) {
    braco(g, '#8E8BC0', [x, 18, x * 1.3, 27, x * 1.5, 32], 3);
    bola(g, x * 1.7, 33, 9, 5, '#3F5A8A');
  }
  forma(g, '#B9B6E2', () => {
    g.moveTo(0, -36);
    g.bezierCurveTo(8, -20, 30, -8, 29, 6);
    g.bezierCurveTo(28, 30, -28, 30, -29, 6);
    g.bezierCurveTo(-30, -8, -8, -20, 0, -36);
  }, 36, 0, 0);
  elipse(g, -13, -8, 4, 8, 'rgba(255,255,255,.75)', false);
  olho(g, -9, 2, 7, 9);
  olho(g, 9, 2, 7, 9);
  sobrancelhas(g, -10, 19, 5);
  traco(g, 3, () => g.arc(0, 22, 7, 3.7, 5.7));
}

/** Andorinha de papel (no lugar do corvo). */
function andorinha(g: G, bate: boolean) {
  g.translate(48, 34);
  for (const lado of [-1, 1]) {
    const y = bate ? 18 : -28;
    forma(g, '#F4EEDD', () => caminho(g, [lado * 8, -8, lado * 46, y, lado * 30, y * 0.35 + 6, lado * 8, 10]), 30, lado * 24, y / 2);
    traco(g, 1.8, () => {
      g.moveTo(lado * 10, 0);
      g.lineTo(lado * 40, y * 0.82);
    });
  }
  forma(g, '#E4DAC2', () => caminho(g, [-8, -18, 8, -18, 16, 4, 0, 24, -16, 4]), 22, 0, 0);
  forma(g, '#3F5A8A', () => caminho(g, [-7, -16, 0, -30, 7, -16]), 9, 0, -20);
  olho(g, -6.5, -6, 5.5, 7.5);
  olho(g, 6.5, -6, 5.5, 7.5);
  forma(g, '#E2564B', () => caminho(g, [-6, 6, 6, 6, 0, 18]), 8, 0, 9);
}

/** Guarda-sol de praia (no lugar do guarda-chuva). */
function guardaSol(g: G) {
  g.translate(50, 42);
  traco(g, 7, () => {
    g.moveTo(0, 6);
    g.lineTo(0, 50);
  });
  braco(g, '#E9A63A', [-24, 6, -46, 20, -38, 34], 4);
  braco(g, '#E9A63A', [24, 6, 46, 20, 38, 34], 4);
  luva(g, -38, 36, 8, -1);
  luva(g, 38, 36, 8, 1);
  const cupula = () => {
    g.moveTo(-44, 10);
    g.bezierCurveTo(-44, -52, 44, -52, 44, 10);
    g.quadraticCurveTo(0, -4, -44, 10);
  };
  forma(g, '#F2C230', cupula, 46, 0, -10);
  g.save();
  g.beginPath();
  cupula();
  g.clip();
  g.fillStyle = '#D8622F';
  for (const x of [-36, -6, 24]) g.fillRect(x, -48, 14, 70);
  g.restore();
  g.beginPath();
  cupula();
  g.stroke();
  bola(g, 0, -38, 4.5, 5, '#FFFDF4');
  olho(g, -10, -15, 8, 11);
  olho(g, 10, -15, 8, 11);
  sobrancelhas(g, -30, 22, 5);
}

// ---------- chefes ----------

/** Dona Neblina: uma dama de névoa, de véu e cílios compridos. */
function neblina(g: G) {
  g.translate(100, 90);
  // o véu atrás
  g.save();
  g.globalAlpha = 0.75;
  forma(g, '#DCD6F2', () => {
    g.moveTo(-40, -56);
    g.bezierCurveTo(-112, -20, -86, 56, -92, 78);
    g.quadraticCurveTo(-58, 62, -36, 82);
    g.quadraticCurveTo(0, 62, 36, 82);
    g.quadraticCurveTo(58, 62, 92, 78);
    g.bezierCurveTo(86, 56, 112, -20, 40, -56);
    g.closePath();
  }, 100, 0, 0);
  g.restore();
  fofura(g, '#B3AEDD', [[-38, 18, 28], [-20, -16, 34], [20, -18, 34], [40, 18, 28], [0, 26, 40], [-4, 52, 24], [24, 48, 18]]);
  // coque e presilha
  fofura(g, '#8F89C4', [[-14, -58, 17], [10, -64, 19], [26, -50, 13]]);
  bola(g, 12, -76, 8, 8, '#E2709B');
  olho(g, -20, -10, 14, 18);
  olho(g, 20, -10, 14, 18);
  // cílios e sobrancelhas finas
  traco(g, 3, () => {
    for (const lado of [-1, 1])
      for (const [dx, dy] of [[14, -12], [19, -3], [7, -18]]) {
        g.moveTo(lado * (20 + dx * 0.6), -10 + dy * 0.7);
        g.lineTo(lado * (22 + dx), -10 + dy);
      }
    g.moveTo(-34, -36);
    g.quadraticCurveTo(-20, -40, -6, -30);
    g.moveTo(34, -36);
    g.quadraticCurveTo(20, -40, 6, -30);
  });
  forma(g, '#B8325E', () => {
    g.moveTo(-15, 24);
    g.quadraticCurveTo(-7, 17, 0, 22);
    g.quadraticCurveTo(7, 17, 15, 24);
    g.quadraticCurveTo(0, 42, -15, 24);
  }, 16, 0, 28);
  for (const x of [-32, 32]) elipse(g, x, 14, 8, 5, 'rgba(226,112,155,.55)', false);
  for (const lado of [-1, 1]) {
    braco(g, '#B3AEDD', [lado * 50, 22, lado * 82, 26, lado * 74, 52], 8);
    luva(g, lado * 74, 56, 12, lado);
  }
}

/** Senhor Cachecol: um cachecol listrado, enrolado e cheio de si. */
function cachecol(g: G) {
  g.translate(100, 92);
  const listrado = (desenhar: () => void, raio: number, x: number, y: number, passo = 22) => {
    forma(g, '#C9452F', desenhar, raio, x, y);
    g.save();
    g.beginPath();
    desenhar();
    g.clip();
    g.fillStyle = '#F6E7C4';
    for (let k = -120; k < 120; k += passo) g.fillRect(-120, k, 240, passo * 0.4);
    g.restore();
    g.beginPath();
    desenhar();
    g.stroke();
  };
  // as duas pontas voando, com franjas
  for (const lado of [-1, 1]) {
    listrado(() => {
      g.moveTo(lado * 24, 30);
      g.bezierCurveTo(lado * 72, 28, lado * 62, 66, lado * 92, 72);
      g.lineTo(lado * 74, 92);
      g.bezierCurveTo(lado * 46, 80, lado * 48, 56, lado * 8, 54);
      g.closePath();
    }, 40, lado * 50, 60, 18);
    traco(g, 4, () => {
      for (let i = 0; i < 4; i++) {
        const x = lado * (92 - i * 6);
        g.moveTo(x, 72 + i * 6.6);
        g.lineTo(x + lado * 7, 82 + i * 6.6);
      }
    });
  }
  // voltas do pescoço, de baixo para cima
  listrado(() => g.ellipse(0, 36, 56, 26, 0, 0, TAU), 52, 0, 36);
  listrado(() => g.ellipse(0, -8, 48, 46, 0, 0, TAU), 52, 0, -8);
  listrado(() => g.ellipse(0, -48, 36, 22, 0, 0, TAU), 36, 0, -48, 16);
  // rosto numa faixa lisa
  forma(g, '#F6E7C4', () => g.ellipse(0, -6, 38, 30, 0, 0, TAU), 36, 0, -6);
  olho(g, -14, -12, 11, 14);
  olho(g, 14, -12, 11, 14);
  sobrancelhas(g, -28, 27, 6);
  // bigode e sorriso empinado
  forma(g, '#5A3A2E', () => {
    g.moveTo(0, 6);
    g.bezierCurveTo(-8, -2, -24, 4, -26, 14);
    g.bezierCurveTo(-18, 8, -8, 16, 0, 9);
    g.bezierCurveTo(8, 16, 18, 8, 26, 14);
    g.bezierCurveTo(24, 4, 8, -2, 0, 6);
  }, 22, 0, 8);
  traco(g, 3, () => g.arc(0, 10, 9, 0.5, 2.6));
  // cartola pequena
  forma(g, '#2B2530', () => g.roundRect(-17, -90, 34, 30, 4), 24, 0, -76);
  forma(g, '#E9A63A', () => g.rect(-17, -68, 34, 6), 17, 0, -65);
  elipse(g, 0, -60, 30, 6, '#2B2530');
  for (const lado of [-1, 1]) {
    braco(g, '#C9452F', [lado * 46, 6, lado * 80, -2, lado * 76, -26], 9);
    luva(g, lado * 76, -30, 12, lado);
  }
}

/** Uma pedra de gelo com cara; o irmão maior usa boné, o menor, laço. */
function granizoIrmao(g: G, x: number, y: number, r: number, maior: boolean) {
  g.save();
  g.translate(x, y);
  forma(g, maior ? '#9FC8E0' : '#BFDDEB', () => {
    const lados = 11;
    for (let i = 0; i <= lados; i++) {
      const a = (i / lados) * TAU;
      const d = r * (i % 2 ? 1.1 : 0.95);
      if (!i) g.moveTo(Math.cos(a) * d, Math.sin(a) * d);
      else g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    g.closePath();
  }, r * 1.1, 0, 0);
  elipse(g, -r * 0.45, -r * 0.45, r * 0.14, r * 0.3, 'rgba(255,255,255,.85)', false);
  olho(g, -r * 0.27, -r * 0.1, r * 0.23, r * 0.3);
  olho(g, r * 0.27, -r * 0.1, r * 0.23, r * 0.3);
  sobrancelhas(g, -r * 0.45, r * 0.55, 5);
  boca(g, r * 0.46, r * 0.26);
  if (maior) {
    forma(g, '#C9452F', () => g.ellipse(0, -r * 0.82, r * 0.62, r * 0.42, 0, Math.PI, TAU), r * 0.6, 0, -r);
    forma(g, '#9A2F22', () => g.roundRect(-r * 0.1, -r * 0.9, r * 1.05, r * 0.16, 4), r * 0.5, r * 0.4, -r * 0.82);
  } else {
    for (const lado of [-1, 1]) forma(g, '#E2709B', () => caminho(g, [0, -r, lado * r * 0.55, -r * 1.3, lado * r * 0.55, -r * 0.74]), r * 0.4, lado * r * 0.3, -r);
    bola(g, 0, -r, r * 0.16, r * 0.16, '#E2709B');
  }
  g.restore();
}

/** Irmãos Granizo: os dois juntos, um de cada lado. */
function granizo(g: G) {
  g.translate(135, 90);
  braco(g, '#9FC8E0', [-48, 14, -10, 44, 24, 26], 9);
  braco(g, '#BFDDEB', [56, 20, 30, 50, -4, 30], 8);
  granizoIrmao(g, -62, -4, 52, true);
  granizoIrmao(g, 66, 10, 42, false);
  luva(g, -118, 26, 12, -1);
  luva(g, 114, 36, 11, 1);
  for (const [x, y] of [[0, -52], [4, -18], [-4, 62]]) estrela(g, x, y, 4, 10, 4, '#FFF6E0', x + 40);
}

/** Comandante Zepelim: o dirigível de bigode, com hélices e um canhão no convés. */
function zepelim(g: G, bravo: boolean) {
  g.translate(135, 88);
  // lemes
  for (const lado of [-1, 1]) forma(g, '#C9452F', () => caminho(g, [lado * 70, -34, lado * 126, -66, lado * 112, -14]), 34, lado * 100, -40);
  // hélices dos lados, presas em hastes
  for (const lado of [-1, 1]) {
    traco(g, 7, () => {
      g.moveTo(lado * 86, 24);
      g.lineTo(lado * 114, 46);
    });
    for (const giro of [0.5, -0.5])
      forma(g, '#EFE2C4', () => g.ellipse(lado * 116, 46, 26, 6, giro * (bravo ? 2.4 : 1.4), 0, TAU), 24, lado * 116, 46);
    bola(g, lado * 116, 46, 7, 7, '#D9A441');
  }
  const corpo = () => g.ellipse(0, -10, 108, 62, 0, 0, TAU);
  forma(g, bravo ? '#7A4F7E' : '#3F7A8A', corpo, 110, 0, -10);
  g.save();
  g.beginPath();
  corpo();
  g.clip();
  g.strokeStyle = '#D9A441';
  for (const x of [-72, 72]) traco(g, 9, () => g.ellipse(x, -10, 20, 70, 0, 0, TAU));
  g.restore();
  g.beginPath();
  corpo();
  g.stroke();
  olho(g, -25, -22, 17, 21);
  olho(g, 25, -22, 17, 21);
  sobrancelhas(g, -46, 45, 8);
  if (bravo) boca(g, 24, 18);
  forma(g, '#E9DCC0', () => {
    g.moveTo(0, 8);
    g.bezierCurveTo(-14, -4, -46, 6, -52, 24);
    g.bezierCurveTo(-36, 14, -16, 30, 0, 14);
    g.bezierCurveTo(16, 30, 36, 14, 52, 24);
    g.bezierCurveTo(46, 6, 14, -4, 0, 8);
  }, 46, 0, 12);
  bola(g, 0, 2, 11, 9, '#E2866A');
  // quepe de comandante
  forma(g, '#2F4668', () => g.ellipse(0, -66, 40, 22, 0, Math.PI, TAU), 34, 0, -76);
  forma(g, '#1F2F48', () => g.roundRect(-46, -68, 92, 12, 5), 40, 0, -62);
  estrela(g, 0, -77, 5, 10, 4.5, '#FFD85C', 5);
  // convés pendurado, com o canhão
  traco(g, 3.5, () => {
    for (const x of [-44, 44]) {
      g.moveTo(x, 44);
      g.lineTo(x * 0.8, 66);
    }
  });
  forma(g, '#8A5A38', () => caminho(g, [-52, 64, 52, 64, 40, 92, -40, 92]), 52, 0, 76);
  for (const x of [-28, 28]) elipse(g, x, 77, 7, 7, '#BFE4E0');
  bola(g, 0, 86, 14, 14, '#3A3544');
  elipse(g, 0, 90, 7, 7, '#140D18');
  for (const lado of [-1, 1]) luva(g, lado * 62, 66, 11, lado);
}

// ---------- tiros e objetos: sempre com o rosa de perigo ----------

function redondo(cena: Phaser.Scene, nome: string, lado: number, desenhar: (g: G) => void) {
  textura(cena, nome, lado, lado, (g) => {
    g.translate(lado / 2, lado / 2);
    g.lineWidth = 2.5;
    desenhar(g);
  });
}

function tiros(cena: Phaser.Scene) {
  redondo(cena, 'gota-neblina', 26, (g) => {
    forma(g, CORES.perigo, () => {
      g.moveTo(0, -11);
      g.bezierCurveTo(3, -6, 9, -1, 8.5, 3);
      g.bezierCurveTo(8, 12, -8, 12, -8.5, 3);
      g.bezierCurveTo(-9, -1, -3, -6, 0, -11);
    }, 12, 0, 0);
    elipse(g, -3, 1, 2, 3, '#FFE3EE', false);
  });
  redondo(cena, 'fiapo', 24, (g) => {
    fofura(g, CORES.perigo, [[-4, 1, 5], [3, -3, 5], [3, 4, 4.5]]);
    elipse(g, 0, 0, 2.5, 2.5, '#FFE3EE', false);
  });
  redondo(cena, 'pedra-gelo', 26, (g) => {
    forma(g, CORES.perigo, () => caminho(g, [-4, -10, 7, -8, 11, 2, 4, 10, -8, 8, -11, -2]), 12, 0, 0);
    forma(g, '#DCEFF6', () => caminho(g, [-2, -5, 4, -3, 5, 3, -1, 5, -5, 0]), 6, 0, 0);
  });
  redondo(cena, 'confete', 24, (g) => {
    g.rotate(0.5);
    forma(g, CORES.perigo, () => g.roundRect(-8, -8, 16, 16, 3), 12, 0, 0);
    forma(g, '#FFD85C', () => g.rect(-3, -8, 6, 16), 6, 0, 0);
  });
  redondo(cena, 'granizo-grande', 58, (g) => {
    g.lineWidth = 3.5;
    forma(g, CORES.perigo, () => caminho(g, [-9, -24, 14, -21, 25, -3, 17, 19, -6, 25, -23, 11, -24, -10]), 28, 0, 0);
    forma(g, '#CBE6F2', () => caminho(g, [-6, -15, 9, -13, 16, -1, 9, 13, -5, 15, -15, 5, -15, -8]), 18, 0, 0);
    elipse(g, -6, -6, 3, 6, '#FFFFFF', false);
  });
  redondo(cena, 'bala-conves', 60, (g) => {
    g.lineWidth = 3.5;
    bola(g, 0, 0, 26, 26, CORES.perigo);
    bola(g, 0, 0, 19, 19, '#3A3544');
    elipse(g, -7, -8, 5, 4, '#FFF6E0', false);
  });
}

/** Os céus das áreas 1 a 5: cores do alto ao baixo, manchas e estrelas. */
function ceuDaArea(g: G, cores: [string, string, string], manchas: string[], estrelas: number, semente: number) {
  const fundo = g.createLinearGradient(0, 0, 0, 900);
  cores.forEach((cor, i) => fundo.addColorStop(i / 2, cor));
  g.fillStyle = fundo;
  g.fillRect(0, 0, 400, 900);
  aquarela(g, 400, 900, manchas, 70, 90, semente);
  const acaso = sorteio(semente * 7 + 1);
  for (let i = 0; i < estrelas; i++) elipse(g, acaso() * 400, acaso() * 520, 0.8 + acaso(), 0.8 + acaso(), 'rgba(255,250,230,.75)', false);
}

/** Fitas de luz da aurora, no alto do céu. */
function fitas(g: G) {
  for (const [y, cor, fase] of [[120, 'rgba(122,224,184,.3)', 0], [190, 'rgba(240,138,176,.22)', 2], [260, 'rgba(159,216,255,.2)', 4]] as const) {
    g.strokeStyle = cor;
    for (const [largura, d] of [[46, 0], [18, 8]]) {
      g.lineWidth = largura;
      g.beginPath();
      for (let x = -20; x <= 420; x += 10) g.lineTo(x, y + d + Math.sin(x / 60 + fase) * 30);
      g.stroke();
    }
  }
}

const CEUS: [string, (g: G) => void][] = [
  ['ceu-nuvens', ceu],
  ['ceu-aurora', (g) => {
    ceuDaArea(g, ['#16285A', '#35648A', '#C9DCE8'], ['rgba(122,224,184,.12)', 'rgba(20,20,60,.16)', 'rgba(190,170,225,.14)'], 80, 141);
    fitas(g);
  }],
  ['ceu-feira', (g) => ceuDaArea(g, ['#241A4A', '#7A3F7E', '#E9A07A'], ['rgba(255,190,120,.16)', 'rgba(60,20,90,.2)', 'rgba(240,120,170,.14)'], 90, 151)],
  ['ceu-lua', (g) => {
    ceuDaArea(g, ['#080C22', '#222A52', '#6A6490'], ['rgba(120,130,190,.12)', 'rgba(5,5,20,.2)', 'rgba(190,180,230,.08)'], 160, 161);
    // à esquerda e abaixo do seletor de áreas do mapa, para não aparecer atrás dos botões
    bola(g, 66, 242, 38, 38, '#F2E6B8');
    for (const [x, y, r] of [[51, 229, 7], [77, 252, 9], [59, 260, 4]]) elipse(g, x, y, r, r * 0.8, '#D8C990', false);
  }],
  // o céu vai ficando em branco, mas sem apagar o rosa dos tiros
  ['ceu-fim', (g) => ceuDaArea(g, ['#4A3F6E', '#9A8FB4', '#DCD6DE'], ['rgba(250,248,255,.16)', 'rgba(60,40,100,.12)', 'rgba(255,255,255,.14)'], 30, 171)],
];

/** Os chefes de cada área. */
const CHEFES: ((cena: Phaser.Scene) => void)[] = [
  (cena) => {
    textura(cena, 'elite-neblina', 200, 180, neblina);
    textura(cena, 'elite-cachecol', 200, 196, cachecol);
    textura(cena, 'elite-granizo', 270, 180, granizo);
    textura(cena, 'zepelim', 270, 190, (g) => zepelim(g, false));
    textura(cena, 'zepelim-bravo', 270, 190, (g) => zepelim(g, true));
  },
  criarArea2,
  criarArea3,
  criarArea4,
  criarArea5,
];
const PRIMEIRO_CHEFE = ['elite-neblina', 'elite-prisma', 'elite-realejo', 'elite-coelha', 'elite-ampulheta'];

function comum(cena: Phaser.Scene) {
  if (cena.textures.exists('nevoa')) return;
  textura(cena, 'nevoa', 320, 160, nevoa);
  inimigosDoCeu(cena);
  textura(cena, 'nuvenzinha-c2', 92, 76, gotinha);
  textura(cena, 'corvo-c2', 96, 72, (g) => andorinha(g, false));
  textura(cena, 'corvo2-c2', 96, 72, (g) => andorinha(g, true));
  textura(cena, 'guardachuva-c2', 100, 104, guardaSol);
  tiros(cena);
  tirosDoCeu(cena);
}

/** Só os chefes (o Arquivo mostra todos, sem precisar dos céus nem dos mapas). */
export function criarChefesDoCeu(cena: Phaser.Scene, areas = [0, 1, 2, 3, 4]) {
  comum(cena);
  for (const i of areas) if (!cena.textures.exists(PRIMEIRO_CHEFE[i])) CHEFES[i](cena);
}

/** Cria o que a área pedida (0 a 4) precisa, na primeira vez que ela é aberta. */
export function criarCapitulo2(cena: Phaser.Scene, area: number) {
  criarChefesDoCeu(cena, [area]);
  criarMapaDoCeu(cena, area);
  const [nome, pintar] = CEUS[area];
  if (!cena.textures.exists(nome)) textura(cena, nome, 400, 900, pintar);
}
