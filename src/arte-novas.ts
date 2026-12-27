/** Desenhos das áreas 4 e 5: chefes, inimigos, tiros e os reforços e especiais novos. Tudo original. */
import type * as Phaser from 'phaser';
import { CORES } from './config';
import { bola, elipse, estrela, forma, luva, olho, textura, traco } from './arte';
import { boca, caminho, pontas, sobrancelhas, tiro } from './arte-elites';

type G = CanvasRenderingContext2D;

const TAU = Math.PI * 2;

function cara(g: G, y: number, afastado = 17, tamanho = 13) {
  olho(g, -afastado, y, tamanho, tamanho * 1.25);
  olho(g, afastado, y, tamanho, tamanho * 1.25);
  sobrancelhas(g, y - tamanho - 5, afastado + 15);
}

function maos(g: G, x: number, y: number, r = 12) {
  for (const lado of [-1, 1]) luva(g, lado * x, y, r, lado);
}

function lamparina(g: G) {
  g.translate(95, 98);
  traco(g, 4, () => {
    g.moveTo(0, -92);
    g.lineTo(0, -68);
  });
  forma(g, '#C9452F', () => g.ellipse(0, 0, 60, 62, 0, 0, TAU), 62, 0, 0);
  traco(g, 2.5, () => {
    for (const r of [18, 40]) g.ellipse(0, 0, r, 62, 0, 0, TAU);
  });
  for (const y of [-64, 62]) forma(g, '#C99A3D', () => g.roundRect(-32, y - 9, 64, 18, 6), 34, 0, y);
  forma(g, '#FFD85C', () => caminho(g, [-14, 71, 14, 71, 8, 92, 0, 80, -8, 92]), 14, 0, 80);
  cara(g, -8);
  boca(g, 28, 17);
  maos(g, 74, 14);
}

function bambu(g: G) {
  g.translate(95, 95);
  forma(g, '#5E8A4A', () => g.rect(58, -84, 11, 170), 30, 63, 0);
  traco(g, 3, () => {
    for (const y of [-50, -10, 30, 66]) {
      g.moveTo(58, y);
      g.lineTo(69, y);
    }
  });
  for (const x of [-38, 38]) bola(g, x, -58, 19, 19, '#2B2530');
  for (const x of [-26, 26]) bola(g, x, 72, 22, 16, '#2B2530');
  bola(g, 0, 36, 52, 44, '#F6F1E4');
  forma(g, '#C9452F', () => g.rect(-48, 42, 96, 12), 50, 0, 48);
  bola(g, 0, -20, 55, 48, '#FFFDF4');
  for (const x of [-22, 22]) elipse(g, x, -26, 17, 20, '#2B2530', false);
  cara(g, -26, 21, 11);
  elipse(g, 0, -4, 8, 5, '#2B2530');
  boca(g, 11, 11);
  maos(g, 62, 26, 14);
}

function carpa(g: G) {
  g.translate(100, 90);
  forma(g, '#F08A2E', () => caminho(g, [42, 0, 92, -40, 76, 0, 92, 40]), 40, 66, 0);
  forma(g, '#F6B25C', () => g.ellipse(-2, -48, 30, 18, -0.3, 0, TAU), 30, -2, -48);
  forma(g, '#F6F1E4', () => g.ellipse(-12, 4, 72, 52, 0, 0, TAU), 74, -12, 4);
  for (const [x, y, rx] of [[14, -20, 22], [30, 20, 16], [-34, 32, 14]]) elipse(g, x, y, rx, rx * 0.7, '#E06A2E', false);
  forma(g, '#F6B25C', () => g.ellipse(10, 46, 24, 12, 0.5, 0, TAU), 24, 10, 46);
  g.save();
  g.translate(-32, 0);
  cara(g, -12, 19, 13);
  boca(g, 24, 13);
  traco(g, 3, () => {
    for (const lado of [-1, 1]) {
      g.moveTo(lado * 14, 16);
      g.quadraticCurveTo(lado * 34, 24, lado * 30, 42);
    }
  });
  g.restore();
}

