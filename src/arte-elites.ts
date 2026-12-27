/** Desenhos dos chefes de elite das ilhas do Moinho e da Caixa Postal. */
import type * as Phaser from 'phaser';
import { CORES } from './config';
import { bola, elipse, forma, luva, olho, textura, traco } from './arte';

type G = CanvasRenderingContext2D;

const TAU = Math.PI * 2;

export function caminho(g: G, pontos: number[]) {
  g.moveTo(pontos[0], pontos[1]);
  for (let i = 2; i < pontos.length; i += 2) g.lineTo(pontos[i], pontos[i + 1]);
  g.closePath();
}

export function sobrancelhas(g: G, y: number, x: number, largura = 7) {
  traco(g, largura, () => {
    g.moveTo(-x, y - 7);
    g.lineTo(-6, y + 3);
    g.moveTo(x, y - 7);
    g.lineTo(6, y + 3);
  });
}

export function boca(g: G, y: number, r: number) {
  forma(g, '#4A1420', () => g.ellipse(0, y, r, r * 0.62, 0, 0, TAU), r, 0, y);
  forma(g, '#FFFDF4', () => g.rect(-r * 0.5, y - r * 0.55, r, r * 0.3), r / 2, 0, y - r * 0.4);
}

/** Dona Zumbidela: a abelha-rainha do trigal. */
function zumbidela(g: G, bate: boolean) {
  g.translate(100, 95);
  for (const lado of [-1, 1]) {
    g.save();
    g.scale(lado, 1);
    g.rotate(bate ? 0.3 : -0.15);
    forma(g, '#DFF3F6', () => g.ellipse(62, -22, 36, 21, -0.5, 0, TAU), 34, 62, -22);
    forma(g, '#DFF3F6', () => g.ellipse(58, 14, 26, 15, 0.4, 0, TAU), 24, 58, 14);
    g.restore();
  }
  // ferrão e corpo listrado
  forma(g, '#3A2A22', () => caminho(g, [-11, 62, 11, 62, 0, 88]), 12, 0, 70);
  const corpo = () => g.ellipse(0, 8, 50, 62, 0, 0, TAU);
  forma(g, '#F4C13C', corpo, 60, 0, 8);
  g.save();
  g.beginPath();
  corpo();
  g.clip();
  g.fillStyle = '#3A2A22';
  for (const y of [28, 52]) g.fillRect(-60, y, 120, 12);
  g.restore();
  g.beginPath();
  corpo();
  g.stroke();
  // antenas e coroa de favos
  for (const lado of [-1, 1]) {
    traco(g, 4, () => {
      g.moveTo(lado * 20, -48);
      g.quadraticCurveTo(lado * 34, -84, lado * 54, -76);
    });
    bola(g, lado * 54, -76, 8, 8, '#3A2A22');
  }
  forma(g, '#FFD85C', () => caminho(g, [-24, -50, -28, -82, -12, -68, 0, -88, 12, -68, 28, -82, 24, -50]), 28, 0, -66);
  olho(g, -18, -20, 15, 19);
  olho(g, 18, -20, 15, 19);
  sobrancelhas(g, -40, 34);
  boca(g, 12, 17);
  for (const lado of [-1, 1]) luva(g, lado * 66, 36, 12, lado);
}

