/** Hangar: escolher o avião o especial de cada um, o piloto e o equipamento. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CORES } from '../config';
import { criarTexturas } from '../arte';
import { enquadrar, escrever, botao, margens } from '../ui';
import { som } from '../som';
import { transicao } from '../tela';
import { AVIOES } from '../jogador';
import { meuAviao, guardarEquipe, minhaEquipe, aviaoLiberado, comoLiberarAviao } from '../equipe';
import { seletorDeEquipe, mostrarPoderes, mostrarRoupas } from '../seletor';
import { texturaDaRoupa } from '../roupas';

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
    const { roupas } = minhaEquipe();
    AVIOES.forEach((aviao, i) => {
      const x = meio + (i - (AVIOES.length - 1) / 2) * 55;
      const livre = aviaoLiberado(i);
      const fundo = this.add.rectangle(x, alto + 68, 52, 112, meu === i ? 0xffd85c : 0xe9dcc0).setStrokeStyle(meu === i ? 5 : 3, 0x2b1d17);
      const img = this.add.image(x, alto + 58, texturaDaRoupa(i, roupas[i])).setScale(0.39 / RESOLUCAO);
      if (!livre) img.setTint(0x555a72);
      escrever(this, x, alto + 108, livre ? aviao.nome : comoLiberarAviao(i), livre ? 9 : 8, 'Rye');
      if (!livre) return;
      fundo.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        som.clique();
        guardarEquipe({ aviao: i });
        this.scene.restart();
      });
    });
    escrever(this, meio, alto + 150, AVIOES[meu].arma, 13, 'Rye', '#B8432F');
    seletorDeEquipe(this, meu, alto + 196, 68, () => this.scene.restart());
    botao(this, meio - 80, alto + 410, `Poderes ${minhaEquipe().poderes[meu].length}/5`, () => mostrarPoderes(this, meu, () => this.scene.restart()), false, 146);
    botao(this, meio + 80, alto + 410, 'Roupas', () => mostrarRoupas(this, meu, () => this.scene.restart()), false, 146);
    escrever(this, meio, alto + 466, 'Tudo o que você libera vale para todos os aviões.\nO dano por segundo é igual em todos.', 12);
    escrever(this, meio, alto + 500, 'Troque quando quiser: a aventura continua.', 12, 'Quicksand', '#2F7F79');

    botao(this, meio, altura - 52 - base, 'Voltar', () => transicao(() => this.scene.start('menu')), false, 220);
  }
}
