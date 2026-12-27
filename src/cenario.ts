/** Fundo pintado em camadas: céu, ilhas lá embaixo e nuvens passando. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO } from './config';

type Camada = { img: Phaser.GameObjects.Image; velocidade: number };

export function criarCenario(cena: Phaser.Scene, altura: () => number, comIlhas = true, ilha = 0) {
  const ceu = cena.add.image(0, 0, ilha === 1 ? 'ceu-tarde' : 'ceu').setOrigin(0).setDepth(-5);
  const noite = cena.add.image(0, 0, 'ceu-noite').setOrigin(0).setDepth(-4.9).setAlpha(0);
  const ajustar = () => {
    ceu.setDisplaySize(LARGURA, altura());
    noite.setDisplaySize(LARGURA, altura());
  };
  ajustar();

  const ilhas: Camada[] = (comIlhas ? [0, 1, 2] : []).map((i) => ({
    img: cena.add
      .image([80, 320, 120][i], altura() * [0.3, 0.68, 1.05][i], `ilha${ilha === 1 ? 1 : i}`)
      .setScale([0.9, 0.62, 0.75][i] / RESOLUCAO * 1.1)
      .setAlpha(0.92)
      .setTint(0xdfe4e6)
      .setDepth(-3),
    velocidade: [20, 13, 16][i],
  }));
  const nuvens: Camada[] = Array.from({ length: 6 }, (_, i) => ({
    img: cena.add
      .image((i * 157 + 40) % LARGURA, (i * 233) % altura(), 'nuvem')
      .setScale((0.6 + (i % 3) * 0.35) / RESOLUCAO * 1.2)
      .setAlpha(i % 3 === 2 ? 0.55 : 0.8)
      .setDepth(-2),
    velocidade: 30 + (i % 3) * 34,
  }));
  let anoiteceu = false;

  return {
    ajustar,
    mover(dt: number) {
      for (const c of [...ilhas, ...nuvens]) {
        c.img.y += c.velocidade * dt;
        const meia = c.img.displayHeight / 2;
        if (c.img.y - meia > altura()) {
          c.img.y = -meia;
          c.img.x = 40 + Math.random() * (LARGURA - 80);
        }
      }
      if (anoiteceu && noite.alpha < 1) noite.setAlpha(Math.min(1, noite.alpha + dt));
    },
    anoitecer() {
      anoiteceu = true;
      for (const c of ilhas) c.img.setTint(0x6d6a92);
      for (const c of nuvens) c.img.setTint(0x6b6f98);
    },
  };
}