/** Capitão Rabiola: uma pipa pirata. */
function rabiola(g: G) {
  g.translate(95, 90);
  traco(g, 3.5, () => {
    g.moveTo(0, 62);
    g.bezierCurveTo(28, 74, -28, 86, 8, 98);
  });
  for (const [x, y, cor] of [[9, 72, '#E8447A'], [-8, 86, '#4FB0C6']] as const) {
    forma(g, cor, () => caminho(g, [x - 14, y - 7, x, y, x - 14, y + 7]), 10, x - 8, y);
    forma(g, cor, () => caminho(g, [x + 14, y - 7, x, y, x + 14, y + 7]), 10, x + 8, y);
  }
  const vela = [0, -82, 66, -18, 0, 64, -66, -18];
  forma(g, '#2F9E8F', () => caminho(g, vela), 74, 0, -10);
  forma(g, '#E07A3A', () => caminho(g, [0, -82, 66, -18, 0, -18]), 40, 26, -40);
  forma(g, '#E07A3A', () => caminho(g, [0, -18, 0, 64, -66, -18]), 40, -26, 14);
  traco(g, 2.5, () => caminho(g, vela));
  olho(g, -18, -26, 13, 17);
  // tapa-olho
  traco(g, 3, () => {
    g.moveTo(-6, -48);
    g.lineTo(46, -20);
  });
  elipse(g, 19, -26, 14, 15, '#2B1D17');
  sobrancelhas(g, -46, 32);
  boca(g, 6, 18);
  // chapéu de pirata
  forma(g, '#3A2A3E', () => {
    g.moveTo(-42, -60);
    g.quadraticCurveTo(0, -108, 42, -60);
    g.quadraticCurveTo(0, -74, -42, -60);
  }, 40, 0, -76);
  elipse(g, 0, -77, 7, 7, '#FFFDF4');
  for (const lado of [-1, 1]) luva(g, lado * 72, 2, 12, lado);
}

/** Xerife Espinho: um cacto de chapéu e estrela. */
function espinho(g: G) {
  g.translate(95, 95);
  for (const lado of [-1, 1]) {
    g.save();
    g.scale(lado, 1);
    forma(g, '#4E8F54', () => g.roundRect(30, 2, 46, 24, 12), 30, 52, 14);
    forma(g, '#4E8F54', () => g.roundRect(56, -38, 22, 58, 11), 30, 66, -10);
    g.restore();
  }
  forma(g, '#B4653C', () => caminho(g, [-44, 66, 44, 66, 32, 92, -32, 92]), 44, 0, 78);
  forma(g, '#5EA564', () => g.roundRect(-42, -62, 84, 132, 40), 80, 0, 0);
  traco(g, 2, () => {
    for (const x of [-26, 26]) {
      g.moveTo(x, -40);
      g.lineTo(x, 56);
    }
    for (const [x, y] of [[-42, -20], [-42, 30], [42, -20], [42, 30], [-67, -34], [67, -34], [-8, 50], [12, 58]]) {
      g.moveTo(x - 5, y - 5);
      g.lineTo(x + 5, y + 5);
      g.moveTo(x + 5, y - 5);
      g.lineTo(x - 5, y + 5);
    }
  });
  olho(g, -15, -22, 12, 16);
  olho(g, 15, -22, 12, 16);
  sobrancelhas(g, -40, 30);
  forma(g, '#4A2E22', () => {
    g.moveTo(0, 0);
    g.quadraticCurveTo(-24, -8, -34, 18);
    g.quadraticCurveTo(-14, 6, 0, 10);
    g.quadraticCurveTo(14, 6, 34, 18);
    g.quadraticCurveTo(24, -8, 0, 0);
  }, 30, 0, 4);
  forma(g, '#8A5A38', () => g.ellipse(0, -54, 62, 14, 0, 0, TAU), 60, 0, -54);
  forma(g, '#A8744A', () => g.roundRect(-30, -88, 60, 36, 14), 34, 0, -70);
  forma(g, CORES.perigo, () => g.rect(-30, -66, 60, 9), 30, 0, -62);
  forma(g, '#FFD85C', () => {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 ? 7 : 16;
      g.lineTo(20 + Math.cos(a) * r, 38 + Math.sin(a) * r);
    }
    g.closePath();
  }, 14, 20, 38);
  for (const lado of [-1, 1]) luva(g, lado * 68, -42, 12, lado);
}