function zabumba(g: G) {
  g.translate(95, 95);
  for (const lado of [-1, 1]) {
    traco(g, 7, () => {
      g.moveTo(lado * 62, 4);
      g.lineTo(lado * 84, -52);
    });
    bola(g, lado * 84, -54, 10, 10, '#F6F1E4');
    forma(g, '#2B2530', () => g.ellipse(lado * 28, 76, 22, 10, 0, 0, TAU), 20, lado * 28, 76);
  }
  forma(g, '#B8432F', () => g.roundRect(-62, -34, 124, 94, 20), 80, 0, 12);
  traco(g, 3, () => {
    for (let x = -52; x < 52; x += 26) {
      g.moveTo(x, -30);
      g.lineTo(x + 13, 56);
      g.lineTo(x + 26, -30);
    }
  });
  for (const y of [-34, 58]) forma(g, '#E9DCC0', () => g.roundRect(-66, y - 7, 132, 14, 6), 66, 0, y);
  cara(g, -2);
  boca(g, 34, 18);
  forma(g, '#C9973F', () => caminho(g, [-40, -42, -26, -74, 26, -74, 40, -42]), 40, 0, -58);
  forma(g, '#7A4A2A', () => g.ellipse(0, -42, 56, 9, 0, 0, TAU), 56, 0, -42);
  maos(g, 72, 16);
}

function rojao(g: G, bravo: boolean) {
  g.translate(105, 115);
  traco(g, 8, () => {
    g.moveTo(0, 62);
    g.lineTo(0, 108);
  });
  forma(g, '#FFD85C', () => caminho(g, [-30, 66, -16, 92, -6, 74, 4, 100, 12, 74, 24, 90, 30, 66]), 30, 0, 80);
  for (const lado of [-1, 1]) forma(g, '#2F4668', () => caminho(g, [lado * 42, 26, lado * 74, 68, lado * 40, 62]), 30, lado * 54, 52);
  forma(g, '#C9452F', () => g.roundRect(-46, -52, 92, 118, 16), 70, 0, 6);
  g.fillStyle = '#FFF0D0';
  for (const y of [-34, 44]) g.fillRect(-44, y, 88, 11);
  forma(g, bravo ? '#5A2438' : '#2F4668', () => caminho(g, [-58, -48, 0, -110, 58, -48]), 56, 0, -68);
  estrela(g, 0, -76, 5, 15, 7, '#FFD85C', 3);
  cara(g, -10);
  boca(g, 26, bravo ? 24 : 16);
  maos(g, 72, 6, 14);
}

function chaveiro(g: G) {
  g.translate(95, 100);
  traco(g, 6, () => g.arc(58, 24, 18, 0, TAU));
  for (const [x, a] of [[50, 0.3], [66, -0.2], [74, -0.7]]) {
    g.save();
    g.translate(x, 40);
    g.rotate(a);
    forma(g, '#E9B23A', () => caminho(g, [-4, 0, 4, 0, 4, 40, 13, 40, 13, 48, -4, 48]), 30, 0, 24);
    g.restore();
  }
  for (const x of [-22, 22]) forma(g, '#2B2530', () => g.ellipse(x, 80, 20, 10, 0, 0, TAU), 20, x, 80);
  forma(g, '#4A5A7A', () => caminho(g, [-44, -6, 44, -6, 52, 74, -52, 74]), 60, 0, 34);
  for (const y of [14, 34, 54]) elipse(g, 0, y, 4.5, 4.5, '#E9B23A');
  bola(g, 0, -28, 40, 38, '#E3B98A');
  cara(g, -30, 15, 11);
  forma(g, '#6A4A3A', () => g.ellipse(0, -8, 26, 9, 0, 0, TAU), 26, 0, -8);
  forma(g, '#2F4668', () => caminho(g, [-42, -56, -34, -90, 34, -90, 42, -56]), 40, 0, -72);
  forma(g, '#1F2A3A', () => g.roundRect(-46, -60, 92, 12, 5), 46, 0, -54);
  estrela(g, 0, -75, 5, 10, 5, '#FFD85C', 5);
  maos(g, 66, 12);
}

