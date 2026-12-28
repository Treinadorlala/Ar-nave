/** Ajudas de desenho do capítulo 2 e os tiros dos chefes (sempre com o rosa de perigo). */
import type * as Phaser from 'phaser';
import { CORES } from '../config';
import { bola, braco, elipse, estrela, fofura, forma, luva, olho, textura, traco } from '../arte';
import { boca, caminho, sobrancelhas } from '../arte-elites';

export type G = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;

/** Olhos, sobrancelhas e boca, centrados em x = 0. `s` é a escala do rosto. */
export function rosto(g: G, y: number, s = 1, opcoes: { bravo?: boolean; semBoca?: boolean; bochecha?: boolean } = {}) {
  olho(g, -15 * s, y, 11 * s, 14 * s);
  olho(g, 15 * s, y, 11 * s, 14 * s);
  if (opcoes.bravo) sobrancelhas(g, y - 16 * s, 29 * s, 6);
  else
    traco(g, 3, () => {
      for (const lado of [-1, 1]) {
        g.moveTo(lado * 25 * s, y - 19 * s);
        g.quadraticCurveTo(lado * 15 * s, y - 25 * s, lado * 6 * s, y - 18 * s);
      }
    });
  if (opcoes.bochecha) for (const x of [-28, 28]) elipse(g, x * s, y + 16 * s, 7 * s, 4.5 * s, 'rgba(226,112,155,.6)', false);
  if (!opcoes.semBoca) boca(g, y + 26 * s, (opcoes.bravo ? 16 : 12) * s);
}

/** Dois braços com luvas, um de cada lado, a partir de (x, y) até (x + dx, y + dy). */
export function maos(g: G, cor: string, x: number, y: number, dx: number, dy: number, grossura = 8) {
  for (const lado of [-1, 1]) {
    braco(g, cor, [lado * x, y, lado * (x + dx), y, lado * (x + dx * 0.85), y + dy], grossura);
    luva(g, lado * (x + dx * 0.85), y + dy, grossura * 1.4, lado);
  }
}

export function pes(g: G, cor: string, x: number, y: number) {
  for (const lado of [-1, 1]) bola(g, lado * x, y, 13, 8, cor);
}

/** Textura quadrada desenhada em volta do centro. */
export function redondo(cena: Phaser.Scene, nome: string, lado: number, desenhar: (g: G) => void) {
  textura(cena, nome, lado, lado, (g) => {
    g.translate(lado / 2, lado / 2);
    g.lineWidth = 2.5;
    desenhar(g);
  });
}