/** Seu Ponteiro: o relógio que fugiu da torre. */
function ponteiro(g: G) {
  g.translate(95, 98);
  for (const lado of [-1, 1]) {
    forma(g, '#C99A3D', () => g.ellipse(lado * 48, -68, 24, 18, lado * 0.6, 0, TAU), 24, lado * 48, -68);
    forma(g, '#4A2E22', () => g.ellipse(lado * 28, 78, 20, 10, 0, 0, TAU), 18, lado * 28, 78);
  }
  forma(g, '#FFD85C', () => g.roundRect(-7, -90, 14, 20, 6), 10, 0, -80);
  bola(g, 0, 0, 72, 72, '#C99A3D');
  forma(g, '#FFF6DC', () => g.ellipse(0, 0, 58, 58, 0, 0, TAU), 60, 0, 0);
  traco(g, 3, () => {
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      g.moveTo(Math.cos(a) * 48, Math.sin(a) * 48);
      g.lineTo(Math.cos(a) * 55, Math.sin(a) * 55);
    }
  });
  olho(g, -19, -14, 13, 17);
  olho(g, 19, -14, 13, 17);
  sobrancelhas(g, -34, 34);
  // ponteiros fazendo de bigode
  traco(g, 6, () => {
    g.moveTo(-36, 4);
    g.lineTo(0, 16);
    g.lineTo(30, 0);
  });
  elipse(g, 0, 16, 6, 6, CORES.perigo);
  boca(g, 34, 14);
  for (const lado of [-1, 1]) luva(g, lado * 78, 24, 12, lado);
}

/** Coronel Nevasca: um boneco de neve de quepe. */
function nevasca(g: G) {
  g.translate(95, 92);
  traco(g, 6, () => {
    for (const lado of [-1, 1]) {
      g.moveTo(lado * 36, 20);
      g.lineTo(lado * 78, -2);
      g.lineTo(lado * 86, -20);
    }
  });
  bola(g, 0, 46, 58, 46, '#EAF6FA');
  bola(g, 0, -26, 46, 44, '#F6FCFD');
  for (const y of [42, 62]) elipse(g, 0, y, 6, 6, '#2B1D17');
  forma(g, CORES.perigo, () => g.roundRect(-44, 8, 88, 18, 9), 44, 0, 16);
  forma(g, CORES.perigo, () => g.roundRect(20, 18, 18, 44, 7), 24, 29, 38);
  olho(g, -16, -38, 12, 15);
  olho(g, 16, -38, 12, 15);
  sobrancelhas(g, -54, 30);
  forma(g, '#EE8A2E', () => caminho(g, [-8, -20, 40, -10, -8, -4]), 24, 4, -12);
  traco(g, 4, () => g.arc(0, 14, 18, 4, 5.4));
  forma(g, '#2F4668', () => g.roundRect(-34, -92, 68, 28, 10), 34, 0, -78);
  forma(g, '#1F2F48', () => g.roundRect(-42, -70, 84, 10, 5), 40, 0, -65);
  elipse(g, 0, -80, 8, 8, '#FFD85C');
  for (const lado of [-1, 1]) luva(g, lado * 80, -22, 12, lado);
}

/** Tio Brasa: um vulcãozinho de mau humor. */
function brasa(g: G) {
  g.translate(100, 95);
  for (const [x, y, r] of [[-22, -72, 17], [4, -80, 21], [28, -70, 15]]) bola(g, x, y, r, r * 0.85, '#8A7A86');
  forma(g, '#7A4A3A', () => caminho(g, [-34, -56, 34, -56, 76, 70, -76, 70]), 80, 0, 10);
  forma(g, '#F0632E', () => {
    g.moveTo(-34, -56);
    g.lineTo(34, -56);
    g.lineTo(42, -34);
    g.quadraticCurveTo(30, -18, 22, -36);
    g.quadraticCurveTo(10, -44, 4, -30);
    g.quadraticCurveTo(-6, -8, -16, -34);
    g.quadraticCurveTo(-28, -46, -42, -32);
    g.closePath();
  }, 40, 0, -40);
  elipse(g, 0, -56, 34, 9, '#FFC24A');
  olho(g, -19, -4, 13, 16);
  olho(g, 19, -4, 13, 16);
  sobrancelhas(g, -20, 36, 9);
  boca(g, 34, 22);
  for (const lado of [-1, 1]) luva(g, lado * 80, 20, 13, lado);
}