function sapo(g: G) {
  g.translate(100, 92);
  for (const lado of [-1, 1]) {
    forma(g, '#4F8A50', () => g.ellipse(lado * 64, 44, 26, 18, lado * 0.5, 0, TAU), 26, lado * 64, 44);
    bola(g, lado * 34, -42, 24, 24, '#6BA85A');
  }
  bola(g, 0, 10, 72, 54, '#6BA85A');
  elipse(g, 0, 36, 46, 26, '#D8E8A0', false);
  olho(g, -34, -44, 15, 17);
  olho(g, 34, -44, 15, 17);
  sobrancelhas(g, -68, 52);
  boca(g, 8, 36);
  forma(g, '#FFFDF4', () => g.rect(-22, 40, 44, 32), 30, 0, 56);
  forma(g, CORES.perigo, () => g.ellipse(0, 56, 10, 10, 0, 0, TAU), 10, 0, 56);
  maos(g, 82, 2);
}

function mariposa(g: G, bate: boolean) {
  g.translate(105, 92);
  for (const lado of [-1, 1]) {
    g.save();
    g.scale(lado * (bate ? 0.72 : 1), 1);
    forma(g, '#9A7A9A', () => caminho(g, [8, -20, 96, -68, 84, -16, 92, -2, 66, 6]), 60, 60, -30);
    forma(g, '#B89AB0', () => caminho(g, [8, 10, 80, 16, 70, 34, 80, 48, 40, 62]), 50, 44, 34);
    elipse(g, 64, -34, 13, 13, '#F2CE7E');
    elipse(g, 64, -34, 5, 5, CORES.tinta, false);
    g.restore();
    traco(g, 4, () => {
      g.moveTo(lado * 12, -46);
      g.quadraticCurveTo(lado * 20, -82, lado * 46, -78);
    });
  }
  bola(g, 0, 22, 27, 48, '#6E5468');
  traco(g, 3, () => {
    for (const y of [32, 46]) {
      g.moveTo(-22, y);
      g.lineTo(22, y);
    }
  });
  bola(g, 0, -22, 34, 32, '#D9C7C0');
  cara(g, -24, 14, 11);
  boca(g, 0, 11);
}

function cadeado(g: G) {
  g.translate(95, 100);
  traco(g, 26, () => g.arc(0, -36, 42, Math.PI, TAU));
  g.save();
  g.strokeStyle = '#C9CFD8';
  traco(g, 17, () => g.arc(0, -36, 42, Math.PI, TAU));
  g.restore();
  for (const x of [-28, 28]) forma(g, '#2B2530', () => g.ellipse(x, 78, 20, 10, 0, 0, TAU), 20, x, 78);
  forma(g, '#C9A43A', () => g.roundRect(-66, -36, 132, 108, 22), 80, 0, 18);
  cara(g, -6);
  boca(g, 25, 14);
  elipse(g, 0, 52, 9, 9, CORES.tinta, false);
  forma(g, CORES.tinta, () => caminho(g, [-4, 54, 4, 54, 7, 68, -7, 68]), 8, 0, 60);
  maos(g, 78, 20, 13);
}

function engrenagem(g: G) {
  g.translate(95, 95);
  estrela(g, 0, 0, 11, 80, 64, '#8C9A96', 9);
  bola(g, 0, 0, 56, 56, '#B9C2C8');
  for (const [x, y] of [[-40, -24], [40, -24], [-40, 28], [40, 28]]) elipse(g, x, y, 4, 4, '#5A646C');
  cara(g, -8);
  boca(g, 26, 17);
  forma(g, '#B8432F', () => caminho(g, [-30, -46, -22, -76, 22, -76, 30, -46]), 30, 0, -62);
  elipse(g, 0, -61, 6, 6, '#FFD85C');
  maos(g, 82, 10);
}

/** um avião de carteiro feito de sombra */
function sombra(g: G) {
  g.translate(105, 95);
  for (const lado of [-1, 1]) {
    forma(g, '#3A2F5A', () => caminho(g, [lado * 20, -16, lado * 98, -36, lado * 92, 8, lado * 20, 22]), 50, lado * 56, -8);
    elipse(g, lado * 70, -12, 9, 9, CORES.perigo);
  }
  forma(g, '#3A2F5A', () => caminho(g, [-12, -46, 0, -86, 12, -46]), 30, 0, -60);
  bola(g, 0, 4, 46, 52, '#4B3F72');
  cara(g, -10, 16, 13);
  boca(g, 24, 18);
  traco(g, 6, () => {
    g.moveTo(-34, 60);
    g.lineTo(34, 60);
  });
  forma(g, '#2B2236', () => g.ellipse(0, -38, 36, 15, 0, Math.PI, TAU), 34, 0, -46);
}

