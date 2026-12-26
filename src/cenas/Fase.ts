import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, PIPOCA, REGRAS, ONDAS, CORES, CHEFE, ESPECIAL, MODOS, type Modo } from '../config';
import { Chefe, ETAPAS } from '../chefe';
import { criarTexturas } from '../arte';
import { botao, enquadrar, escrever, margens } from '../ui';
import { guardarRecorde, recordeDe } from '../recordes';
import { som } from '../som';
import { opcoes } from '../opcoes';
import { transicao } from '../tela';
import { Inimigo, type MundoDoChefe } from '../inimigos';

type Nuvem = { img: Phaser.GameObjects.Image; velocidade: number };
type Bala = { img: Phaser.GameObjects.Image; vx: number; vy: number };
type Faisca = { img: Phaser.GameObjects.Image; vx: number; vy: number; vida: number };

export class Fase extends Phaser.Scene {
  private aviao!: Phaser.GameObjects.Image;
  private helice!: Phaser.GameObjects.Image;
  private tiros!: Phaser.GameObjects.Group;
  private nuvens: Nuvem[] = [];
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>;
  private destino = new Phaser.Math.Vector2();
  private dedo: number | null = null;
  private esperaTiro = 0;
  private altura = 0;

  private estado: 'jogando' | 'fim' = 'jogando';
  private inimigos: Inimigo[] = [];
  private balas: Bala[] = [];
  private faiscas: Faisca[] = [];
  private cartas: Phaser.GameObjects.Image[] = [];
  private onda = 0;
  private proximoDaFila = 0;
  private esperaInimigo = 0;
  private esperaCarta = 0;
  private cartasSoltas = 0;
  private cartasPegas = 0;
  private vidas = 0;
  private pontos = 0;
  private invencivel = 0;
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
  private astro!: Phaser.GameObjects.Image;

  constructor() {
    super('fase');
  }

  init(dados: { modo?: Modo; noChefe?: boolean }) {
    this.modo = dados.modo ?? 'normal';
    this.noChefe = !!dados.noChefe;
  }

  create() {
    criarTexturas(this);
    this.enquadrar();
    this.scale.on('resize', this.enquadrar, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.enquadrar, this));

    // a cena é reaproveitada ao recomeçar, então tudo volta ao zero aqui
    Object.assign(this, {
      estado: 'jogando', nuvens: [], inimigos: [], balas: [], faiscas: [], cartas: [], dedo: null, esperaTiro: 0,
      onda: 0, proximoDaFila: 0, esperaInimigo: 1.5, esperaCarta: 5, cartasSoltas: 0, cartasPegas: 0,
      vidas: MODOS[this.modo].coracoes, pontos: 0, invencivel: 0, pausado: true, chefe: null, carga: 0,
    });

    for (let i = 0; i < 10; i++) {
      const tamanho = 0.5 + (i % 4) * 0.28;
      const img = this.add
        .image((i * 137) % LARGURA, (i * 211) % this.altura, 'nuvem')
        .setScale(tamanho / RESOLUCAO * 1.6);
      this.nuvens.push({ img, velocidade: 18 + (i % 4) * 22 });
    }

    this.astro = this.add.image(LARGURA - 70, 130, 'sol').setScale(1 / RESOLUCAO).setDepth(-1);

    // reaproveita os tiros em vez de criar e apagar (evita engasgos no celular)
    this.tiros = this.add.group({ maxSize: 24 });
    this.aviao = this.add.image(LARGURA / 2, this.altura - 150, 'pipoca').setScale(1 / RESOLUCAO).setDepth(2);
    this.helice = this.add.image(0, 0, 'helice').setScale(1 / RESOLUCAO).setDepth(3);
    this.destino.set(this.aviao.x, this.aviao.y);