/** Major Espantalho: o guarda da horta. */
function espantalho(g: G) {
  g.translate(95, 95);
  forma(g, '#8A5A38', () => g.rect(-7, 40, 14, 56), 20, 0, 66);
  forma(g, '#8A5A38', () => g.rect(-84, 4, 168, 11), 80, 0, 10);
  forma(g, '#4F6F9A', () => caminho(g, [-58, 0, 58, 0, 42, 24, 34, 66, -34, 66, -42, 24]), 60, 0, 30);
  traco(g, 4, () => {
    for (const x of [-30, -10, 10, 30]) {
      g.moveTo(x, 64);
      g.lineTo(x + 4, 80);
    }
  });
  forma(g, '#C9452F', () => g.rect(14, 30, 18, 18), 12, 23, 39);
  bola(g, 0, -28, 42, 40, '#E3C078');
  olho(g, -15, -34, 12, 15);
  olho(g, 15, -34, 12, 15);
  sobrancelhas(g, -50, 30);
  traco(g, 3, () => {
    g.moveTo(-20, -8);
    g.lineTo(20, -8);
    for (const x of [-12, 0, 12]) {
      g.moveTo(x, -13);
      g.lineTo(x, -3);
    }
  });
  forma(g, '#A8744A', () => g.ellipse(0, -60, 60, 13, 0, 0, TAU), 60, 0, -60);
  forma(g, '#C9973F', () => caminho(g, [-34, -62, -20, -90, 20, -90, 34, -62]), 34, 0, -74);
  forma(g, CORES.perigo, () => g.rect(-30, -70, 60, 8), 30, 0, -66);
  for (const lado of [-1, 1]) luva(g, lado * 80, 10, 12, lado);
}

/** Seu Tinteiro: o vidro de tinta que entornou. */
function tinteiro(g: G) {
  g.translate(95, 95);
  for (const lado of [-1, 1]) forma(g, '#2B1D17', () => g.ellipse(lado * 30, 78, 22, 10, 0, 0, TAU), 20, lado * 30, 78);
  forma(g, '#9CC9D2', () => g.roundRect(-58, -36, 116, 108, 28), 80, 0, 18);
  forma(g, '#303A78', () => {
    g.moveTo(-50, 4);
    g.quadraticCurveTo(-24, -14, 0, 4);
    g.quadraticCurveTo(24, 20, 50, 2);
    g.lineTo(50, 46);
    g.quadraticCurveTo(46, 64, 26, 64);
    g.lineTo(-26, 64);
    g.quadraticCurveTo(-46, 64, -50, 46);
    g.closePath();
  }, 60, 0, 34);
  forma(g, '#9CC9D2', () => g.rect(-30, -54, 60, 20), 30, 0, -44);
  forma(g, '#C99A3D', () => g.roundRect(-38, -76, 76, 24, 8), 40, 0, -64);
  forma(g, '#FFFDF4', () => {
    g.moveTo(24, -74);
    g.quadraticCurveTo(46, -96, 76, -90);
    g.quadraticCurveTo(62, -70, 30, -66);
    g.closePath();
  }, 30, 50, -80);
  olho(g, -19, -14, 13, 17);
  olho(g, 19, -14, 13, 17);
  sobrancelhas(g, -32, 34);
  boca(g, 30, 19);
  for (const lado of [-1, 1]) luva(g, lado * 76, 16, 12, lado);
}

/** Dona Tesoura: a costureira de maus bofes. */
function tesoura(g: G, fechada: boolean) {
  g.translate(95, 95);
  const abre = fechada ? 0.16 : 0.34;
  for (const lado of [-1, 1]) {
    g.save();
    g.scale(lado, 1);
    g.rotate(-abre);
    forma(g, '#D5DCE4', () => caminho(g, [-9, -4, 11, -4, 4, 94]), 40, 2, 40);
    forma(g, '#C9452F', () => g.ellipse(14, -54, 27, 33, 0.35, 0, TAU), 34, 14, -54);
    elipse(g, 15, -56, 12, 17, '#4A1420');
    g.restore();
  }
  bola(g, 0, -4, 38, 36, '#E9EEF4');
  olho(g, -13, -10, 11, 14);
  olho(g, 13, -10, 11, 14);
  sobrancelhas(g, -26, 28);
  boca(g, 17, 12);
  for (const lado of [-1, 1]) luva(g, lado * 68, 6, 12, lado);
}

/** Projétil redondinho: miolo colorido e contorno de perigo. */
export function tiro(cena: Phaser.Scene, nome: string, lado: number, desenhar: (g: G) => void) {
  textura(cena, nome, lado, lado, (g) => {
    g.lineWidth = 2.5;
    g.translate(lado / 2, lado / 2);
    desenhar(g);
  });
}

