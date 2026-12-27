/**
 * A novidade da Área 1 do capítulo 2: bancos de neblina que escondem um pedaço do céu.
 * Ficam por cima dos inimigos, meio transparentes, e por baixo dos aviões, dos tiros e dos avisos.
 */
import type * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO } from '../config';

/** Profundidade: acima dos inimigos (1) e abaixo dos aviões (2) e dos tiros (3), que nunca somem. */
const CAMADA = 1.5;
export const ACIMA_DA_NEVOA = 3.6;

/** `onda`: alturas (fração da tela) enquanto há só inimigos comuns; `chefe`: com o chefe em cena, a neblina desce. */
const BANCOS = [
  { onda: 0.2, chefe: 0.4, velocidade: 17, escala: 1.15 },
  { onda: 0.34, chefe: 0.5, velocidade: -23, escala: 0.95 },
  { onda: 0.49, chefe: 0.6, velocidade: 13, escala: 1.05 },
];

export function criarNevoa(cena: Phaser.Scene, altura: () => number, forca: number) {
  const bancos = BANCOS.map((b, i) => ({
    ...b,
    img: cena.add.image((i * 190 + 60) % LARGURA, altura() * b.onda, 'nevoa').setScale(b.escala / RESOLUCAO * 1.1).setDepth(CAMADA).setAlpha(forca),
  }));
  return {
    mover(dt: number, comChefe: boolean) {
      for (const b of bancos) {
        b.img.x += b.velocidade * dt;
        const meia = b.img.displayWidth / 2;
        // sai por um lado e volta pelo outro
        if (b.img.x - meia > LARGURA) b.img.x = -meia;
        if (b.img.x + meia < 0) b.img.x = LARGURA + meia;
        const meta = altura() * (comChefe ? b.chefe : b.onda);
        b.img.y += (meta - b.img.y) * Math.min(1, dt * 1.5);
      }
    },
  };
}