    this.teclas = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
    const topo = 34 + margens(this).topo;
    this.coracoes = Array.from({ length: MODOS[this.modo].coracoes }, (_, i) =>
      this.add.image(24 + i * 27, topo, 'coracao').setScale(0.8 / RESOLUCAO).setDepth(5),
    );
    this.placar = this.escrever(LARGURA / 2, topo, 22);
    this.contadorCartas = this.escrever(LARGURA - 48, topo, 18);
    this.add.image(LARGURA - 90, topo, 'carta').setScale(0.8 / RESOLUCAO).setDepth(5);
    this.faixa = this.escrever(LARGURA / 2, this.altura * 0.4, 34, 'Rye');
    this.atualizarPlacar();
    this.botao = this.add.graphics().setDepth(8);
    this.avisoPausa = this.escrever(LARGURA / 2, this.altura * 0.55, 20).setDepth(8).setStroke(CORES.creme, 6);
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
      comConfirmacao(this.altura * 0.25, 'Recomeçar', () => transicao(() => this.scene.restart({ modo: this.modo, noChefe: this.noChefe }))),
      comConfirmacao(this.altura * 0.25 + 70, 'Menu', () => transicao(() => this.scene.start('menu', {}))),
    ];
    const teclaPausa = () => (this.pausado ? this.retomar() : this.pausar());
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
    else this.anunciar('Onda 1');
    som.musica(this.noChefe ? 'chefe1' : 'passeio');
    som.abaixar(true);

    this.input.on('pointerdown', (p: Phaser.Input.Pointer, emCima: Phaser.GameObjects.GameObject[]) => {
      if (this.estado === 'fim' || emCima.length) return; // toque em botão não faz o avião voar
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
    if (this.pausado && this.estado === 'jogando') {
      const k = this.teclas;
      if ([k.UP, k.DOWN, k.LEFT, k.RIGHT, k.W, k.A, k.S, k.D].some((t) => t.isDown)) this.retomar();
      else return;
    }
    for (const n of this.nuvens) {
      n.img.y += n.velocidade * dt;
      if (n.img.y > this.altura + 40) n.img.y = -40;
    }
    this.moverFaiscas(dt);
    if (this.estado === 'fim') return;
    this.tempoFaixa -= dt;
    this.faixa.setVisible(this.tempoFaixa > 0);
    this.moverAviao(dt, tempo);
    this.atirar(dt);
    if (!this.chefe) this.conduzirOnda(dt);
    this.moverInimigos(dt);
    this.moverChefe(dt);
    this.moverBalas(dt);
    this.moverCartas(dt);
    this.conferirDano(dt);
  }

  private escrever(x: number, y: number, tamanho: number, fonte = 'Quicksand') {
    return this.add
      .text(x, y, '', { fontFamily: fonte, fontSize: `${tamanho}px`, fontStyle: fonte === 'Rye' ? '' : 'bold', color: CORES.tinta, align: 'center' })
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
    this.contadorCartas.setText(`${this.cartasPegas}/${REGRAS.totalCartas}`);
    this.coracoes.forEach((c, i) => c.setTexture(i < this.vidas ? 'coracao' : 'coracao-vazio'));
  }

  private conduzirOnda(dt: number) {
    const onda = ONDAS[this.onda];
    this.esperaInimigo -= dt;
    if (this.proximoDaFila < onda.fila.length) {
      if (this.esperaInimigo <= 0 && this.inimigos.length < REGRAS.maximoInimigos) {
        this.inimigos.push(new Inimigo(this, onda.fila[this.proximoDaFila++], MODOS[this.modo].aviso));
        this.esperaInimigo = onda.intervalo;
      }
      return;
    }
    if (this.inimigos.length) return;
    if (this.onda === ONDAS.length - 1) {
      this.chamarChefe();
      return;
    }
    this.onda++;
    this.proximoDaFila = 0;
    this.esperaInimigo = 2;
    this.anunciar(`Onda ${this.onda + 1}`);
  }

  private moverInimigos(dt: number) {
    const mundo = this.mundo();
    const tiros = (this.tiros.getChildren() as Phaser.GameObjects.Image[]).filter((t) => t.active);
    for (const e of this.inimigos) {
      e.atualizar(dt, mundo);
      if (e.img.y < 0) continue;
      for (const t of tiros) {
        if (e.vida > 0 && t.active && Phaser.Math.Distance.Between(t.x, t.y, e.img.x, e.img.y) < e.raio) {
          this.tiros.killAndHide(t);
          e.ferir(1);
          som.acerto();
          this.carregar();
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
      this.atualizarPlacar();
      return false;
    });
  }

  private soltarBala(x: number, y: number, angulo: number, textura = 'bala', velocidade: number = REGRAS.velocidadeBala) {
    let b = this.balas.find((b) => !b.img.visible);
    if (!b) {
      if (this.balas.length >= 80) return;
      b = { img: this.add.image(0, 0, 'bala').setScale(1 / RESOLUCAO).setDepth(3), vx: 0, vy: 0 };
      this.balas.push(b);
    }
    b.img.setTexture(textura).setPosition(x, y).setVisible(true);
    const v = velocidade * MODOS[this.modo].fatorTiro;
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
    if (this.esperaCarta <= 0 && this.cartasSoltas < REGRAS.totalCartas) {
      this.cartas.push(this.add.image(50 + Math.random() * (LARGURA - 100), -30, 'carta').setScale(1 / RESOLUCAO));
      this.cartasSoltas++;
      this.esperaCarta = REGRAS.intervaloCartas;
    }
    this.cartas = this.cartas.filter((c) => {
      c.y += 75 * dt;
      c.rotation = Math.sin(c.y / 40) * 0.25;
      const pegou = Phaser.Math.Distance.Between(c.x, c.y, this.aviao.x, this.aviao.y) < 40;
      if (pegou) {
        this.cartasPegas++;
        som.carta();
        this.pontos += REGRAS.pontosCarta;
        this.explodir(c.x, c.y, 8, 0xffd85c);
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
    const visivel = !(this.invencivel > 0 && Math.floor(this.invencivel * 12) % 2);
    this.aviao.setVisible(visivel);
    this.helice.setVisible(visivel);
    this.aviao.setTexture(this.invencivel > 0 ? 'pipoca-ai' : 'pipoca');
    if (this.invencivel > 0) return;

    const a = this.aviao;
    const bala = this.balas.find((b) => b.img.visible && Phaser.Math.Distance.Between(b.img.x, b.img.y, a.x, a.y) < 21);
    const trombada =
      this.inimigos.some((e) => Phaser.Math.Distance.Between(e.img.x, e.img.y, a.x, a.y) < e.raio + 10) ||
      !!(this.chefe && (this.chefe.atinge(a.x, a.y, 8) || this.chefe.atingidoPorRaio(a.x)));
    if (!bala && !trombada) return;
    bala?.img.setVisible(false);
    this.vidas--;
    som.dano();
    this.invencivel = REGRAS.invencivel;
    this.explodir(a.x, a.y, 20, 0xb8432f);
    if (opcoes.efeitos) this.cameras.main.shake(250, 0.008);
    this.atualizarPlacar();
    if (this.vidas <= 0) this.terminar(false);
  }

  private explodir(x: number, y: number, quantas: number, cor: number) {
    for (let i = 0; i < quantas; i++) {
      let f = this.faiscas.find((f) => f.vida <= 0);
      if (!f) {
        if (this.faiscas.length >= 120) return;
        f = { img: this.add.image(0, 0, 'faisca').setDepth(4), vx: 0, vy: 0, vida: 0 };
        this.faiscas.push(f);
      }
      const a = Math.random() * Math.PI * 2;
      const v = 60 + Math.random() * 200;
      f.vx = Math.cos(a) * v;
      f.vy = Math.sin(a) * v;
      f.vida = 0.45;
      f.img.setPosition(x, y).setTint(cor).setVisible(true);
    }
  }

  private moverFaiscas(dt: number) {
    for (const f of this.faiscas) {
      if (f.vida <= 0) continue;
      f.vida -= dt;
      f.img.x += f.vx * dt;
      f.img.y += f.vy * dt;
      f.img.setScale((Math.max(0, f.vida) * 2) / RESOLUCAO).setVisible(f.vida > 0);
    }
  }

  private mundo(): MundoDoChefe {
    return {
      altura: this.altura,
      alvo: this.aviao,
      atirar: (x, y, a) => this.soltarBala(x, y, a),
      nota: (x, y, a) => this.soltarBala(x, y, a, 'nota', CHEFE.velocidadeNota),
      chamarNuvens: () => {
        while (this.inimigos.length < 2) this.inimigos.push(new Inimigo(this, 'nuvenzinha', MODOS[this.modo].aviso));
      },
    };
  }

  private chamarChefe() {
    this.chefe = new Chefe(this, MODOS[this.modo].vidaChefe, MODOS[this.modo].aviso);
    this.anunciar('Maestro Trovoada');
    som.musica('chefe1');
    som.virada();
  }

  private moverChefe(dt: number) {
    const chefe = this.chefe;
    if (!chefe) return;
    chefe.atualizar(dt, this.mundo());
    if (chefe.presente) {
      for (const t of this.tiros.getChildren() as Phaser.GameObjects.Image[]) {
        if (this.estado !== 'jogando') break;
        if (t.active && chefe.atinge(t.x, t.y)) {
          this.tiros.killAndHide(t);
          this.explodir(t.x, t.y, 2, 0xfff6e0);
          this.carregar();
          som.acerto();
          this.ferirChefe(1);
        }
      }
    }
  }

  private ferirChefe(dano: number) {
    const chefe = this.chefe!;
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
  }

  private anoitecer() {
    this.cameras.main.setBackgroundColor('#1F2A3A');
    this.astro.setTexture('lua');
    for (const n of this.nuvens) n.img.setTint(0x33445a);
    for (const texto of [this.placar, this.contadorCartas, this.faixa]) texto.setColor(CORES.creme);
  }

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

  private carregar() {
    this.carga = Math.min(1, this.carga + ESPECIAL.cargaPorAcerto);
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
    for (const b of this.botoesPausa) b.mostrar(true);
    this.guardar(); // se o app for fechado na pausa, o recorde não se perde
  }

  private retomar() {
    this.pausado = false;
    som.abaixar(false);
    this.avisoPausa.setVisible(false);
    for (const b of this.botoesPausa) b.mostrar(false);
  }

  private guardar() {
    if (!this.noChefe) guardarRecorde(this.modo, this.pontos);
  }

  private terminar(venceu: boolean) {
    this.estado = 'fim';
    this.dedo = null;
    this.avisoPausa.setVisible(false);
    for (const b of this.botoesPausa) b.mostrar(false);
    this.botao.clear();
    if (venceu) this.pontos += this.vidas * REGRAS.pontosCoracao;
    this.atualizarPlacar();
    som.pararMusica();
    if (venceu) som.vitoria();
    else som.derrota();
    this.aviao.setTexture(venceu ? 'pipoca' : 'pipoca-ai').setVisible(venceu);
    this.helice.setVisible(venceu);
    this.faixa.setVisible(false);

    const anterior = recordeDe(this.modo);
    this.guardar();
    const recorde = this.noChefe ? 'Teste do chefão: não grava recorde' : this.pontos > anterior ? 'Novo recorde!' : `Recorde: ${anterior}`;

    const meio = this.altura / 2;
    this.add.rectangle(LARGURA / 2, meio, 330, 340, 0xfff6e0).setStrokeStyle(3, 0x2b1d17).setDepth(7);
    escrever(this, LARGURA / 2, meio - 125, venceu ? 'Carta entregue!' : 'Molhou!', 34, 'Rye');
    escrever(this, LARGURA / 2, meio - 55, `${MODOS[this.modo].nome}\nPontos: ${this.pontos}\nCartas: ${this.cartasPegas}/${REGRAS.totalCartas}\n${recorde}`, 17);
    // espera um instante para ninguém tocar num botão sem ver
    this.time.delayedCall(700, () => {
      const deNovo = () => transicao(() => this.scene.restart({ modo: this.modo, noChefe: this.noChefe }));
      botao(this, LARGURA / 2, meio + 40, venceu ? 'Jogar de novo' : 'Tentar de novo', deNovo, true);
      botao(this, LARGURA / 2, meio + 120, 'Menu', () => transicao(() => this.scene.start('menu', {})));
      this.input.keyboard!.once('keydown-ENTER', deNovo);
    });
  }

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

    const inclinacao = Phaser.Math.Clamp(faltaX * 0.012 + dx * 0.25, -0.35, 0.35);
    a.rotation += (inclinacao - a.rotation) * Math.min(1, dt * 10);
    this.helice.setPosition(a.x + Math.sin(a.rotation) * 34, a.y - Math.cos(a.rotation) * 34);
    this.helice.setRotation(a.rotation);
    this.helice.scaleX = (0.15 + 0.85 * Math.abs(Math.sin(tempo / 33))) / RESOLUCAO;
  }

  private atirar(dt: number) {
    for (const t of this.tiros.getChildren() as Phaser.GameObjects.Image[]) {
      if (!t.active) continue;
      t.y -= PIPOCA.velocidadeTiro * dt;
      if (t.y < -20) this.tiros.killAndHide(t);
    }
    this.esperaTiro -= dt;
    if (this.esperaTiro > 0) return;
    const tiro = this.tiros.get(this.aviao.x, this.aviao.y - 40, 'tiro') as Phaser.GameObjects.Image | null;
    som.tiro();
    tiro?.setActive(true).setVisible(true).setScale(1 / RESOLUCAO);
    this.esperaTiro = 1 / PIPOCA.tirosPorSegundo;
  }
}
