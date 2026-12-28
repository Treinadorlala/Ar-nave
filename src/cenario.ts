/** Fundo pintado em camadas: céu, ilhas lá embaixo e nuvens passando. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO } from './config';
import { texturaDoChao, ALTURA_DO_CHAO, type Mundo } from './chao';

type Camada = { img: Phaser.GameObjects.Image; velocidade: number };

export function criarCenario(cena: Phaser.Scene, altura: () => number, comIlhas = true, ilha = 0, mundo?: Mundo) {
  const ceu = cena.add.image(0, 0, ['ceu', 'ceu-tarde', 'ceu-anil', 'ceu-festa', 'ceu-extravio', 'ceu-nuvens', 'ceu-aurora', 'ceu-feira', 'ceu-lua', 'ceu-fim', 'ceu-costa', 'ceu-mata', 'ceu-serra', 'ceu-deserto', 'ceu-tempestade', 'ceu-vulcao'][ilha] ?? 'ceu-costa').setOrigin(0).setDepth(-5);
  const noite = cena.add.image(0, 0, 'ceu-noite').setOrigin(0).setDepth(-4.9).setAlpha(0);
  const ajustar = () => {
    ceu.setDisplaySize(LARGURA, altura());
    noite.setDisplaySize(LARGURA, altura());
  };
  ajustar();

  // o mundo lá embaixo: dois quadros iguais, um em cima do outro, sem emenda
  const chao = mundo
    ? [0, 1].map((i) => cena.add.image(0, -i * ALTURA_DO_CHAO, texturaDoChao(cena, mundo)).setOrigin(0).setScale(1 / RESOLUCAO).setDepth(-4))
    : [];
  const escuro = cena.add.rectangle(0, 0, LARGURA, 2000, 0x0d1030).setOrigin(0).setDepth(-3.5).setAlpha(0);
  // chuva no mar e neve: só enfeite, atrás de tudo que é do jogo
  const clima = mundo === 'mar' || mundo === 'pantano' ? 'chuva' : mundo === 'neve' || mundo === 'cristais' || mundo === 'granizal' || mundo?.startsWith('aurora') ? 'neve' : null;
  const gotas = Array.from({ length: clima ? 46 : 0 }, (_, i) =>
    clima === 'chuva'
      ? cena.add.rectangle((i * 89) % LARGURA, (i * 151) % altura(), 1.5, 13, 0xd5ecf0, 0.45).setAngle(8).setDepth(-1.5)
      : cena.add.circle((i * 89) % LARGURA, (i * 151) % altura(), 1.2 + (i % 3) * 0.7, 0xffffff, 0.8).setDepth(-1.5),
  );

  const ilhas: Camada[] = (comIlhas && !mundo ? [0, 1, 2] : []).map((i) => ({
    img: cena.add
      .image([80, 320, 120][i], altura() * [0.3, 0.68, 1.05][i], `ilha${ilha || i}`)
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
      .setAlpha((i % 3 === 2 ? 0.55 : 0.8) * (mundo ? 0.55 : 1))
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
      if (anoiteceu && escuro.alpha < 0.45) escuro.setAlpha(Math.min(0.45, escuro.alpha + dt * 0.5));
      for (const c of chao) {
        c.y += 38 * dt;
        if (c.y >= ALTURA_DO_CHAO) c.y -= ALTURA_DO_CHAO * 2;
      }
      gotas.forEach((g, i) => {
        g.y += (clima === 'chuva' ? 520 : 55 + (i % 3) * 25) * dt;
        g.x += (clima === 'chuva' ? -70 : Math.sin(g.y / 40 + i) * 18) * dt;
        if (g.y > altura()) g.setPosition(Math.random() * LARGURA, -10);
      });
    },
    anoitecer() {
      anoiteceu = true;
      for (const c of ilhas) c.img.setTint(0x6d6a92);
      for (const c of nuvens) c.img.setTint(0x6b6f98);
    },
  };
}
