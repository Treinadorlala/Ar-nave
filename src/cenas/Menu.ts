import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, MODOS, ATALHO_DO_CHEFE, type Modo } from '../config';
import { criarTexturas } from '../arte';
import { enquadrar, escrever, botao, margens } from '../ui';
import { recordeDe } from '../recordes';
import { som } from '../som';
import { opcoes, salvarOpcoes } from '../opcoes';
import { transicao, atualizarGrao } from '../tela';

type Dados = { tela?: 'inicio' | 'dificuldade'; noChefe?: boolean };

export class Menu extends Phaser.Scene {
  constructor() {
    super('menu');
  }

  create(dados: Dados) {
    criarTexturas(this);
    som.musica('passeio');
    som.abaixar(false);
    const altura = enquadrar(this);
    const meio = LARGURA / 2;
    const refazer = () => this.scene.restart(dados);
    this.scale.once('resize', refazer);
    this.events.once('shutdown', () => this.scale.off('resize', refazer));

    for (let i = 0; i < 8; i++) this.add.image((i * 137) % LARGURA, (i * 211) % altura, 'nuvem').setScale((0.5 + (i % 4) * 0.28) * 0.8);

    if (dados.tela === 'dificuldade') {
      escrever(this, meio, altura * 0.18, 'Dificuldade', 36, 'Rye');
      (Object.keys(MODOS) as Modo[]).forEach((modo, i) => {
        const y = altura * 0.34 + i * 106;
        const jogar = () => {
          som.ligar();
          transicao(() => this.scene.start('fase', { modo, noChefe: dados.noChefe }));
        };
        botao(this, meio, y, MODOS[modo].nome, jogar, modo === 'normal');
        escrever(this, meio, y + 46, `${MODOS[modo].coracoes} corações · recorde ${recordeDe(modo)}`, 14);
        if (modo === 'normal') this.input.keyboard!.once('keydown-ENTER', jogar);
      });
      botao(this, meio, altura - 60 - margens(this).base, 'Voltar', () => transicao(() => this.scene.restart({})), false, 160);
      return;
    }

    escrever(this, meio, altura * 0.2, 'Pipoca', 64, 'Rye');
    escrever(this, meio, altura * 0.2 + 56, 'o avião carteiro', 18);
    const aviao = this.add.image(meio, altura * 0.43, 'pipoca').setScale(1.6 / RESOLUCAO);
    this.tweens.add({ targets: aviao, y: aviao.y - 12, angle: -5, duration: 900, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    const jogar = () => {
      som.ligar(); // o navegador só libera o som depois de um toque
      transicao(() => this.scene.restart({ tela: 'dificuldade' } satisfies Dados));
    };
    botao(this, meio, altura * 0.62, 'Jogar', jogar, true);
    this.input.keyboard!.once('keydown-ENTER', jogar);
    const melhor = Math.max(...(Object.keys(MODOS) as Modo[]).map(recordeDe));
    escrever(this, meio, altura * 0.62 + 56, `Recorde: ${melhor}`, 18);
    const rotuloSom = () => (opcoes.som ? 'Som: sim' : 'Som: não');
    const rotuloEfeitos = () => (opcoes.efeitos ? 'Filme: sim' : 'Filme: não');
    const botaoSom = botao(this, meio - 87, altura * 0.62 + 116, rotuloSom(), () => {
      som.alternar();
      botaoSom.texto.setText(rotuloSom());
    }, false, 162);
    const botaoFilme = botao(this, meio + 87, altura * 0.62 + 116, rotuloEfeitos(), () => {
      opcoes.efeitos = !opcoes.efeitos;
      salvarOpcoes();
      atualizarGrao();
      botaoFilme.texto.setText(rotuloEfeitos());
    }, false, 162);
    if (ATALHO_DO_CHEFE) {
      const testar = () => transicao(() => this.scene.restart({ tela: 'dificuldade', noChefe: true } satisfies Dados));
      botao(this, meio, altura - 50 - margens(this).base, 'Testar chefão', () => {
        som.ligar();
        testar();
      }, false, 220);
    }
  }
}
