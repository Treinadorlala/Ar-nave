import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, PIPOCA, REGRAS, CORES, CHEFE, ESPECIAL, MODOS, NIVEL, perfilDe, type Modo, type Perfil } from '../config';
import { Chefe, Maestro } from '../chefe';
import { Barao } from '../barao';
import { Jogador, AVIOES, type Teclas } from '../jogador';
import { criarTexturas } from '../arte';
import { criarCenario } from '../cenario';
import { botao, enquadrar, escrever, margens } from '../ui';
import { guardarResultado, resultado, contarEstrelas, objetivos } from '../progresso';
import { FASES } from '../fases';
import { som } from '../som';
import { opcoes } from '../opcoes';
import { transicao } from '../tela';
import { Inimigo, type MundoDoChefe } from '../inimigos';
import { sortear, type Id } from '../habilidades';
import { mostrarEscolha } from '../escolha';

type Bala = { img: Phaser.GameObjects.Image; vx: number; vy: number };
type Dobradura = { img: Phaser.GameObjects.Image; vx: number; vy: number; vida: number; dono: Jogador };
type Efeito = { img: Phaser.GameObjects.Image; vx: number; vy: number; vida: number; total: number; de: number; ate: number };

/** Canhão por nível do "Selo duplo": [deslocamento, ângulo, fração do dano]. */
const CANHOES: [number, number, number][][] = [
  [[0, 0, 1]],
  [[-9, 0, 0.65], [9, 0, 0.65]],
  [[0, 0, 0.8], [-6, -0.2, 0.5], [6, 0.2, 0.5]],
  [[-9, 0, 0.6], [9, 0, 0.6], [-13, -0.22, 0.45], [13, 0.22, 0.45]],
];
const REGEN_ESCUDO = [22, 17, 12];

export class Fase extends Phaser.Scene {
  private indice = 0;
  private golpes = 0;
  private esperaFim = 0;
  private jogadores: Jogador[] = [];
  private dupla = false;
  private tiros!: Phaser.GameObjects.Group;
  private cenario!: ReturnType<typeof criarCenario>;
  private medidor!: Phaser.GameObjects.Graphics;
  private desenhoRaio!: Phaser.GameObjects.Graphics;
  private barraNivel!: Phaser.GameObjects.Graphics;
  private textoNivel!: Phaser.GameObjects.Text;
  private altura = 0;

  private estado: 'jogando' | 'escolhendo' | 'fim' = 'jogando';
  private inimigos: Inimigo[] = [];
  private balas: Bala[] = [];
  private efeitos: Efeito[] = [];
  private dobraduras: Dobradura[] = [];
  private cartas: Phaser.GameObjects.Image[] = [];
  private onda = 0;
  private proximoDaFila = 0;
  private esperaInimigo = 0;
  private esperaCarta = 0;
  private cartasSoltas = 0;
  private cartasPegas = 0;
  private pontos = 0;
  private placar!: Phaser.GameObjects.Text;
  private contadorCartas!: Phaser.GameObjects.Text;
  private faixa!: Phaser.GameObjects.Text;
  private tempoFaixa = 0;
  private pausado = true;
  private chefe: Chefe | null = null;
  private botao!: Phaser.GameObjects.Graphics;
  private avisoPausa!: Phaser.GameObjects.Text;
  private modo: Modo = 'normal';
  private noChefe = false;
  private botoesPausa: ReturnType<typeof botao>[] = [];
  private mochila: Phaser.GameObjects.GameObject[] = [];
  private astro!: Phaser.GameObjects.Image;

  private xp = 0;
  private nivel = 1;
  private pendentes = 0;
  private esperaEscolha = 0;
  private tempoRaio = 0;

  constructor() {
    super('fase');
  }

  init(dados: { modo?: Modo; fase?: number; noChefe?: boolean; dupla?: boolean }) {
    this.modo = dados.modo ?? 'normal';
    this.indice = dados.fase ?? 0;
    this.noChefe = !!dados.noChefe && !!this.fase.chefe;
    this.dupla = !!dados.dupla;
  }

  private get fase() {
    return FASES[this.indice];
  }

  private get perfil(): Perfil {
    return perfilDe(this.modo, this.dupla);
  }

  private get vivos() {
    return this.jogadores.filter((j) => j.vivo);
  }

  /** O que é preciso para recomeçar ou seguir nas mesmas condições. */
  private dados(fase = this.indice) {
    return { modo: this.modo, fase, noChefe: this.noChefe, dupla: this.dupla };
  }