/** Conde Extravio: um saco de cartas perdidas com cartola e monóculo. */
function extravio(g: G, bravo: boolean) {
  g.translate(125, 135);
  for (const [x, y, a] of [[-104, -40, -0.5], [100, -56, 0.6], [-96, 52, 0.4], [104, 40, -0.3]]) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    forma(g, '#FFFDF4', () => g.rect(-16, -11, 32, 22), 18, 0, 0);
    traco(g, 2, () => {
      g.moveTo(-16, -11);
      g.lineTo(0, 3);
      g.lineTo(16, -11);
    });
    g.restore();
  }
  forma(g, '#2B2236', () => caminho(g, [-70, -10, -96, 96, -50, 82, -20, 104, 0, 82, 20, 104, 50, 82, 96, 96, 70, -10]), 100, 0, 50);
  forma(g, bravo ? '#7A3048' : '#6E628A', () => {
    g.moveTo(-30, -42);
    g.bezierCurveTo(-96, -10, -88, 82, 0, 82);
    g.bezierCurveTo(88, 82, 96, -10, 30, -42);
    g.closePath();
  }, 90, 0, 18);
  forma(g, '#E9B23A', () => g.roundRect(-36, -50, 72, 16, 7), 36, 0, -42);
  forma(g, '#2B2530', () => g.rect(-32, -112, 64, 58), 50, 0, -84);
  forma(g, '#2B2530', () => g.ellipse(0, -54, 54, 10, 0, 0, TAU), 54, 0, -54);
  g.fillStyle = CORES.perigo;
  g.fillRect(-30, -68, 60, 10);
  cara(g, -2, 22, 15);
  traco(g, 3, () => {
    g.arc(22, -2, 22, 0, TAU);
    g.moveTo(42, 10);
    g.quadraticCurveTo(52, 36, 40, 56);
  });
  boca(g, 42, bravo ? 34 : 24);
  maos(g, 92, 22, 15);
}

/** Lanterninha: o inimigo do Festival. */
function lanterninha(g: G) {
  g.translate(32, 34);
  g.lineWidth = 3;
  traco(g, 3, () => {
    g.moveTo(0, -30);
    g.lineTo(0, -22);
  });
  forma(g, '#E9A63A', () => g.ellipse(0, 0, 24, 22, 0, 0, TAU), 24, 0, 0);
  traco(g, 1.5, () => g.ellipse(0, 0, 11, 22, 0, 0, TAU));
  for (const y of [-22, 22]) forma(g, '#8A4A38', () => g.roundRect(-12, y - 5, 24, 9, 3), 12, 0, y);
  olho(g, -8, -3, 6, 8);
  olho(g, 8, -3, 6, 8);
  sobrancelhas(g, -11, 15, 3);
  elipse(g, 0, 11, 5, 3.5, '#4A1420');
}

/** Traça: o inimigo do Extravio. */
function tracinha(g: G, bate: boolean) {
  g.translate(32, 28);
  g.lineWidth = 3;
  for (const lado of [-1, 1]) forma(g, '#B89AB0', () => g.ellipse(lado * 18, bate ? -12 : 0, 15, 10, lado * (bate ? -0.7 : -0.1), 0, TAU), 15, lado * 18, -4);
  bola(g, 0, 4, 13, 17, '#6E5468');
  olho(g, -5, -1, 5, 6.5);
  olho(g, 5, -1, 5, 6.5);
  sobrancelhas(g, -9, 11, 3);
}

function icone(cena: Phaser.Scene, nome: string, desenhar: (g: G) => void) {
  textura(cena, nome, 48, 48, (g) => {
    g.lineWidth = 2.5;
    g.translate(24, 24);
    desenhar(g);
  });
}

