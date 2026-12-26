/** Mapa da Ilha do Correio: fases em sequência, estrelas e o cartaz de cada fase. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CORES, MODOS, ATALHO_DO_CHEFE, type Modo } from '../config';
import { criarTexturas } from '../arte';
import { criarCenario } from '../cenario';
import { enquadrar, escrever, botao, margens } from '../ui';
import { som } from '../som';
import { transicao } from '../tela';
import { FASES } from '../fases';
import { mostrarHistoria, PRIMEIRO_MACO } from '../historia';
import { OBJETIVOS, concluida, contarEstrelas, escolherModo, faseAtual, jaViu, liberada, marcarVista, modoEscolhido, resultado } from '../progresso';

/** Posição de cada fase sobre o desenho da ilha (390 × 520). */
const PONTOS = [
  [95, 412],
  [285, 335],
  [105, 243],
  [250, 145],
];

export class Mapa extends Phaser.Scene {
  private altura = 0;
  private cartazAberto = false;

  constructor() {
    super('mapa');
  }

  create() {
    criarTexturas(this);
    som.musica('passeio');
    som.abaixar(false);
    this.cartazAberto = false;
    const altura = (this.altura = enquadrar(this));
    const meio = LARGURA / 2;
    const { topo, base } = margens(this);
    const refazer = () => this.scene.restart();
    this.scale.once('resize', refazer);
    this.events.once('shutdown', () => this.scale.off('resize', refazer));

    const cenario = criarCenario(this, () => altura, false);
    const mover = (_: number, delta: number) => cenario.mover(Math.min(delta / 1000, 0.05));
    this.events.on('update', mover);
    this.events.once('shutdown', () => this.events.off('update', mover));

    const claro = (x: number, y: number, texto: string, tamanho: number, fonte?: string) =>
      escrever(this, x, y, texto, tamanho, fonte, CORES.creme).setStroke(CORES.tinta, 6);
    this.add.rectangle(meio, 46 + topo, 300, 60, 0xb8432f).setStrokeStyle(4, 0x2b1d17);
    escrever(this, meio, 36 + topo, 'Ilha do Correio', 24, 'Rye', CORES.nuvem);
    escrever(this, meio, 62 + topo, 'Capítulo 1 · Cartas roubadas', 12, 'Quicksand', CORES.nuvem);

    // ilhas que ainda vão chegar
    ['ilha1', 'ilha2'].forEach((ilha, i) => {
      const x = i ? 320 : 80;
      this.add.image(x, 130 + topo, ilha).setScale(0.45 / RESOLUCAO).setTint(0x555a72);
      this.add.image(x, 124 + topo, 'cadeado').setScale(0.8 / RESOLUCAO);
      claro(x, 176 + topo, 'em breve', 12);
    });

    const cima = 190 + topo;
    const baixo = altura - 100 - base;
    const escala = Math.min(1, (baixo - cima) / 520);
    const centroY = (cima + baixo) / 2;
    this.add.image(meio, centroY, 'mapa-ilha').setScale(escala / RESOLUCAO);

    const atual = faseAtual();
    const modo = modoEscolhido();
    FASES.forEach((fase, i) => {
      const x = meio + (PONTOS[i][0] - 195) * escala;
      const y = centroY + (PONTOS[i][1] - 260) * escala;
      const aberta = liberada(i);
      if (fase.chefe) this.add.image(x + 62, y - 30, 'maestro-bravo').setScale(0.32 / RESOLUCAO).setTint(aberta ? 0xffffff : 0x555a72);
      this.add.ellipse(x + 2, y + 6, 58, 30, 0x2b1d17, 0.4);
      const pino = this.add.ellipse(x, y, 54, 34, aberta ? (concluida(fase.id) ? 0x2f7f79 : 0xb8432f) : 0x6e6a70).setStrokeStyle(4, 0x2b1d17);
      if (!aberta) this.add.image(x, y - 12, 'cadeado').setScale(0.8 / RESOLUCAO);
      claro(x, y + 1, fase.id, 15, 'Rye');
      const estrelas = contarEstrelas(resultado(modo, fase.id).estrelas);
      if (aberta) claro(x, y + 27, '★'.repeat(estrelas) + '☆'.repeat(3 - estrelas), 17).setColor('#FFD85C');
      if (i === atual) {
        this.tweens.add({ targets: pino, scale: 1.18, duration: 600, yoyo: true, repeat: -1 });
        const marcador = this.add.image(x, y - 46, 'pipoca').setScale(0.55 / RESOLUCAO);
        this.tweens.add({ targets: marcador, y: y - 56, duration: 800, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
      pino.setInteractive(new Phaser.Geom.Rectangle(-10, -24, 74, 74), Phaser.Geom.Rectangle.Contains).on('pointerup', () => {
        if (!aberta) return;
        som.clique();
        this.abrirCartaz(i);
      });
    });

    botao(this, 66, altura - 52 - base, 'Voltar', () => transicao(() => this.scene.start('menu')), false, 100);
    botao(this, 260, altura - 52 - base, `Fase ${FASES[atual].id}`, () => this.abrirCartaz(atual), true, 240);
    const teclaEnter = () => (this.cartazAberto ? this.jogar(atual) : this.abrirCartaz(atual));
    this.input.keyboard!.on('keydown-ENTER', teclaEnter);
    this.events.once('shutdown', () => this.input.keyboard!.off('keydown-ENTER', teclaEnter));

    if (concluida('1-4') && !jaViu('maco1')) mostrarHistoria(this, altura, PRIMEIRO_MACO, () => marcarVista('maco1'));
  }

  private jogar(indice: number, noChefe = false) {
    som.ligar();
    transicao(() => this.scene.start('fase', { modo: modoEscolhido(), fase: indice, noChefe }));
  }

  private abrirCartaz(indice: number) {
    if (this.cartazAberto) return;
    this.cartazAberto = true;
    const fase = FASES[indice];
    const meio = this.altura / 2;
    const x = LARGURA / 2;
    const pecas: { destroy(): void }[] = [];
    const por = <T extends Phaser.GameObjects.GameObject & { setDepth(d: number): T }>(o: T, camada = 22) => {
      pecas.push(o.setDepth(camada));
      return o;
    };
    const fechar = () => {
      for (const p of pecas) p.destroy();
      this.cartazAberto = false;
    };

    por(this.add.rectangle(x, meio, LARGURA, this.altura, 0x140d18, 0.75), 20).setInteractive();
    por(this.add.rectangle(x, meio, 344, 604, 0xfff6e0).setStrokeStyle(6, 0x2b1d17), 21);
    por(this.add.rectangle(x, meio, 324, 584).setStrokeStyle(2, 0xb8432f), 21);
    por(this.add.circle(x, meio - 208, 74, fase.chefe ? 0x6e6a86 : 0x77a8ae).setStrokeStyle(5, 0x2b1d17));
    por(this.add.image(x, meio - 208, fase.retrato).setScale((fase.chefe ? 0.5 : 1.15) / RESOLUCAO));
    if (fase.chefe) por(escrever(this, 92, meio - 268, 'Alerta!', 26, 'Rye', '#B8432F').setAngle(-14), 23);
    por(this.add.rectangle(x, meio - 118, 296, 38, 0xb8432f).setStrokeStyle(3, 0x2b1d17));
    por(escrever(this, x, meio - 118, `${fase.id} · ${fase.nome}`, 17, 'Rye', CORES.nuvem), 23);
    por(escrever(this, x, meio - 78, fase.chamada, 14).setWordWrapWidth(300), 23);

    const botoes: ReturnType<typeof botao>[] = [];
    const lista = por(escrever(this, x, meio + 2, '', 14).setLineSpacing(6), 23);
    const recorde = por(escrever(this, x, meio + 62, '', 14), 23);
    const atualizar = () => {
      const r = resultado(modoEscolhido(), fase.id);
      lista.setText(OBJETIVOS.map((o, i) => `${r.estrelas & (1 << i) ? '★' : '☆'} ${o}`).join('\n'));
      recorde.setText(`${MODOS[modoEscolhido()].resumo}\nrecorde: ${r.pontos}`);
      for (const [i, modo] of (Object.keys(MODOS) as Modo[]).entries()) {
        const ativo = modo === modoEscolhido();
        botoes[i].fundo.setFillStyle(ativo ? 0xb8432f : 0xfff6e0);
        botoes[i].texto.setColor(ativo ? '#FFF8E7' : CORES.tinta);
      }
    };
    (Object.keys(MODOS) as Modo[]).forEach((modo, i) => {
      const b = botao(this, x + (i - 1) * 104, meio + 126, MODOS[modo].nome, () => {
        escolherModo(modo);
        atualizar();
      }, false, 96, 22);
      botoes.push(b);
      pecas.push({ destroy: b.destruir });
    });
    atualizar();

    const iniciar = botao(this, x, meio + 204, 'Iniciar', () => this.jogar(indice), true, 250, 22);
    const voltar = botao(this, x, meio + 266, 'Fechar', fechar, false, 160, 22);
    pecas.push({ destroy: iniciar.destruir }, { destroy: voltar.destruir });
    if (ATALHO_DO_CHEFE && fase.chefe) {
      const testar = botao(this, x, meio + 334, 'Testar chefão', () => this.jogar(indice, true), false, 220, 22);
      pecas.push({ destroy: testar.destruir });
    }
  }
}