  create() {
    criarTexturas(this);
    this.enquadrar();
    this.scale.on('resize', this.enquadrar, this);
    const ajustarFundo = () => this.cenario.ajustar();
    this.scale.on('resize', ajustarFundo);
    this.events.once('shutdown', () => {
      this.scale.off('resize', ajustarFundo);
      this.scale.off('resize', this.enquadrar, this);
    });

    // a cena é reaproveitada ao recomeçar, então tudo volta ao zero aqui
    const avioes = this.dupla ? 2 : 1;
    const reforcos = this.noChefe ? 4 : this.fase.reforcosIniciais;
    Object.assign(this, {
      estado: 'jogando', jogadores: [], inimigos: [], balas: [], efeitos: [], dobraduras: [], cartas: [], mochila: [],
      onda: 0, proximoDaFila: 0, esperaInimigo: 1.5, esperaCarta: 4,
      cartasSoltas: 0, cartasPegas: 0, golpes: 0, esperaFim: 1.6, pontos: 0,
      pausado: true, chefe: null, tempoFaixa: 0, tempoRaio: 0,
      // o teste do chefão começa com reforços para escolher, como se tivesse passado pelas ondas
      xp: 0, nivel: 1 + reforcos, pendentes: reforcos * avioes, esperaEscolha: 0.3,
    });

    this.cenario = criarCenario(this, () => this.altura, true, this.fase.ilha);
    this.astro = this.add.image(LARGURA - 62, 122, 'sol').setScale(1 / RESOLUCAO).setDepth(-4);

    // reaproveita os tiros em vez de criar e apagar (evita engasgos no celular)
    this.tiros = this.add.group({ maxSize: 90 * avioes });

    // sozinho, setas e WASD movem o mesmo avião; em dupla, WASD é do 1 e as setas são do 2
    const k = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
    const wasd: Teclas = { cima: [k.W], baixo: [k.S], esquerda: [k.A], direita: [k.D] };
    const setas: Teclas = { cima: [k.UP], baixo: [k.DOWN], esquerda: [k.LEFT], direita: [k.RIGHT] };
    const ambas: Teclas = { cima: [k.W, k.UP], baixo: [k.S, k.DOWN], esquerda: [k.A, k.LEFT], direita: [k.D, k.RIGHT] };
    for (let i = 0; i < avioes; i++) {
      const x = this.dupla ? LARGURA * (i ? 0.72 : 0.28) : LARGURA / 2;
      this.jogadores.push(new Jogador(this, i, x, this.altura - 150, this.perfil.coracoes, this.dupla ? [wasd, setas][i] : ambas));
    }

    const topo = 34 + margens(this).topo;
    this.placar = this.escrever(LARGURA / 2, topo, 22);
    this.contadorCartas = this.escrever(LARGURA - 48, topo, 18);
    this.add.image(LARGURA - 90, topo, 'carta').setScale(0.8 / RESOLUCAO).setDepth(5);
    this.barraNivel = this.add.graphics().setDepth(5);
    this.textoNivel = this.escrever(LARGURA / 2, topo + 31, 12).setStroke(CORES.tinta, 3);
    this.faixa = this.escrever(LARGURA / 2, this.altura * 0.4, 34, 'Rye');
    this.atualizarPlacar();
    this.botao = this.add.graphics().setDepth(8);
    this.medidor = this.add.graphics().setDepth(5);
    this.desenhoRaio = this.add.graphics().setDepth(4);
    this.avisoPausa = this.escrever(LARGURA / 2, this.altura * 0.55, 20).setDepth(8).setColor(CORES.creme).setStroke(CORES.tinta, 6);
    this.avisoPausa.setText(this.comoVoar());

    const comConfirmacao = (y: number, rotulo: string, acao: () => void) => {
      let armado = false;
      const b = botao(this, LARGURA / 2, y, rotulo, () => {
        if (armado) return acao();
        armado = true;
        b.texto.setText('Tocar de novo');
      }, false, 220);
      const mostrar = b.mostrar;
      b.mostrar = (visivel) => {
        armado = false;
        b.texto.setText(rotulo);
        mostrar(visivel);
      };
      b.mostrar(false);
      return b;
    };
    const rotuloSom = () => (opcoes.som ? 'Som: sim' : 'Som: não');
    const botaoSom = botao(this, LARGURA / 2, this.altura * 0.25 + 140, rotuloSom(), () => {
      som.alternar();
      botaoSom.texto.setText(rotuloSom());
    }, false, 220);
    botaoSom.mostrar(false);
    this.botoesPausa = [
      botaoSom,
      comConfirmacao(this.altura * 0.25, 'Recomeçar', () => transicao(() => this.scene.restart(this.dados()))),
      comConfirmacao(this.altura * 0.25 + 70, 'Mapa', () => transicao(() => this.scene.start('mapa', { ilha: this.fase.ilha }))),
    ];
    const teclaPausa = () => {
      if (this.estado !== 'jogando') return;
      if (this.pausado) this.retomar();
      else this.pausar();
    };
    this.input.keyboard!.on('keydown-ESC', teclaPausa);
    this.input.keyboard!.on('keydown-P', teclaPausa);

    this.input.addPointer(3); // dois aviões e os botões do especial ao mesmo tempo
    this.input.keyboard!.on('keydown-SPACE', () => this.especial(this.jogadores[0]));
    this.input.keyboard!.on('keydown-ENTER', () => this.dupla && this.especial(this.jogadores[1]));
    const pausarAoSair = () => {
      for (const j of this.jogadores) j.dedo = null;
      this.pausar();
    };
    this.game.events.on('blur', pausarAoSair);
    this.game.events.on('hidden', pausarAoSair);
    this.events.once('shutdown', () => {
      this.game.events.off('blur', pausarAoSair);
      this.game.events.off('hidden', pausarAoSair);
    });

    if (this.noChefe) this.chamarChefe();
    else this.anunciar(`${this.fase.id}\n${this.fase.nome}`);
    som.musica(this.noChefe ? 'chefe1' : 'passeio');
    som.abaixar(true);

    this.input.on('pointerdown', (p: Phaser.Input.Pointer, emCima: Phaser.GameObjects.GameObject[]) => {
      if (this.estado !== 'jogando' || emCima.length) return; // toque em botão não faz o avião voar
      const ponto = this.cameras.main.getWorldPoint(p.x, p.y);
      // o botão do especial funciona também na pausa e não faz o jogo voltar
      for (const j of this.vivos) {
        const b = this.lugarDoBotao(j);
        if (Phaser.Math.Distance.Between(ponto.x, ponto.y, b.x, b.y) <= b.r + 6) return this.especial(j);
      }
      // o dedo fica com o avião livre mais perto dele
      const distancia = (j: Jogador) => Phaser.Math.Distance.Between(ponto.x, ponto.y - PIPOCA.acimaDoDedo, j.x, j.y);
      const quem = this.vivos.filter((j) => j.dedo === null).sort((a, b) => distancia(a) - distancia(b))[0];
      if (!quem) return;
      quem.dedo = p.id;
      this.seguir(quem, p);
      // em dupla, o jogo só volta com os dois segurando
      const falta = this.vivos.find((j) => j.dedo === null);
      if (!falta) this.retomar();
      else if (this.pausado) this.avisoPausa.setText(`Falta ${AVIOES[falta.indice].nome} tocar`);
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const quem = this.jogadores.find((j) => j.dedo === p.id);
      if (quem) this.seguir(quem, p);
    });
    const soltar = (p: Phaser.Input.Pointer) => {
      const quem = this.jogadores.find((j) => j.dedo === p.id);
      if (!quem) return;
      quem.dedo = null;
      this.pausar(); // soltou o dedo ou o mouse: pausa
    };
    this.input.on('pointerup', soltar);
    this.input.on('pointerupoutside', soltar);
  }