export function pontas(g: G, n: number, fora: number, dentro: number, cor: string) {
  forma(g, cor, () => {
    for (let i = 0; i < n * 2; i++) {
      const a = (i * Math.PI) / n;
      const r = i % 2 ? dentro : fora;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
  }, fora);
}

export function criarElites(cena: Phaser.Scene) {
  textura(cena, 'elite-zumbidela', 200, 190, (g) => zumbidela(g, false));
  textura(cena, 'elite-zumbidela2', 200, 190, (g) => zumbidela(g, true));
  textura(cena, 'elite-rabiola', 190, 196, rabiola);
  textura(cena, 'elite-espinho', 190, 196, espinho);
  textura(cena, 'elite-ponteiro', 190, 196, ponteiro);
  textura(cena, 'elite-nevasca', 190, 204, nevasca);
  textura(cena, 'elite-brasa', 200, 186, brasa);
  textura(cena, 'elite-espantalho', 190, 196, espantalho);
  textura(cena, 'elite-tinteiro', 190, 196, tinteiro);
  textura(cena, 'elite-tesoura', 190, 196, (g) => tesoura(g, false));
  textura(cena, 'elite-tesoura2', 190, 196, (g) => tesoura(g, true));
  tiro(cena, 'semente', 22, (g) => {
    elipse(g, 0, 0, 7, 10, CORES.perigo);
    elipse(g, 0, -2, 2.5, 4, '#FFD85C', false);
  });
  tiro(cena, 'pingo', 24, (g) => {
    elipse(g, 0, 0, 9.5, 9.5, CORES.perigo);
    elipse(g, 0, 0, 5.5, 5.5, '#303A78', false);
  });
  tiro(cena, 'agulha', 24, (g) => pontas(g, 2, 11, 4, CORES.perigo));
  textura(cena, 'foice', 52, 52, (g) => {
    forma(g, '#D5DCE4', () => {
      g.arc(26, 24, 21, Math.PI * 0.9, Math.PI * 2.1);
      g.quadraticCurveTo(26, 14, 7, 31);
    }, 24, 26, 18);
    traco(g, 7, () => {
      g.moveTo(45, 30);
      g.lineTo(36, 48);
    });
  });
  tiro(cena, 'ferrao', 22, (g) => {
    elipse(g, 0, 0, 8.5, 8.5, CORES.perigo);
    elipse(g, 0, 0, 3.5, 3.5, '#FFD85C', false);
  });
  tiro(cena, 'losango', 24, (g) => pontas(g, 2, 11, 7, CORES.perigo));
  tiro(cena, 'espinhada', 22, (g) => pontas(g, 6, 10, 5, CORES.perigo));
  tiro(cena, 'badalo', 24, (g) => {
    elipse(g, 0, 0, 9.5, 9.5, CORES.perigo);
    elipse(g, 0, 0, 4.5, 4.5, '#FFF6DC');
  });
  tiro(cena, 'floco', 24, (g) => {
    elipse(g, 0, 0, 9, 9, '#FFFFFF');
    pontas(g, 6, 7, 2.5, CORES.perigo);
  });
  tiro(cena, 'faisca-brasa', 22, (g) => {
    pontas(g, 5, 10, 6, CORES.perigo);
    elipse(g, 0, 0, 3.5, 3.5, '#FFD85C', false);
  });
  textura(cena, 'bola-palha', 52, 52, (g) => {
    bola(g, 26, 26, 22, 22, '#C9A46A');
    traco(g, 2.5, () => {
      for (let i = 0; i < 4; i++) g.ellipse(26, 26, 22, 8, (i * Math.PI) / 4, 0, TAU);
    });
  });
  textura(cena, 'bolao-neve', 60, 60, (g) => {
    bola(g, 30, 30, 26, 26, '#F6FCFD');
    traco(g, 2.5, () => g.arc(30, 30, 16, 0.4, 2.2));
  });
  textura(cena, 'pedra-lava', 46, 46, (g) => {
    bola(g, 23, 23, 19, 19, '#5A3A30');
    traco(g, 4, () => {
      g.moveTo(10, 18);
      g.lineTo(22, 26);
      g.lineTo(34, 14);
    });
  });
}
