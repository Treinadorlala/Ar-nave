/** Tela de três cartas que aparece quando a Pipoca sobe de nível. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CORES } from './config';
import { escrever } from './ui';
import { som } from './som';
import { HABILIDADES, RARIDADES, type Id, type Oferta } from './habilidades';

const L = 122;
const A = 244;

/** `aoTrocar`: mostra o botão que pede outras três cartas (poder Segunda olhada). */
export function mostrarEscolha(cena: Phaser.Scene, altura: number, ofertas: Oferta[], aoEscolher: (id: Id) => void, titulo = 'Escolha um reforço', cor = 0xb8432f, aoTrocar?: () => void) {
  const meio = altura / 2;
  const pecas: Phaser.GameObjects.GameObject[] = [];
  const guardar = <T extends Phaser.GameObjects.GameObject & { setDepth(d: number): T }>(o: T, d = 21) => {
    pecas.push(o.setDepth(d));
    return o;
  };

  guardar(cena.add.rectangle(LARGURA / 2, meio, LARGURA, altura, 0x140d18, 0.72), 20);
  guardar(cena.add.rectangle(LARGURA / 2, meio - 176, 320, 52, cor).setStrokeStyle(4, 0x2b1d17));
  guardar(escrever(cena, LARGURA / 2, meio - 176, titulo, 24, 'Rye', CORES.nuvem), 22);

  let pronto = false;
  let fechado = false;
  const fechar = () => {
    fechado = true;
    som.carta();
    cena.input.keyboard!.off('keydown', tecla);
    for (const p of pecas) p.destroy();
  };
  const escolher = (id: Id) => {
    if (!pronto || fechado) return;
    fechar();
    aoEscolher(id);
  };
  const tecla = (e: KeyboardEvent) => {
    const oferta = ofertas[Number(e.key) - 1];
    if (oferta) escolher(oferta.id);
  };
  cena.input.keyboard!.on('keydown', tecla);
  cena.events.once('shutdown', () => cena.input.keyboard?.off('keydown', tecla));

  ofertas.forEach(({ id, nivel, motivo }, i) => {
    const h = HABILIDADES[id];
    const r = RARIDADES[h.raridade];
    const texto = (y: number, t: string, tamanho: number, fonte = 'Quicksand', cor: string = CORES.tinta) =>
      escrever(cena, 0, y, t, tamanho, fonte, cor).setWordWrapWidth(L - 14);
    const borda = Phaser.Display.Color.IntegerToColor(r.borda).rgba;

    const fundo = cena.add.rectangle(0, 0, L, A, r.fundo).setStrokeStyle(5, r.borda);
    const partes: Phaser.GameObjects.GameObject[] = [
      cena.add.rectangle(4, 6, L, A, 0x000000, 0.4),
      fundo,
      cena.add.rectangle(0, 0, L - 10, A - 10).setStrokeStyle(1.5, 0x2b1d17, 0.5),
      texto(-A / 2 + 30, h.nome, 15, 'Rye'),
      texto(-A / 2 + 62, r.nome, 12, 'Quicksand', borda),
      cena.add.circle(0, -20, 34, 0xffffff, 0.7).setStrokeStyle(2, r.borda),
      cena.add.image(0, -20, `hab-${id}`).setScale(1 / RESOLUCAO),
      texto(46, h.texto(nivel), 13),
    ];
    if (h.max < 99)
      partes.push(texto(A / 2 - 22, '★'.repeat(nivel) + '☆'.repeat(h.max - nivel), 17, 'Quicksand', '#9A6A12'));
    if (motivo)
      partes.push(
        cena.add.rectangle(0, -A / 2 - 2, L - 6, 22, 0xffd85c).setStrokeStyle(2.5, 0x2b1d17),
        texto(-A / 2 - 2, motivo, 12),
      );

    const carta = guardar(cena.add.container(LARGURA / 2 + (i - 1) * (L + 7), meio, partes));
    carta.setScale(0, 1);
    cena.tweens.add({ targets: carta, scaleX: 1, duration: 220, delay: 90 + i * 110, ease: 'back.out' });

    let apertado = false;
    fundo.setInteractive({ useHandCursor: true });
    fundo.on('pointerdown', () => (apertado = true));
    fundo.on('pointerout', () => (apertado = false));
    fundo.on('pointerup', () => apertado && escolher(id));
  });

  if (aoTrocar) {
    const y = meio + A / 2 + 46;
    const botaoTrocar = guardar(cena.add.rectangle(LARGURA / 2, y, 220, 44, 0xfff6e0).setStrokeStyle(4, 0x2b1d17));
    guardar(escrever(cena, LARGURA / 2, y, 'Trocar as cartas', 17, 'Rye', CORES.tinta), 22);
    botaoTrocar.setInteractive({ useHandCursor: true }).on('pointerup', () => {
      if (!pronto || fechado) return;
      fechar();
      aoTrocar();
    });
  }

  // um instante para ninguém escolher sem ler
  cena.time.delayedCall(500, () => (pronto = true));
}