  private comoVoar() {
    return this.dupla ? 'Os dois toquem e segurem,\ncada um perto do seu avião' : 'Toque e segure para voar';
  }

  update(tempo: number, delta: number) {
    const dt = Math.min(delta / 1000, 0.05);
    this.desenharBotao();
    this.desenharMedidor();
    if (this.estado === 'escolhendo') return; // tudo parado enquanto escolhe a carta
    if (this.pausado && this.estado === 'jogando') {
      if (this.vivos.some((j) => j.teclando())) this.retomar();
      else return;
    }
    this.cenario.mover(dt);
    this.moverEfeitos(dt);
    this.tempoRaio -= dt;
    if (this.tempoRaio <= 0) this.desenhoRaio.clear();
    if (this.estado === 'fim') return;
    this.tempoFaixa -= dt;
    this.faixa.setVisible(this.tempoFaixa > 0);
    for (const j of this.vivos) this.moverAviao(j, dt, tempo);
    this.atirar(dt);
    for (const j of this.vivos) this.usarReforcos(j, dt);
    this.moverDobraduras(dt);
    if (!this.chefe) this.conduzirOnda(dt);
    if (this.terminou()) return;
    this.moverInimigos(dt);
    this.moverChefe(dt);
    this.moverBalas(dt);
    this.moverCartas(dt);
    this.conferirDano(dt);
    if (this.pendentes > 0 && this.estado === 'jogando') {
      this.esperaEscolha -= dt;
      if (this.esperaEscolha <= 0) this.abrirEscolha();
    }
  }

  private terminou() {
    return this.estado === 'fim';
  }

  private escrever(x: number, y: number, tamanho: number, fonte = 'Quicksand') {
    return this.add
      .text(x, y, '', { fontFamily: fonte, fontSize: `${tamanho}px`, fontStyle: fonte === 'Rye' ? '' : 'bold', color: CORES.creme, stroke: CORES.tinta, strokeThickness: 5, align: 'center' })
      .setResolution(RESOLUCAO)
      .setOrigin(0.5)
      .setDepth(6);
  }

  private anunciar(texto: string) {
    this.faixa.setText(texto);
    this.tempoFaixa = 1.8;
  }

  private atualizarPlacar() {
    this.placar.setText(String(this.pontos));
    this.contadorCartas.setText(String(this.cartasPegas));
    const topo = 34 + margens(this).topo;
    // em dupla, os corações do segundo ficam logo abaixo
    for (const j of this.jogadores) j.desenharCoracoes(24, topo + j.indice * 27);
    const cheio = Math.min(1, this.xp / NIVEL.precisa(this.nivel));
    const g = this.barraNivel.clear();
    g.fillStyle(0x2b1d17).fillRoundedRect(LARGURA / 2 - 90, topo + 23, 180, 17, 8);
    if (cheio > 0) g.fillStyle(0x2f7f79).fillRoundedRect(LARGURA / 2 - 87, topo + 26, Math.max(8, 174 * cheio), 11, 5);
    g.lineStyle(1.5, 0xf2e3c2).strokeRoundedRect(LARGURA / 2 - 90, topo + 23, 180, 17, 8);
    const onde = this.chefe ? 'Chefão' : `Onda ${this.onda + 1}/${this.fase.ondas.length}`;
    this.textoNivel.setText(`${this.fase.id} · ${onde} · Nv. ${this.nivel}`);
  }

  // ---------- nível e reforços ----------

  private ganharXp(quanto: number) {
    this.xp += quanto;
    while (this.xp >= NIVEL.precisa(this.nivel)) {
      this.xp -= NIVEL.precisa(this.nivel);
      this.subirDeNivel();
    }
  }

  private subirDeNivel() {
    this.nivel++;
    if (this.pendentes === 0) this.esperaEscolha = 0.45; // deixa a explosão aparecer antes
    this.pendentes++;
  }

  /** Em dupla, os dois escolhem em turnos; o reforço é só de quem escolheu. */
  private escolhedor() {
    const vivos = this.vivos;
    return vivos[this.pendentes % vivos.length];
  }

  private abrirEscolha() {
    this.estado = 'escolhendo';
    for (const j of this.jogadores) {
      j.dedo = null;
      j.destino.set(j.x, j.y);
    }
    this.pausado = true;
    this.esconderPausa();
    som.abaixar(true);
    const quem = this.escolhedor();
    const ofertas = sortear({
      poderes: quem.poderes,
      vidas: quem.vidas,
      faltando: quem.maxVidas - quem.vidas,
      noChefe: !!this.chefe,
      inimigos: this.inimigos.length,
    });
    const titulo = this.dupla ? `${AVIOES[quem.indice].nome}, escolha` : 'Escolha um reforço';
    mostrarEscolha(this, this.altura, ofertas, (id) => this.aplicar(quem, id), titulo, AVIOES[quem.indice].cor);
  }

  private aplicar(j: Jogador, id: Id) {
    if (id === 'gorjeta') this.pontos += 500;
    else if (id === 'curativo') j.vidas = Math.min(j.maxVidas, j.vidas + 1);
    else j.poderes[id] = j.nivelDe(id) + 1;
    if (id === 'remendo') {
      j.maxVidas++;
      j.vidas++;
    }
    if (id === 'escudo') j.escudoPronto = true;
    if (id === 'pombo') j.pombo.setVisible(true);
    this.pendentes--;
    this.estado = 'jogando';
    this.atualizarPlacar();
    if (this.pendentes > 0) return this.abrirEscolha();
    for (const outro of this.jogadores) outro.graca = 0.8;
    this.avisoPausa.setText(this.comoVoar()).setVisible(true);
  }