function dragao(g: G) {
  g.translate(48, 36);
  g.lineWidth = 3;
  for (const [x, r] of [[-30, 9], [-17, 12], [-2, 14]]) bola(g, x, 4, r, r, x === -17 ? '#FFD85C' : '#5E9C4A');
  bola(g, 20, -2, 19, 17, '#5E9C4A');
  forma(g, '#C9452F', () => caminho(g, [6, -14, 12, -30, 20, -18, 30, -30, 32, -14]), 14, 20, -20);
  olho(g, 17, -5, 5, 7);
  olho(g, 29, -5, 5, 7);
  elipse(g, 27, 9, 8, 4, '#4A1420');
}

function cometa(g: G) {
  g.translate(32, 32);
  g.lineWidth = 3;
  forma(g, '#F08A2E', () => caminho(g, [-8, -13, -30, -28, -18, -6, -30, -4, -10, 8]), 20, -18, -10);
  estrela(g, 4, 4, 5, 22, 11, '#FFD85C', 7);
  elipse(g, 4, 5, 6, 6, '#B8432F');
}

export function criarNovas(cena: Phaser.Scene) {
  textura(cena, 'elite-lamparina', 190, 196, lamparina);
  textura(cena, 'elite-bambu', 190, 196, bambu);
  textura(cena, 'elite-carpa', 200, 180, carpa);
  textura(cena, 'elite-zabumba', 190, 196, zabumba);
  textura(cena, 'rojao', 210, 232, (g) => rojao(g, false));
  textura(cena, 'rojao-bravo', 210, 232, (g) => rojao(g, true));
  textura(cena, 'elite-chaveiro', 190, 200, chaveiro);
  textura(cena, 'elite-sapo', 200, 180, sapo);
  textura(cena, 'elite-mariposa', 210, 184, (g) => mariposa(g, false));
  textura(cena, 'elite-mariposa2', 210, 184, (g) => mariposa(g, true));
  textura(cena, 'elite-cadeado', 190, 196, cadeado);
  textura(cena, 'elite-engrenagem', 190, 196, engrenagem);
  textura(cena, 'elite-sombra', 210, 180, sombra);
  textura(cena, 'extravio', 250, 260, (g) => extravio(g, false));
  textura(cena, 'extravio-bravo', 250, 260, (g) => extravio(g, true));

  textura(cena, 'lanterna', 64, 68, lanterninha);
  textura(cena, 'traca', 64, 56, (g) => tracinha(g, false));
  textura(cena, 'traca2', 64, 56, (g) => tracinha(g, true));

  // tiros inimigos: sempre com o rosa de perigo
  tiro(cena, 'lasca', 24, (g) => pontas(g, 2, 11, 5, CORES.perigo));
  tiro(cena, 'bolha-lago', 26, (g) => {
    elipse(g, 0, 0, 10.5, 10.5, CORES.perigo);
    elipse(g, 0, 0, 6.5, 6.5, '#BFE4F0', false);
    elipse(g, -2.5, -2.5, 2, 2, '#FFFFFF', false);
  });
  tiro(cena, 'chave', 24, (g) => {
    elipse(g, 0, -5, 6, 6, CORES.perigo);
    forma(g, CORES.perigo, () => caminho(g, [-2.5, 0, 2.5, 0, 2.5, 4, 7, 4, 7, 8, 2.5, 8, 2.5, 11, -2.5, 11]), 8, 0, 6);
    elipse(g, 0, -5, 2.5, 2.5, '#FFD85C', false);
  });
  tiro(cena, 'dente', 24, (g) => {
    pontas(g, 8, 11, 7.5, CORES.perigo);
    elipse(g, 0, 0, 3, 3, '#FFF6DC', false);
  });
  tiro(cena, 'po', 24, (g) => {
    elipse(g, 0, 0, 9.5, 9.5, CORES.perigo);
    for (const [x, y] of [[-3, -2], [3, 1], [-1, 4]]) elipse(g, x, y, 2, 2, '#D9C7C0', false);
  });
  tiro(cena, 'sombrinha', 26, (g) => {
    elipse(g, 0, 0, 10.5, 10.5, CORES.perigo);
    elipse(g, 1, 1, 7, 7, '#2B2236', false);
  });
  textura(cena, 'foguetinho', 48, 48, (g) => {
    g.translate(24, 24);
    g.lineWidth = 2.5;
    forma(g, CORES.perigo, () => caminho(g, [0, -20, 10, -4, 10, 12, -10, 12, -10, -4]), 18, 0, 0);
    forma(g, '#FFD85C', () => caminho(g, [-7, 13, 0, 23, 7, 13]), 8, 0, 16);
  });

  // tiro do Quindim e os reforços novos da partida
  textura(cena, 'gota-quindim', 16, 24, (g) => {
    g.lineWidth = 2;
    forma(g, '#FFC83A', () => {
      g.moveTo(8, 2);
      g.quadraticCurveTo(15, 14, 8, 21);
      g.quadraticCurveTo(1, 14, 8, 2);
    }, 9, 8, 14);
  });
  textura(cena, 'quindao', 140, 120, (g) => {
    g.translate(70, 60);
    forma(g, '#C9813A', () => g.ellipse(0, 34, 60, 18, 0, 0, TAU), 60, 0, 34);
    forma(g, '#FFC83A', () => {
      g.moveTo(-56, 30);
      g.bezierCurveTo(-56, -68, 56, -68, 56, 30);
      g.quadraticCurveTo(0, 50, -56, 30);
    }, 60, 0, 0);
    elipse(g, -22, -18, 12, 7, 'rgba(255,255,240,.75)', false);
    olho(g, -13, 2, 9, 12);
    olho(g, 13, 2, 9, 12);
    traco(g, 3, () => g.arc(0, 14, 13, 0.3, 2.84));
  });
  textura(cena, 'dragao', 96, 72, dragao);
  textura(cena, 'bala-canhao', 36, 36, (g) => {
    g.lineWidth = 2.5;
    bola(g, 18, 18, 14, 14, '#3A4256');
    forma(g, '#FFFDF4', () => g.rect(11, 14, 14, 10), 8, 18, 19);
  });
  textura(cena, 'cometa', 64, 64, cometa);

  icone(cena, 'hab-dragao', (g) => {
    g.scale(0.55, 0.55);
    g.translate(-48, -36);
    dragao(g);
  });
  icone(cena, 'hab-canhao', (g) => {
    forma(g, '#2F4668', () => caminho(g, [-10, 6, 2, -20, 18, -12, 6, 14]), 18, 4, -4);
    bola(g, -4, 12, 11, 11, '#8A5A38');
    elipse(g, -4, 12, 3.5, 3.5, '#C9A46A');
  });
  icone(cena, 'hab-cometa', (g) => {
    g.scale(0.72, 0.72);
    g.translate(-32, -32);
    cometa(g);
  });
  icone(cena, 'hab-espelho', (g) => {
    forma(g, '#C9A43A', () => g.ellipse(0, -3, 17, 19, 0, 0, TAU), 19, 0, -3);
    forma(g, '#BFE4F0', () => g.ellipse(0, -3, 11, 13, 0, 0, TAU), 13, 0, -3);
    traco(g, 3, () => {
      g.moveTo(-5, -8);
      g.lineTo(2, -13);
    });
    forma(g, '#8A5A38', () => g.rect(-3, 16, 6, 8), 6, 0, 20);
  });

  const disco = (g: G, cor: string) => bola(g, 0, 0, 20, 20, cor);
  icone(cena, 'especial-quindao', (g) => {
    disco(g, '#F6E7C4');
    forma(g, '#FFC83A', () => {
      g.moveTo(-14, 8);
      g.bezierCurveTo(-14, -18, 14, -18, 14, 8);
      g.closePath();
    }, 16, 0, -2);
    forma(g, '#C9813A', () => g.ellipse(0, 9, 15, 4, 0, 0, TAU), 14, 0, 9);
  });
  icone(cena, 'especial-fogos', (g) => {
    disco(g, '#2F3A66');
    estrela(g, -4, -3, 8, 13, 5, '#FFD85C', 11);
    estrela(g, 9, 8, 6, 8, 3, '#F08AB0', 13);
  });
  icone(cena, 'especial-redemoinho', (g) => {
    disco(g, '#9FD8D0');
    traco(g, 3.5, () => {
      for (let i = 0; i <= 40; i++) {
        const a = i * 0.34;
        const r = 2 + i * 0.36;
        if (!i) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
    });
  });
}
