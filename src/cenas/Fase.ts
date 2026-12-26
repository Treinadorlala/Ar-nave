import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, PIPOCA, REGRAS, CORES, CHEFE, ESPECIAL, MODOS, NIVEL, type Modo, type Perfil } from '../config';
import { Chefe, ETAPAS } from '../chefe';
import { criarTexturas } from '../arte';
import { criarCenario } from '../cenario';
import { botao, enquadrar, escrever, margens } from '../ui';
import { guardarResultado, resultado, contarEstrelas, OBJETIVOS } from '../progresso';
import { FASES } from '../fases';
import { som } from '../som';
import { opcoes } from '../opcoes';
import { transicao } from '../tela';
import { Inimigo, type MundoDoChefe } from '../inimigos';
import { sortear, type Id, type Poderes } from '../habilidades';
import { mostrarEscolha } from '../escolha';

type Bala = { img: Phaser.GameObjects.Image; vx: number; vy: number };
type Dobradura = { img: Phaser.GameObjects.Image; vx: number; vy: number; vida: number };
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
  private aviao!: Phaser.GameObjects.Image;
  private helice!: Phaser.GameObjects.Image;
  private pombo!: Phaser.GameObjects.Image;
  private tiros!: Phaser.GameObjects.Group;
  private cenario!: ReturnType<typeof criarCenario>;
  private clarao!: Phaser.GameObjects.Image;
  private medidor!: Phaser.GameObjects.Graphics;
  private desenhoRaio!: Phaser.GameObjects.Graphics;
  private barraNivel!: Phaser.GameObjects.Graphics;
  private textoNivel!: Phaser.GameObjects.Text;
  private esperaFumaca = 0;
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>;
  private destino = new Phaser.Math.Vector2();
  private dedo: number | null = null;
  private esperaTiro = 0;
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
  private vidas = 0;
  private maxVidas = 0;
  private pontos = 0;
  private invencivel = 0;
  /** proteção curta, sem piscar: depois de escolher uma carta ou quando o escudo segura um golpe */
  private graca = 0;
  private coracoes: Phaser.GameObjects.Image[] = [];
  private placar!: Phaser.GameObjects.Text;
  private contadorCartas!: Phaser.GameObjects.Text;
  private faixa!: Phaser.GameObjects.Text;
  private tempoFaixa = 0;
  private pausado = true;
  private chefe: Chefe | null = null;
  private carga = 0;
  private botao!: Phaser.GameObjects.Graphics;
  private avisoPausa!: Phaser.GameObjects.Text;
  private modo: Modo = 'normal';
  private noChefe = false;
  private botoesPausa: ReturnType<typeof botao>[] = [];
  private mochila: Phaser.GameObjects.GameObject[] = [];
  private astro!: Phaser.GameObjects.Image;

  private poderes: Poderes = {};
  private xp = 0;
  private nivel = 1;
  private pendentes = 0;
  private esperaEscolha = 0;
  private escudoPronto = false;
  private esperaEscudo = 0;
  private esperaDobradura = 0;
  private esperaPombo = 0;
  private esperaRaio = 0;
  private tempoRaio = 0;
  private alvoVx = 0;
  private xAnterior = 0;

  constructor() {
    super('fase');
  }

  init(dados: { modo?: Modo; fase?: number; noChefe?: boolean }) {
    this.modo = dados.modo ?? 'normal';
    this.indice = dados.fase ?? 0;
    this.noChefe = !!dados.noChefe && this.fase.chefe;
  }

  private get fase() {
    return FASES[this.indice];
  }

  private get perfil(): Perfil {
    return MODOS[this.modo];
  }

  private nivelDe(id: Id) {
    return this.poderes[id] ?? 0;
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
    const coracoes = this.perfil.coracoes;
    Object.assign(this, {
      estado: 'jogando', inimigos: [], balas: [], efeitos: [], dobraduras: [], cartas: [], coracoes: [], mochila: [],
      esperaFumaca: 0, dedo: null, esperaTiro: 0, onda: 0, proximoDaFila: 0, esperaInimigo: 1.5, esperaCarta: 4,
      cartasSoltas: 0, cartasPegas: 0, golpes: 0, esperaFim: 1.6, vidas: coracoes, maxVidas: coracoes, pontos: 0, invencivel: 0, graca: 0,
      pausado: true, chefe: null, carga: 0, tempoFaixa: 0,
      // o teste do chefão começa com reforços para escolher, como se tivesse passado pelas ondas
      poderes: {}, xp: 0, nivel: this.noChefe ? 5 : 1 + this.fase.reforcosIniciais, pendentes: this.noChefe ? 4 : this.fase.reforcosIniciais, esperaEscolha: 0.3,
      escudoPronto: false, esperaEscudo: 0, esperaDobradura: 1, esperaPombo: 0, esperaRaio: 2, tempoRaio: 0, alvoVx: 0,
    });

    this.cenario = criarCenario(this, () => this.altura);
    this.astro = this.add.image(LARGURA - 62, 122, 'sol').setScale(1 / RESOLUCAO).setDepth(-4);

    // reaproveita os tiros em vez de criar e apagar (evita engasgos no celular)
    this.tiros = this.add.group({ maxSize: 90 });
    this.aviao = this.add.image(LARGURA / 2, this.altura - 150, 'pipoca').setScale(1 / RESOLUCAO).setDepth(2);
    this.helice = this.add.image(0, 0, 'helice').setScale(1 / RESOLUCAO).setDepth(3);
    this.pombo = this.add.image(this.aviao.x + 62, this.aviao.y + 18, 'pombo').setScale(0.8 / RESOLUCAO).setDepth(2).setVisible(false);
    this.destino.set(this.aviao.x, this.aviao.y);
    this.xAnterior = this.aviao.x;

    this.teclas = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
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
    this.clarao = this.add.image(0, 0, 'clarao').setDepth(3).setVisible(false);
    this.avisoPausa = this.escrever(LARGURA / 2, this.altura * 0.55, 20).setDepth(8).setColor(CORES.creme).setStroke(CORES.tinta, 6);
    this.avisoPausa.setText('Toque e segure para voar');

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
      comConfirmacao(this.altura * 0.25, 'Recomeçar', () => transicao(() => this.scene.restart({ modo: this.modo, fase: this.indice, noChefe: this.noChefe }))),
      comConfirmacao(this.altura * 0.25 + 70, 'Mapa', () => transicao(() => this.scene.start('mapa'))),
    ];
    const teclaPausa = () => {
      if (this.estado !== 'jogando') return;
      if (this.pausado) this.retomar();
      else this.pausar();
    };
    this.input.keyboard!.on('keydown-ESC', teclaPausa);
    this.input.keyboard!.on('keydown-P', teclaPausa);

    this.input.addPointer(1); // segundo dedo, para o especial
    this.input.keyboard!.on('keydown-SPACE', () => this.especial());
    const pausarAoSair = () => this.pausar();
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
      const b = this.lugarDoBotao();
      // o botão do especial funciona também na pausa e não faz o jogo voltar
      if (Phaser.Math.Distance.Between(ponto.x, ponto.y, b.x, b.y) <= b.r + 6) {
        this.especial();
        return;
      }
      if (this.dedo !== null) return;
      this.dedo = p.id;
      this.retomar();
      this.seguir(p);
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.id === this.dedo) this.seguir(p);
    });
    const soltar = (p: Phaser.Input.Pointer) => {
      if (p.id !== this.dedo) return;
      this.pausar(); // soltou o dedo ou o mouse: pausa
    };
    this.input.on('pointerup', soltar);
    this.input.on('pointerupoutside', soltar);
  }

  update(tempo: number, delta: number) {
    const dt = Math.min(delta / 1000, 0.05);
    this.desenharBotao();
    this.desenharMedidor();
    if (this.estado === 'escolhendo') return; // tudo parado enquanto escolhe a carta
    if (this.pausado && this.estado === 'jogando') {
      const k = this.teclas;
      if ([k.UP, k.DOWN, k.LEFT, k.RIGHT, k.W, k.A, k.S, k.D].some((t) => t.isDown)) this.retomar();
      else return;
    }
    this.cenario.mover(dt);
    this.moverEfeitos(dt);
    this.tempoRaio -= dt;
    if (this.tempoRaio <= 0) this.desenhoRaio.clear();
    if (this.estado === 'fim') return;
    this.tempoFaixa -= dt;
    this.faixa.setVisible(this.tempoFaixa > 0);
    this.moverAviao(dt, tempo);
    this.atirar(dt);
    this.usarReforcos(dt);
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
    while (this.coracoes.length < this.maxVidas)
      this.coracoes.push(this.add.image(24 + this.coracoes.length * 27, topo, 'coracao').setScale(0.8 / RESOLUCAO).setDepth(5));
    this.coracoes.forEach((c, i) => c.setTexture(i < this.vidas ? 'coracao' : 'coracao-vazio'));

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

  private abrirEscolha() {
    this.estado = 'escolhendo';
    this.dedo = null;
    this.pausado = true;
    this.destino.set(this.aviao.x, this.aviao.y);
    this.esconderPausa();
    som.abaixar(true);
    const ofertas = sortear({
      poderes: this.poderes,
      vidas: this.vidas,
      faltando: this.maxVidas - this.vidas,
      noChefe: !!this.chefe,
      inimigos: this.inimigos.length,
    });
    mostrarEscolha(this, this.altura, ofertas, (id) => this.aplicar(id));
  }

  private aplicar(id: Id) {
    if (id === 'gorjeta') this.pontos += 500;
    else if (id === 'curativo') this.vidas = Math.min(this.maxVidas, this.vidas + 1);
    else this.poderes[id] = this.nivelDe(id) + 1;
    if (id === 'remendo') {
      this.maxVidas++;
      this.vidas++;
    }
    if (id === 'escudo') this.escudoPronto = true;
    if (id === 'pombo') this.pombo.setVisible(true);
    this.pendentes--;
    this.estado = 'jogando';
    this.atualizarPlacar();
    if (this.pendentes > 0) return this.abrirEscolha();
    this.graca = 0.8;
    this.avisoPausa.setText('Toque e segure para voar').setVisible(true);
  }

  private usarReforcos(dt: number) {
    const a = this.aviao;
    if (this.nivelDe('escudo') && !this.escudoPronto) {
      this.esperaEscudo -= dt;
      if (this.esperaEscudo <= 0) this.escudoPronto = true;
    }

    if (this.nivelDe('pombo')) {
      const lado = a.x > LARGURA - 110 ? -62 : 62;
      this.pombo.x += (a.x + lado - this.pombo.x) * Math.min(1, dt * 7);
      this.pombo.y += (a.y + 18 - this.pombo.y) * Math.min(1, dt * 7);
      this.esperaPombo -= dt;
      if (this.esperaPombo <= 0) {
        this.esperaPombo = 0.55 / this.nivelDe('pombo');
        this.disparar(this.pombo.x, this.pombo.y - 20, 0, 0.6, 0.7);
      }
    }

    const nivelDobra = this.nivelDe('dobraduras');
    if (nivelDobra) {
      this.esperaDobradura -= dt;
      if (this.esperaDobradura <= 0) {
        this.esperaDobradura = 2.4;
        for (let i = 0; i < nivelDobra; i++) {
          const angulo = -Math.PI / 2 + (i - (nivelDobra - 1) / 2) * 0.8;
          const img = this.add.image(a.x, a.y, 'dobradura').setScale(1 / RESOLUCAO).setDepth(3);
          this.dobraduras.push({ img, vx: Math.cos(angulo) * 320, vy: Math.sin(angulo) * 320, vida: 2.2 });
        }
      }
    }
    this.moverDobraduras(dt);

    const nivelRaio = this.nivelDe('raio');
    if (nivelRaio) {
      this.esperaRaio -= dt;
      if (this.esperaRaio <= 0) this.soltarRaio(nivelRaio === 1 ? 6 : 4);
    }
  }

  private moverDobraduras(dt: number) {
    const dano = 4 * (1 + 0.2 * this.nivelDe('carimbo'));
    this.dobraduras = this.dobraduras.filter((d) => {
      const { img } = d;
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
        this.carregar(dano);
        if (inimigo) inimigo.ferir(dano);
        else this.ferirChefe(dano);
      } else if (d.vida > 0 && img.y > -40) return true;
      img.destroy();
      return false;
    });
  }

  private soltarRaio(espera: number) {
    const visiveis = this.inimigos.filter((e) => e.vida > 0 && e.img.y > 0);
    const inimigo = visiveis.length ? visiveis[Math.floor(Math.random() * visiveis.length)] : null;
    const alvo = inimigo?.img ?? (this.chefe?.presente ? this.chefe.img : null);
    if (!alvo) return;
    this.esperaRaio = espera;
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
          this.carregar(dano);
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
    const ima = this.nivelDe('ima');
    this.cartas = this.cartas.filter((c) => {
      c.y += 75 * dt;
      c.rotation = Math.sin(c.y / 40) * 0.25;
      const distancia = Phaser.Math.Distance.Between(c.x, c.y, this.aviao.x, this.aviao.y);
      if (ima && distancia < 60 + ima * 70) {
        c.x += ((this.aviao.x - c.x) / distancia) * 260 * dt;
        c.y += ((this.aviao.y - c.y) / distancia) * 260 * dt;
      }
      const pegou = distancia < 40;
      if (pegou) {
        this.cartasPegas++;
        som.carta();
        this.pontos += REGRAS.pontosCarta;
        this.explodir(c.x, c.y, 8, 0xffd85c);
        this.ganharXp(NIVEL.xpCarta);
        this.atualizarPlacar();
      }
      if (!pegou && c.y < this.altura + 30) return true;
      c.destroy();
      return false;
    });
  }

  private conferirDano(dt: number) {
    if (this.estado !== 'jogando') return; // a vitória pode ter acontecido neste mesmo quadro
    this.invencivel = Math.max(0, this.invencivel - dt);
    this.graca = Math.max(0, this.graca - dt);
    const visivel = !(this.invencivel > 0 && Math.floor(this.invencivel * 12) % 2);
    this.aviao.setVisible(visivel);
    this.helice.setVisible(visivel);
    this.aviao.setTexture(this.invencivel > 0 ? 'pipoca-ai' : 'pipoca');
    if (this.invencivel > 0 || this.graca > 0) return;

    const a = this.aviao;
    const bala = this.balas.find((b) => b.img.visible && Phaser.Math.Distance.Between(b.img.x, b.img.y, a.x, a.y) < 21);
    const trombada =
      this.inimigos.some((e) => Phaser.Math.Distance.Between(e.img.x, e.img.y, a.x, a.y) < e.raio + 10) ||
      !!(this.chefe && (this.chefe.atinge(a.x, a.y, 8) || this.chefe.atingidoPorRaio(a.x)));
    if (!bala && !trombada) return;
    bala?.img.setVisible(false);
    if (this.escudoPronto) {
      this.escudoPronto = false;
      this.esperaEscudo = REGEN_ESCUDO[this.nivelDe('escudo') - 1];
      this.graca = 1.2;
      som.acerto();
      this.explodir(a.x, a.y, 10, 0x6fb0a6);
      return;
    }
    this.vidas--;
    this.golpes++;
    som.dano();
    this.invencivel = REGRAS.invencivel;
    this.explodir(a.x, a.y, 20, 0xb8432f);
    if (opcoes.efeitos) this.cameras.main.shake(250, 0.008);
    this.atualizarPlacar();
    if (this.vidas <= 0) this.terminar(false);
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

  /** Barrinha do especial ao lado da Pipoca e a bolha do escudo. */
  private desenharMedidor() {
    const g = this.medidor.clear();
    if (this.estado === 'fim' || !this.aviao.visible) return;
    if (this.escudoPronto) g.fillStyle(0x9fe3dc, 0.16).fillCircle(this.aviao.x, this.aviao.y, 50).lineStyle(3, 0x9fe3dc, 0.9).strokeCircle(this.aviao.x, this.aviao.y, 50);
    const x = Phaser.Math.Clamp(this.aviao.x - 82, 4, LARGURA - 48);
    const y = this.aviao.y - 38;
    g.lineStyle(2, 0x2b1d17).lineBetween(x + 42, y + 5, this.aviao.x - 14, this.aviao.y - 8);
    g.fillStyle(0x2b1d17).fillRoundedRect(x, y, 44, 11, 5);
    if (this.carga > 0) g.fillStyle(this.carga >= 1 ? 0xffd85c : 0x6fb08a).fillRoundedRect(x + 3, y + 3, Math.max(4, 38 * this.carga), 5, 2);
    g.lineStyle(1.5, 0xfff6e0).strokeRoundedRect(x, y, 44, 11, 5);
  }

  // ---------- chefão ----------

  private mundo(): MundoDoChefe {
    return {
      altura: this.altura,
      alvo: this.aviao,
      alvoVx: this.alvoVx,
      atirar: (x, y, a) => this.soltarBala(x, y, a),
      nota: (x, y, a) => this.soltarBala(x, y, a, 'nota', CHEFE.velocidadeNota),
      chamarNuvens: (quantas) => {
        while (this.inimigos.length < quantas) this.inimigos.push(new Inimigo(this, 'nuvenzinha', this.perfil, 1));
      },
    };
  }

  private chamarChefe() {
    this.chefe = new Chefe(this, this.perfil);
    this.anunciar('Maestro Trovoada');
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
      this.carregar(dano);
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
    this.anunciar(ETAPAS[chefe.etapa]);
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

  private lugarDoBotao() {
    return { x: LARGURA - 52, y: this.altura - 62 - margens(this).base, r: 34 };
  }

  private desenharBotao() {
    const g = this.botao.clear();
    if (this.estado !== 'jogando') return;
    const { x, y, r } = this.lugarDoBotao();
    g.fillStyle(0xfff6e0).fillCircle(x, y, r);
    g.fillStyle(0xb8432f).slice(x, y, r - 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(this.carga, 0.9999)).fillPath();
    const estrela = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const raio = i % 2 ? 8 : 18;
      return new Phaser.Math.Vector2(x + Math.cos(a) * raio, y + Math.sin(a) * raio);
    });
    g.fillStyle(this.carga >= 1 ? 0xffd85c : 0xfff6e0).fillPoints(estrela, true);
    g.lineStyle(3, 0x2b1d17).strokePoints(estrela, true, true).strokeCircle(x, y, r);
  }

  private carregar(dano: number) {
    this.carga = Math.min(1, this.carga + dano * ESPECIAL.cargaPorAcerto * (1 + 0.3 * this.nivelDe('tinta')));
  }

  private especial() {
    if (this.estado !== 'jogando' || this.carga < 1) return;
    this.carga = 0;
    som.especial();
    this.limparBalas();
    this.explodir(this.aviao.x, this.aviao.y, 40, 0xffd85c);
    for (const e of this.inimigos) e.ferir(ESPECIAL.dano);
    this.recolherInimigos();
    if (this.chefe?.presente) this.ferirChefe(ESPECIAL.dano);
  }

  private limparBalas() {
    for (const b of this.balas) b.img.setVisible(false);
  }

  private pausar() {
    if (this.estado !== 'jogando') return;
    this.dedo = null;
    this.pausado = true;
    som.abaixar(true);
    this.destino.set(this.aviao.x, this.aviao.y);
    this.avisoPausa.setText('Pausa\nToque e segure para voar').setVisible(true);
    this.aviao.setVisible(true); // pode ter parado no meio do pisca-pisca
    this.helice.setVisible(true);
    for (const b of this.botoesPausa) b.mostrar(true);
    this.mostrarMochila();
    this.guardar(); // se o app for fechado na pausa, o recorde não se perde
  }

  /** Na pausa, mostra os reforços que a Pipoca já carrega. */
  private mostrarMochila() {
    this.limparMochila();
    const itens = Object.entries(this.poderes) as [Id, number][];
    const y = this.altura * 0.55 + 70;
    itens.forEach(([id, nivel], i) => {
      const x = LARGURA / 2 + (i - (itens.length - 1) / 2) * 42;
      this.mochila.push(
        this.add.circle(x, y, 20, 0xfff6e0).setStrokeStyle(2.5, 0x2b1d17).setDepth(8),
        this.add.image(x, y - 1, `hab-${id}`).setScale(0.6 / RESOLUCAO).setDepth(8),
        this.escrever(x + 13, y + 16, 12).setText(String(nivel)).setDepth(8),
      );
    });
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
    if (!this.noChefe) guardarResultado(this.modo, this.fase.id, estrelas, this.pontos);
  }

  private terminar(venceu: boolean) {
    this.estado = 'fim';
    this.dedo = null;
    this.pendentes = 0;
    this.esconderPausa();
    this.botao.clear();
    this.medidor.clear();
    this.clarao.setVisible(false);
    if (venceu) this.pontos += this.vidas * REGRAS.pontosCoracao;
    this.atualizarPlacar();
    som.pararMusica();
    if (venceu) som.vitoria();
    else som.derrota();
    this.aviao.setTexture(venceu ? 'pipoca' : 'pipoca-ai').setVisible(venceu);
    this.helice.setVisible(venceu);
    this.pombo.setVisible(false);
    this.faixa.setVisible(false);

    const fase = this.fase;
    // cartas que ainda estão caindo não contam contra o jogador
    const soltas = this.cartasSoltas - this.cartas.length;
    const ganhas = venceu ? 1 | (this.golpes <= 1 ? 2 : 0) | (this.cartasPegas >= Math.ceil(soltas * 0.7) ? 4 : 0) : 0;
    const anterior = resultado(this.modo, fase.id).pontos;
    this.guardar(ganhas);
    const recorde = this.noChefe ? 'Teste do chefão: não grava' : this.pontos > anterior ? 'Novo recorde!' : `Recorde: ${anterior}`;
    const proxima = venceu && this.indice + 1 < FASES.length ? this.indice + 1 : null;

    const meio = this.altura / 2;
    this.add.rectangle(LARGURA / 2 + 6, meio + 7, 334, 500, 0x2b1d17, 0.45).setDepth(7);
    this.add.rectangle(LARGURA / 2, meio, 334, 500, 0xfff6e0).setStrokeStyle(5, 0x2b1d17).setDepth(7);
    this.add.rectangle(LARGURA / 2, meio, 316, 482).setStrokeStyle(2, 0xb8432f).setDepth(7);
    const titulo = !venceu ? 'Molhou!' : fase.chefe ? 'Maço recuperado!' : 'Entrega feita!';
    escrever(this, LARGURA / 2, meio - 208, titulo, 30, 'Rye');
    const n = contarEstrelas(ganhas);
    escrever(this, LARGURA / 2, meio - 160, '★'.repeat(n) + '☆'.repeat(3 - n), 44, 'Quicksand', '#C98A12');
    escrever(this, LARGURA / 2, meio - 98, OBJETIVOS.map((o, i) => `${ganhas & (1 << i) ? '✔' : '✘'} ${o}`).join('\n'), 13);
    escrever(this, LARGURA / 2, meio - 28, `${fase.id} · ${MODOS[this.modo].nome} · nível ${this.nivel}\nPontos: ${this.pontos} · Cartas: ${this.cartasPegas}\n${recorde}`, 14);
    // espera um instante para ninguém tocar num botão sem ver
    this.time.delayedCall(700, () => {
      const jogar = (indice: number) => () => transicao(() => this.scene.restart({ modo: this.modo, fase: indice, noChefe: this.noChefe }));
      const principal = jogar(proxima ?? this.indice);
      const rotulo = proxima !== null ? 'Próxima fase' : venceu ? 'Jogar de novo' : 'Tentar de novo';
      botao(this, LARGURA / 2, meio + 60, rotulo, principal, true);
      if (proxima !== null) botao(this, LARGURA / 2, meio + 134, 'Jogar de novo', jogar(this.indice));
      botao(this, LARGURA / 2, meio + (proxima !== null ? 200 : 134), 'Mapa', () => transicao(() => this.scene.start('mapa')));
      this.input.keyboard!.once('keydown-ENTER', principal);
    });
  }

  // ---------- Pipoca ----------

  private enquadrar() {
    this.altura = enquadrar(this);
  }

  private seguir(p: Phaser.Input.Pointer) {
    const ponto = this.cameras.main.getWorldPoint(p.x, p.y);
    this.destino.set(ponto.x, ponto.y - PIPOCA.acimaDoDedo);
  }

  private moverAviao(dt: number, tempo: number) {
    const k = this.teclas;
    const dx = Number(k.RIGHT.isDown || k.D.isDown) - Number(k.LEFT.isDown || k.A.isDown);
    const dy = Number(k.DOWN.isDown || k.S.isDown) - Number(k.UP.isDown || k.W.isDown);
    const a = this.aviao;

    if (dx || dy) {
      const passo = PIPOCA.velocidadeTeclado * dt;
      this.destino.set(a.x + dx * passo, a.y + dy * passo);
    }
    this.destino.x = Phaser.Math.Clamp(this.destino.x, 34, LARGURA - 34);
    this.destino.y = Phaser.Math.Clamp(this.destino.y, 90, this.altura - 44);

    const faltaX = this.destino.x - a.x;
    const suave = dx || dy ? 1 : Math.min(1, dt * 18);
    a.x += faltaX * suave;
    a.y += (this.destino.y - a.y) * suave;
    this.alvoVx += (Phaser.Math.Clamp((a.x - this.xAnterior) / Math.max(dt, 0.001), -300, 300) - this.alvoVx) * Math.min(1, dt * 6);
    this.xAnterior = a.x;

    const inclinacao = Phaser.Math.Clamp(faltaX * 0.012 + dx * 0.25, -0.35, 0.35);
    a.rotation += (inclinacao - a.rotation) * Math.min(1, dt * 10);
    this.helice.setPosition(a.x + Math.sin(a.rotation) * 38, a.y - Math.cos(a.rotation) * 38);
    this.clarao
      .setPosition(a.x + Math.sin(a.rotation) * 46, a.y - Math.cos(a.rotation) * 46)
      .setRotation(Math.random() * 6.3)
      .setScale((0.6 + Math.random() * 0.5) / RESOLUCAO)
      .setVisible(a.visible && Math.floor(tempo / 45) % 3 === 0);
    this.esperaFumaca -= dt;
    if (this.esperaFumaca <= 0) {
      this.esperaFumaca = 0.07;
      this.efeito('fumaca', a.x + (Math.random() - 0.5) * 10, a.y + 46, (Math.random() - 0.5) * 30, 130, 0.45, 0.35, 0.75, 1.5);
    }
    this.helice.setRotation(a.rotation);
    this.helice.scaleX = (0.15 + 0.85 * Math.abs(Math.sin(tempo / 33))) / RESOLUCAO;
  }

  private disparar(x: number, y: number, angulo: number, dano: number, escala = 1) {
    const tiro = this.tiros.get(x, y, 'tiro') as Phaser.GameObjects.Image | null;
    tiro?.setActive(true).setVisible(true).setScale(escala / RESOLUCAO).setRotation(angulo).setData('dano', dano);
  }

  private atirar(dt: number) {
    for (const t of this.tiros.getChildren() as Phaser.GameObjects.Image[]) {
      if (!t.active) continue;
      t.x += Math.sin(t.rotation) * PIPOCA.velocidadeTiro * dt;
      t.y -= Math.cos(t.rotation) * PIPOCA.velocidadeTiro * dt;
      if (t.y < -20 || t.x < -20 || t.x > LARGURA + 20) this.tiros.killAndHide(t);
    }
    this.esperaTiro -= dt;
    if (this.esperaTiro > 0) return;
    const forca = 1 + 0.2 * this.nivelDe('carimbo');
    for (const [desloca, angulo, fracao] of CANHOES[this.nivelDe('selo')])
      this.disparar(this.aviao.x + desloca, this.aviao.y - 40, angulo, fracao * forca);
    som.tiro();
    this.esperaTiro = 1 / (PIPOCA.tirosPorSegundo * (1 + 0.15 * this.nivelDe('manivela')));
  }
}