  private usarReforcos(j: Jogador, dt: number) {
    const a = j.aviao;
    if (j.nivelDe('escudo') && !j.escudoPronto) {
      j.esperaEscudo -= dt;
      if (j.esperaEscudo <= 0) j.escudoPronto = true;
    }

    if (j.nivelDe('pombo')) {
      const lado = a.x > LARGURA - 110 ? -62 : 62;
      j.pombo.x += (a.x + lado - j.pombo.x) * Math.min(1, dt * 7);
      j.pombo.y += (a.y + 18 - j.pombo.y) * Math.min(1, dt * 7);
      j.esperaPombo -= dt;
      if (j.esperaPombo <= 0) {
        j.esperaPombo = 0.55 / j.nivelDe('pombo');
        this.disparar(j, j.pombo.x, j.pombo.y - 20, 0, 0.6, 0.7);
      }
    }

    const nivelDobra = j.nivelDe('dobraduras');
    if (nivelDobra) {
      j.esperaDobradura -= dt;
      if (j.esperaDobradura <= 0) {
        j.esperaDobradura = 2.4;
        for (let i = 0; i < nivelDobra; i++) {
          const angulo = -Math.PI / 2 + (i - (nivelDobra - 1) / 2) * 0.8;
          const img = this.add.image(a.x, a.y, 'dobradura').setScale(1 / RESOLUCAO).setDepth(3);
          this.dobraduras.push({ img, vx: Math.cos(angulo) * 320, vy: Math.sin(angulo) * 320, vida: 2.2, dono: j });
        }
      }
    }

    const nivelRaio = j.nivelDe('raio');
    if (nivelRaio) {
      j.esperaRaio -= dt;
      if (j.esperaRaio <= 0) this.soltarRaio(j, nivelRaio === 1 ? 6 : 4);
    }
  }

  private moverDobraduras(dt: number) {
    this.dobraduras = this.dobraduras.filter((d) => {
      const { img } = d;
      const dano = 4 * (1 + 0.2 * d.dono.nivelDe('carimbo'));
      d.vida -= dt;
      // procura o alvo mais perto e vira na direção dele
      let alvo: { x: number; y: number } | null = this.chefe?.presente ? this.chefe.img : null;
      let perto = alvo ? Phaser.Math.Distance.Between(img.x, img.y, alvo.x, alvo.y) : Infinity;
      for (const e of this.inimigos) {
        const dist = Phaser.Math.Distance.Between(img.x, img.y, e.img.x, e.img.y);
        if (e.img.y > 0 && e.vida > 0 && dist < perto) [alvo, perto] = [e.img, dist];
      }
      if (alvo) {
        const rumo = Math.atan2(alvo.y - img.y, alvo.x - img.x);
        d.vx += (Math.cos(rumo) * 380 - d.vx) * Math.min(1, dt * 5);
        d.vy += (Math.sin(rumo) * 380 - d.vy) * Math.min(1, dt * 5);
      }
      img.x += d.vx * dt;
      img.y += d.vy * dt;
      img.rotation = Math.atan2(d.vy, d.vx) + Math.PI / 2;

      const inimigo = this.inimigos.find((e) => e.vida > 0 && e.img.y > 0 && Phaser.Math.Distance.Between(img.x, img.y, e.img.x, e.img.y) < e.raio);
      const noChefe = !inimigo && !!this.chefe?.presente && this.chefe.atinge(img.x, img.y);
      if (inimigo || noChefe) {
        this.explodir(img.x, img.y, 3, 0xfff6e0);
        this.carregar(d.dono, dano);
        if (inimigo) inimigo.ferir(dano);
        else this.ferirChefe(dano);
      } else if (d.vida > 0 && img.y > -40) return true;
      img.destroy();
      return false;
    });
  }

  private soltarRaio(j: Jogador, espera: number) {
    const visiveis = this.inimigos.filter((e) => e.vida > 0 && e.img.y > 0);
    const inimigo = visiveis.length ? visiveis[Math.floor(Math.random() * visiveis.length)] : null;
    const alvo = inimigo?.img ?? (this.chefe?.presente ? this.chefe.img : null);
    if (!alvo) return;
    j.esperaRaio = espera;
    this.tempoRaio = 0.18;
    const pontos = [0, 0.25, 0.5, 0.75, 1].map(
      (f, i) => new Phaser.Math.Vector2(alvo.x + (i % 2 ? 16 : -12) * (1 - f), alvo.y * f),
    );
    this.desenhoRaio.clear().lineStyle(12, 0x2b1d17).strokePoints(pontos).lineStyle(6, 0xaee8ff).strokePoints(pontos);
    som.raio();
    this.explodir(alvo.x, alvo.y, 9, 0xaee8ff);
    if (inimigo) inimigo.ferir(10);
    else this.ferirChefe(10);
  }

  // ---------- inimigos, tiros e dano ----------

  private conduzirOnda(dt: number) {
    const onda = this.fase.ondas[this.onda];
    const total = Math.round(onda.fila.length * this.perfil.quantidade);
    this.esperaInimigo -= dt;
    if (this.proximoDaFila < total) {
      if (this.esperaInimigo <= 0 && this.inimigos.length < this.perfil.maximo) {
        const tipo = onda.fila[this.proximoDaFila++ % onda.fila.length];
        this.inimigos.push(new Inimigo(this, tipo, this.perfil, this.fase.forca + this.onda));
        this.esperaInimigo = onda.intervalo * this.perfil.intervalo;
      }
      return;
    }
    if (this.inimigos.length) return;
    if (this.onda === this.fase.ondas.length - 1) {
      if (this.fase.chefe) return this.chamarChefe();
      this.esperaFim -= dt; // um instante para apanhar as últimas cartas
      if (this.esperaFim <= 0) this.terminar(true);
      return;
    }
    this.onda++;
    this.proximoDaFila = 0;
    this.esperaInimigo = 2;
    this.anunciar(`Onda ${this.onda + 1}`);
    this.atualizarPlacar();
  }

  private tirosVivos() {
    return (this.tiros.getChildren() as Phaser.GameObjects.Image[]).filter((t) => t.active);
  }

  private moverInimigos(dt: number) {
    const mundo = this.mundo();
    const tiros = this.tirosVivos();
    for (const e of this.inimigos) {
      e.atualizar(dt, mundo);
      if (e.img.y < 0) continue;
      for (const t of tiros) {
        if (e.vida > 0 && t.active && Phaser.Math.Distance.Between(t.x, t.y, e.img.x, e.img.y) < e.raio) {
          this.tiros.killAndHide(t);
          const dano = t.getData('dano') as number;
          e.ferir(dano);
          som.acerto();
          this.carregar(t.getData('dono'), dano);
          this.explodir(t.x, t.y, 2, 0xfff6e0);
        }
      }
    }
    this.recolherInimigos();
  }

