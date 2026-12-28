/**
 * A novidade da praia: rajadas de vento. Riscos avisam primeiro; depois o avião e os tiros
 * inimigos são empurrados para um lado por 2 segundos. Não tira coração.
 */
import type * as Phaser from 'phaser';
import { LARGURA, type Perfil } from '../config';
import type { Mecanica } from '../capitulo2/mecanicas';
import { som } from '../som';

export const VENTO = {
  /** segundos de calmaria entre as rajadas, sem e com chefe */
  calma: 7,
  calmaNoChefe: 10,
  dura: 2,
  /** empurrão no avião e nos tiros, em pixels por segundo (metade no fácil) */
  aviao: 90,
  tiro: 80,
  /** o aviso é o do modo mais isto */
  avisoAMais: 0.3,
};

export function ventoDaPraia(cena: Phaser.Scene, perfil: Perfil, altura: () => number, noChefe: () => boolean): Mecanica {
  const g = cena.add.graphics().setDepth(-0.5);
  // 5 tiros por leque é o fácil
  const forca = perfil.tirosLeque < 7 ? 0.5 : 1;
  const aviso = perfil.aviso + VENTO.avisoAMais;
  let sentido = Math.random() < 0.5 ? 1 : -1;
  /** negativo: ainda avisando */
  let t = -(VENTO.calma + aviso);
  let idade = 0;
  const soprando = () => t >= 0;

  /** Riscos correndo para o lado do vento, só na parte de cima da tela. */
  const riscos = (alfa: number, pressa: number) => {
    const faixa = altura() * 0.62;
    for (let i = 0; i < 9; i++) {
      const x = ((((i * 137 + idade * pressa * sentido) % 520) + 520) % 520) - 60;
      const y = 100 + ((i * 89) % Math.max(1, faixa - 100));
      g.lineStyle(3, 0xfff6e0, alfa).beginPath();
      g.moveTo(x - 46 * sentido, y + 4);
      g.lineTo(x - 18 * sentido, y - 2);
      g.lineTo(x, y);
      g.lineTo(x + 8 * sentido, y - 7);
      g.strokePath();
    }
  };

  return {
    mover(dt) {
      idade += dt;
      const antes = t;
      t += dt;
      if (antes < -aviso && t >= -aviso) som.aviso();
      if (t >= VENTO.dura) {
        t = -((noChefe() ? VENTO.calmaNoChefe : VENTO.calma) + aviso);
        sentido = -sentido;
      }
      g.clear();
      if (soprando()) riscos(0.75, 520);
      else if (t >= -aviso) {
        riscos(0.35 + 0.3 * Math.abs(Math.sin(t * 9)), 150);
        // setas grandes na beirada de onde o vento vem
        const x = sentido > 0 ? 20 : LARGURA - 20;
        g.lineStyle(6, 0xe8447a, 0.9);
        for (const y of [0.24, 0.4, 0.56].map((p) => p * altura()))
          for (const d of [0, 14]) g.beginPath().moveTo(x + (d - 8) * sentido, y - 11).lineTo(x + (d + 4) * sentido, y).lineTo(x + (d - 8) * sentido, y + 11).strokePath();
      }
    },
    tiro(b, dt) {
      if (soprando()) b.img.x += sentido * VENTO.tiro * forca * dt;
    },
    puxao: () => [0, 0],
    vento: () => (soprando() ? sentido * VENTO.aviao * forca : 0),
  };
}
