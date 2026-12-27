/** Hangar: escolher o avião (cada um com um especial), o piloto e o equipamento. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CORES } from '../config';
import { criarTexturas } from '../arte';
import { enquadrar, escrever, botao, margens } from '../ui';
import { som } from '../som';
import { transicao } from '../tela';
import { AVIOES } from '../jogador';
import { aviaoLiberado, comoLiberarAviao, meuAviao, guardarEquipe } from '../equipe';
import { seletorDeEquipe } from '../seletor';

export class Oficina extends Phaser.Scene {
  constructor() {
    super('oficina');
  }

  create() {
    criarTexturas(this);
    const altura = enquadrar(this);
    const { topo, base } = margens(this);
    const meio = LARGURA / 2;
    const refazer = () => this.scene.restart();
    this.scale.once('resize', refazer);
    this.events.once('shutdown', () => this.scale.off('resize', refazer));
    this.add.image(0, 0, 'hangar').setOrigin(0).setDisplaySize(LARGURA, altura);
    this.add.rectangle(meio, 40 + topo, 290, 50, 0xb8432f).setStrokeStyle(4, 0x2b1d17);
    escrever(this, meio, 40 + topo, 'Hangar', 24, 'Rye', CORES.nuvem);
    this.add.rectangle(meio, altura / 2 - 10, 344, 540, 0xfff6e0).setStrokeStyle(6, 0x2b1d17);
    const alto = altura / 2 - 262;

    const meu = meuAviao();
    AVIOES.forEach((aviao, i) => {
      const x = meio + (i - 1) * 104;
      const livre = aviaoLiberado(i);
      const fundo = this.add.rectangle(x, alto + 68, 96, 112, meu === i ? 0xffd85c : 0xe9dcc0).setStrokeStyle(meu === i ? 5 : 3, 0x2b1d17);
      const img = this.add.image(x, alto + 58, aviao.textura).setScale(0.72 / RESOLUCAO);
      if (!livre) img.setTint(0x555a72);
      escrever(this, x, alto + 108, livre ? aviao.nome : comoLiberarAviao(i), livre ? 14 : 12, 'Rye');
      if (!livre) return;
      fundo.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        som.clique();
        guardarEquipe({ aviao: i });
        this.scene.restart();
      });
    });
    escrever(this, meio, alto + 156, `Especial: ${AVIOES[meu].especial}`, 16, 'Rye', '#B8432F');
    escrever(this, meio, alto + 188, AVIOES[meu].efeito, 13).setWordWrapWidth(310);

    escrever(this, meio, alto + 232, 'Piloto e equipamento', 17, 'Rye');
    seletorDeEquipe(this, alto + 282, 70, () => this.scene.restart());
    escrever(this, meio, alto + 415, 'Toque para trocar. Pilotos vêm com estrelas;\nequipamentos, vencendo os chefes de elite.', 12);
    escrever(this, meio, alto + 455, 'Voando em grupo, os três aviões ficam liberados.', 12, 'Quicksand', '#2F7F79');

    botao(this, meio, altura - 52 - base, 'Voltar', () => transicao(() => this.scene.start('menu')), false, 220);
  }
}