  private recolherInimigos() {
    this.inimigos = this.inimigos.filter((e) => {
      if (e.vida > 0) return true;
      this.pontos += REGRAS.pontosInimigo;
      som.explosao();
      this.explodir(e.img.x, e.img.y, 14, 0x8c9a96);
      e.destruir();
      this.ganharXp(NIVEL.xp[e.tipo]);
      this.atualizarPlacar();
      return false;
    });
  }

  private soltarBala(x: number, y: number, angulo: number, textura = 'bala', velocidade: number = REGRAS.velocidadeBala) {
    let b = this.balas.find((b) => !b.img.visible);
    if (!b) {
      if (this.balas.length >= 160) return;
      b = { img: this.add.image(0, 0, 'bala').setScale(1 / RESOLUCAO).setDepth(3), vx: 0, vy: 0 };
      this.balas.push(b);
    }
    b.img.setTexture(textura).setPosition(x, y).setVisible(true);
    const v = velocidade * this.perfil.fatorTiro;
    b.vx = Math.cos(angulo) * v;
    b.vy = Math.sin(angulo) * v;
  }

  private moverBalas(dt: number) {
    for (const b of this.balas) {
      if (!b.img.visible) continue;
      b.img.x += b.vx * dt;
      b.img.y += b.vy * dt;
      if (b.img.x < -20 || b.img.x > LARGURA + 20 || b.img.y < -20 || b.img.y > this.altura + 20) b.img.setVisible(false);
    }
  }

  private moverCartas(dt: number) {
    this.esperaCarta -= dt;
    if (this.esperaCarta <= 0) {
      this.cartas.push(this.add.image(50 + Math.random() * (LARGURA - 100), -30, 'carta').setScale(1 / RESOLUCAO));
      this.cartasSoltas++;
      this.esperaCarta = REGRAS.intervaloCartas;
    }
    this.cartas = this.cartas.filter((c) => {
      c.y += 75 * dt;
      c.rotation = Math.sin(c.y / 40) * 0.25;
      let pegou = false;
      for (const j of this.vivos) {
        const ima = j.nivelDe('ima');
        const distancia = Phaser.Math.Distance.Between(c.x, c.y, j.x, j.y);
        if (distancia < 40) {
          pegou = true;
          break;
        }
        if (ima && distancia < 60 + ima * 70) {
          c.x += ((j.x - c.x) / distancia) * 260 * dt;
          c.y += ((j.y - c.y) / distancia) * 260 * dt;
        }
      }
      if (pegou) {
        this.cartasPegas++;
        som.carta();
        this.pontos += REGRAS.pontosCarta;
        this.explodir(c.x, c.y, 8, 0xffd85c);
        this.ganharXp(NIVEL.xpCarta);
        this.chamarDeVolta();
        this.atualizarPlacar();
      }
      if (!pegou && c.y < this.altura + 30) return true;
      c.destroy();
      return false;
    });
  }

  /** Em dupla, quem caiu volta depois de 3 cartas apanhadas pelo outro. */
  private chamarDeVolta() {
    for (const j of this.jogadores) {
      if (j.vivo || --j.faltaParaVoltar > 0) continue;
      const parceiro = this.vivos[0];
      j.vidas = 1;
      j.invencivel = 2.5;
      j.aviao.setPosition(parceiro.x, this.altura - 80);
      j.destino.set(j.aviao.x, j.aviao.y);
      j.mostrar(true);
      this.anunciar(`${AVIOES[j.indice].nome} voltou!`);
    }
  }

  private conferirDano(dt: number) {
    if (this.estado !== 'jogando') return; // a vitória pode ter acontecido neste mesmo quadro
    for (const j of this.vivos) this.conferirAviao(j, dt);
  }

  private conferirAviao(j: Jogador, dt: number) {
    j.invencivel = Math.max(0, j.invencivel - dt);
    j.graca = Math.max(0, j.graca - dt);
    const visivel = !(j.invencivel > 0 && Math.floor(j.invencivel * 12) % 2);
    j.aviao.setVisible(visivel);
    j.helice.setVisible(visivel);
    j.aviao.setTexture(j.invencivel > 0 ? `${j.textura}-ai` : j.textura);
    if (j.invencivel > 0 || j.graca > 0 || this.estado !== 'jogando') return;

    const a = j.aviao;
    const bala = this.balas.find((b) => b.img.visible && Phaser.Math.Distance.Between(b.img.x, b.img.y, a.x, a.y) < 21);
    const trombada =
      this.inimigos.some((e) => Phaser.Math.Distance.Between(e.img.x, e.img.y, a.x, a.y) < e.raio + 10) ||
      !!(this.chefe && (this.chefe.atinge(a.x, a.y, 8) || this.chefe.perigo(a.x, a.y)));
    if (!bala && !trombada) return;
    bala?.img.setVisible(false);
    if (j.escudoPronto) {
      j.escudoPronto = false;
      j.esperaEscudo = REGEN_ESCUDO[j.nivelDe('escudo') - 1];
      j.graca = 1.2;
      som.acerto();
      this.explodir(a.x, a.y, 10, 0x6fb0a6);
      return;
    }
    j.vidas--;
    this.golpes++;
    som.dano();
    j.invencivel = REGRAS.invencivel;
    this.explodir(a.x, a.y, 20, AVIOES[j.indice].cor);
    if (opcoes.efeitos) this.cameras.main.shake(250, 0.008);
    this.atualizarPlacar();
    if (j.vivo) return;
    j.mostrar(false);
    j.dedo = null;
    if (!this.vivos.length) return this.terminar(false);
    j.faltaParaVoltar = 3;
    this.anunciar(`${AVIOES[j.indice].nome} caiu!\nApanhe 3 cartas`);
  }

  // ---------- efeitos ----------

