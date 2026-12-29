/** A partida no celular do amigo: redesenha a foto que chega e comanda o próprio avião. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, PIPOCA, CORES } from '../config';
import { conferirChefe, criarTexturas, prepararChefe } from '../arte';
import { criarCenario } from '../cenario';
import { botao, enquadrar, escrever } from '../ui';
import { som } from '../som';
import { opcoes } from '../opcoes';
import { transicao, fixarAltura } from '../tela';
import { mostrarEscolha } from '../escolha';
import { AVIOES } from '../jogador';
import { FASES, areaDe, capituloDe } from '../fases';
import { criarCapitulo3 } from '../capitulo3/arte';
import { criarCapitulo2 } from '../capitulo2/arte';
import { guardarComoConvidado } from '../progresso';
import { liberacoes, novidadesDesde } from '../equipe';
import { avisarLiberados } from '../janelas';
import { sessao } from '../rede/sessao';
import { criarReflexo } from '../rede/espelho';
import { criarPlacar, desenharEspecial, desenharMedidor, lugarDoBotao, quadroDeFim, textoDeJogo } from '../hud';
import type { Mensagem } from '../rede/canal';

export class Convidado extends Phaser.Scene {
  private inicio!: Mensagem;
  private altura = 0;
  private cenario!: ReturnType<typeof criarCenario>;
  private reflexo!: ReturnType<typeof criarReflexo>;
  private placar!: ReturnType<typeof criarPlacar>;
  private botao!: Phaser.GameObjects.Graphics;
  private medidor!: Phaser.GameObjects.Graphics;
  private faixa!: Phaser.GameObjects.Text;
  private aviso!: Phaser.GameObjects.Text;
  private sair!: ReturnType<typeof botao>;
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>;
  private foto: Mensagem | null = null;
  private meu = new Phaser.Math.Vector2();
  private destino = new Phaser.Math.Vector2();
  private dedo: number | null = null;
  private envio = 0;
  private escolha: (() => void) | null = null;
  private acabou = false;
  /** a leva de cartas na tela e a última resposta, para repetir se o outro não recebeu */
  private leva = 0;
  private resposta: Mensagem | null = null;
  private noite = false;
  private postado = false;

  constructor() {
    super('convidado');
  }

  init(dados: Mensagem) {
    this.inicio = dados;
  }

  create() {
    criarTexturas(this);
    fixarAltura(this.game, this.inicio.altura);
    this.altura = enquadrar(this);
    Object.assign(this, { foto: null, dedo: null, envio: 0, escolha: null, leva: 0, resposta: null, acabou: false, noite: false, postado: false });
    const fase = FASES[this.inicio.fase] ?? FASES[0];
    if (capituloDe(fase.ilha) === 2) criarCapitulo2(this, areaDe(fase.ilha));
    if (capituloDe(fase.ilha) === 3) criarCapitulo3(this, areaDe(fase.ilha));
    this.cenario = criarCenario(this, () => this.altura, true, fase.ilha, fase.mundo);
    const astro = this.add.image(LARGURA - 62, 122, 'sol').setScale(1 / RESOLUCAO).setDepth(-4);
    this.events.on('anoiteceu', () => astro.setTexture('lua'));
    this.events.once('shutdown', () => this.events.off('anoiteceu'));
    prepararChefe(this, fase.chefe);
    const voltarAoApp = () => conferirChefe(this, fase.chefe);
    this.game.events.on('visible', voltarAoApp);
    this.events.once('shutdown', () => this.game.events.off('visible', voltarAoApp));
    this.reflexo = criarReflexo(this);
    this.placar = criarPlacar(this);
    this.botao = this.add.graphics().setDepth(8);
    this.medidor = this.add.graphics().setDepth(5);
    this.faixa = textoDeJogo(this, LARGURA / 2, this.altura * 0.4, 34, 'Rye').setWordWrapWidth(LARGURA - 32);
    this.aviso = textoDeJogo(this, LARGURA / 2, this.altura * 0.55, 20).setDepth(8).setStroke(CORES.tinta, 6).setText('Ligando...');
    this.sair = botao(this, LARGURA / 2, this.altura * 0.25, 'Sair', () => this.voltar(true), false, 220);
    this.meu.set(LARGURA * 0.72, this.altura - 150);
    this.destino.copy(this.meu);
    this.teclas = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.on('keydown-SPACE', () => sessao.enviar({ t: 'especial' }));

    this.input.on('pointerdown', (p: Phaser.Input.Pointer, emCima: Phaser.GameObjects.GameObject[]) => {
      if (emCima.length || this.acabou || this.escolha) return;
      const ponto = this.cameras.main.getWorldPoint(p.x, p.y);
      const b = lugarDoBotao(this, this.altura);
      if (Phaser.Math.Distance.Between(ponto.x, ponto.y, b.x, b.y) <= b.r + 6) return void sessao.enviar({ t: 'especial' });
      if (this.dedo !== null) return;
      this.dedo = p.id;
      this.seguir(p);
      this.enviar();
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => p.id === this.dedo && this.seguir(p));
    const soltar = (p: Phaser.Input.Pointer) => {
      if (p.id !== this.dedo) return;
      this.dedo = null;
      this.enviar();
    };
    this.input.on('pointerup', soltar);
    this.input.on('pointerupoutside', soltar);
    const largar = () => {
      this.dedo = null;
      this.enviar();
    };
    this.game.events.on('hidden', largar);

    sessao.ouvir = (m) => this.receber(m);
    sessao.mudou = (falha) => {
      if (falha) return this.voltar(false);
      if (!sessao.conectado) this.aviso.setText('A ligação caiu.\nTentando voltar...').setVisible(true);
    };
    this.events.once('shutdown', () => {
      this.game.events.off('hidden', largar);
      sessao.ouvir = () => {};
      sessao.mudou = () => {};
    });
  }

  private voltar(sairDaSala: boolean) {
    if (sairDaSala) sessao.sair();
    transicao(() => this.scene.start(sairDaSala ? 'menu' : 'sala', {}));
  }

  private receber(m: Mensagem) {
    if (m.t === 'fase') return void this.scene.restart(m);
    if (m.t === 'saiu') return void this.scene.start('sala', {}); // quem criou voltou ao mapa
    if (m.t === 'q') {
      this.foto = m;
      this.reflexo.receber(m.itens);
      if (m.pontos !== undefined) this.placar(m as never);
      for (const nome of m.sons) (som as unknown as Record<string, () => void>)[nome]?.();
      if (m.tremer && opcoes.efeitos) this.cameras.main.shake(250, 0.008);
      return;
    }
    if (m.t === 'musica') return void (m.tema ? som.musica(m.tema) : som.pararMusica());
    if (m.t === 'escolher') return this.escolher(m);
    if (m.t === 'fim') return this.fim(m);
  }

  private escolher(m: Mensagem) {
    // o outro celular repete o aviso até a resposta chegar
    if (m.rodada === this.resposta?.rodada) return sessao.enviar(this.resposta!);
    if (m.rodada === this.leva && this.escolha) return;
    this.leva = m.rodada;
    const responder = (resposta: Mensagem) => {
      this.escolha = null;
      this.resposta = { ...resposta, rodada: m.rodada };
      sessao.enviar(this.resposta);
    };
    this.escolha?.();
    this.dedo = null;
    this.enviar();
    const antes = new Set(this.children.list);
    const trocar = m.trocar ? () => responder({ t: 'trocar' }) : undefined;
    mostrarEscolha(this, this.altura, m.ofertas, (id) => responder({ t: 'escolha', id }), `${AVIOES[sessao.avioes[this.inicio.lugar]].nome}, escolha`, AVIOES[sessao.avioes[this.inicio.lugar]].cor, trocar);
    const cartas = this.children.list.filter((o) => !antes.has(o));
    this.escolha = () => cartas.forEach((o) => o.destroy());
  }

  private fim(m: Mensagem) {
    if (this.acabou) return;
    this.acabou = true;
    this.escolha?.();
    this.escolha = null;
    this.botao.clear();
    this.medidor.clear();
    this.aviso.setVisible(false);
    this.faixa.setVisible(false);
    this.sair.mostrar(false);
    // as estrelas também ficam guardadas no celular do amigo
    const antes = liberacoes();
    if (m.ganhas && !m.teste) guardarComoConvidado(m.modo, m.id, m.ganhas);
    quadroDeFim(this, this.altura, m.quadro);
    const novidades = novidadesDesde(antes);
    const meio = this.altura / 2;
    escrever(this, LARGURA / 2, meio + 66, 'Esperando o amigo escolher\na próxima...', 16);
    botao(this, LARGURA / 2, meio + 180, 'Sair', () => this.voltar(true));
    avisarLiberados(this, this.altura, novidades, () => {});
  }

  private seguir(p: Phaser.Input.Pointer) {
    const ponto = this.cameras.main.getWorldPoint(p.x, p.y);
    this.destino.set(ponto.x, ponto.y - PIPOCA.acimaDoDedo);
  }

  private teclando() {
    return Object.values(this.teclas).some((t) => t.isDown);
  }

  private enviar() {
    sessao.enviar({ t: 'e', x: Math.round(this.meu.x), y: Math.round(this.meu.y), toque: this.dedo !== null || this.teclando() });
  }

  update(tempo: number, delta: number) {
    const dt = Math.min(delta / 1000, 0.05);
    const f = this.foto;
    this.envio -= delta;
    if (this.envio <= 0) {
      this.envio = sessao.canal?.direto ? 50 : 90;
      this.enviar();
    }
    if (!f || this.acabou) return;
    const parado = f.pausado || f.escolhendo >= 0;
    if (!parado) this.cenario.mover(dt);
    if (f.noite && !this.noite) {
      this.noite = true;
      this.cenario.anoitecer();
      this.events.emit('anoiteceu');
    }
    if (this.noite && parado) this.cenario.mover(0);
    this.reflexo.deslizar();

    // o meu avião anda na hora, sem esperar a resposta do outro celular
    const eu = f.jogadores[f.eu];
    if (!this.postado) {
      this.postado = true;
      this.meu.set(eu.x, eu.y);
      this.destino.copy(this.meu);
    }
    const k = this.teclas;
    const dx = Number(k.RIGHT.isDown || k.D.isDown) - Number(k.LEFT.isDown || k.A.isDown);
    const dy = Number(k.DOWN.isDown || k.S.isDown) - Number(k.UP.isDown || k.W.isDown);
    if (dx || dy) this.destino.set(this.meu.x + dx * PIPOCA.velocidadeTeclado * dt, this.meu.y + dy * PIPOCA.velocidadeTeclado * dt);
    this.destino.x = Phaser.Math.Clamp(this.destino.x + (parado || f.semVento?.includes(f.eu) ? 0 : f.vento) * dt, 34, LARGURA - 34);
    this.destino.y = Phaser.Math.Clamp(this.destino.y, 90, this.altura - 44);
    const antes = this.meu.x;
    if (eu.vidas <= 0) this.destino.set(f.jogadores[0].x, this.altura - 80);
    if (!parado || eu.vidas <= 0) this.meu.lerp(this.destino, dx || dy || eu.vidas <= 0 ? 1 : Math.min(1, dt * 18));

    const aviao = this.reflexo.peca(f.meu[0]);
    const helice = this.reflexo.peca(f.meu[1]);
    if (aviao) {
      const giro = Phaser.Math.Clamp((this.destino.x - antes) * 0.012 + dx * 0.25, -0.35, 0.35);
      aviao.setPosition(this.meu.x, this.meu.y).setRotation(giro);
      helice?.setPosition(this.meu.x + Math.sin(giro) * 38 * f.escala, this.meu.y - Math.cos(giro) * 38 * f.escala).setRotation(giro);
      if (helice) helice.scaleX = ((0.15 + 0.85 * Math.abs(Math.sin(tempo / 33))) * f.escala) / RESOLUCAO;
      this.reflexo.peca(f.meu[2])?.setPosition(this.meu.x, this.meu.y - 46 * f.escala);
    }

    const g = this.medidor.clear();
    const b = this.botao.clear();
    f.jogadores.forEach((j: any, i: number) => {
      if (j.vidas > 0) desenharMedidor(g, i === f.eu ? this.meu.x : j.x, i === f.eu ? this.meu.y : j.y, j.carga, j.escudo, j.guarda);
    });
    if (eu.vidas > 0 && !this.escolha) {
      const { x, y, r } = lugarDoBotao(this, this.altura);
      desenharEspecial(b, x, y, r, AVIOES[eu.aviao].cor, eu.carga);
    }
    this.faixa.setText(f.faixa).setVisible(!!f.faixa);
    const recado = !sessao.conectado
      ? 'A ligação caiu.\nTentando voltar...'
      : f.escolhendo >= 0
        ? this.escolha ? '' : `${AVIOES[f.jogadores[f.escolhendo].aviao].nome} está escolhendo...`
        : f.pausado
          ? 'Pausa\nTodos toquem e segurem'
          : '';
    this.aviso.setText(recado).setVisible(!!recado);
    const comSair = f.pausado && f.escolhendo < 0;
    if (this.sair.fundo.visible !== comSair) this.sair.mostrar(comSair);
  }
}