/** Tiros e objetos das áreas 2 a 5. */
export function tirosDoCeu(cena: Phaser.Scene) {
  const R = CORES.perigo;
  const claro = '#FFE3EE';
  redondo(cena, 'caco', 24, (g) => {
    forma(g, R, () => caminho(g, [0, -10, 7, 3, 0, 10, -7, 3]), 10, 0, 0);
    elipse(g, -2, -1, 1.5, 3, claro, false);
  });
  redondo(cena, 'agulha-c2', 28, (g) => {
    forma(g, R, () => caminho(g, [0, -12, 5, 0, 0, 12, -5, 0]), 10, 0, 0);
    bola(g, 0, 0, 3, 3, '#FFD85C');
  });
  redondo(cena, 'floco-c2', 24, (g) => {
    estrela(g, 0, 0, 6, 10, 5.5, R, 41);
    elipse(g, 0, 0, 3, 3, '#DCEFF6', false);
  });
  redondo(cena, 'bolinha', 22, (g) => {
    bola(g, 0, 0, 8.5, 8.5, R);
    traco(g, 2, () => g.arc(0, 0, 5, 0.3, 2.4));
    elipse(g, -3, -3, 2.5, 2.5, claro, false);
  });
  redondo(cena, 'bola-foca', 58, (g) => {
    g.lineWidth = 3.5;
    bola(g, 0, 0, 25, 25, R);
    for (const [a, cor] of [[0, '#FFD85C'], [2.1, '#7AE0B8'], [4.2, '#9FD8FF']] as const)
      forma(g, cor, () => {
        g.moveTo(0, 0);
        g.arc(0, 0, 19, a, a + 1);
        g.closePath();
      }, 14, 0, 0);
    bola(g, 0, 0, 6, 6, '#FFF6E0');
  });
  redondo(cena, 'piao-bala', 58, (g) => {
    g.lineWidth = 3.5;
    forma(g, R, () => caminho(g, [-24, -10, 24, -10, 4, 24, -4, 24]), 26, 0, 0);
    bola(g, 0, -10, 24, 8, '#FFD85C');
    bola(g, 0, -20, 6, 7, R);
    traco(g, 3, () => {
      g.moveTo(-17, -1);
      g.lineTo(17, -1);
    });
  });
  redondo(cena, 'macaquinho', 48, (g) => {
    for (const x of [-16, 16]) bola(g, x, -4, 7, 8, '#8A5A38');
    bola(g, 0, 0, 16, 17, R);
    bola(g, 0, 3, 11, 10, '#F6D9B0');
    olho(g, -5, 0, 4, 5);
    olho(g, 5, 0, 4, 5);
    traco(g, 2, () => g.arc(0, 6, 5, 0.3, 2.8));
    forma(g, '#FFD85C', () => g.rect(-7, -22, 14, 8), 8, 0, -18);
  });
  redondo(cena, 'pomba', 30, (g) => {
    forma(g, R, () => {
      g.moveTo(0, 12);
      g.bezierCurveTo(-7, 6, -14, 2, -13, -9);
      g.quadraticCurveTo(-5, -6, 0, -11);
      g.quadraticCurveTo(5, -6, 13, -9);
      g.bezierCurveTo(14, 2, 7, 6, 0, 12);
    }, 14, 0, 0);
    elipse(g, 0, 0, 3.5, 6, '#FFF6E0', false);
  });
  redondo(cena, 'baralho', 52, (g) => {
    g.lineWidth = 3.5;
    forma(g, R, () => g.roundRect(-17, -23, 34, 46, 5), 28, 0, 0);
    forma(g, '#FFFDF4', () => g.roundRect(-11, -17, 22, 34, 3), 18, 0, 0);
    estrela(g, 0, 0, 5, 9, 4, R, 7);
  });
  redondo(cena, 'estrela-tiro', 28, (g) => {
    estrela(g, 0, 0, 5, 12, 6, R, 13);
    elipse(g, 0, 0, 3, 3, claro, false);
  });
  redondo(cena, 'argola-fogo', 28, (g) => {
    bola(g, 0, 0, 11, 11, R);
    elipse(g, 0, 0, 5.5, 5.5, '#FFD85C');
  });
  redondo(cena, 'lampada', 26, (g) => {
    bola(g, 0, 2, 8.5, 8.5, R);
    forma(g, '#C9CFD8', () => g.rect(-4, -11, 8, 6), 6, 0, -8);
    elipse(g, -3, 0, 2, 3, claro, false);
  });
  redondo(cena, 'roda-solta', 80, (g) => {
    g.lineWidth = 3.5;
    bola(g, 0, 0, 36, 36, R);
    elipse(g, 0, 0, 27, 27, '#2B1D45');
    g.save();
    g.strokeStyle = '#FFD85C';
    traco(g, 4, () => {
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        g.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
        g.lineTo(-Math.cos(a) * 26, -Math.sin(a) * 26);
      }
    });
    g.restore();
    bola(g, 0, 0, 8, 8, '#FFD85C');
  });
  redondo(cena, 'cometa-bala', 56, (g) => {
    g.lineWidth = 3.5;
    forma(g, '#FFD85C', () => caminho(g, [-20, -6, -10, -27, -2, -14, 8, -27, 14, -12, 24, -18, 18, 2]), 22, 0, -12);
    bola(g, 0, 4, 20, 20, R);
    elipse(g, -6, -1, 5, 4, claro, false);
  });
  redondo(cena, 'poeira', 26, (g) => {
    fofura(g, R, [[-5, 2, 6], [3, -4, 6], [5, 4, 5]]);
    elipse(g, 0, 0, 3, 3, '#E9DCC0', false);
  });
  redondo(cena, 'semente-c2', 24, (g) => {
    g.rotate(0.4);
    bola(g, 0, 0, 6.5, 10, R);
    elipse(g, -2, -3, 2, 3.5, '#F4F8FA', false);
  });
  redondo(cena, 'toque', 26, (g) => {
    bola(g, 0, 0, 10.5, 10.5, R);
    traco(g, 2.5, () => {
      g.arc(0, 4, 8, 3.9, 5.5);
    });
    elipse(g, 0, 2, 3, 3, claro, false);
  });
  redondo(cena, 'raio-lente', 28, (g) => {
    forma(g, R, () => g.roundRect(-5, -13, 10, 26, 5), 12, 0, 0);
    elipse(g, 0, -5, 2.5, 5, '#AEE8FF', false);
  });
  redondo(cena, 'pedra-lua', 60, (g) => {
    g.lineWidth = 3.5;
    forma(g, R, () => caminho(g, [-10, -24, 13, -22, 26, -4, 18, 19, -4, 26, -23, 13, -25, -9]), 28, 0, 0);
    bola(g, 0, 0, 18, 17, '#C9C4D6');
    for (const [x, y, r] of [[-7, -5, 5], [8, 4, 4], [-2, 9, 3]]) elipse(g, x, y, r, r, '#A79FBC');
  });
  redondo(cena, 'meia-lua', 28, (g) => {
    forma(g, R, () => {
      g.arc(0, 0, 11, 0.7, 5.6);
      g.quadraticCurveTo(-4, 0, 8.4, 7.1);
    }, 12, 0, 0);
  });
  redondo(cena, 'decreto', 26, (g) => {
    forma(g, R, () => g.roundRect(-9, -10, 18, 20, 3), 12, 0, 0);
    forma(g, '#FFFDF4', () => g.rect(-5, -6, 10, 12), 8, 0, 0);
    elipse(g, 0, 0, 2.5, 2.5, R, false);
  });
  redondo(cena, 'areia', 22, (g) => {
    bola(g, 0, 0, 8.5, 8.5, R);
    for (const [x, y] of [[-2, -2], [3, 0], [-1, 3]]) elipse(g, x, y, 1.8, 1.8, '#FFD85C', false);
  });
  redondo(cena, 'lasca-c2', 26, (g) => {
    forma(g, R, () => caminho(g, [-9, 9, 0, -12, 9, 9, 0, 3]), 12, 0, 0);
    elipse(g, 0, -2, 2, 4, '#E9C46A', false);
  });
  redondo(cena, 'lapis', 48, (g) => {
    g.lineWidth = 3;
    forma(g, R, () => g.rect(-8, -20, 16, 30), 20, 0, -5);
    forma(g, '#E9C46A', () => caminho(g, [-8, 10, 8, 10, 0, 23]), 10, 0, 14);
    forma(g, '#3A3544', () => caminho(g, [-3, 18, 3, 18, 0, 23]), 4, 0, 20);
    forma(g, '#C9CFD8', () => g.rect(-8, -22, 16, 6), 8, 0, -19);
  });
  redondo(cena, 'no-de-rede', 24, (g) => {
    bola(g, 0, 0, 8.5, 8.5, R);
    traco(g, 1.8, () => {
      g.moveTo(-8, -8);
      g.lineTo(8, 8);
      g.moveTo(8, -8);
      g.lineTo(-8, 8);
    });
  });
  redondo(cena, 'rede', 66, (g) => {
    g.lineWidth = 3.5;
    bola(g, 0, 0, 29, 29, R);
    elipse(g, 0, 0, 22, 22, '#3A2F55');
    g.save();
    g.strokeStyle = '#F6E7C4';
    traco(g, 2.5, () => {
      for (const d of [-13, 0, 13]) {
        g.moveTo(d, -19);
        g.lineTo(d, 19);
        g.moveTo(-19, d);
        g.lineTo(19, d);
      }
    });
    g.restore();
  });
  redondo(cena, 'carta-tiro', 30, (g) => {
    forma(g, R, () => g.roundRect(-12, -9, 24, 18, 3), 14, 0, 0);
    traco(g, 2, () => {
      g.moveTo(-12, -9);
      g.lineTo(0, 2);
      g.lineTo(12, -9);
    });
  });
  redondo(cena, 'dobra', 28, (g) => {
    forma(g, R, () => caminho(g, [-11, -8, 12, -3, -3, 11]), 12, 0, 0);
    forma(g, '#2B1D45', () => caminho(g, [-5, -3, 5, -1, -2, 6]), 6, 0, 0);
  });
  redondo(cena, 'selo-pesado', 64, (g) => {
    g.lineWidth = 3.5;
    forma(g, R, () => g.roundRect(-26, -28, 52, 56, 6), 32, 0, 0);
    forma(g, '#FFFDF4', () => g.rect(-18, -20, 36, 40), 24, 0, 0);
    estrela(g, 0, 0, 6, 14, 7, '#2B1D45', 29);
  });
  redondo(cena, 'farelo', 24, (g) => {
    forma(g, R, () => caminho(g, [-8, -6, 3, -10, 10, -1, 5, 9, -6, 7]), 10, 0, 0);
    elipse(g, -1, -1, 3.5, 2.5, '#FDFAF4', false);
  });
}

export { boca, caminho, sobrancelhas };