  /** Partícula reaproveitada: cresce de "de" até "ate" e some. */
  private efeito(textura: string, x: number, y: number, vx: number, vy: number, total: number, de: number, ate: number, profundidade = 4) {
    let e = this.efeitos.find((e) => e.vida <= 0);
    if (!e) {
      if (this.efeitos.length >= 140) return;
      e = { img: this.add.image(0, 0, textura), vx: 0, vy: 0, vida: 0, total: 1, de: 1, ate: 1 };
      this.efeitos.push(e);
    }
    Object.assign(e, { vx, vy, vida: total, total, de: de / RESOLUCAO, ate: ate / RESOLUCAO });
    e.img
      .setTexture(textura)
      .setPosition(x, y)
      .clearTint()
      .setScale(e.de)
      .setAlpha(1)
      .setRotation(Math.random() * 6.3)
      .setDepth(profundidade)
      .setVisible(true);
    return e.img;
  }

  private explodir(x: number, y: number, quantas: number, cor: number) {
    for (let i = 0; i < quantas; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 60 + Math.random() * 200;
      this.efeito('faisca', x, y, Math.cos(a) * v, Math.sin(a) * v, 0.45, 1.4, 0)?.setTint(cor);
    }
    if (quantas < 8) {
      this.efeito('estouro', x, y, 0, 0, 0.14, 0.2, 0.45);
      return;
    }
    const tamanho = Math.min(2.6, 0.5 + quantas / 24);
    for (let i = 0; i < Math.min(9, quantas / 3); i++) {
      const a = (i / Math.min(9, quantas / 3)) * Math.PI * 2;
      this.efeito('fumaca', x, y, Math.cos(a) * 70 * tamanho, Math.sin(a) * 70 * tamanho, 0.55, 0.5, tamanho * 0.8);
    }
    this.efeito('estouro', x, y, 0, 0, 0.32, tamanho * 0.4, tamanho * 1.1);
  }

  private moverEfeitos(dt: number) {
    for (const e of this.efeitos) {
      if (e.vida <= 0) continue;
      e.vida -= dt;
      const resta = Math.max(0, e.vida / e.total);
      e.img.x += e.vx * dt;
      e.img.y += e.vy * dt;
      e.img.setScale(e.de + (e.ate - e.de) * (1 - resta)).setAlpha(Math.min(1, resta * 2)).setVisible(e.vida > 0);
    }
  }

  /** Barrinha do especial ao lado de cada avião e a bolha do escudo. */
  private desenharMedidor() {
    const g = this.medidor.clear();
    if (this.estado === 'fim') return;
    for (const j of this.vivos) {
      if (!j.aviao.visible) continue;
      if (j.escudoPronto) g.fillStyle(0x9fe3dc, 0.16).fillCircle(j.x, j.y, 50).lineStyle(3, 0x9fe3dc, 0.9).strokeCircle(j.x, j.y, 50);
      const x = Phaser.Math.Clamp(j.x - 82, 4, LARGURA - 48);
      const y = j.y - 38;
      g.lineStyle(2, 0x2b1d17).lineBetween(x + 42, y + 5, j.x - 14, j.y - 8);
      g.fillStyle(0x2b1d17).fillRoundedRect(x, y, 44, 11, 5);
      if (j.carga > 0) g.fillStyle(j.carga >= 1 ? 0xffd85c : 0x6fb08a).fillRoundedRect(x + 3, y + 3, Math.max(4, 38 * j.carga), 5, 2);
      g.lineStyle(1.5, 0xfff6e0).strokeRoundedRect(x, y, 44, 11, 5);
    }
  }

  // ---------- chefão ----------

  private mundo(): MundoDoChefe {
    const alvos = () => {
      const vivos = this.vivos.map((j) => ({ x: j.x, y: j.y, vx: j.vx }));
      return vivos.length ? vivos : [{ x: LARGURA / 2, y: this.altura - 120, vx: 0 }];
    };
    return {
      altura: this.altura,
      alvos,
      alvo: (x, y) => alvos().reduce((perto, a) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(perto.x - x, perto.y - y) ? a : perto)),
      atirar: (x, y, a, textura, velocidade) => this.soltarBala(x, y, a, textura, velocidade),
      nota: (x, y, a) => this.soltarBala(x, y, a, 'nota', CHEFE.velocidadeNota),
      chamar: (tipo, quantos) => {
        while (this.inimigos.length < quantos) this.inimigos.push(new Inimigo(this, tipo, this.perfil, 1));
      },
      ventar: (velocidade, dt) => {
        for (const j of this.vivos) {
          j.aviao.x = Phaser.Math.Clamp(j.aviao.x + velocidade * dt, 34, LARGURA - 34);
          // quem está no teclado ou com o dedo parado também é arrastado
          j.destino.x = Phaser.Math.Clamp(j.destino.x + velocidade * dt, 34, LARGURA - 34);
        }
      },
    };
  }

  private chamarChefe() {
    this.chefe = this.fase.chefe === 'barao' ? new Barao(this, this.perfil) : new Maestro(this, this.perfil);
    this.anunciar(this.chefe.nome);
    this.atualizarPlacar();
    som.musica('chefe1');
    som.virada();
  }

  private moverChefe(dt: number) {
    const chefe = this.chefe;
    if (!chefe) return;
    chefe.atualizar(dt, this.mundo());
    if (!chefe.presente) return;
    for (const t of this.tirosVivos()) {
      if (this.estado !== 'jogando') break;
      if (!chefe.atinge(t.x, t.y)) continue;
      this.tiros.killAndHide(t);
      const dano = t.getData('dano') as number;
      this.explodir(t.x, t.y, 2, 0xfff6e0);
      this.carregar(t.getData('dono'), dano);
      som.acerto();
      this.ferirChefe(dano);
    }
  }

  private ferirChefe(dano: number) {
    const chefe = this.chefe;
    if (!chefe) return;
    const mudou = chefe.ferir(dano);
    if (chefe.vida <= 0) {
      this.pontos += REGRAS.pontosInimigo;
      som.explosao();
      this.explodir(chefe.img.x, chefe.img.y, 60, 0x8c9a96);
      chefe.destruir();
      this.chefe = null;
      this.terminar(true);
      return;
    }
    if (!mudou) return;
    this.limparBalas();
    this.anunciar(chefe.etapas[chefe.etapa]);
    som.musica(chefe.etapa === 1 ? 'chefe2' : 'chefe3');
    som.virada();
    if (chefe.etapa === 2) this.anoitecer();
    this.subirDeNivel(); // cada virada do chefão dá um reforço
    this.atualizarPlacar();
  }

  private anoitecer() {
    this.cenario.anoitecer();
    this.astro.setTexture('lua');
  }

  // ---------- especial, pausa e fim ----------

  /** O especial fica na esquerda; em dupla, o do segundo jogador fica na direita. */
  private lugarDoBotao(j: Jogador) {
    return { x: j.indice ? LARGURA - 52 : 52, y: this.altura - 62 - margens(this).base, r: 34 };
  }

  private desenharBotao() {
    const g = this.botao.clear();
    if (this.estado !== 'jogando') return;
    for (const j of this.vivos) {
      const { x, y, r } = this.lugarDoBotao(j);
      g.fillStyle(0xfff6e0).fillCircle(x, y, r);
      g.fillStyle(AVIOES[j.indice].cor).slice(x, y, r - 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(j.carga, 0.9999)).fillPath();
      const estrela = Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const raio = i % 2 ? 8 : 18;
        return new Phaser.Math.Vector2(x + Math.cos(a) * raio, y + Math.sin(a) * raio);
      });
      g.fillStyle(j.carga >= 1 ? 0xffd85c : 0xfff6e0).fillPoints(estrela, true);
      g.lineStyle(3, 0x2b1d17).strokePoints(estrela, true, true).strokeCircle(x, y, r);
    }
  }

  private carregar(j: Jogador, dano: number) {
    j.carga = Math.min(1, j.carga + dano * ESPECIAL.cargaPorAcerto * (1 + 0.3 * j.nivelDe('tinta')));
  }

  private especial(j: Jogador) {
    if (this.estado !== 'jogando' || !j.vivo || j.carga < 1) return;
    j.carga = 0;
    som.especial();
    this.limparBalas();
    this.explodir(j.x, j.y, 40, 0xffd85c);
    for (const e of this.inimigos) e.ferir(ESPECIAL.dano);
    this.recolherInimigos();
    if (this.chefe?.presente) this.ferirChefe(ESPECIAL.dano);
  }

  private limparBalas() {
    for (const b of this.balas) b.img.setVisible(false);
  }

  private pausar() {
    if (this.estado !== 'jogando') return;
    this.pausado = true;
    som.abaixar(true);
    for (const j of this.vivos) {
      j.destino.set(j.x, j.y);
      j.aviao.setVisible(true); // pode ter parado no meio do pisca-pisca
      j.helice.setVisible(true);
    }
    this.avisoPausa.setText(`Pausa\n${this.comoVoar()}`).setVisible(true);
    for (const b of this.botoesPausa) b.mostrar(true);
    this.mostrarMochila();
    this.guardar(); // se o app for fechado na pausa, o recorde não se perde
  }

  /** Na pausa, mostra os reforços que a Pipoca já carrega. */
  private mostrarMochila() {
    this.limparMochila();
    for (const j of this.jogadores) {
      const itens = Object.entries(j.poderes) as [Id, number][];
      const y = this.altura * 0.55 + 70 + j.indice * 46;
      itens.forEach(([id, nivel], i) => {
        const x = LARGURA / 2 + (i - (itens.length - 1) / 2) * Math.min(42, 360 / itens.length);
        this.mochila.push(
          this.add.circle(x, y, 20, 0xfff6e0).setStrokeStyle(2.5, this.dupla ? AVIOES[j.indice].cor : 0x2b1d17).setDepth(8),
          this.add.image(x, y - 1, `hab-${id}`).setScale(0.6 / RESOLUCAO).setDepth(8),
          this.escrever(x + 13, y + 16, 12).setText(String(nivel)).setDepth(8),
        );
      });
    }
  }

  private limparMochila() {
    for (const o of this.mochila) o.destroy();
    this.mochila = [];
  }

  private esconderPausa() {
    this.avisoPausa.setVisible(false);
    for (const b of this.botoesPausa) b.mostrar(false);
    this.limparMochila();
  }

  private retomar() {
    this.pausado = false;
    som.abaixar(false);
    this.esconderPausa();
  }

  private guardar(estrelas = 0) {
    // em dupla valem as estrelas, mas o recorde de pontos continua sendo o de quem joga sozinho
    if (!this.noChefe) guardarResultado(this.modo, this.fase.id, estrelas, this.dupla ? 0 : this.pontos);
  }

  private terminar(venceu: boolean) {
    this.estado = 'fim';
    for (const j of this.jogadores) j.dedo = null;
    this.pendentes = 0;
    this.esconderPausa();
    this.botao.clear();
    this.medidor.clear();
    if (venceu) this.pontos += this.jogadores.reduce((soma, j) => soma + j.vidas, 0) * REGRAS.pontosCoracao;
    this.atualizarPlacar();
    som.pararMusica();
    if (venceu) som.vitoria();
    else som.derrota();
    for (const j of this.jogadores) {
      j.aviao.setTexture(venceu ? j.textura : `${j.textura}-ai`);
      j.mostrar(venceu && j.vivo);
      j.pombo.setVisible(false);
      j.clarao.setVisible(false);
    }
    this.faixa.setVisible(false);

    const fase = this.fase;
    // cartas que ainda estão caindo não contam contra o jogador
    const soltas = this.cartasSoltas - this.cartas.length;
    const ganhas = venceu ? 1 | (this.golpes <= (this.dupla ? 2 : 1) ? 2 : 0) | (this.cartasPegas >= Math.ceil(soltas * 0.7) ? 4 : 0) : 0;
    const anterior = resultado(this.modo, fase.id).pontos;
    this.guardar(ganhas);
    const recorde = this.noChefe ? 'Teste do chefão: não grava' : this.dupla ? 'Em dupla valem só as estrelas' : this.pontos > anterior ? 'Novo recorde!' : `Recorde: ${anterior}`;
    const proxima = venceu && FASES[this.indice + 1]?.ilha === fase.ilha ? this.indice + 1 : null;

    const meio = this.altura / 2;
    this.add.rectangle(LARGURA / 2 + 6, meio + 7, 334, 500, 0x2b1d17, 0.45).setDepth(7);
    this.add.rectangle(LARGURA / 2, meio, 334, 500, 0xfff6e0).setStrokeStyle(5, 0x2b1d17).setDepth(7);
    this.add.rectangle(LARGURA / 2, meio, 316, 482).setStrokeStyle(2, 0xb8432f).setDepth(7);
    const titulo = !venceu ? 'Molhou!' : fase.chefe ? 'Maço recuperado!' : 'Entrega feita!';
    escrever(this, LARGURA / 2, meio - 208, titulo, 30, 'Rye');
    const n = contarEstrelas(ganhas);
    escrever(this, LARGURA / 2, meio - 160, '★'.repeat(n) + '☆'.repeat(3 - n), 44, 'Quicksand', '#C98A12');
    escrever(this, LARGURA / 2, meio - 98, objetivos(this.dupla).map((o, i) => `${ganhas & (1 << i) ? '✔' : '✘'} ${o}`).join('\n'), 13);
    escrever(this, LARGURA / 2, meio - 28, `${fase.id} · ${MODOS[this.modo].nome} · nível ${this.nivel}\nPontos: ${this.pontos} · Cartas: ${this.cartasPegas}\n${recorde}`, 14);
    // espera um instante para ninguém tocar num botão sem ver
    this.time.delayedCall(700, () => {
      const jogar = (indice: number) => () => transicao(() => this.scene.restart(this.dados(indice)));
      const mapa = () => transicao(() => this.scene.start('mapa', { ilha: this.fase.ilha }));
      // chefão vencido: volta ao mapa para ver a história
      const fimDeIlha = venceu && !!fase.chefe;
      const principal = fimDeIlha ? mapa : jogar(proxima ?? this.indice);
      const rotulo = fimDeIlha ? 'Seguir viagem' : proxima !== null ? 'Próxima fase' : venceu ? 'Jogar de novo' : 'Tentar de novo';
      botao(this, LARGURA / 2, meio + 60, rotulo, principal, true);
      const repetir = fimDeIlha || proxima !== null;
      if (repetir) botao(this, LARGURA / 2, meio + 134, 'Jogar de novo', jogar(this.indice));
      if (!fimDeIlha) botao(this, LARGURA / 2, meio + (repetir ? 200 : 134), 'Mapa', mapa);
      this.input.keyboard!.once('keydown-ENTER', principal);
    });
  }

  // ---------- Pipoca ----------

  private enquadrar() {
    this.altura = enquadrar(this);
  }

  private seguir(j: Jogador, p: Phaser.Input.Pointer) {
    const ponto = this.cameras.main.getWorldPoint(p.x, p.y);
    j.destino.set(ponto.x, ponto.y - PIPOCA.acimaDoDedo);
  }

  private moverAviao(j: Jogador, dt: number, tempo: number) {
    const dx = j.eixo(j.teclas.direita, j.teclas.esquerda);
    const dy = j.eixo(j.teclas.baixo, j.teclas.cima);
    const a = j.aviao;

    if (dx || dy) {
      const passo = PIPOCA.velocidadeTeclado * dt;
      j.destino.set(a.x + dx * passo, a.y + dy * passo);
    }
    j.limitar(this.altura);

    const faltaX = j.destino.x - a.x;
    const suave = dx || dy ? 1 : Math.min(1, dt * 18);
    a.x += faltaX * suave;
    a.y += (j.destino.y - a.y) * suave;
    j.vx += (Phaser.Math.Clamp((a.x - j.xAnterior) / Math.max(dt, 0.001), -300, 300) - j.vx) * Math.min(1, dt * 6);
    j.xAnterior = a.x;

    const inclinacao = Phaser.Math.Clamp(faltaX * 0.012 + dx * 0.25, -0.35, 0.35);
    a.rotation += (inclinacao - a.rotation) * Math.min(1, dt * 10);
    j.helice.setPosition(a.x + Math.sin(a.rotation) * 38, a.y - Math.cos(a.rotation) * 38);
    j.clarao
      .setPosition(a.x + Math.sin(a.rotation) * 46, a.y - Math.cos(a.rotation) * 46)
      .setRotation(Math.random() * 6.3)
      .setScale((0.6 + Math.random() * 0.5) / RESOLUCAO)
      .setVisible(a.visible && Math.floor(tempo / 45) % 3 === 0);
    j.esperaFumaca -= dt;
    if (j.esperaFumaca <= 0) {
      j.esperaFumaca = 0.07;
      this.efeito('fumaca', a.x + (Math.random() - 0.5) * 10, a.y + 46, (Math.random() - 0.5) * 30, 130, 0.45, 0.35, 0.75, 1.5);
    }
    j.helice.setRotation(a.rotation);
    j.helice.scaleX = (0.15 + 0.85 * Math.abs(Math.sin(tempo / 33))) / RESOLUCAO;
  }

  private disparar(j: Jogador, x: number, y: number, angulo: number, dano: number, escala = 1) {
    const tiro = this.tiros.get(x, y, 'tiro') as Phaser.GameObjects.Image | null;
    tiro?.setActive(true).setVisible(true).setScale(escala / RESOLUCAO).setRotation(angulo).setData('dano', dano).setData('dono', j);
  }

  private atirar(dt: number) {
    for (const t of this.tiros.getChildren() as Phaser.GameObjects.Image[]) {
      if (!t.active) continue;
      t.x += Math.sin(t.rotation) * PIPOCA.velocidadeTiro * dt;
      t.y -= Math.cos(t.rotation) * PIPOCA.velocidadeTiro * dt;
      if (t.y < -20 || t.x < -20 || t.x > LARGURA + 20) this.tiros.killAndHide(t);
    }
    for (const j of this.vivos) {
      j.esperaTiro -= dt;
      if (j.esperaTiro > 0) continue;
      const forca = 1 + 0.2 * j.nivelDe('carimbo');
      for (const [desloca, angulo, fracao] of CANHOES[j.nivelDe('selo')])
        this.disparar(j, j.x + desloca, j.y - 40, angulo, fracao * forca);
      som.tiro();
      j.esperaTiro = 1 / (PIPOCA.tirosPorSegundo * (1 + 0.15 * j.nivelDe('manivela')));
    }
  }
}
