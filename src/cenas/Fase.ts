import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, PIPOCA, REGRAS, CORES, CHEFE, ESPECIAL, MODOS, NIVEL, VIDA_DA_AREA, CHEFAO_DA_AREA, VIDA_DO_CAPITULO_2, VIDA_DO_CAPITULO_3, VIDA_DA_AREA_DO_CAPITULO_3, perfilDe, type Modo, type Perfil, RODA_DO_CAPITULO_3, ALIVIO_DO_CAPITULO_3, aliviar } from '../config';
import { Chefe, Maestro } from '../chefe';
import { Barao } from '../barao';
import { Gaveta } from '../gaveta';
import { Balao, Rainha, Baleia } from '../chefes-do-correio';
import { Zumbidela, Rabiola, Espinho, Ponteiro, Nevasca, Brasa, Espantalho, Tinteiro, Tesoura } from '../chefes-de-elite';
import { CHEFES_NOVOS } from '../chefes-novos';
import { Jogador, AVIOES, type Teclas } from '../jogador';
import { conferirChefe, criarTexturas, garantirQuadro, prepararChefe } from '../arte';
import { criarCenario } from '../cenario';
import { botao, enquadrar } from '../ui';
import { guardarResultado, resultado, contarEstrelas, objetivos } from '../progresso';
import { FASES, fimDaIlha, rotulo, areaDe, capituloDe } from '../fases';
import { criarCapitulo2 } from '../capitulo2/arte';
import { CHEFES_DO_CEU } from '../capitulo2/chefes-do-ceu';
import { criarMecanica, type Mecanica, type TiroNoAr } from '../capitulo2/mecanicas';
import { criarCapitulo3 } from '../capitulo3/arte';
import { CHEFES_DA_COSTA } from '../capitulo3/chefes';
import { CHEFES_DA_MATA } from '../capitulo3/chefes-2';
import { ciposDaMata, geloDaSerra, lavaDoVulcao, miragensDoDeserto, tempestadeDoOlho, ventoDaPraia } from '../capitulo3/mecanicas';
import { CHEFES_DO_DESERTO } from '../capitulo3/chefes-4';
import { CHEFES_DA_TEMPESTADE } from '../capitulo3/chefes-5';
import { CHEFES_DO_VULCAO } from '../capitulo3/chefes-6';
import { CHEFES_DA_SERRA } from '../capitulo3/chefes-3';
import { DonaNeblina, SenhorCachecol, IrmaosGranizo, ComandanteZepelim } from '../capitulo2/chefes';
import { criarNevoa, ACIMA_DA_NEVOA } from '../capitulo2/nevoa';
import { som, escutarSons, type Tema } from '../som';
import { opcoes } from '../opcoes';
import { abrirSom, avisarLiberados } from '../janelas';
import { transicao, fixarAltura, alturaNatural } from '../tela';
import { sessao } from '../rede/sessao';
import { minhaEquipe, meuAviao, especialDe, liberacoes, novidadesDesde, type Equipe } from '../equipe';
import { fotografar, idDe } from '../rede/espelho';
import { criarPlacar, desenharEspecial, desenharMedidor, lugarDoBotao, quadroDeFim, textoDeJogo, type DadosDoPlacar } from '../hud';
import type { Mensagem } from '../rede/canal';
import { Inimigo, type MundoDoChefe } from '../inimigos';
import { HABILIDADES, sortear, sortearBrinde, type Id } from '../habilidades';
import { mostrarEscolha } from '../escolha';

type Bala = TiroNoAr;
/** Algo grande que atravessa a tela ferindo: dragão, cometa, bala de canhão ou quindão. */
type Viajante = {
  img: Phaser.GameObjects.Image; j: Jogador; vx: number; vy: number; t: number; raio: number; dano: number;
  /** balança de lado, come os tiros que encosta, explode no primeiro alvo */
  onda?: number; apaga?: boolean; explode?: boolean;
  /** quanto tempo dura; sem isto, 6 s */
  dura?: number;
  /** dano máximo no chefe (Esfera de energia) */
  teto?: number;
};
type Dobradura = { img: Phaser.GameObjects.Image; vx: number; vy: number; vida: number; dono: Jogador; semCarga?: boolean; forca?: number };
type Efeito = { img: Phaser.GameObjects.Image; vx: number; vy: number; vida: number; total: number; de: number; ate: number };

/** A cada quantos segundos de jogo um reforço cai do céu, com 1, 2 ou 3 aviões. */
const INTERVALO_DO_BRINDE = [15, 9, 5];

/** Canhão por nível do "Selo duplo": [deslocamento, ângulo, fração do dano]. */
const CANHOES: [number, number, number][][] = [
  [[0, 0, 1]],
  [[-9, 0, 0.65], [9, 0, 0.65]],
  [[0, 0, 0.8], [-6, -0.2, 0.5], [6, 0.2, 0.5]],
  [[-9, 0, 0.6], [9, 0, 0.6], [-13, -0.22, 0.45], [13, 0.22, 0.45]],
];
/** Raio: quanto cada ponta abre para o lado. Todos saem do bico. */
const ESPACADOS: [number, number, number][][] = [
  [[0, 0, 1]],
  [[-22, 0, 0.65], [22, 0, 0.65]],
  [[0, 0, 0.8], [-30, -0.2, 0.5], [30, 0.2, 0.5]],
  [[-16, 0, 0.6], [16, 0, 0.6], [-38, -0.22, 0.45], [38, 0.22, 0.45]],
];
/** Laser: os mesmos danos e ângulos de CANHOES, com o leque saindo todo do bico. */
const DO_BICO: [number, number, number][][] = [
  [[0, 0, 1]],
  [[-9, 0, 0.65], [9, 0, 0.65]],
  [[0, 0, 0.8], [0, -0.2, 0.5], [0, 0.2, 0.5]],
  [[-9, 0, 0.6], [9, 0, 0.6], [-9, -0.22, 0.45], [9, 0.22, 0.45]],
];
const REGEN_ESCUDO = [22, 17, 12];

export class Fase extends Phaser.Scene {
  private indice = 0;
  private golpes = 0;
  private esperaFim = 0;
  private jogadores: Jogador[] = [];
  /** lugares de quem está jogando; o 0 é este celular */
  private lugares = [0];
  /** chefe vencido caindo, antes do quadro de fim */
  private queda: { img: Phaser.GameObjects.Image; t: number } | null = null;
  private sons = new Set<string>();
  private tremeu = false;
  /** por amigo (lugar): quanto falta para a próxima foto e o que aconteceu desde a última */
  private fila = new Map<number, { espera: number; sons: Set<string>; tremer: boolean }>();
  private vento = 0;
  private noite = false;
  /** o primeiro que ainda não escolheu */
  private escolhendo = -1;
  /** as cartas na mesa: de cada avião que ainda está escolhendo */
  private mesa = new Map<number, { rodada: number; ofertas: ReturnType<typeof sortear> }>();
  /** número de cada leva de cartas; não volta a zero entre as fases */
  private rodada = 0;
  private lembrete = 0;
  private ultimaFim: Mensagem | null = null;
  private hud!: ReturnType<typeof criarPlacar>;
  private dadosDoPlacar!: DadosDoPlacar;
  private tiros!: Phaser.GameObjects.Group;
  private cenario!: ReturnType<typeof criarCenario>;
  private medidor!: Phaser.GameObjects.Graphics;
  private desenhoRaio!: Phaser.GameObjects.Graphics;
  private altura = 0;

  private estado: 'jogando' | 'escolhendo' | 'fim' = 'jogando';
  private inimigos: Inimigo[] = [];
  private balas: Bala[] = [];
  private efeitos: Efeito[] = [];
  private dobraduras: Dobradura[] = [];
  private cartas: Phaser.GameObjects.Image[] = [];
  /** reforços caindo do céu */
  private brindes: { id: Id; img: Phaser.GameObjects.Image; icone: Phaser.GameObjects.Image; x: number }[] = [];
  private esperaBrinde = 0;
  private onda = 0;
  private proximoDaFila = 0;
  private esperaInimigo = 0;
  private esperaCarta = 0;
  private cartasSoltas = 0;
  private cartasPegas = 0;
  private pontos = 0;
  private faixa!: Phaser.GameObjects.Text;
  private tempoFaixa = 0;
  private pausado = true;
  private chefe: Chefe | null = null;
  private botao!: Phaser.GameObjects.Graphics;
  private avisoPausa!: Phaser.GameObjects.Text;
  private modo: Modo = 'normal';
  private noChefe = false;
  private botoesPausa: ReturnType<typeof botao>[] = [];
  private fecharSom: () => void = () => {};
  private mochila: Phaser.GameObjects.GameObject[] = [];
  private astro!: Phaser.GameObjects.Image;

  private xp = 0;
  private nivel = 1;
  private pendentes = 0;
  private esperaEscolha = 0;
  /** segundos de voo até o primeiro reforço; os outros vêm da barrinha */
  private primeiroReforco = 0;
  private tempoRaio = 0;
  private desenhoLaser!: Phaser.GameObjects.Graphics;
  private lasers: { j: Jogador; resta: number }[] = [];
  private viajantes: Viajante[] = [];
  private fogos: { resta: number; espera: number }[] = [];
  /** tempo que ainda resta do especial Redemoinho */
  private redemoinho = 0;
  private desenhoRedemoinho!: Phaser.GameObjects.Graphics;
  private desenhoBuraco!: Phaser.GameObjects.Graphics;
  private bumerangues: { img: Phaser.GameObjects.Image; j: Jogador; t: number; vx: number; y: number }[] = [];
  private tempestades: { resta: number; espera: number }[] = [];
  /** tempo que ainda resta do especial Relógio parado */
  private lento = 0;
  private pedras: { img: Phaser.GameObjects.Image; j: Jogador; vx: number; vy: number; vida: number; dano?: number }[] = [];
  private bolas: { img: Phaser.GameObjects.Image; j: Jogador; vx: number; vy: number; toques: number; vida: number }[] = [];
  /** os cipós da Semente trepadeira */
  private trepadeiras: { img: Phaser.GameObjects.Image; t: number }[] = [];
  /** serra: as brasas soltas pelo avião e as muralhas de gelo do especial */
  private brasas: { img: Phaser.GameObjects.Image; j: Jogador; vx: number; t: number; dps: number }[] = [];
  private tiqueDasBrasas = 0;
  private muralhas: { img: Phaser.GameObjects.Image; j: Jogador; t: number }[] = [];
  /** deserto: as bolas de feno que atravessam a tela (`ja` é quem cada uma já acertou) */
  private fenos: { img: Phaser.GameObjects.Image; j: Jogador; vx: number; ja: Set<object> }[] = [];
  private nevoa: ReturnType<typeof criarNevoa> | null = null;
  /** a novidade das áreas 2 a 4 do capítulo 2 */
  private mecanica: Mecanica | null = null;
  /** Rajada elétrica: inimigos e chefe parados por este tempo */
  private parado = 0;
  /** especial Buraco negro aberto */
  private buraco: { t: number; x: number; y: number } | null = null;
  /** laser e choque dos aviões novos; redesenhados a cada quadro */
  private desenhoFeixe!: Phaser.GameObjects.Graphics;
  private choques: { pontos: Phaser.Math.Vector2[]; vida: number; cor: number }[] = [];

  constructor() {
    super('fase');
  }

  init(dados: { modo?: Modo; fase?: number; noChefe?: boolean }) {
    this.modo = dados.modo ?? 'normal';
    this.indice = dados.fase ?? 0;
    this.noChefe = !!dados.noChefe && !!this.fase.chefe;
    this.lugares = sessao.papel === 'anfitriao' ? [0, ...sessao.presentes] : [0];
  }

  private get fase() {
    return FASES[this.indice];
  }

  private get dupla() {
    return this.lugares.length > 1;
  }

  private get perfil(): Perfil {
    const perfil = perfilDe(this.modo, this.lugares.length);
    if (this.capitulo !== 3) return perfil;
    const area = areaDe(this.fase.ilha);
    const roda = RODA_DO_CAPITULO_3[this.modo]?.[area];
    return aliviar(roda ? { ...perfil, roda } : perfil, ALIVIO_DO_CAPITULO_3[this.modo][area]);
  }

  /** Quantos reforços precisam juntar para abrir a escolha: um para cada avião no ar. */
  private get paraAbrir() {
    return Math.max(1, this.vivos.length);
  }

  private get vivos() {
    return this.jogadores.filter((j) => j.vivo);
  }

  /** O que é preciso para recomeçar ou seguir nas mesmas condições. */
  private dados(fase = this.indice) {
    return { modo: this.modo, fase, noChefe: this.noChefe };
  }

  private get capitulo() {
    return capituloDe(this.fase.ilha);
  }

  /** Os inimigos comuns dos capítulos 2 e 3 são os mesmos com outra cara; no 3, cada área tem a sua. */
  private get pele() {
    if (this.capitulo === 1) return '';
    return this.capitulo === 3 ? ['-c3', '-c3b', '-c3c', '-c3d', '-c3e', '-c3f'][areaDe(this.fase.ilha)] : `-c${this.capitulo}`;
  }

  create() {
    criarTexturas(this);
    if (this.capitulo === 2) criarCapitulo2(this, areaDe(this.fase.ilha));
    if (this.capitulo === 3) criarCapitulo3(this, areaDe(this.fase.ilha));
    // em grupo, os celulares usam a mesma altura de céu (a menor)
    const alturaComum = this.dupla ? Math.min(alturaNatural(), ...this.lugares.slice(1).map((l) => sessao.alturas[l])) : null;
    fixarAltura(this.game, alturaComum);
    this.enquadrar();
    this.scale.on('resize', this.enquadrar, this);
    const ajustarFundo = () => this.cenario.ajustar();
    this.scale.on('resize', ajustarFundo);
    this.events.once('shutdown', () => {
      this.scale.off('resize', ajustarFundo);
      this.scale.off('resize', this.enquadrar, this);
    });

    // a cena é reaproveitada ao recomeçar, então tudo volta ao zero aqui
    const avioes = this.lugares.length;
    // o teste do chefão começa com reforços para escolher, como se tivesse passado pelas ondas
    const reforcos = this.noChefe ? (avioes > 2 ? 3 : 4) : 0;
    Object.assign(this, {
      estado: 'jogando', jogadores: [], inimigos: [], balas: [], efeitos: [], dobraduras: [], cartas: [], brindes: [], mecanica: null, parado: 0, buraco: null, choques: [], esperaBrinde: INTERVALO_DO_BRINDE[avioes - 1], mochila: [],
      onda: 0, proximoDaFila: 0, esperaInimigo: 1.5, esperaCarta: 4,
      cartasSoltas: 0, cartasPegas: 0, golpes: 0, esperaFim: 1.6, pontos: 0,
      pausado: true, chefe: null, tempoFaixa: 0, tempoRaio: 0, lento: 0, pedras: [], bolas: [], trepadeiras: [], brasas: [], tiqueDasBrasas: 0, muralhas: [], fenos: [], nevoa: null, lasers: [], tempestades: [], bumerangues: [], viajantes: [], fogos: [], redemoinho: 0,
      xp: 0, nivel: 1 + reforcos, pendentes: reforcos * avioes, esperaEscolha: 0.3,
      primeiroReforco: this.noChefe ? 0 : 3,
      sons: new Set(), tremeu: false, fila: new Map(), vento: 0, noite: false, ultimaFim: null, queda: null, escolhendo: -1, mesa: new Map(),
    });

    this.cenario = criarCenario(this, () => this.altura, true, this.fase.ilha, this.fase.mundo);
    this.astro = this.add.image(LARGURA - 62, 122, 'sol').setScale(1 / RESOLUCAO).setDepth(-4);

    // reaproveita os tiros em vez de criar e apagar (evita engasgos no celular)
    this.tiros = this.add.group({ maxSize: 90 * avioes });

    // setas e WASD movem o meu avião; o do amigo é comandado pelo celular dele
    const k = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
    const minhas: Teclas = { cima: [k.W, k.UP], baixo: [k.S, k.DOWN], esquerda: [k.A, k.LEFT], direita: [k.D, k.RIGHT] };
    const nenhuma: Teclas = { cima: [], baixo: [], esquerda: [], direita: [] };
    for (let i = 0; i < avioes; i++) {
      const x = LARGURA * (avioes === 1 ? 0.5 : avioes === 2 ? [0.28, 0.72][i] : [0.5, 0.18, 0.82][i]);
      const lugar = this.lugares[i];
      const modelo = this.dupla ? sessao.avioes[lugar] : meuAviao();
      // no difícil (e com três no céu) os aviões ficam menores, para caber entre os tiros
      const escala = avioes > 2 || this.modo === 'dificil' ? 0.75 : 0.85;
      const j = new Jogador(this, i, modelo, x, this.altura - 150, this.perfil.coracoes, i ? nenhuma : minhas, escala);
      j.lugar = lugar;
      this.equipar(j, i ? sessao.equipes[lugar] : minhaEquipe());
      j.forcaInicial = this.forcaDe(j);
      this.jogadores.push(j);
    }

    // a neblina da Área 1 do capítulo 2; a Lanterna de bordo de qualquer um abre metade dela para todos
    if (this.capitulo === 2 && areaDe(this.fase.ilha) === 0) {
      const lanterna = this.jogadores.some((j) => j.item === 'lanterna');
      this.nevoa = criarNevoa(this, () => this.altura, (this.modo === 'facil' ? 0.4 : 0.5) * (lanterna ? 0.5 : 1));
    }

    if (this.capitulo === 2) this.mecanica = criarMecanica(this, areaDe(this.fase.ilha), () => this.altura);
    // capítulo 3, área 1: o vento da praia
    if (this.capitulo === 3 && areaDe(this.fase.ilha) < 4)
      this.mecanica = [ventoDaPraia, ciposDaMata, geloDaSerra, miragensDoDeserto][areaDe(this.fase.ilha)](this, this.perfil, () => this.altura, () => !!this.chefe);
    // a tempestade mistura os perigos: precisa saber onde estão os aviões e em que onda vai
    if (this.capitulo === 3 && areaDe(this.fase.ilha) === 4)
      this.mecanica = tempestadeDoOlho(this, this.perfil, () => this.altura, () => !!this.chefe, () => this.vivos.map((j) => ({ x: j.x, y: j.y })), () => this.onda);
    // vulcão: os jatos de lava
    if (this.capitulo === 3 && areaDe(this.fase.ilha) === 5)
      this.mecanica = lavaDoVulcao(this, this.perfil, () => this.altura, () => !!this.chefe, () => this.vivos.map((j) => ({ x: j.x, y: j.y })));

    prepararChefe(this, this.fase.chefe);
    this.hud = criarPlacar(this);
    this.faixa = this.escrever(LARGURA / 2, this.altura * 0.4, 34, 'Rye').setWordWrapWidth(LARGURA - 32);
    this.atualizarPlacar();
    this.botao = this.add.graphics().setDepth(8);
    this.medidor = this.add.graphics().setDepth(5);
    this.desenhoRaio = this.add.graphics().setDepth(4);
    this.desenhoLaser = this.add.graphics().setDepth(1.6);
    this.desenhoRedemoinho = this.add.graphics().setDepth(0.8);
    this.desenhoBuraco = this.add.graphics().setDepth(0.8);
    this.desenhoFeixe = this.add.graphics().setDepth(1.7);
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
    const botaoSom = botao(this, LARGURA / 2, this.altura * 0.25 + 140, 'Som', () => {
      this.fecharSom = abrirSom(this, this.altura);
    }, false, 220);
    botaoSom.mostrar(false);
    this.botoesPausa = [
      botaoSom,
      comConfirmacao(this.altura * 0.25, 'Recomeçar', () => transicao(() => this.scene.restart(this.dados()))),
      comConfirmacao(this.altura * 0.25 + 70, 'Mapa', () => {
        if (this.dupla) sessao.enviar({ t: 'saiu' });
        transicao(() => this.scene.start('mapa', { ilha: this.fase.ilha }));
      }),
    ];
    const teclaPausa = () => {
      if (this.estado !== 'jogando') return;
      if (this.pausado) this.retomar();
      else this.pausar();
    };
    this.input.keyboard!.on('keydown-ESC', teclaPausa);
    this.input.keyboard!.on('keydown-P', teclaPausa);

    this.input.addPointer(1); // segundo dedo, para o especial
    this.input.keyboard!.on('keydown-SPACE', () => this.especial(this.jogadores[0]));
    const pausarAoSair = () => {
      this.jogadores[0].dedo = null;
      this.pausar(); // o app sumiu: quem roda a partida é este celular
    };
    // só perdeu o foco: em grupo conta como soltar o dedo
    const perderFoco = () => {
      this.jogadores[0].dedo = null;
      this.largou(this.jogadores[0]);
    };
    // o app voltou para a frente: o celular pode ter descartado desenhos enquanto ele esteve fora
    const voltarAoApp = () => this.chefe && conferirChefe(this, this.fase.chefe);
    this.game.events.on('blur', perderFoco);
    this.game.events.on('hidden', pausarAoSair);
    this.game.events.on('visible', voltarAoApp);
    this.events.once('shutdown', () => {
      this.game.events.off('blur', perderFoco);
      this.game.events.off('hidden', pausarAoSair);
      this.game.events.off('visible', voltarAoApp);
    });

    if (this.dupla) this.ligarDupla();
    if (this.noChefe) this.chamarChefe();
    else this.anunciar(`${rotulo(this.fase.id)}\n${this.fase.nome}`);
    this.musica(this.noChefe ? 'chefe1' : 'passeio');
    som.abaixar(true);

    this.input.on('pointerdown', (p: Phaser.Input.Pointer, emCima: Phaser.GameObjects.GameObject[]) => {
      if (this.estado !== 'jogando' || emCima.length) return; // toque em botão não faz o avião voar
      const ponto = this.cameras.main.getWorldPoint(p.x, p.y);
      // o botão do especial funciona também na pausa e não faz o jogo voltar
      const eu = this.jogadores[0];
      const b = lugarDoBotao(this, this.altura);
      if (Phaser.Math.Distance.Between(ponto.x, ponto.y, b.x, b.y) <= b.r + 6) return this.especial(eu);
      if (eu.dedo !== null || !eu.vivo) {
        if (!eu.vivo) this.tentarRetomar(); // quem caiu ainda pode tirar o jogo da pausa
        return;
      }
      eu.dedo = p.id;
      this.seguir(eu, p);
      this.tocou(eu);
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const eu = this.jogadores[0];
      if (eu.dedo === p.id) this.seguir(eu, p);
    });
    const soltar = (p: Phaser.Input.Pointer) => {
      const eu = this.jogadores[0];
      if (eu.dedo !== p.id) return;
      eu.dedo = null;
      this.largou(eu); // soltou o dedo ou o mouse
    };
    this.input.on('pointerup', soltar);
    this.input.on('pointerupoutside', soltar);
  }

  private equipar(j: Jogador, equipe: Equipe) {
    j.equipe = equipe;
    j.aviao.setTexture(j.textura);
    if (j.piloto === 'gansa') j.vidas = j.maxVidas += 1;
    if (j.piloto === 'pardal') j.poderes.ima = 1;
    if (j.item === 'colete') j.escudoPronto = true;
    if (j.item === 'lata') j.carga = 0.5;
    if (j.piloto === 'neco') j.carga = Math.min(1, j.carga + 0.15);
    // os poderes ligados
    if (j.tem('tanque')) j.carga = Math.min(1, j.carga + 0.25);
    if (j.tem('couro')) j.vidas = j.maxVidas += 1;
    if (j.tem('capa')) j.escudoPronto = true;
    if (j.tem('ferradura')) j.poderes.ima = 1;
    j.reserva = j.tem('segunda');
    if (j.tem('pombo')) {
      j.poderes.pombo = 1;
      j.pombo.setVisible(true);
    }
  }

  private comoVoar() {
    return this.dupla ? 'Todos toquem e segurem' : 'Toque e segure para voar';
  }

  /** Em grupo, o jogo só volta com todos segurando. */
  private tentarRetomar() {
    const falta = this.vivos.find((j) => j.dedo === null && !j.teclando());
    if (!falta) return this.retomar();
    if (this.pausado) this.avisoPausa.setText(falta.indice ? `Falta ${AVIOES[falta.modelo].nome} tocar` : 'Toque e segure para voar');
  }

  private tocou(j: Jogador) {
    if (j.guarda) j.graca = 1; // um instante para se reencontrar
    j.guarda = j.solto = false;
    if (this.pausado) this.tentarRetomar();
  }

  /**
   * Sozinho, soltar pausa. Em grupo, a partida segue: quem soltou fica parado num escudo
   * (duas vezes por fase; depois, sem proteção). Só pausa se todos soltarem.
   */
  private largou(j: Jogador) {
    if (this.estado !== 'jogando') return;
    if (!this.dupla) return this.pausar();
    // já solto (perder o foco depois de tirar o dedo) não gasta outro escudo
    if (!j.vivo || this.pausado || j.solto) return;
    j.solto = true;
    j.destino.set(j.x, j.y);
    if (this.vivos.every((o) => o.solto)) return this.pausar();
    const nome = AVIOES[j.modelo].nome;
    if (j.saidas < 2) {
      j.saidas++;
      j.guarda = true;
      this.anunciar(`${nome} soltou\nEscudo ${j.saidas} de 2`);
    } else this.anunciar(`${nome} soltou\nSem escudo!`);
  }

  // ---------- partida em grupo ----------

  private ligarDupla() {
    escutarSons((nome) => this.sons.add(nome));
    sessao.ouvir = (m, de) => this.doAmigo(m, de);
    sessao.mudou = () => this.ligacaoMudou();
    this.events.once('shutdown', () => {
      escutarSons(null);
      sessao.ouvir = () => {};
      sessao.mudou = () => {};
    });
    for (const l of this.lugares.slice(1)) this.apresentar(l);
  }

  private apresentar(lugar: number) {
    sessao.enviar({ t: 'fase', fase: this.indice, modo: this.modo, altura: this.altura, avioes: sessao.avioes, lugar, presentes: this.lugares.slice(1) }, lugar);
  }

  private musica(tema: Tema | null) {
    if (tema) som.musica(tema);
    else som.pararMusica();
    if (this.dupla) sessao.enviar({ t: 'musica', tema });
  }

  private doAmigo(m: Mensagem, de: number) {
    const j = this.jogadores.find((o) => o.indice > 0 && o.lugar === de);
    if (!j) return; // entrou no meio da fase: joga a partir da próxima
    if (m.t === 'ola') {
      // voltou depois de cair a ligação
      this.apresentar(de);
      if (this.ultimaFim) return sessao.enviar(this.ultimaFim, de);
      j.ausente = false;
      if (j.vidas > 0) j.mostrar(true);
      if (this.mesa.has(j.indice)) this.time.delayedCall(800, () => this.pedirEscolha(j));
    }
    if (m.t === 'e' && this.estado !== 'fim') {
      if (j.vidas > 0) j.destino.set(Number(m.x) || j.x, Number(m.y) || j.y);
      const toque = !!m.toque;
      if (toque && j.dedo === null) {
        j.dedo = -1;
        if (this.estado === 'jogando') this.tocou(j);
      } else if (!toque && j.dedo !== null) {
        j.dedo = null;
        this.largou(j);
      }
    }
    if (m.t === 'especial') this.especial(j);
    // resposta repetida ou atrasada é de uma leva que já passou
    const cartas = this.mesa.get(j.indice);
    if (!cartas || m.rodada !== cartas.rodada) return;
    if (m.t === 'trocar') this.trocarCartas(j);
    if (m.t === 'escolha' && cartas.ofertas.some((o) => o.id === m.id)) this.aplicar(j, m.id as Id);
  }

  /** Quem perde a ligação sai do céu; os outros seguem até a pessoa voltar. */
  private ligacaoMudou() {
    if (this.estado === 'fim') return;
    for (const j of this.jogadores) {
      if (j.indice === 0 || j.ausente || sessao.amigos[j.lugar]) continue;
      j.ausente = true;
      j.dedo = null;
      j.mostrar(false);
      if (this.mesa.has(j.indice)) this.fecharEscolha(j);
      this.pausar();
      this.anunciar(`${AVIOES[j.modelo].nome} saiu`);
      this.faixa.setVisible(true);
    }
  }

  /** Foto da partida para os outros celulares. */
  private fotografarPara(delta: number) {
    if (!sessao.conectado) return;
    // cada amigo no seu ritmo: um lento pela ponte não atrasa quem está direto
    const daVez = this.jogadores.slice(1).filter((j) => {
      const canal = sessao.amigos[j.lugar];
      if (!canal) return false;
      let f = this.fila.get(j.lugar);
      if (!f) this.fila.set(j.lugar, (f = { espera: 0, sons: new Set(), tremer: false }));
      for (const nome of this.sons) f.sons.add(nome);
      f.tremer ||= this.tremeu;
      f.espera -= delta;
      // com a fila cheia, pular a foto: senão tudo chega cada vez mais atrasado
      return f.espera <= 0 && !canal.cheio();
    });
    this.sons.clear();
    this.tremeu = false;
    if (!daVez.length) return;
    const foto = {
      t: 'q',
      itens: fotografar(this),
      ...this.dadosDoPlacar,
      jogadores: this.jogadores.map((j, i) => ({
        ...this.dadosDoPlacar.jogadores[i],
        x: Math.round(j.x), y: Math.round(j.y), carga: j.carga, escudo: j.escudoPronto || j.bolha > 0, guarda: j.guarda,
      })),
      escala: this.jogadores[0].escala,
      pausado: this.pausado,
      escolhendo: this.estado === 'escolhendo' ? this.escolhendo : -1,
      noite: this.noite,
      vento: this.pausado ? 0 : this.vento,
      // quem tem a Pipa não é levado pelo vento
      semVento: this.jogadores.filter((j) => j.nivelDe('pipa')).map((j) => j.indice),
      faixa: this.faixa.visible ? this.faixa.text : '',
    };
    for (const j of daVez) {
      const canal = sessao.amigos[j.lugar]!;
      const f = this.fila.get(j.lugar)!;
      sessao.enviar({ ...foto, sons: [...f.sons], tremer: f.tremer, eu: j.indice, meu: [idDe(j.aviao), idDe(j.helice), idDe(j.clarao)] }, j.lugar);
      f.sons.clear();
      f.tremer = false;
      // pela ponte vai mais devagar; se o atraso dispara, mais devagar ainda
      f.espera = canal.direto ? 50 : canal.atraso > 800 ? 180 : 100;
    }
  }

  update(tempo: number, delta: number) {
    const dt = Math.min(delta / 1000, 0.05);
    this.desenharBotao();
    this.desenharMedidor();
    if (this.dupla) this.fotografarPara(delta);
    if (this.estado === 'escolhendo') {
      // o aviso com as cartas (ou a resposta) pode se perder no caminho: repete até resolver
      if (this.dupla && (this.lembrete -= dt) <= 0) {
        this.lembrete = 1.5;
        for (const i of this.mesa.keys()) if (i > 0) this.pedirEscolha(this.jogadores[i]);
      }
      return; // tudo parado enquanto escolhe a carta
    }
    if (this.pausado && this.estado === 'jogando') {
      const eu = this.jogadores[0];
      if (eu.vivo && eu.teclando() && this.vivos.every((j) => j === eu || j.dedo !== null)) this.retomar();
      else return;
    }
    this.cenario.mover(dt);
    this.nevoa?.mover(dt, !!this.chefe);
    this.mecanica?.mover(dt);
    this.vento = 0;
    this.moverEfeitos(dt);
    this.tempoRaio -= dt;
    if (this.tempoRaio <= 0) this.desenhoRaio.clear();
    if (this.estado === 'fim') return;
    this.tempoFaixa -= dt;
    this.faixa.setVisible(this.tempoFaixa > 0);
    for (const j of this.vivos) {
      this.moverAviao(j, dt, tempo);
      const puxao = this.mecanica?.puxao(j.aviao.x, j.aviao.y);
      if (puxao) this.arrastar(j, puxao[0] * dt, puxao[1] * dt);
      const sopro = this.calmaria ? 0 : (this.mecanica?.vento?.() ?? 0);
      if (sopro) {
        this.vento = sopro;
        this.arrastar(j, sopro * dt, 0);
      }
    }
    this.atirar(dt);
    for (const j of this.vivos) if (!j.solto) this.usarReforcos(j, dt);
    this.moverDobraduras(dt);
    this.moverPedras(dt);
    this.moverLasers(dt);
    this.moverTempestades(dt);
    this.moverBumerangues(dt);
    this.moverBolas(dt);
    this.moverTrepadeiras(dt);
    this.moverBrasas(dt);
    this.moverMuralhas(dt);
    this.moverFenos(dt);
    this.moverOrbitas(dt, tempo);
    this.moverReflexos(dt);
    this.moverViajantes(dt);
    this.moverFogos(dt);
    this.moverRedemoinho(dt);
    this.moverBuraco(dt);
    if (this.queda) return this.derrubar(dt);
    this.lento = Math.max(0, this.lento - dt);
    this.parado = Math.max(0, this.parado - dt);
    const deles = this.lento > 0 ? dt * 0.35 : dt; // o relógio parado só atrasa o outro lado
    const inimigos = this.parado > 0 ? 0 : deles; // a Rajada elétrica para os inimigos e o chefe
    if (!this.chefe) this.conduzirOnda(deles);
    if (this.terminou()) return;
    this.moverInimigos(inimigos);
    this.moverChefe(inimigos);
    this.moverBalas(deles);
    this.moverCartas(dt);
    this.moverBrindes(dt);
    this.conferirDano(dt);
    if (this.primeiroReforco > 0) {
      this.primeiroReforco -= dt;
      if (this.primeiroReforco <= 0) {
        this.pendentes += this.jogadores.length; // um para cada avião
        this.esperaEscolha = 0;
      }
    }
    // em grupo os reforços juntam até haver um para cada um, para todos escolherem ao mesmo tempo
    if (this.pendentes >= this.paraAbrir && this.estado === 'jogando') {
      this.esperaEscolha -= dt;
      if (this.esperaEscolha <= 0) this.abrirEscolha();
    }
  }

  private terminou() {
    return this.estado === 'fim';
  }

  private escrever(x: number, y: number, tamanho: number, fonte = 'Quicksand') {
    return textoDeJogo(this, x, y, tamanho, fonte);
  }

  private anunciar(texto: string) {
    this.faixa.setText(texto);
    this.tempoFaixa = 1.8;
  }

  private atualizarPlacar() {
    const onde = this.chefe ? (this.fase.elite ? 'Elite' : 'Chefão') : `Onda ${this.onda + 1}/${this.fase.ondas.length}`;
    this.dadosDoPlacar = {
      pontos: this.pontos,
      cartas: this.cartasPegas,
      cheio: Math.min(1, this.xp / NIVEL.precisa(this.nivel)),
      texto: `${rotulo(this.fase.id)} · ${onde} · Nv. ${this.nivel}`,
      jogadores: this.jogadores.map((j) => ({ aviao: j.modelo, vidas: j.vidas, max: j.maxVidas })),
    };
    this.hud(this.dadosDoPlacar);
  }

  // ---------- nível e reforços ----------

  /** Níveis de reforço de um avião, contando os que viraram carga do especial. */
  private forcaDe(j: Jogador) {
    return Object.values(j.poderes).reduce((soma, n) => soma + (n ?? 0), j.sobras);
  }

  /** Reforços ganhos nesta fase (em grupo, a média). */
  private get ganhos() {
    const nossos = this.jogadores.filter((j) => !j.ausente);
    const soma = nossos.reduce((total, j) => total + this.forcaDe(j) - j.forcaInicial, 0);
    return Math.max(0, soma / Math.max(1, nossos.length));
  }

  /** O quanto os inimigos comuns se enfurecem: atiram e perseguem mais. */
  private get furia() {
    return 1 + Math.min(this.perfil.furiaTeto, this.perfil.furiaPasso * this.ganhos);
  }

  /** O quanto os inimigos comuns que entram agora vêm mais resistentes. */
  private get couraca() {
    return 1 + Math.min(this.perfil.couracaTeto, this.perfil.couracaPasso * this.ganhos);
  }

  private ganharXp(quanto: number) {
    const coruja = this.jogadores.some((j) => j.piloto === 'coruja');
    const professora = this.jogadores.some((j) => j.tem('professora'));
    // nas ondas, que são maiores, a barra pede na mesma medida: chega-se ao chefe com a mesma força
    const medida = this.chefe ? 1 : 1 / REGRAS.tamanhoDaOnda;
    this.xp += quanto * medida * (coruja ? 1.15 : 1) * (professora ? 1.1 : 1);
    while (this.xp >= NIVEL.precisa(this.nivel)) {
      this.xp -= NIVEL.precisa(this.nivel);
      this.subirDeNivel();
    }
  }

  private subirDeNivel() {
    this.nivel++;
    if (this.pendentes === this.paraAbrir - 1) this.esperaEscolha = 0.45; // deixa a explosão aparecer antes
    this.pendentes++;
  }

  /**
   * Em grupo, todos recebem as cartas ao mesmo tempo, cada um as suas, e o jogo volta quando o
   * último escolher. Se sobrarem reforços, abre outra rodada.
   */
  private abrirEscolha() {
    this.estado = 'escolhendo';
    for (const j of this.jogadores) {
      j.dedo = null;
      j.guarda = j.solto = false;
      j.destino.set(j.x, j.y);
    }
    this.pausado = true;
    this.esconderPausa();
    som.abaixar(true);
    const vivos = this.vivos;
    this.mesa.clear();
    for (let k = 0; k < Math.min(this.pendentes, vivos.length); k++) this.ofertar(vivos[(this.pendentes - k) % vivos.length]);
  }

  /** Sorteia e mostra as três cartas de quem escolhe (no celular dele). */
  private ofertar(quem: Jogador) {
    this.mesa.delete(quem.indice);
    // só um por rodada recebe a carta de reviver
    const jaTemReviver = [...this.mesa.values()].some((c) => c.ofertas.some((o) => o.id === 'reviver'));
    const ofertas = sortear({
      poderes: quem.poderes,
      vidas: quem.vidas,
      faltando: quem.maxVidas - quem.vidas,
      noChefe: !!this.chefe,
      inimigos: this.inimigos.length,
      novos: quem.equipe.novos,
      caidos: jaTemReviver ? 0 : this.caidos.length,
      ombro: this.vivos.some((j) => j.tem('ombro')),
      caido: this.caidos.length ? AVIOES[this.caidos[0].modelo].nome : undefined,
      ilha: this.fase.ilha,
    });
    this.mesa.set(quem.indice, { rodada: ++this.rodada, ofertas });
    this.lembrete = 1.5;
    this.mostrarEspera();
    this.atualizarPlacar();
    if (quem.indice > 0) return this.pedirEscolha(quem);
    const titulo = this.dupla ? `${AVIOES[quem.modelo].nome}, escolha` : 'Escolha um reforço';
    const trocar = this.podeTrocar(quem) ? () => this.trocarCartas(quem) : undefined;
    mostrarEscolha(this, this.altura, ofertas, (id) => this.aplicar(quem, id), titulo, AVIOES[quem.modelo].cor, trocar);
  }

  /** Quem já escolheu (ou não está na rodada) vê por quem o jogo espera. */
  private mostrarEspera() {
    this.escolhendo = this.mesa.size ? Math.min(...this.mesa.keys()) : -1;
    const nomes = [...this.mesa.keys()].map((i) => AVIOES[this.jogadores[i].modelo].nome);
    const espera = this.mesa.size > 0 && !this.mesa.has(0);
    if (espera) this.avisoPausa.setText(`${nomes.join(' e ')} ${nomes.length > 1 ? 'estão' : 'está'} escolhendo...`);
    this.avisoPausa.setVisible(espera);
  }

  private podeTrocar(j: Jogador) {
    return j.tem('olhada') && !j.olhou;
  }

  private trocarCartas(j: Jogador) {
    if (!this.podeTrocar(j)) return;
    j.olhou = true;
    this.ofertar(j);
  }

  private pedirEscolha(quem: Jogador) {
    const cartas = this.mesa.get(quem.indice);
    if (this.estado === 'escolhendo' && cartas) sessao.enviar({ t: 'escolher', ...cartas, trocar: this.podeTrocar(quem) }, quem.lugar);
  }

  /** Alguém saiu da rodada (escolheu ou perdeu a ligação): fecha quando não faltar ninguém. */
  private fecharEscolha(j: Jogador) {
    this.mesa.delete(j.indice);
    this.pendentes--;
    this.mostrarEspera();
    if (this.mesa.size) return;
    this.estado = 'jogando';
    this.atualizarPlacar();
    if (this.pendentes >= this.paraAbrir) return this.abrirEscolha();
    for (const outro of this.jogadores) outro.graca = 0.8;
    this.avisoPausa.setText(this.comoVoar()).setVisible(true);
  }

  private aplicar(j: Jogador, id: Id) {
    if (!this.mesa.has(j.indice)) return;
    this.conceder(j, id);
    this.atualizarPlacar();
    this.fecharEscolha(j);
  }

  private conceder(j: Jogador, id: Id) {
    if (id === 'reviver') return this.reviver();
    if (id === 'gorjeta') this.pontos += 500;
    else if (id === 'curativo') j.vidas = Math.min(j.maxVidas, j.vidas + 1);
    else j.poderes[id] = j.nivelDe(id) + 1;
    if (id === 'remendo') {
      j.maxVidas++;
      j.vidas++;
    }
    if (id === 'escudo') j.escudoPronto = true;
    if (id === 'pombo') j.pombo.setVisible(true);
  }

  private moverBrindes(dt: number) {
    this.esperaBrinde -= dt;
    if (this.esperaBrinde <= 0) {
      // quem perdeu a ligação não conta
      this.esperaBrinde = INTERVALO_DO_BRINDE[this.jogadores.filter((j) => !j.ausente).length - 1] * (this.jogadores.some((j) => j.tem('premiado')) ? 0.8 : 1);
      this.soltarBrinde();
    }
    this.brindes = this.brindes.filter((b) => {
      b.img.y += 85 * dt;
      b.img.x = b.x + Math.sin(b.img.y / 55) * 24;
      // o que se apanha é a bolha, embaixo do paraquedas
      b.icone.setPosition(b.img.x, b.img.y + 18);
      const quem = this.vivos.find((j) => Phaser.Math.Distance.Between(b.icone.x, b.icone.y, j.x, j.y) < 44);
      if (quem) this.apanharBrinde(quem, b.id, b.icone.x, b.icone.y);
      if (!quem && b.img.y < this.altura + 60) return true;
      b.img.destroy();
      b.icone.destroy();
      return false;
    });
  }

  /** `perto`: posição do avião que pediu (Paraquedas reserva); o Paraquedas guiado faz isso em todos. */
  private soltarBrinde(perto?: number) {
    const id = sortearBrinde(this.jogadores.flatMap((j) => j.equipe.novos), Math.random, this.fase.ilha);
    const guiado = this.vivos.find((j) => j.tem('guiado'));
    const alvo = perto ?? guiado?.x;
    const x = alvo === undefined ? 60 + Math.random() * (LARGURA - 120) : Phaser.Math.Clamp(alvo + (Math.random() - 0.5) * 40, 60, LARGURA - 60);
    const img = this.add.image(x, -50, 'brinde').setScale(1 / RESOLUCAO).setDepth(2);
    const icone = this.add.image(x, -32, `hab-${id}`).setScale(0.7 / RESOLUCAO).setDepth(2.1);
    this.brindes.push({ id, img, icone, x });
  }

  private apanharBrinde(j: Jogador, id: Id, x: number, y: number) {
    const { nome, max } = HABILIDADES[id];
    // o que não serviria (nível máximo, ou curativo com a vida cheia) acelera o especial até o fim da fase
    const cheio = j.nivelDe(id) >= max || (id === 'curativo' && j.vidas >= j.maxVidas);
    if (cheio) j.sobras++;
    else this.conceder(j, id);
    som.carta();
    this.explodir(x, y, 12, 0xffd85c);
    const texto = cheio ? `Especial +${ESPECIAL.porSobra * 100}%` : nome;
    this.anunciar(this.dupla ? `${AVIOES[j.modelo].nome}\n${texto}` : texto);
    this.atualizarPlacar();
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

    const nivelPedra = j.nivelDe('estilingue');
    if (nivelPedra) {
      j.esperaEstilingue -= dt;
      if (j.esperaEstilingue <= 0) {
        j.esperaEstilingue = 3;
        for (let i = 0; i < nivelPedra; i++) {
          const angulo = -Math.PI / 2 + (i - (nivelPedra - 1) / 2) * 0.7 + (Math.random() - 0.5) * 0.5;
          const img = this.add.image(a.x, a.y - 30, 'pedrinha').setScale(1 / RESOLUCAO).setDepth(3);
          this.pedras.push({ img, j, vx: Math.cos(angulo) * 380, vy: Math.sin(angulo) * 380, vida: 2.6 });
        }
      }
    }

    const nivelFoguete = j.nivelDe('foguete');
    if (nivelFoguete) {
      j.esperaFoguete -= dt;
      if (j.esperaFoguete <= 0) {
        j.esperaFoguete = 3;
        for (let i = 0; i < nivelFoguete; i++) {
          const angulo = -Math.PI / 2 + (i - (nivelFoguete - 1) / 2) * 1.3;
          const img = this.add.image(a.x, a.y, 'foguete').setScale(1 / RESOLUCAO).setDepth(3);
          this.dobraduras.push({ img, vx: Math.cos(angulo) * 260, vy: Math.sin(angulo) * 260, vida: 3, dono: j, semCarga: true, forca: 7 });
        }
      }
    }

    const nivelDragao = j.nivelDe('dragao');
    if (nivelDragao) {
      j.esperaDragao -= dt;
      if (j.esperaDragao <= 0) {
        j.esperaDragao = nivelDragao === 1 ? 8 : 6;
        const lado = Math.random() < 0.5 ? 1 : -1;
        this.lancar(j, 'dragao', LARGURA / 2 - lado * 260, this.altura * 0.62, { vx: lado * 190, vy: -95, raio: 40, dano: 45, onda: 90, apaga: true });
      }
    }

    const nivelCanhao = j.nivelDe('canhao');
    if (nivelCanhao) {
      j.esperaCanhao -= dt;
      if (j.esperaCanhao <= 0) {
        j.esperaCanhao = nivelCanhao === 1 ? 4 : 3;
        this.lancar(j, 'bala-canhao', a.x, a.y - 40, { vy: -340, raio: 18, dano: 24, explode: true });
      }
    }

    const nivelCometa = j.nivelDe('cometa');
    if (nivelCometa) {
      j.esperaCometa -= dt;
      if (j.esperaCometa <= 0) {
        j.esperaCometa = 6;
        for (let i = 0; i < nivelCometa; i++) {
          const lado = i % 2 ? -1 : 1;
          this.lancar(j, 'cometa', lado > 0 ? -30 : LARGURA + 30, 60 + i * 70, { vx: lado * 260, vy: 210, raio: 26, dano: 55, apaga: true });
        }
      }
    }

    const nivelLaser = j.nivelDe('laser');
    if (nivelLaser) {
      j.esperaLaser -= dt;
      if (j.esperaLaser <= 0) {
        j.esperaLaser = nivelLaser === 1 ? 7 : 5;
        this.lasers.push({ j, resta: 0.9 });
        som.raio();
      }
    }

    const nivelChuva = j.nivelDe('tempestade');
    if (nivelChuva) {
      j.esperaChuva -= dt;
      if (j.esperaChuva <= 0) {
        j.esperaChuva = 9;
        this.tempestades.push({ resta: nivelChuva === 1 ? 6 : 10, espera: 0 });
      }
    }

    const nivelBumerangue = j.nivelDe('bumerangue');
    if (nivelBumerangue) {
      j.esperaBumerangue -= dt;
      if (j.esperaBumerangue <= 0) {
        j.esperaBumerangue = 3.5;
        for (const lado of nivelBumerangue === 1 ? [0] : [-1, 1]) {
          const img = this.add.image(a.x, a.y, 'bumerangue').setScale(1 / RESOLUCAO).setDepth(3);
          this.bumerangues.push({ img, j, t: 0, vx: lado * 70, y: a.y - 30 });
        }
      }
    }

    const nivelBomba = j.nivelDe('bomba');
    if (nivelBomba) {
      j.esperaBomba -= dt;
      if (j.esperaBomba <= 0) this.soltarBomba(j, nivelBomba === 1 ? 9 : 7);
    }

    const nivelGeada = j.nivelDe('geada');
    if (nivelGeada) {
      j.esperaGeada -= dt;
      if (j.esperaGeada <= 0) {
        j.esperaGeada = 12;
        this.lento = Math.max(this.lento, nivelGeada === 1 ? 2 : 3);
        for (let i = 0; i < 14; i++) this.explodir(30 + Math.random() * (LARGURA - 60), 100 + Math.random() * this.altura * 0.6, 3, 0xcdeeff);
      }
    }

    const nivelRaio = j.nivelDe('raio');
    if (nivelRaio) {
      j.esperaRaio -= dt;
      if (j.esperaRaio <= 0) this.soltarRaio(j, nivelRaio === 1 ? 6 : 4);
    }

    this.usarReforcosDoCeu(j, dt);
    this.usarReforcosDaCosta(j, dt);
    this.usarReforcosDaMata(j, dt);
    this.usarReforcosDaSerra(j, dt);
    this.usarReforcosDoDeserto(j, dt);
    this.usarReforcosDaTempestade(j, dt);
    this.usarReforcosDoVulcao(j, dt);
  }

  /** Algum Olho calmo está ligado: nenhum vento empurra. */
  private get calmaria() {
    return this.jogadores.some((j) => j.calmaResta > 0);
  }

  /** Os reforços de gelo (capítulo 3, área 6). */
  private usarReforcosDoVulcao(j: Jogador, dt: number) {
    const a = j.aviao;
    const forte = 1 + 0.2 * j.nivelDe('carimbo');

    const sopro = j.nivelDe('sopgelo');
    if (sopro && (j.esperaSopGelo -= dt) <= 0) {
      j.esperaSopGelo = sopro === 1 ? 6 : 5;
      j.sopGeloResta = 0.5;
      // o cone à frente pega inimigos e tiros
      const noCone = (x: number, y: number) => y < a.y && a.y - y < 260 && Math.abs(x - a.x) < 24 + (a.y - y) * 0.45;
      for (const e of this.inimigos) if (noCone(e.img.x, e.img.y)) e.gelar(2, 0.5);
      for (const b of this.balas) if (b.img.visible && noCone(b.img.x, b.img.y)) b.gelo = 2;
      j.sopGelo ??= this.add.image(a.x, a.y, 'sopro-gelado').setScale(1 / RESOLUCAO).setDepth(0.9).setOrigin(0.5, 0.96);
      som.aviso();
    }
    if (j.sopGelo) {
      j.sopGeloResta = Math.max(0, j.sopGeloResta - dt);
      j.sopGelo.setPosition(a.x, a.y - 30).setAlpha(Math.min(1, j.sopGeloResta * 3)).setVisible(j.sopGeloResta > 0 && a.visible);
    }

    const cristal = j.nivelDe('cristalgelo');
    if (cristal && (j.esperaCristal -= dt) <= 0) {
      const perto = this.inimigos
        .filter((e) => e.vida > 0 && e.img.y > 0 && e.img.y < this.altura)
        .sort((p, q) => Phaser.Math.Distance.Between(a.x, a.y, p.img.x, p.img.y) - Phaser.Math.Distance.Between(a.x, a.y, q.img.x, q.img.y))
        .slice(0, cristal);
      // chefe não fica paralisado: só leva o dano
      const chefe = !perto.length && this.chefe?.presente;
      if (perto.length || chefe) {
        j.esperaCristal = cristal === 1 ? 5 : 4;
        for (const e of perto) {
          e.preso = 2;
          e.ferir(6 * forte);
          j.cristais.push({ img: this.add.image(e.img.x, e.img.y, 'cristal-gelo').setScale(1 / RESOLUCAO).setDepth(2.6), alvo: e, t: 2 });
        }
        if (chefe) this.ferirChefe(6 * forte);
        this.recolherInimigos();
      }
    }
    j.cristais = j.cristais.filter((c) => {
      c.t -= dt;
      c.img.setPosition(c.alvo.img.x, c.alvo.img.y - 6).setAlpha(Math.min(0.85, c.t * 2));
      if (c.t > 0 && c.alvo.vida > 0) return true;
      c.img.destroy();
      return false;
    });

    const bloco = j.nivelDe('blocogelo');
    if (bloco && (j.esperaBloco -= dt) <= 0) {
      // cai na coluna de lava mais perto; sem coluna por um tempo, cai num inimigo
      const coluna = (this.mecanica?.colunas?.() ?? []).sort((p, q) => Math.abs(p.x - a.x) - Math.abs(q.x - a.x))[0];
      const inimigo = !coluna && j.esperaBloco < -3 ? (this.alvoPerto(a.x, a.y, this.altura) ?? null) : null;
      const onde = coluna ?? (inimigo && { x: inimigo.x, y: inimigo.y });
      if (onde) {
        j.esperaBloco = bloco === 1 ? 7 : 5;
        j.blocos.push({ img: this.add.image(onde.x, -40, 'bloco-gelo').setScale(1 / RESOLUCAO).setDepth(2.7), y: onde.y });
      }
    }
    j.blocos = j.blocos.filter((b) => {
      b.img.y += 900 * dt;
      if (b.img.y < b.y) return true;
      const x = b.img.x;
      this.mecanica?.apagar?.(x, b.y, 6);
      for (const e of this.inimigos) if (Phaser.Math.Distance.Between(e.img.x, e.img.y, x, b.y) < 40 + e.raio) e.ferir(12 * forte);
      if (this.chefe?.presente && this.chefe.atinge(x, b.y, 24)) this.ferirChefe(12 * forte);
      this.explodir(x, b.y, 14, 0xcdeefb);
      som.explosao();
      b.img.destroy();
      this.recolherInimigos();
      return false;
    });
  }

  /** Os reforços da tempestade (capítulo 3, área 5). */
  private usarReforcosDaTempestade(j: Jogador, dt: number) {
    const a = j.aviao;

    const pararaios = j.nivelDe('pararaios');
    if (pararaios && (j.esperaPararaios -= dt) <= 0) {
      j.esperaPararaios = pararaios === 1 ? 9 : 7;
      j.pararaiosResta = 2;
      j.pararaios ??= this.add.image(a.x, a.y, 'para-raios').setScale(1 / RESOLUCAO).setDepth(0.8);
      j.pararaios.setPosition(a.x, Math.max(110, a.y - 90));
    }
    if (j.pararaios) {
      j.pararaiosResta = Math.max(0, j.pararaiosResta - dt);
      const vara = j.pararaios.setVisible(j.pararaiosResta > 0);
      if (vara.visible) {
        if (this.mecanica?.aterrar?.(vara.x, vara.y, 80)) som.acerto();
        for (const b of this.balas) {
          if (!b.img.visible) continue;
          const d = Phaser.Math.Distance.Between(b.img.x, b.img.y, vara.x, vara.y);
          if (d > 80) continue;
          // o tiro faz a curva para o para-raios e some nele
          if (d < 16) b.img.setVisible(false);
          else [b.vx, b.vy] = [((vara.x - b.img.x) / d) * 220, ((vara.y - b.img.y) / d) * 220];
        }
      }
    }

    const calma = j.nivelDe('calmaria');
    if (calma && (j.esperaCalma -= dt) <= 0) {
      j.esperaCalma = 12;
      j.calmaResta = calma === 1 ? 1.5 : 2.5;
    }
    if (j.calmaResta > 0) {
      j.calmaResta -= dt;
      j.aro ??= this.add.image(a.x, a.y, 'olho-calmo').setScale(1 / RESOLUCAO).setDepth(0.9);
      j.aro.setPosition(a.x, a.y).setVisible(j.calmaResta > 0 && a.visible);
    }

    const nivel = j.nivelDe('estimacao');
    if (nivel) {
      const nuvem = (j.estimacao ??= this.add.image(a.x, a.y, 'nuvem-estimacao').setScale(1 / RESOLUCAO).setDepth(2.6));
      const alvo = this.alvoPerto(nuvem.x, nuvem.y, 520);
      const [x, y] = alvo ? [alvo.x, alvo.y - 44] : [a.x + 46, a.y - 40];
      const d = Phaser.Math.Distance.Between(nuvem.x, nuvem.y, x, y);
      if (d > 1) {
        const anda = Math.min(1, (240 * dt) / d);
        nuvem.setPosition(nuvem.x + (x - nuvem.x) * anda, nuvem.y + (y - nuvem.y) * anda);
      }
      nuvem.setVisible(a.visible);
      // só chove quando está em cima
      const chove = !!alvo && d < 24;
      nuvem.setTexture(chove && Math.floor(this.time.now / 120) % 2 ? 'nuvem-estimacao2' : 'nuvem-estimacao');
      if (chove) {
        alvo.ferir((nivel + 1) * (1 + 0.2 * j.nivelDe('carimbo')) * dt);
        this.recolherInimigos();
      }
    }
  }

  /** Os reforços da praia (capítulo 3, área 1). */
  private usarReforcosDaCosta(j: Jogador, dt: number) {
    const a = j.aviao;
    const forte = 1 + 0.2 * j.nivelDe('carimbo');

    const bolas = j.nivelDe('bola');
    if (bolas && (j.esperaBola -= dt) <= 0) {
      j.esperaBola = 4;
      for (let i = 0; i < bolas; i++) {
        const angulo = -Math.PI / 2 + (i - (bolas - 1) / 2) * 0.7 + (Math.random() - 0.5) * 0.5;
        const img = this.add.image(a.x, a.y - 40, 'bola-praia').setScale(1 / RESOLUCAO).setDepth(3);
        this.bolas.push({ img, j, vx: Math.cos(angulo) * 300, vy: Math.sin(angulo) * 300, toques: 0, vida: 5 });
      }
    }

    const sopro = j.nivelDe('sopro');
    if (sopro && (j.esperaSopro -= dt) <= 0) {
      j.esperaSopro = sopro === 1 ? 8 : 6;
      for (const b of this.balas) {
        if (!b.img.visible || Phaser.Math.Distance.Between(b.img.x, b.img.y, a.x, a.y) > 190) continue;
        b.vx += (b.img.x < a.x ? -1 : 1) * 170;
        b.img.rotation = 0;
      }
      this.anel(a.x, a.y, 150, 0xfff6e0);
    }

    const pipa = j.nivelDe('pipa');
    if (!pipa) return;
    j.pipa ??= this.add.image(a.x, a.y - 90, 'pipa').setScale(1 / RESOLUCAO).setDepth(2.5).setVisible(a.visible);
    const balanco = this.time.now / 420 + j.indice * 2;
    j.pipa.x += (Phaser.Math.Clamp(a.x + Math.sin(balanco) * 62, 24, LARGURA - 24) - j.pipa.x) * Math.min(1, dt * 6);
    j.pipa.y += (a.y - 96 + Math.cos(balanco * 2) * 12 - j.pipa.y) * Math.min(1, dt * 6);
    j.pipa.rotation = Math.sin(balanco * 1.3) * 0.25;
    if ((j.esperaPipa -= dt) <= 0) {
      j.esperaPipa = 0.25;
      // 6 ou 10 de dano por segundo no que ela encosta
      this.ferirEm(j.pipa.x, j.pipa.y, 18, (pipa === 1 ? 6 : 10) * 0.25 * forte);
      this.recolherInimigos();
    }
  }

  private usarReforcosDaMata(j: Jogador, dt: number) {
    const a = j.aviao;
    const forte = 1 + 0.2 * j.nivelDe('carimbo');

    const trepadeira = j.nivelDe('trepadeira');
    if (trepadeira && (j.esperaTrepadeira -= dt) <= 0) {
      const perto = this.inimigos
        .filter((e) => e.vida > 0 && e.img.y > 40)
        .sort((p, q) => Phaser.Math.Distance.Between(a.x, a.y, p.img.x, p.img.y) - Phaser.Math.Distance.Between(a.x, a.y, q.img.x, q.img.y))[0];
      if (!perto) j.esperaTrepadeira = 0.5;
      else {
        j.esperaTrepadeira = trepadeira === 1 ? 6 : 5;
        const dura = trepadeira === 1 ? 1.5 : 2.5;
        const { x, y } = perto.img;
        // prende quem está em volta; chefes não
        for (const e of this.inimigos) if (Phaser.Math.Distance.Between(e.img.x, e.img.y, x, y) < 60 + e.raio) e.preso = dura;
        this.trepadeiras.push({ img: this.add.image(x, y, 'trepadeira').setScale(0.3 / RESOLUCAO).setDepth(2), t: dura });
      }
    }

    const pinhas = j.nivelDe('pinhas');
    if (pinhas && (j.esperaPinhas -= dt) <= 0) {
      j.esperaPinhas = pinhas === 1 ? 7 : 5;
      for (let i = 0; i < (pinhas === 1 ? 4 : 6); i++)
        this.disparar(j, 24 + Math.random() * (LARGURA - 48), -12, Math.PI, 6 * forte, 1, 'pinha-reforco', { velocidade: 300 + i * 34 });
    }

    const folhas = j.nivelDe('folhas');
    while (j.folhas.length < folhas) j.folhas.push({ img: this.add.image(a.x, a.y - 66, 'folha-guarda').setScale(1 / RESOLUCAO).setDepth(3), volta: 0 });
    j.folhas.forEach((f, i) => {
      if (f.volta > 0) f.volta -= dt;
      const lado = i - (folhas - 1) / 2;
      f.img
        .setPosition(a.x + lado * 30, a.y - 66 + Math.abs(lado) * 9)
        .setRotation(lado * 0.35 + Math.sin(this.time.now / 260 + i) * 0.12)
        .setVisible(f.volta <= 0 && a.visible && !j.solto);
      if (!f.img.visible) return;
      this.mecanica?.cortar?.(f.img.x, f.img.y, 18);
      const tiro = this.balas.find((b) => b.img.visible && Phaser.Math.Distance.Between(b.img.x, b.img.y, f.img.x, f.img.y) < 16);
      if (!tiro) return;
      tiro.img.setVisible(false);
      f.volta = 8;
      this.explodir(f.img.x, f.img.y, 6, 0x7fbf55);
    });
  }

  private usarReforcosDaSerra(j: Jogador, dt: number) {
    const a = j.aviao;
    const forte = 1 + 0.2 * j.nivelDe('carimbo');

    const fogo = j.nivelDe('fogo');
    if (fogo && (j.esperaFogo -= dt) <= 0) {
      j.esperaFogo = fogo === 1 ? 4 : 3;
      const perto = [...this.inimigos.filter((e) => e.vida > 0 && e.img.y > 0 && e.img.y < a.y).map((e) => e.img), ...(this.chefe?.presente ? [this.chefe.img] : [])]
        .sort((p, q) => Phaser.Math.Distance.Between(a.x, a.y, p.x, p.y) - Phaser.Math.Distance.Between(a.x, a.y, q.x, q.y))[0];
      const rumo = perto ? Math.atan2(perto.x - a.x, a.y - 40 - perto.y) : 0;
      // não fere no toque: explode e pega quem estiver em volta
      this.disparar(j, a.x, a.y - 40, rumo, 0, 1, 'bola-fogo', { area: 10 * forte, raio: 60, velocidade: 300 });
    }
    // a bola de fogo derrete o gelo por onde passa
    if (fogo) for (const t of this.tirosVivos()) if (t.texture.key === 'bola-fogo') this.mecanica?.cortar?.(t.x, t.y, 14);

    const brasas = j.nivelDe('brasas');
    if (brasas && (j.esperaBrasas -= dt) <= 0) {
      j.esperaBrasas = 0.4;
      for (const lado of [-1, 1]) {
        const img = this.add.image(a.x + lado * 30, a.y + 8, 'brasa-solta').setScale(1 / RESOLUCAO).setDepth(1.6);
        this.brasas.push({ img, j, vx: lado * 46, t: 2, dps: (2 + brasas * 2) * forte });
      }
    }

    const fogareiro = j.nivelDe('fogareiro');
    if (!fogareiro) return;
    j.calor ??= this.add.image(a.x, a.y, 'calor').setScale(1 / RESOLUCAO).setDepth(1.4);
    j.esperaFogareiro -= dt;
    const pronto = j.esperaFogareiro <= 0;
    j.calor.setPosition(a.x, a.y).setVisible(a.visible).setAlpha(pronto ? 0.75 + 0.2 * Math.sin(this.time.now / 130) : 0.25);
    if (!pronto) return;
    const tiro = this.balas.find((b) => b.img.visible && Phaser.Math.Distance.Between(b.img.x, b.img.y, a.x, a.y) < 74);
    if (!tiro) return;
    tiro.img.setVisible(false);
    j.esperaFogareiro = fogareiro === 1 ? 2 : 1.5;
    this.explodir(tiro.img.x, tiro.img.y, 8, 0xf08a2e);
  }

  /** Os reforços do deserto (capítulo 3, área 4). */
  private usarReforcosDoDeserto(j: Jogador, dt: number) {
    const a = j.aviao;
    const forte = 1 + 0.2 * j.nivelDe('carimbo');

    const cantil = j.nivelDe('cantil');
    if (cantil && (j.esperaCantil -= dt) <= 0) {
      j.esperaCantil = cantil === 1 ? 6 : 4;
      j.jatoResta = 1;
    }
    if (j.jatoResta > 0) {
      j.jatoResta -= dt;
      j.jato ??= this.add.image(a.x, a.y, 'jato-agua').setOrigin(0.5, 1).setScale(1 / RESOLUCAO).setDepth(1.5);
      j.jato.setPosition(a.x, a.y - 36).setVisible(j.jatoResta > 0 && a.visible);
      const pe = a.y - 36;
      const alto = pe - 224;
      const dano = 10 * forte * dt;
      for (const e of this.inimigos) if (e.img.y > 0 && Math.abs(e.img.x - a.x) < e.raio + 14 && e.img.y < pe && e.img.y > alto) e.ferir(dano);
      // no chefe o jato conta uma vez só, no primeiro ponto em que encosta
      for (let y = pe; y > alto && this.chefe?.presente; y -= 16)
        if (this.chefe.atinge(a.x, y, 14)) {
          this.ferirChefe(dano);
          break;
        }
      for (let y = pe; y > alto; y -= 28) this.mecanica?.cortar?.(a.x, y, 0);
      this.recolherInimigos();
    }

    const espinhos = j.nivelDe('espinhos');
    if (espinhos && (j.esperaEspinhos -= dt) <= 0) {
      j.esperaEspinhos = espinhos === 1 ? 6 : 5;
      const quantos = espinhos === 1 ? 8 : 12;
      for (let i = 0; i < quantos; i++) this.disparar(j, a.x, a.y, (i * Math.PI * 2) / quantos, 3 * forte, 1, 'espinho-reforco', { velocidade: 320 });
    }

    const feno = j.nivelDe('feno');
    if (feno && (j.esperaFeno -= dt) <= 0) {
      j.esperaFeno = feno === 1 ? 6 : 4;
      const lado = a.x < LARGURA / 2 ? 1 : -1;
      const img = this.add.image(lado > 0 ? -30 : LARGURA + 30, Math.max(90, a.y - 110), 'bola-feno').setScale(1 / RESOLUCAO).setDepth(2.6);
      this.fenos.push({ img, j, vx: lado * 260, ja: new Set() });
    }
  }

  /** A bola de feno rola de um lado ao outro: apaga os tiros e acerta cada um uma vez. */
  private moverFenos(dt: number) {
    if (!this.fenos.length) return;
    this.fenos = this.fenos.filter((f) => {
      f.img.x += f.vx * dt;
      f.img.rotation += (f.vx / 24) * dt;
      for (const b of this.balas) {
        if (!b.img.visible || Phaser.Math.Distance.Between(b.img.x, b.img.y, f.img.x, f.img.y) > 32) continue;
        b.img.setVisible(false);
        this.explodir(b.img.x, b.img.y, 3, 0xd9b45e);
      }
      const dano = 8 * (1 + 0.2 * f.j.nivelDe('carimbo'));
      for (const e of this.inimigos)
        if (!f.ja.has(e) && e.img.y > 0 && Phaser.Math.Distance.Between(e.img.x, e.img.y, f.img.x, f.img.y) < e.raio + 22) {
          f.ja.add(e);
          e.ferir(dano);
        }
      if (this.chefe?.presente && !f.ja.has(this.chefe) && this.chefe.atinge(f.img.x, f.img.y, 22)) {
        f.ja.add(this.chefe);
        this.ferirChefe(dano);
      }
      if (f.img.x > -40 && f.img.x < LARGURA + 40) return true;
      f.img.destroy();
      return false;
    });
    this.recolherInimigos();
  }

  /** Brasas: ficam 2 s no ar, queimam quem encostar (sem somar uma na outra) e derretem o gelo. */
  private moverBrasas(dt: number) {
    this.brasas = this.brasas.filter((b) => {
      b.t -= dt;
      b.vx *= Math.max(0, 1 - 2.5 * dt);
      b.img.x += b.vx * dt;
      b.img.y += 16 * dt;
      b.img.setAlpha(Math.min(1, b.t)).setRotation(b.img.rotation + 3 * dt);
      this.mecanica?.cortar?.(b.img.x, b.img.y, 8);
      if (b.t > 0) return true;
      b.img.destroy();
      return false;
    });
    this.tiqueDasBrasas += dt;
    if (this.tiqueDasBrasas < 0.25 || !this.brasas.length) return;
    this.tiqueDasBrasas = 0;
    for (const j of this.jogadores) {
      const dele = this.brasas.filter((b) => b.j === j);
      if (!dele.length) continue;
      const dano = dele[dele.length - 1].dps * 0.25;
      for (const e of this.inimigos) if (e.img.y > 0 && dele.some((b) => Phaser.Math.Distance.Between(b.img.x, b.img.y, e.img.x, e.img.y) < e.raio + 9)) e.ferir(dano);
      if (this.chefe?.presente && dele.some((b) => this.chefe!.atinge(b.img.x, b.img.y, 9))) this.ferirChefe(dano);
    }
    this.recolherInimigos();
  }

  /** A Muralha de gelo anda à frente do avião, segura os tiros e, ao quebrar, fere todos. */
  private moverMuralhas(dt: number) {
    this.muralhas = this.muralhas.filter((m) => {
      m.t -= dt;
      const a = m.j.aviao;
      m.img.setPosition(a.x, a.y - 86).setAlpha(m.t < 1 ? 0.55 + 0.45 * Math.abs(Math.sin(m.t * 14)) : 1);
      for (const b of this.balas) {
        if (!b.img.visible || Math.abs(b.img.x - m.img.x) > 80 || Math.abs(b.img.y - m.img.y) > 20) continue;
        b.img.setVisible(false);
        this.explodir(b.img.x, b.img.y, 3, 0xcdeefb);
      }
      this.mecanica?.cortar?.(m.img.x, m.img.y, 40);
      // e o muro de gelo apaga a lava em que encostar
      this.mecanica?.apagar?.(m.img.x, m.img.y, 40);
      if (m.t > 0 && m.j.vivo) return true;
      this.explodir(m.img.x, m.img.y, 30, 0xcdeefb);
      som.explosao();
      this.ferirTodos(20);
      m.img.destroy();
      return false;
    });
  }

  private moverTrepadeiras(dt: number) {
    this.trepadeiras = this.trepadeiras.filter((c) => {
      c.t -= dt;
      // brota depressa e some murchando
      const tamanho = Math.min(1, c.img.scaleX * RESOLUCAO + dt * 5);
      c.img.setScale(tamanho / RESOLUCAO).setAlpha(Math.min(1, c.t * 4));
      if (c.t > 0) return true;
      c.img.destroy();
      return false;
    });
  }

  /** Bolas de praia: quicam nas beiradas e estouram em quem tocar, ou no terceiro toque. */
  private moverBolas(dt: number) {
    this.bolas = this.bolas.filter((b) => {
      const { img } = b;
      b.vida -= dt;
      b.vy += 140 * dt;
      img.x += b.vx * dt;
      img.y += b.vy * dt;
      img.rotation += dt * 6;
      if ((img.x < 14 && b.vx < 0) || (img.x > LARGURA - 14 && b.vx > 0)) {
        b.vx = -b.vx;
        b.toques++;
      }
      if (img.y < 14 && b.vy < 0) {
        b.vy = -b.vy;
        b.toques++;
      }
      const bateu =
        this.inimigos.some((e) => e.vida > 0 && e.img.y > 0 && Phaser.Math.Distance.Between(img.x, img.y, e.img.x, e.img.y) < e.raio + 12) ||
        !!(this.chefe?.presente && this.chefe.atinge(img.x, img.y, 12));
      if (!bateu && b.toques < 3 && b.vida > 0 && img.y < this.altura + 20) return true;
      this.ferirEm(img.x, img.y, 40, 8 * (1 + 0.2 * b.j.nivelDe('carimbo')));
      this.explodir(img.x, img.y, 7, 0xffd85c);
      img.destroy();
      return false;
    });
    this.recolherInimigos();
  }

  /** Os reforços que o capítulo 2 libera. */
  private usarReforcosDoCeu(j: Jogador, dt: number) {
    const a = j.aviao;
    const dano = 1 + 0.2 * j.nivelDe('carimbo');

    const bolha = j.nivelDe('bolha');
    if (bolha && (j.esperaBolha -= dt) <= 0) {
      j.esperaBolha = bolha === 1 ? 8 : 6;
      this.apagarTiros(a.x, a.y, 70);
      this.anel(a.x, a.y, 70, 0x9fd8ff);
    }

    const torpedos = j.nivelDe('torpedeiro');
    if (torpedos && (j.esperaTorpedeiro -= dt) <= 0) {
      j.esperaTorpedeiro = 4;
      for (let i = 0; i < torpedos; i++) {
        const angulo = (i - (torpedos - 1) / 2) * 0.16;
        this.disparar(j, a.x, a.y - 40, angulo, 0, 1, 'torpedo-tiro', { area: 8 * dano, raio: 50, velocidade: 320 });
      }
    }

    const rede = j.nivelDe('rede');
    if (rede && (j.esperaRede -= dt) <= 0) {
      j.esperaRede = rede === 1 ? 10 : 7;
      const perto = this.balas.filter((b) => b.img.visible && Phaser.Math.Distance.Between(b.img.x, b.img.y, a.x, a.y) < 110);
      for (const b of perto) b.img.setVisible(false);
      j.carga = Math.min(1, j.carga + perto.length * 0.005 * rede);
      this.anel(a.x, a.y, 110, 0xffd85c);
    }

    const soldado = j.nivelDe('soldado');
    if (soldado) {
      const s = j.soldado;
      if (s) {
        s.resta -= dt;
        if ((s.espera -= dt) <= 0) {
          s.espera += 0.25;
          this.disparar(j, s.img.x, s.img.y - 24, 0, (soldado === 1 ? 3 : 5) * 0.25 * dano, 0.8);
        }
        if (s.resta <= 0) {
          this.explodir(s.img.x, s.img.y, 4, 0xc9cfd8);
          s.img.destroy();
          j.soldado = null;
        }
      } else if ((j.esperaSoldado -= dt) <= 0) {
        j.esperaSoldado = 8;
        const img = this.add.image(Phaser.Math.Clamp(a.x + (a.x > LARGURA / 2 ? -70 : 70), 30, LARGURA - 30), Math.min(this.altura - 50, a.y + 20), 'soldado').setScale(1 / RESOLUCAO).setDepth(2);
        j.soldado = { img, resta: 4, espera: 0 };
      }
    }

    const arco = j.nivelDe('arco');
    if (arco && (j.esperaArco -= dt) <= 0) {
      j.esperaArco = arco === 1 ? 4 : 3;
      let de = { x: a.x, y: a.y - 30 };
      const atingidos = new Set<object>();
      for (let salto = 0; salto <= arco; salto++) {
        const alvo = this.alvoPerto(de.x, de.y, salto ? 220 : 900, atingidos);
        if (!alvo) break;
        atingidos.add(alvo.quem);
        this.choque(de, alvo, 0xaee8ff);
        alvo.ferir(9 * dano);
        de = alvo;
      }
      this.recolherInimigos();
    }

    const plasma = j.nivelDe('plasma');
    if (plasma && (j.esperaPlasma -= dt) <= 0) {
      j.esperaPlasma = plasma === 1 ? 8 : 6;
      this.lancar(j, 'plasma', a.x, a.y - 50, { vy: -120, raio: 24, dano: 14 * dano });
    }

    const mini = j.nivelDe('miniburaco');
    if (mini && (j.esperaBuraco -= dt) <= 0) {
      j.esperaBuraco = mini === 1 ? 10 : 8;
      this.lancar(j, 'miniburaco', a.x, Math.max(120, a.y - 200), { raio: 90, dano: 10 * dano, apaga: true, dura: 2 });
    }
  }

  /** O inimigo (ou o chefe) mais perto de um ponto, dentro do alcance. */
  private alvoPerto(x: number, y: number, alcance: number, fora: Set<object> = new Set()) {
    let melhor: { quem: object; x: number; y: number; ferir: (d: number) => void } | null = null;
    let perto = alcance;
    for (const e of this.inimigos) {
      const d = Phaser.Math.Distance.Between(x, y, e.img.x, e.img.y);
      if (e.vida > 0 && e.img.y > 0 && d < perto && !fora.has(e)) [melhor, perto] = [{ quem: e, x: e.img.x, y: e.img.y, ferir: (n) => e.ferir(n) }, d];
    }
    const chefe = this.chefe;
    if (chefe?.presente && !fora.has(chefe)) {
      // o chefe é grande: conta a distância até a borda dele
      const d = Phaser.Math.Distance.Between(x, y, chefe.img.x, chefe.img.y) - 60;
      if (d < perto) melhor = { quem: chefe, x: chefe.img.x, y: chefe.img.y, ferir: (n) => this.ferirChefe(n) };
    }
    return melhor;
  }

  /** Risco em zigue-zague, que some logo. */
  private choque(de: { x: number; y: number }, ate: { x: number; y: number }, cor: number) {
    const pontos = [0, 0.25, 0.5, 0.75, 1].map(
      (f, i) => new Phaser.Math.Vector2(de.x + (ate.x - de.x) * f + (i % 4 ? (i % 2 ? 9 : -9) : 0), de.y + (ate.y - de.y) * f),
    );
    this.choques.push({ pontos, vida: 0.09, cor });
  }

  /** Anel que se abre e some, para mostrar onde um reforço agiu. */
  private anel(x: number, y: number, raio: number, cor: number) {
    const img = this.efeito('anel', x, y, 0, 0, 0.35, 0.3, raio / 30, 3.5);
    img?.setTint(cor);
  }

  private moverDobraduras(dt: number) {
    this.dobraduras = this.dobraduras.filter((d) => {
      const { img } = d;
      const dano = (d.forca ?? 4) * (1 + 0.2 * d.dono.nivelDe('carimbo'));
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
        if (!d.semCarga) this.carregar(d.dono, dano);
        if (inimigo) inimigo.ferir(dano);
        else this.ferirChefe(dano);
      } else if (d.vida > 0 && img.y > -40) return true;
      img.destroy();
      return false;
    });
  }

  /** Pedrinhas do estilingue seguem reto até acertar alguém ou sair da tela; os meteoros do especial (com `dano`) quicam. */
  private moverPedras(dt: number) {
    this.pedras = this.pedras.filter((p) => {
      const { img } = p;
      p.vida -= dt;
      img.x += p.vx * dt;
      img.y += p.vy * dt;
      img.rotation += dt * 9;
      if (p.dano) {
        if ((img.x < 8 && p.vx < 0) || (img.x > LARGURA - 8 && p.vx > 0)) p.vx = -p.vx;
        if (img.y < 8 && p.vy < 0) p.vy = -p.vy;
      }
      const dano = (p.dano ?? 6) * (1 + 0.2 * p.j.nivelDe('carimbo'));
      const inimigo = this.inimigos.find((e) => e.vida > 0 && e.img.y > 0 && Phaser.Math.Distance.Between(img.x, img.y, e.img.x, e.img.y) < e.raio + 4);
      const noChefe = !inimigo && !!this.chefe?.presente && this.chefe.atinge(img.x, img.y);
      if (inimigo || noChefe) {
        this.explodir(img.x, img.y, 3, 0xfff6e0);
        if (!p.dano) this.carregar(p.j, dano); // o meteoro é o especial: não recarrega
        if (inimigo) inimigo.ferir(dano);
        else this.ferirChefe(dano);
      } else if (p.vida > 0 && img.x > -30 && img.x < LARGURA + 30 && img.y > -30 && img.y < this.altura + 20) return true;
      img.destroy();
      return false;
    });
    this.recolherInimigos();
  }

  private lancar(j: Jogador, textura: string, x: number, y: number, v: Partial<Viajante> & { raio: number; dano: number }) {
    const img = this.add.image(x, y, textura).setScale(1 / RESOLUCAO).setDepth(3).setFlipX((v.vx ?? 0) < 0 && textura !== 'bala-canhao');
    this.viajantes.push({ img, j, vx: 0, vy: 0, t: 0, ...v });
  }

  private apagarTiros(x: number, y: number, raio: number) {
    for (const b of this.balas) if (b.img.visible && Phaser.Math.Distance.Between(b.img.x, b.img.y, x, y) < raio) b.img.setVisible(false);
  }

  /** Dano em tudo que estiver perto do ponto, de uma vez. */
  private explosao(x: number, y: number, raio: number, dano: number, cor: number) {
    this.apagarTiros(x, y, raio);
    this.ferirEm(x, y, raio, dano);
    this.explodir(x, y, 24, cor);
    som.explosao();
  }

  private moverViajantes(dt: number) {
    this.viajantes = this.viajantes.filter((v) => {
      v.t += dt;
      v.img.x += v.vx * dt;
      v.img.y += (v.vy + (v.onda ? Math.sin(v.t * 6) * v.onda * 3 : 0)) * dt;
      const { x, y } = v.img;
      const fora = x < -90 || x > LARGURA + 90 || y < -90 || y > this.altura + 60 || v.t > (v.dura ?? 6);
      if (v.explode) {
        const bateu =
          this.inimigos.some((e) => e.img.y > 0 && Phaser.Math.Distance.Between(x, y, e.img.x, e.img.y) < e.raio + v.raio) ||
          !!(this.chefe?.presente && this.chefe.atinge(x, y, v.raio));
        if (!bateu && !fora) return true;
        if (bateu) this.explosao(x, y, 90, v.dano * (1 + 0.2 * v.j.nivelDe('carimbo')), 0xf08a2e);
      } else {
        if (!fora) {
          if (v.apaga) this.apagarTiros(x, y, v.raio);
          if (v.teto === undefined) this.ferirEm(x, y, v.raio, v.dano * dt);
          else {
            // a Esfera de energia tira no máximo o teto do chefe
            for (const e of this.inimigos) if (e.img.y > 0 && Phaser.Math.Distance.Between(x, y, e.img.x, e.img.y) < e.raio + v.raio) e.ferir(v.dano * dt);
            if (v.teto > 0 && this.chefe?.presente && this.chefe.atinge(x, y, v.raio)) {
              const tira = Math.min(v.teto, v.dano * dt);
              v.teto -= tira;
              this.ferirChefe(tira);
            }
          }
          return true;
        }
      }
      v.img.destroy();
      return false;
    });
    this.recolherInimigos();
  }

  /** Espelho mágico: o reflexo voa do outro lado da tela e atira junto. */
  private moverReflexos(dt: number) {
    for (const j of this.vivos) {
      const nivel = j.nivelDe('espelho');
      if (!nivel) continue;
      j.reflexo ??= this.add.image(0, 0, j.textura).setDepth(1.8).setTint(0x9fd8ff);
      j.reflexo.setPosition(LARGURA - j.x, j.y).setScale(j.escala / RESOLUCAO).setAlpha(0.55).setVisible(true);
      j.esperaReflexo -= dt;
      if (j.esperaReflexo > 0 || j.solto) continue;
      j.esperaReflexo = 0.5 / nivel;
      this.disparar(j, LARGURA - j.x, j.y - 40, 0, 1, 0.8);
    }
  }

  private moverFogos(dt: number) {
    this.fogos = this.fogos.filter((f) => {
      f.espera -= dt;
      if (f.espera > 0) return true;
      f.espera = 0.17;
      f.resta--;
      const visiveis = this.inimigos.filter((e) => e.vida > 0 && e.img.y > 0);
      const chefe = this.chefe?.presente ? this.chefe : null;
      // mira no chefe metade das vezes; sem alvo, estoura a esmo
      const alvo = (chefe && (f.resta % 2 || !visiveis.length) ? chefe.img : visiveis[Math.floor(Math.random() * visiveis.length)]?.img)
        ?? { x: 50 + Math.random() * (LARGURA - 100), y: 120 + Math.random() * this.altura * 0.45 };
      this.explosao(alvo.x + (Math.random() - 0.5) * 40, alvo.y + (Math.random() - 0.5) * 40, 70, 11, [0xffd85c, 0xf08ab0, 0x9fd8d0][f.resta % 3]);
      return f.resta > 0;
    });
    this.recolherInimigos();
  }

  private moverRedemoinho(dt: number) {
    const g = this.desenhoRedemoinho.clear();
    if (this.redemoinho <= 0) return;
    this.redemoinho -= dt;
    const x = LARGURA / 2;
    const y = this.altura * 0.45;
    for (let braco = 0; braco < 4; braco++) {
      const pontos = Array.from({ length: 16 }, (_, i) => {
        const a = this.redemoinho * 7 + braco * 1.57 + i * 0.28;
        return new Phaser.Math.Vector2(x + Math.cos(a) * i * 12, y + Math.sin(a) * i * 12);
      });
      g.lineStyle(9, 0x9fd8d0, 0.55).strokePoints(pontos).lineStyle(3, 0xfff6e0, 0.8).strokePoints(pontos);
    }
    // puxa os tiros para o centro e engole
    for (const b of this.balas) {
      if (!b.img.visible) continue;
      const d = Phaser.Math.Distance.Between(b.img.x, b.img.y, x, y);
      if (d < 70) b.img.setVisible(false);
      else {
        b.img.x += ((x - b.img.x) / d) * 260 * dt;
        b.img.y += ((y - b.img.y) / d) * 260 * dt;
      }
    }
    for (const e of this.inimigos) if (e.img.y > 0) e.ferir(10 * dt);
    if (this.chefe?.presente) this.ferirChefe(22 * dt);
    this.recolherInimigos();
  }

  /** Facho contínuo à frente do avião: fere o que estiver na coluna. */
  private moverLasers(dt: number) {
    const g = this.desenhoLaser.clear();
    this.lasers = this.lasers.filter((l) => {
      l.resta -= dt;
      if (l.resta <= 0 || !l.j.vivo || this.estado !== 'jogando') return false;
      const x = l.j.x;
      const y = l.j.y - 40;
      for (const [largura, cor, alfa] of [[30, 0xf0605a, 0.45], [18, 0xffd85c, 0.85], [8, 0xfff6e0, 1]])
        g.fillStyle(cor, alfa).fillRect(x - largura / 2, 0, largura + Math.sin(l.resta * 40) * 2, y);
      for (const e of this.inimigos) if (e.img.y > 0 && e.img.y < y && Math.abs(e.img.x - x) < e.raio + 14) e.ferir(30 * dt);
      const chefe = this.chefe;
      if (chefe?.presente && chefe.img.y < y && chefe.atinge(x, chefe.img.y, 14)) this.ferirChefe(30 * dt);
      return true;
    });
    this.recolherInimigos();
  }

  /** Raios caindo um depois do outro, nos alvos ou a esmo. */
  private moverTempestades(dt: number) {
    this.tempestades = this.tempestades.filter((t) => {
      t.espera -= dt;
      if (t.espera > 0) return true;
      t.espera = 0.15;
      t.resta--;
      const visiveis = this.inimigos.filter((e) => e.vida > 0 && e.img.y > 0);
      const chefe = this.chefe?.presente ? this.chefe : null;
      const sorte = Math.floor(Math.random() * (visiveis.length + (chefe ? 1 : 0)));
      const inimigo = visiveis[sorte];
      const alvo = inimigo?.img ?? chefe?.img ?? { x: 40 + Math.random() * (LARGURA - 80), y: 120 + Math.random() * this.altura * 0.5 };
      const pontos = [0, 0.25, 0.5, 0.75, 1].map(
        (f, i) => new Phaser.Math.Vector2(alvo.x + (i % 2 ? 18 : -14) * (1 - f), alvo.y * f),
      );
      this.desenhoRaio.clear().lineStyle(10, 0x2b1d17).strokePoints(pontos).lineStyle(5, 0xaee8ff).strokePoints(pontos);
      this.tempoRaio = 0.12;
      this.explodir(alvo.x, alvo.y, 6, 0xaee8ff);
      if (inimigo) inimigo.ferir(8);
      else if (chefe) this.ferirChefe(8);
      return t.resta > 0;
    });
    this.recolherInimigos();
  }

  /** Fere por contato contínuo: usado por quem atravessa os alvos. */
  private ferirEm(x: number, y: number, raio: number, dano: number) {
    for (const e of this.inimigos) if (e.img.y > 0 && Phaser.Math.Distance.Between(x, y, e.img.x, e.img.y) < e.raio + raio) e.ferir(dano);
    if (this.chefe?.presente && this.chefe.atinge(x, y, raio)) this.ferirChefe(dano);
  }

  /** O selo sobe girando, atravessa tudo e volta. */
  private moverBumerangues(dt: number) {
    this.bumerangues = this.bumerangues.filter((b) => {
      b.t += dt;
      b.img.x += b.vx * (1 - b.t) * dt * 2;
      b.img.y = b.y - Math.max(260, b.y - 110) * (2 * b.t - b.t * b.t); // sobe até a altura dos chefes
      b.img.rotation += dt * 14;
      if (b.t < 2 && b.j.vivo) {
        this.ferirEm(b.img.x, b.img.y, 14, 36 * dt);
        return true;
      }
      b.img.destroy();
      return false;
    });
    this.recolherInimigos();
  }

  /** Lâminas em volta do avião: cortam inimigos e seguram tiros. */
  private moverOrbitas(dt: number, tempo: number) {
    for (const j of this.vivos) {
      const quantas = j.nivelDe('orbita');
      while (j.orbitas.length < quantas) j.orbitas.push(this.add.image(j.x, j.y, 'lamina').setScale(1 / RESOLUCAO).setDepth(3));
      j.orbitas.forEach((o, i) => {
        const angulo = tempo / 280 + (i * Math.PI * 2) / j.orbitas.length;
        o.setPosition(j.x + Math.cos(angulo) * 60 * j.escala, j.y + Math.sin(angulo) * 60 * j.escala)
          .setRotation(tempo / 60)
          .setVisible(i < quantas && !j.solto);
        if (!o.visible) return;
        this.ferirEm(o.x, o.y, 10, 24 * dt);
        for (const b of this.balas) if (b.img.visible && Phaser.Math.Distance.Between(b.img.x, b.img.y, o.x, o.y) < 14) b.img.setVisible(false);
      });
    }
    this.recolherInimigos();
  }

  /** Mancha de tinta no alvo mais perto: fere em volta e apaga os tiros ali. */
  private soltarBomba(j: Jogador, espera: number) {
    const alvos: { x: number; y: number }[] = this.inimigos.filter((e) => e.img.y > 0).map((e) => e.img);
    if (this.chefe?.presente) alvos.push(this.chefe.img);
    if (!alvos.length) return;
    const longe = (a: { x: number; y: number }) => Phaser.Math.Distance.Between(j.x, j.y, a.x, a.y);
    const { x, y } = alvos.reduce((perto, a) => (longe(a) < longe(perto) ? a : perto));
    j.esperaBomba = espera;
    for (const b of this.balas) if (Phaser.Math.Distance.Between(b.img.x, b.img.y, x, y) < 110) b.img.setVisible(false);
    for (const e of this.inimigos) if (Phaser.Math.Distance.Between(e.img.x, e.img.y, x, y) < 110) e.ferir(20);
    if (this.chefe?.presente && Phaser.Math.Distance.Between(this.chefe.img.x, this.chefe.img.y, x, y) < 110) this.ferirChefe(20);
    this.explodir(x, y, 30, 0x4e5a86);
    som.explosao();
    this.recolherInimigos();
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
    const total = Math.round(onda.fila.length * this.perfil.quantidade * REGRAS.tamanhoDaOnda);
    this.esperaInimigo -= dt;
    if (this.proximoDaFila < total) {
      if (this.esperaInimigo <= 0 && this.inimigos.length < this.perfil.maximo) {
        const tipo = onda.fila[this.proximoDaFila++ % onda.fila.length];
        const novo = new Inimigo(this, tipo, this.perfil, this.fase.forca + this.onda, this.couraca, this.pele);
        this.inimigos.push(novo);
        this.esperaInimigo = onda.intervalo * this.perfil.intervalo;
        // na mata, os marimbondos chegam de dois em dois (e a próxima leva demora o dobro)
        if (this.pele === '-c3b' && tipo === 'abelha' && this.proximoDaFila < total && onda.fila[this.proximoDaFila % onda.fila.length] === 'abelha') {
          this.proximoDaFila++;
          const par = new Inimigo(this, tipo, this.perfil, this.fase.forca + this.onda, this.couraca, this.pele);
          par.acompanhar(novo);
          this.inimigos.push(par);
          this.esperaInimigo *= 2;
        }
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
        if (e.vida > 0 && t.active && t.getData('ja') !== e && !t.getData('passou')?.has(e) && Phaser.Math.Distance.Between(t.x, t.y, e.img.x, e.img.y) < e.raio) {
          this.acertou(t, (dano) => e.ferir(dano), e);
        }
      }
    }
    this.recolherInimigos();
  }

  private recolherInimigos() {
    const pingos: Inimigo[] = [];
    this.inimigos = this.inimigos.filter((e) => {
      // um pingo que saiu pelo pé da tela some sem valer nada
      if (e.fora) e.destruir();
      if (e.fora) return false;
      if (e.vida > 0) return true;
      this.pontos += REGRAS.pontosInimigo;
      som.explosao();
      this.explodir(e.img.x, e.img.y, 14, 0x8c9a96);
      // tempestade: o Gotão estoura em dois pingos
      if (e.divide)
        for (const lado of [-1, 1]) {
          const pingo = new Inimigo(this, e.tipo, this.perfil, 0, 1, this.pele);
          pingo.comoPingo(e.img.x, e.img.y, lado);
          pingos.push(pingo);
        }
      e.destruir();
      // o pingo não dá experiência: o Gotão já deu
      if (!e.pingo) this.ganharXp(NIVEL.xp[e.tipo]);
      this.atualizarPlacar();
      return false;
    });
    this.inimigos.push(...pingos);
  }

  private soltarBala(x: number, y: number, angulo: number, textura = 'bala', velocidade: number = REGRAS.velocidadeBala, dura?: number) {
    let b = this.balas.find((b) => !b.img.visible);
    if (!b) {
      if (this.balas.length >= 160) return;
      b = { img: this.add.image(0, 0, 'bala').setScale(1 / RESOLUCAO).setDepth(3), vx: 0, vy: 0 };
      this.balas.push(b);
    }
    b.img.setTexture(textura).setPosition(x, y).setVisible(true).setRotation(0);
    b.quicou = false;
    b.dura = dura;
    b.gelo = 0;
    const v = velocidade * this.perfil.fatorTiro * (this.perfil.velocidadeDosTiros ?? 1);
    b.vx = Math.cos(angulo) * v;
    b.vy = Math.sin(angulo) * v;
  }

  private moverBalas(dt: number) {
    for (const b of this.balas) {
      if (!b.img.visible) continue;
      if (!this.calmaria) this.mecanica?.tiro(b, dt);
      // Olho calmo: perto de quem está com ele, o tiro anda pela metade
      const lento = this.jogadores.some((j) => j.calmaResta > 0 && Phaser.Math.Distance.Between(b.img.x, b.img.y, j.aviao.x, j.aviao.y) < 90) ? 0.5 : 1;
      // o que o Sopro gelado pegou anda pela metade
      const passo = b.gelo && (b.gelo -= dt) > 0 ? dt * Math.min(lento, 0.5) : dt * lento;
      b.img.x += b.vx * passo;
      b.img.y += b.vy * passo;
      if (b.dura !== undefined && (b.dura -= dt) <= 0) b.img.setVisible(false);
      if (b.img.x < -20 || b.img.x > LARGURA + 20 || b.img.y < -20 || b.img.y > this.altura + 20) b.img.setVisible(false);
    }
  }

  private moverCartas(dt: number) {
    this.esperaCarta -= dt;
    if (this.esperaCarta <= 0) {
      this.cartas.push(this.add.image(50 + Math.random() * (LARGURA - 100), -30, 'carta').setScale(1 / RESOLUCAO));
      this.cartasSoltas++;
      this.esperaCarta = REGRAS.intervaloCartas * (this.jogadores.some((j) => j.tem('isca')) ? 0.75 : 1) * (this.jogadores.some((j) => j.piloto === 'lupita') ? 0.85 : 1);
    }
    this.cartas = this.cartas.filter((c) => {
      c.y += 75 * dt;
      c.rotation = Math.sin(c.y / 40) * 0.25;
      let pegou = false;
      let quem: Jogador | null = null;
      for (const j of this.vivos) {
        const ima = j.nivelDe('ima');
        const distancia = Phaser.Math.Distance.Between(c.x, c.y, j.x, j.y);
        if (distancia < 40) {
          pegou = true;
          quem = j;
          break;
        }
        if (ima && distancia < 60 + ima * 70) {
          c.x += ((j.x - c.x) / distancia) * 260 * dt;
          c.y += ((j.y - c.y) / distancia) * 260 * dt;
        }
      }
      if (pegou) {
        this.cartasPegas++;
        this.receberCarta(c.x, c.y);
        if (quem?.tem('gorjeta')) this.pontos += REGRAS.pontosCarta / 2;
        if (quem?.tem('lancheira') && ++quem.lanche >= 12) {
          quem.lanche = 0;
          quem.vidas = Math.min(quem.maxVidas, quem.vidas + 1);
        }
        this.atualizarPlacar();
      }
      if (!pegou && c.y < this.altura + 30) return true;
      c.destroy();
      return false;
    });
  }

  private receberCarta(x: number, y: number) {
    som.carta();
    this.pontos += REGRAS.pontosCarta;
    this.explodir(x, y, 8, 0xffd85c);
    this.ganharXp(NIVEL.xpCarta);
  }

  /** Quem está sem vida, na ordem em que caiu. */
  private get caidos() {
    return this.jogadores.filter((j) => j.vidas <= 0 && !j.ausente).sort((a, b) => a.caiuEm - b.caiuEm);
  }

  /** Volta um de cada vez, com a vida cheia, ao lado de quem ainda voa. */
  private reviver() {
    const j = this.caidos[0];
    const parceiro = this.vivos[0];
    if (!j || !parceiro) return;
    j.vidas = j.maxVidas;
    j.invencivel = 2.5;
    j.aviao.setPosition(parceiro.x, this.altura - 80);
    j.destino.set(j.aviao.x, j.aviao.y);
    j.mostrar(true);
    this.anunciar(`${AVIOES[j.modelo].nome} voltou!`);
    this.atualizarPlacar();
  }

  private conferirDano(dt: number) {
    if (this.estado !== 'jogando') return; // a vitória pode ter acontecido neste mesmo quadro
    for (const j of this.vivos) this.conferirAviao(j, dt);
  }

  private conferirAviao(j: Jogador, dt: number) {
    j.invencivel = Math.max(0, j.invencivel - dt);
    j.graca = Math.max(0, j.graca - dt);
    j.bolha = Math.max(0, j.bolha - dt);
    const visivel = !(j.invencivel > 0 && Math.floor(j.invencivel * 12) % 2);
    j.aviao.setVisible(visivel);
    j.helice.setVisible(visivel);
    j.aviao.setTexture(j.invencivel > 0 ? `${j.textura}-ai` : j.textura);
    if (this.estado === 'jogando') j.esperaItem -= dt;
    if (j.guarda || j.invencivel > 0 || j.graca > 0 || this.estado !== 'jogando') return;

    const a = j.aviao;
    const bala = this.balas.find((b) => b.img.visible && Phaser.Math.Distance.Between(b.img.x, b.img.y, a.x, a.y) < 21 * j.escala * (j.tem('esguio') ? 0.8 : 1) * (j.piloto === 'tatu' ? 0.9 : 1));
    const emInimigo = this.inimigos.some((e) => Phaser.Math.Distance.Between(e.img.x, e.img.y, a.x, a.y) < e.raio + 10);
    const noChefe = !!(this.chefe && (this.chefe.atinge(a.x, a.y, 8) || this.chefe.perigo(a.x, a.y)));
    const noCenario = !!this.mecanica?.fere?.(a.x, a.y);
    if (!bala && !emInimigo && !noChefe && !noCenario) return;
    // para-choque segura a trombada em inimigo; galochas, o raio e a lava
    const segura = !bala && !noChefe && j.esperaItem <= 0 &&
      ((j.item === 'parachoque' && emInimigo && !noCenario) || (j.item === 'galochas' && noCenario && !emInimigo));
    if (segura) {
      j.esperaItem = j.item === 'galochas' ? 20 : 12;
      j.graca = 1.2;
      som.acerto();
      this.explodir(a.x, a.y, 10, 0xffd85c);
      return;
    }
    // Seu Jabuti: raio e lava do cenário valem a metade (um golpe não fere, o seguinte fere)
    if (!bala && !emInimigo && !noChefe && j.piloto === 'jabuti') {
      j.meioGolpe = !j.meioGolpe;
      if (j.meioGolpe) {
        j.graca = 1.2;
        som.acerto();
        this.explodir(a.x, a.y, 10, 0x8aa86a);
        return;
      }
    }
    bala?.img.setVisible(false);
    if (j.escudoPronto) {
      j.escudoPronto = false;
      j.esperaEscudo = REGEN_ESCUDO[j.nivelDe('escudo') - 1] * (j.tem('teimoso') ? 0.75 : 1);
      j.graca = 1.2;
      som.acerto();
      this.explodir(a.x, a.y, 10, 0x6fb0a6);
      return;
    }
    j.vidas--;
    if (j.vidas <= 0 && j.reserva) {
      j.reserva = false;
      j.vidas = 1;
      this.anunciar('Segunda chance!');
    }
    this.golpes++;
    som.dano();
    j.invencivel = REGRAS.invencivel + (j.tem('casco') ? 0.8 : 0) + (j.piloto === 'calma' ? 0.5 : 0);
    if (j.tem('respiro')) this.apagarTiros(a.x, a.y, 90);
    // com um coração só: a Última carta protege e o Paraquedas reserva chama ajuda, uma vez cada
    if (j.vidas === 1 && j.tem('ultima') && !j.usouUltima) {
      j.usouUltima = j.escudoPronto = true;
      this.anunciar('Última carta!');
    }
    if (j.vidas === 1 && j.item === 'reserva' && !j.usouReserva) {
      j.usouReserva = true;
      this.soltarBrinde(a.x);
    }
    if (j.tem('arrancada')) j.carga = Math.min(1, j.carga + 0.3);
    this.explodir(a.x, a.y, 20, AVIOES[j.modelo].cor);
    if (opcoes.efeitos) this.cameras.main.shake(250, 0.008);
    this.tremeu = true;
    this.atualizarPlacar();
    if (j.vivo) return;
    j.mostrar(false);
    j.dedo = null;
    j.guarda = j.solto = false;
    if (!this.vivos.length) return this.terminar(false);
    j.caiuEm = this.time.now;
    this.anunciar(`${AVIOES[j.modelo].nome} caiu!`);
    if (this.dupla && this.vivos.every((o) => o.solto)) this.pausar();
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
    for (const j of this.vivos) if (j.aviao.visible) desenharMedidor(g, j.x, j.y, j.carga, j.escudoPronto || j.bolha > 0, j.guarda);
  }

  // ---------- chefão ----------

  private mundo(): MundoDoChefe {
    const alvos = () => {
      const vivos = this.vivos.map((j) => ({ x: j.x, y: j.y, vx: j.vx }));
      return vivos.length ? vivos : [{ x: LARGURA / 2, y: this.altura - 120, vx: 0 }];
    };
    return {
      altura: this.altura,
      furia: this.furia,
      alvos,
      alvo: (x, y) => alvos().reduce((perto, a) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(perto.x - x, perto.y - y) ? a : perto)),
      atirar: (x, y, a, textura, velocidade, dura) => this.soltarBala(x, y, a, textura, velocidade, dura),
      nota: (x, y, a) => this.soltarBala(x, y, a, 'nota', CHEFE.velocidadeNota),
      chamar: (tipo, quantos) => {
        while (this.inimigos.length < quantos) this.inimigos.push(new Inimigo(this, tipo, this.perfil, 1, this.couraca, this.pele));
      },
      ventar: (velocidade, dt) => {
        if (this.calmaria) return;
        this.vento = velocidade;
        for (const j of this.vivos) this.arrastar(j, velocidade * dt, 0);
      },
    };
  }

  /** Vento e gravidade empurram o avião; o Lastro ou o Seu Jabuti reduzem o empurrão pela metade (não somam). */
  private arrastar(j: Jogador, x: number, y: number) {
    if (j.nivelDe('pipa')) return; // a Pipa segura o vento
    const peso = j.item === 'lastro' ? 0.5 : j.pesoDoCenario;
    // quem está no teclado ou com o dedo parado também é arrastado
    for (const p of [j.aviao, j.destino]) {
      p.x = Phaser.Math.Clamp(p.x + x * peso, 34, LARGURA - 34);
      p.y = Phaser.Math.Clamp(p.y + y * peso, 90, this.altura - 44);
    }
  }

  private chamarChefe() {
    const Tipo = {
      balao: Balao, rainha: Rainha, baleia: Baleia, maestro: Maestro, barao: Barao, gaveta: Gaveta,
      zumbidela: Zumbidela, rabiola: Rabiola, espinho: Espinho, ponteiro: Ponteiro, nevasca: Nevasca, brasa: Brasa,
      espantalho: Espantalho, tinteiro: Tinteiro, tesoura: Tesoura,
      ...CHEFES_NOVOS,
      ...CHEFES_DO_CEU,
      ...CHEFES_DA_COSTA,
      ...CHEFES_DA_MATA,
      ...CHEFES_DA_SERRA,
      ...CHEFES_DO_DESERTO,
      ...CHEFES_DA_TEMPESTADE,
      ...CHEFES_DO_VULCAO,
      neblina: DonaNeblina, cachecol: SenhorCachecol, granizo: IrmaosGranizo, zepelim: ComandanteZepelim,
    }[this.fase.chefe!];
    conferirChefe(this, this.fase.chefe);
    const perfil = this.perfil;
    const daArea = (this.capitulo === 3 ? VIDA_DA_AREA_DO_CAPITULO_3 : VIDA_DA_AREA)[areaDe(this.fase.ilha)];
    const forca = daArea * (this.fase.elite ? 1 : CHEFAO_DA_AREA) * [1, VIDA_DO_CAPITULO_2, VIDA_DO_CAPITULO_3][this.capitulo - 1];
    this.chefe = new Tipo(this, { ...perfil, vidaChefe: Math.round(perfil.vidaChefe * forca) });
    this.chefe.elite = !!this.fase.elite;
    // a última área dos capítulos 2 e 3: os chefes têm um escudo a cada etapa
    if ((this.capitulo === 2 && areaDe(this.fase.ilha) === 4) || (this.capitulo === 3 && areaDe(this.fase.ilha) === 5)) this.chefe.blindar();
    if (this.nevoa) this.chefe.avisosEm(ACIMA_DA_NEVOA);
    this.anunciar(this.fase.elite ? `Elite\n${this.chefe.nome}` : this.chefe.nome);
    this.atualizarPlacar();
    this.musica('chefe1');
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
      const cacador = (t.getData('dono') as Jogador).tem('cacador');
      this.acertou(t, (dano) => this.ferirChefe(dano * (cacador ? 1.12 : 1)));
    }
  }

  private ferirChefe(dano: number) {
    const chefe = this.chefe;
    if (!chefe) return;
    const mudou = chefe.ferir(dano);
    if (chefe.vida <= 0) {
      this.pontos += REGRAS.pontosInimigo;
      // ele não some de repente: roda, estoura e cai
      const { img } = chefe;
      this.queda = { img: this.add.image(img.x, img.y, img.texture.key.split('~')[0]).setScale(1 / RESOLUCAO).setDepth(1), t: 1.6 };
      garantirQuadro(this, `${this.queda.img.texture.key}~a`);
      this.queda.img.setTexture(`${this.queda.img.texture.key}~a`);
      chefe.destruir();
      this.chefe = null;
      this.limparBalas();
      for (const e of this.inimigos) e.destruir();
      this.inimigos = [];
      for (const j of this.vivos) j.graca = 4;
      this.musica(null);
      som.virada();
      return;
    }
    if (!mudou) return;
    this.limparBalas();
    this.anunciar(chefe.etapas[chefe.etapa]);
    this.musica(chefe.etapa === 1 ? 'chefe2' : 'chefe3');
    som.virada();
    if (chefe.etapa === 2) this.anoitecer();
    this.subirDeNivel(); // cada virada do chefão dá um reforço
    this.atualizarPlacar();
  }

  private derrubar(dt: number) {
    const q = this.queda!;
    q.t -= dt;
    q.img.rotation += dt * 5;
    q.img.y += (1.6 - q.t) * 170 * dt;
    q.img.setScale((0.35 + (0.65 * Math.max(0, q.t)) / 1.6) / RESOLUCAO);
    if (Math.floor(q.t * 9) !== Math.floor((q.t + dt) * 9)) {
      this.explodir(q.img.x + (Math.random() - 0.5) * 130, q.img.y + (Math.random() - 0.5) * 120, 14, [0xffd85c, 0xf08a2e, 0xfff6e0][Math.floor(Math.random() * 3)]);
      som.explosao();
      if (opcoes.efeitos) this.cameras.main.shake(120, 0.006);
    }
    if (q.t > 0) return;
    this.explodir(q.img.x, q.img.y, 60, 0xffd85c);
    q.img.destroy();
    this.queda = null;
    this.terminar(true);
  }

  private anoitecer() {
    this.noite = true;
    this.cenario.anoitecer();
    this.astro.setTexture('lua');
  }

  // ---------- especial, pausa e fim ----------

  private desenharBotao() {
    const g = this.botao.clear();
    const eu = this.jogadores[0];
    if (this.estado !== 'jogando' || !eu.vivo) return;
    const { x, y, r } = lugarDoBotao(this, this.altura);
    desenharEspecial(g, x, y, r, AVIOES[eu.modelo].cor, eu.carga);
  }

  private carregar(j: Jogador, dano: number) {
    const ritmo = (1 + 0.3 * j.nivelDe('tinta')) * (j.piloto === 'rato' ? 1.25 : 1) * especialDe(j.especial).ritmo * (j.tem('as') ? 1.2 : 1) * (1 + ESPECIAL.porSobra * j.sobras);
    if (j.rajada > 0) return; // a rajada não se recarrega sozinha
    j.carga = Math.min(1, j.carga + dano * ESPECIAL.cargaPorAcerto * ritmo);
  }

  /** O especial é o que o piloto escolheu para o avião (lista em equipe.ts). */
  private especial(j: Jogador) {
    if (this.estado !== 'jogando' || !j.vivo || j.carga < 1) return;
    j.carga = 0;
    som.especial();
    this.explodir(j.x, j.y, 40, 0xffd85c);
    if (j.tem('troco')) j.graca = j.bolha = Math.max(j.bolha, 2);
    switch (j.especial) {
      case 'quindao':
        this.lancar(j, 'quindao', Phaser.Math.Clamp(j.x, 80, LARGURA - 80), this.altura, { vy: -230, raio: 80, dano: 75, apaga: true });
        break;
      case 'torpedo': {
        const x0 = Phaser.Math.Clamp(j.x, 60, LARGURA - 60);
        const y0 = j.y - 40;
        const vivos = this.inimigos.filter((e) => e.vida > 0 && e.img.y > 0);
        const alvo = this.chefe?.presente ? this.chefe.img : vivos.sort((a, b) => Math.abs(a.img.x - j.x) - Math.abs(b.img.x - j.x))[0]?.img;
        for (const lado of [-1, 0, 1]) {
          const x = x0 + lado * 46;
          const angulo = alvo && alvo.y < y0 - 40 ? Math.atan2(alvo.y - y0, alvo.x + lado * 34 - x) : -Math.PI / 2 + lado * 0.14;
          this.lancar(j, 'torpedo', x, y0, { vx: Math.cos(angulo) * 330, vy: Math.sin(angulo) * 330, raio: 20, dano: 25, explode: true });
          this.viajantes[this.viajantes.length - 1].img.setFlipX(false).setRotation(angulo + Math.PI / 2);
        }
        break;
      }
      case 'eletrica':
        this.limparBalas();
        this.parado = 2;
        for (const alvo of this.inimigos.filter((e) => e.img.y > 0).map((e) => e.img)) this.choque(j, alvo, 0xffd85c);
        if (this.chefe?.presente) this.choque(j, this.chefe.img, 0xffd85c);
        som.raio();
        this.ferirTodos(40);
        break;
      case 'esfera':
        this.lancar(j, 'esfera', Phaser.Math.Clamp(j.x, 70, LARGURA - 70), j.y - 60, { vy: -110, raio: 58, dano: 30, teto: 75, apaga: true });
        break;
      case 'buraconegro':
        this.buraco = { t: 3, x: Phaser.Math.Clamp(j.x, 90, LARGURA - 90), y: Math.max(170, j.y - 240) };
        break;
      case 'onda':
        this.limparBalas();
        this.ferirTodos(50);
        // empurra os inimigos para o alto
        for (const e of this.inimigos) e.img.y = Math.max(40, e.img.y - 110);
        this.efeito('onda', LARGURA / 2, this.altura + 30, 0, -(this.altura + 60) / 0.9, 0.9, 1, 1, 3.5)?.setRotation(0);
        break;
      case 'muralha':
        this.muralhas.push({ img: this.add.image(j.x, j.y - 86, 'muralha').setScale(1 / RESOLUCAO).setDepth(2.6), j, t: 5 });
        break;
      case 'meteoros':
        for (let i = 0; i < 5; i++) {
          const angulo = -Math.PI / 2 + (i - 2) * 0.42;
          const img = this.add.image(j.x, j.y - 30, 'meteoro').setScale(1 / RESOLUCAO).setDepth(3);
          this.pedras.push({ img, j, vx: Math.cos(angulo) * 330, vy: Math.sin(angulo) * 330, vida: 4, dano: 16 });
        }
        break;
      case 'fogos':
        this.limparBalas();
        this.fogos.push({ resta: 10, espera: 0 });
        break;
      case 'redemoinho':
        this.redemoinho = 4;
        break;
      case 'carimbaco':
        this.limparBalas();
        this.ferirTodos(ESPECIAL.dano);
        break;
      case 'guarda':
        for (const o of this.vivos) {
          o.graca = o.bolha = 3.5;
          this.explodir(o.x, o.y, 12, 0x6fb0a6);
        }
        this.ferirTodos(10);
        break;
      case 'curativo': {
        this.limparBalas();
        const pior = this.vivos.filter((o) => o.vidas < o.maxVidas).sort((a, b) => a.vidas - b.vidas)[0];
        if (!pior) return this.ferirTodos(ESPECIAL.dano);
        pior.vidas++;
        this.explodir(pior.x, pior.y, 24, 0x9ae07a);
        this.anunciar(`${AVIOES[pior.modelo].nome} +1 coração`);
        this.atualizarPlacar();
        break;
      }
      case 'trovao':
        this.trovejar(j);
        break;
      case 'rajada':
        j.rajada = 6;
        break;
      case 'revoada':
        for (let i = 0; i < 14; i++) {
          const angulo = -Math.PI / 2 + (i - 6.5) * 0.3;
          const img = this.add.image(j.x, j.y, 'dobradura').setScale(1 / RESOLUCAO).setDepth(3);
          this.dobraduras.push({ img, vx: Math.cos(angulo) * 320, vy: Math.sin(angulo) * 320, vida: 2.8, dono: j, semCarga: true });
        }
        break;
      case 'relogio':
        this.lento = 4;
        this.anunciar('Relógio parado!');
        break;
      case 'mala':
        for (const c of this.cartas) {
          this.cartasPegas++;
          this.receberCarta(c.x, c.y);
          c.destroy();
        }
        this.cartas = [];
        // as 3 extras não entram na conta da estrela das cartas
        for (let i = 0; i < 3; i++) this.receberCarta(j.x + (i - 1) * 46, j.y - 56);
        this.atualizarPlacar();
        break;
    }
  }

  /** Puxa tiros e inimigos comuns por 3 s e implode. */
  private moverBuraco(dt: number) {
    const g = this.desenhoBuraco;
    g.clear();
    const b = this.buraco;
    if (!b) return;
    b.t -= dt;
    for (const bala of this.balas) {
      if (!bala.img.visible) continue;
      const d = Phaser.Math.Distance.Between(bala.img.x, bala.img.y, b.x, b.y);
      if (d < 34) bala.img.setVisible(false);
      else if (d < 240) {
        bala.img.x += ((b.x - bala.img.x) / d) * 260 * dt;
        bala.img.y += ((b.y - bala.img.y) / d) * 260 * dt;
      }
    }
    for (const e of this.inimigos) if (e.img.y > 0) e.puxar(b.x, b.y, 150 * dt);
    g.fillStyle(0x140d28, 0.85).fillCircle(b.x, b.y, 34);
    for (let k = 0; k < 4; k++) {
      const r = 34 + (((b.t * 90 + k * 30) % 120) + 120) % 120;
      g.lineStyle(3, 0xc9a0ff, 0.8 * (1 - (r - 34) / 120)).strokeCircle(b.x, b.y, r);
    }
    if (b.t > 0) return;
    this.buraco = null;
    g.clear();
    this.apagarTiros(b.x, b.y, 200);
    this.explodir(b.x, b.y, 40, 0xc9a0ff);
    som.explosao();
    this.ferirTodos(70);
  }

  private ferirTodos(dano: number) {
    for (const e of this.inimigos) e.ferir(dano);
    this.recolherInimigos();
    if (this.chefe?.presente) this.ferirChefe(dano);
  }

  /** Um raio em cada alvo: fraco nos pequenos, forte no chefe. */
  private trovejar(j: Jogador) {
    const g = this.desenhoRaio.clear();
    const alvos: { x: number; y: number }[] = this.inimigos.filter((e) => e.img.y > 0).map((e) => e.img);
    if (this.chefe?.presente) alvos.push(this.chefe.img);
    for (const alvo of alvos) {
      const pontos = [0, 0.25, 0.5, 0.75, 1].map(
        (f, i) => new Phaser.Math.Vector2(j.x + (alvo.x - j.x) * f + (i % 4 ? (i % 2 ? 18 : -14) : 0), j.y + (alvo.y - j.y) * f),
      );
      g.lineStyle(12, 0x2b1d17).strokePoints(pontos).lineStyle(6, 0xffd85c).strokePoints(pontos);
      this.explodir(alvo.x, alvo.y, 9, 0xaee8ff);
    }
    this.tempoRaio = 0.3;
    som.raio();
    for (const e of this.inimigos) e.ferir(25);
    this.recolherInimigos();
    if (this.chefe?.presente) this.ferirChefe(80);
  }

  private limparBalas() {
    for (const b of this.balas) b.img.setVisible(false);
  }

  private pausar() {
    if (this.estado !== 'jogando') return;
    this.pausado = true;
    for (const j of this.jogadores) j.guarda = false;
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
      const y = this.altura * 0.55 + 60 + j.indice * 44;
      itens.forEach(([id, nivel], i) => {
        const x = LARGURA / 2 + (i - (itens.length - 1) / 2) * Math.min(42, 360 / itens.length);
        this.mochila.push(
          this.add.circle(x, y, 20, 0xfff6e0).setStrokeStyle(2.5, this.dupla ? AVIOES[j.modelo].cor : 0x2b1d17).setDepth(8),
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
    this.fecharSom();
    this.avisoPausa.setVisible(false);
    for (const b of this.botoesPausa) b.mostrar(false);
    this.limparMochila();
  }

  private retomar() {
    this.pausado = false;
    for (const j of this.jogadores) j.guarda = j.solto = false;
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
    this.musica(null);
    if (venceu) som.vitoria();
    else som.derrota();
    for (const j of this.jogadores) {
      j.aviao.setTexture(venceu ? j.textura : `${j.textura}-ai`);
      j.mostrar(venceu && j.vivo);
      j.pombo.setVisible(false);
      j.pipa?.setVisible(false);
      j.calor?.setVisible(false);
      j.jato?.setVisible(false);
      j.pararaios?.setVisible(false);
      j.aro?.setVisible(false);
      j.estimacao?.setVisible(false);
      j.sopGelo?.setVisible(false);
      for (const c of [...j.cristais, ...j.blocos]) c.img.setVisible(false);
      j.clarao.setVisible(false);
    }
    this.faixa.setVisible(false);

    const fase = this.fase;
    // cartas que ainda estão caindo não contam contra o jogador
    const soltas = this.cartasSoltas - this.cartas.length;
    const ganhas = venceu ? 1 | (this.golpes <= this.lugares.length ? 2 : 0) | (this.cartasPegas >= Math.ceil(soltas * 0.7) ? 4 : 0) : 0;
    const anterior = resultado(this.modo, fase.id).pontos;
    const antes = liberacoes();
    this.guardar(ganhas);
    const recorde = this.noChefe ? 'Teste do chefão: não grava' : this.dupla ? 'Em grupo valem só as estrelas' : this.pontos > anterior ? 'Novo recorde!' : `Recorde: ${anterior}`;
    const proxima = venceu && FASES[this.indice + 1]?.ilha === fase.ilha ? this.indice + 1 : null;

    const meio = this.altura / 2;
    const quadro = {
      titulo: !venceu ? 'Molhou!' : fimDaIlha(this.indice) ? 'Maço recuperado!' : fase.chefe ? 'Chefe vencido!' : 'Entrega feita!',
      estrelas: contarEstrelas(ganhas),
      objetivos: objetivos(this.lugares.length).map((o, i) => `${ganhas & (1 << i) ? '✔' : '✘'} ${o}`).join('\n'),
      resumo: `${this.capitulo > 1 ? `Cap. ${this.capitulo} · ` : ''}${rotulo(fase.id)} · ${MODOS[this.modo].nome} · nível ${this.nivel}\nPontos: ${this.pontos} · Cartas: ${this.cartasPegas}\n${recorde}`,
    };
    quadroDeFim(this, this.altura, quadro);
    const novidades = novidadesDesde(antes);
    if (this.dupla) {
      this.ultimaFim = { t: 'fim', ganhas, modo: this.modo, id: fase.id, teste: this.noChefe, quadro };
      sessao.enviar(this.ultimaFim);
    }
    // espera um instante para ninguém tocar num botão sem ver
    this.time.delayedCall(700, () => {
      const jogar = (indice: number) => () => transicao(() => this.scene.restart(this.dados(indice)));
      const mapa = () => {
        if (this.dupla) sessao.enviar({ t: 'saiu' });
        transicao(() => this.scene.start('mapa', { ilha: this.fase.ilha }));
      };
      // chefão vencido: volta ao mapa para ver a história
      const fimDeIlha = venceu && fimDaIlha(this.indice);
      const principal = fimDeIlha ? mapa : jogar(proxima ?? this.indice);
      const rotulo = fimDeIlha ? 'Seguir viagem' : proxima !== null ? 'Próxima fase' : venceu ? 'Jogar de novo' : 'Tentar de novo';
      botao(this, LARGURA / 2, meio + 60, rotulo, principal, true);
      const repetir = fimDeIlha || proxima !== null;
      if (repetir) botao(this, LARGURA / 2, meio + 134, 'Jogar de novo', jogar(this.indice));
      if (!fimDeIlha) botao(this, LARGURA / 2, meio + (repetir ? 200 : 134), 'Mapa', mapa);
      // o aviso cobre os botões; o Enter só vale depois de ele sair
      avisarLiberados(this, this.altura, novidades, () => this.input.keyboard!.once('keydown-ENTER', principal));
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
    let passoX = faltaX * suave;
    let passoY = (j.destino.y - a.y) * suave;
    // preso no cipó: o avião anda, mas devagar
    const estava = j.lento > 0;
    j.lento = Math.max(0, j.lento - dt, this.mecanica?.prende?.(a.x, a.y) ?? 0);
    if (j.lento > 0) {
      const freio = Math.min(1, ((120 / j.pesoDoCenario) * dt) / (Math.hypot(passoX, passoY) || 1));
      passoX *= freio;
      passoY *= freio;
      a.setTint(0xb4e08a);
    } else if (estava) a.clearTint();
    // no gelo da serra o avião escorrega: demora a obedecer e passa do ponto
    const escorregava = j.deslize > 0;
    j.deslize = Math.max(0, j.deslize - dt, this.mecanica?.desliza?.(a.x, a.y) ?? 0);
    const quer = [passoX / Math.max(dt, 0.001), passoY / Math.max(dt, 0.001)].map((v) => Phaser.Math.Clamp(v, -520, 520));
    if (j.deslize > 0) {
      const obedece = Math.min(1, (dt * 2.6) / j.pesoDoCenario);
      j.impulsoX += (quer[0] - j.impulsoX) * obedece;
      j.impulsoY += (quer[1] - j.impulsoY) * obedece;
      passoX = Phaser.Math.Clamp(a.x + j.impulsoX * dt, 20, LARGURA - 20) - a.x;
      passoY = Phaser.Math.Clamp(a.y + j.impulsoY * dt, 60, this.altura - 30) - a.y;
      a.setTint(0xbfe6ff);
    } else {
      [j.impulsoX, j.impulsoY] = quer;
      if (escorregava) a.clearTint();
    }
    a.x += passoX;
    a.y += passoY;
    j.vx += (Phaser.Math.Clamp((a.x - j.xAnterior) / Math.max(dt, 0.001), -300, 300) - j.vx) * Math.min(1, dt * 6);
    j.xAnterior = a.x;

    const inclinacao = Phaser.Math.Clamp(faltaX * 0.012 + dx * 0.25, -0.35, 0.35);
    a.rotation += (inclinacao - a.rotation) * Math.min(1, dt * 10);
    j.helice.setPosition(a.x + Math.sin(a.rotation) * 38 * j.escala, a.y - Math.cos(a.rotation) * 38 * j.escala);
    j.clarao
      .setPosition(a.x + Math.sin(a.rotation) * 46 * j.escala, a.y - Math.cos(a.rotation) * 46 * j.escala)
      .setRotation(Math.random() * 6.3)
      .setScale((0.6 + Math.random() * 0.5) / RESOLUCAO)
      .setVisible(a.visible && Math.floor(tempo / 45) % 3 === 0);
    j.esperaFumaca -= dt;
    if (j.esperaFumaca <= 0) {
      j.esperaFumaca = 0.07;
      this.efeito('fumaca', a.x + (Math.random() - 0.5) * 10, a.y + 46, (Math.random() - 0.5) * 30, 130, 0.45, 0.35, 0.75, 1.5);
    }
    j.helice.setRotation(a.rotation);
    j.helice.scaleX = ((0.15 + 0.85 * Math.abs(Math.sin(tempo / 33))) * j.escala) / RESOLUCAO;
  }

  private disparar(
    j: Jogador, x: number, y: number, angulo: number, dano: number, escala = 1, textura = 'tiro',
    extra: { area?: number; raio?: number; velocidade?: number; recheio?: number; atravessa?: boolean } = {},
  ) {
    const tiro = this.tiros.get(x, y, textura) as Phaser.GameObjects.Image | null;
    tiro?.setTexture(textura).setActive(true).setVisible(true).setScale(escala / RESOLUCAO).setRotation(angulo).setData('dano', dano).setData('dono', j)
      // o tiro é reaproveitado: o que é especial de um não pode sobrar para o outro
      .setData('area', extra.area ?? 0).setData('raio', extra.raio ?? 0).setData('velocidade', extra.velocidade ?? 0)
      // recheio de semente (2): atravessa um inimigo; `ja` é quem ele já atravessou
      .setData('recheio', extra.recheio ?? 0).setData('fura', extra.recheio === 2 ? 1 : 0).setData('ja', null)
      .setData('passou', extra.atravessa ? new Set<Inimigo>() : null);
  }

  /** O tiro acertou: tira o dano, explode em volta se for torpedo e devolve o quanto carrega o especial. */
  private acertou(t: Phaser.GameObjects.Image, ferir: (dano: number) => void, comum?: Inimigo) {
    if (comum && t.getData('recheio') === 1) comum.empurrar(9);
    // recheio de gelo (6): o inimigo comum fica 20% mais lento por 1 s
    if (comum && t.getData('recheio') === 6) comum.gelar(1, 0.2);
    const passou = t.getData('passou') as Set<Inimigo> | null;
    if (comum && passou) passou.add(comum);
    else if (comum && t.getData('fura')) t.setData('fura', 0).setData('ja', comum);
    else this.tiros.killAndHide(t);
    const dano = t.getData('dano') as number;
    const area = t.getData('area') as number;
    if (dano && comum && t.getData('recheio') === 3) {
      ferir(dano * 0.7);
      comum.queimar(dano * 0.3);
    } else if (dano) ferir(dano);
    if (area) {
      this.ferirEm(t.x, t.y, t.getData('raio'), area);
      this.explodir(t.x, t.y, 12, 0xf08a2e);
    } else this.explodir(t.x, t.y, 2, 0xfff6e0);
    som.acerto();
    this.carregar(t.getData('dono'), dano + area);
  }

  private atirar(dt: number) {
    for (const t of this.tiros.getChildren() as Phaser.GameObjects.Image[]) {
      if (!t.active) continue;
      const velocidade = (t.getData('velocidade') as number) || PIPOCA.velocidadeTiro;
      t.x += Math.sin(t.rotation) * velocidade * dt;
      t.y -= Math.cos(t.rotation) * velocidade * dt;
      // recheio de água (4): desfaz a miragem por onde passa
      if (t.getData('recheio') === 4) this.mecanica?.cortar?.(t.x, t.y, 0);
      if (t.y < -20 || t.x < -20 || t.x > LARGURA + 20 || t.y > this.altura + 20) this.tiros.killAndHide(t);
    }
    this.desenhoFeixe.clear();
    this.choques = this.choques.filter((c) => {
      c.vida -= dt;
      this.desenhoFeixe.lineStyle(8, 0x2b1d17, 0.8).strokePoints(c.pontos).lineStyle(4, c.cor).strokePoints(c.pontos);
      return c.vida > 0;
    });
    for (const j of this.vivos) {
      j.esperaTiro -= dt;
      j.rajada = Math.max(0, j.rajada - dt);
      const { tiro } = AVIOES[j.modelo];
      // cada raio da rajada fica na tela por um instante, seguindo o inimigo
      if (tiro === 'bobina' && (j.raioResta -= dt) > 0 && !j.solto) this.raioDaBobina(j);
      if (j.solto || j.esperaTiro > 0) continue;
      const forca = (1 + 0.2 * j.nivelDe('carimbo')) * (j.item === 'tinta' ? 1.1 : 1) * (j.tem('pontaria') ? 1.08 : 1);
      const ritmo = PIPOCA.tirosPorSegundo * (1 + 0.15 * j.nivelDe('manivela')) * (j.item === 'helice' ? 1.1 : 1) * (j.rajada > 0 ? 2 : 1) * (j.tem('helice') ? 1.08 : 1) * (j.tem('pressa') && j.vidas === 1 ? 1.2 : 1);
      // cada avião atira do seu jeito; o que sai por segundo é igual em todos
      let pausa = 1 / ritmo;
      let peso = 1;
      if (tiro === 'foguete') {
        pausa *= 3;
        peso = 3;
      } else if (tiro === 'metralha') {
        pausa /= 2;
        peso = 0.5;
      } else if (tiro === 'rajada') pausa = ++j.salva % 3 ? 0.06 : 3 / ritmo - 0.12;
      else if (tiro === 'torpedo') {
        pausa *= 6;
        peso = 6;
      } else if (tiro === 'estilingue') {
        pausa *= 3;
        peso = 3;
        j.salva++;
      } else if (tiro === 'laser') {
        // rajada de 4 riscos e uma pausa: a volta toda dura 4 tiros comuns e cada risco vale um
        pausa = (++j.salva % 4 ? 0.75 : 1.75) / ritmo;
      } else if (tiro === 'bobina') {
        // rajada de 3 raios e uma pausa: a volta toda dura 4 tiros comuns, divididos pelos 3
        pausa = (++j.salva % 3 ? 0.7 : 2.6) / ritmo;
        peso = 4 / 3;
        j.raioResta = 0.5 / ritmo;
      } else if (tiro === 'recheio') {
        // cinco bolinhas de 1,2 por segundo: o mesmo dano por segundo dos outros
        pausa *= 1.2;
        peso = 1.2;
      }
      for (const [desloca, angulo, fracao] of (tiro === 'laser' ? DO_BICO : CANHOES)[j.nivelDe('selo')]) {
        const x = j.x + desloca;
        const y = j.y - 40 * j.escala;
        const dano = fracao * forca * peso;
        if (tiro === 'duplo') for (const lado of [-8, 8]) this.disparar(j, x + lado, y, angulo, dano / 2);
        else if (tiro === 'foguete') this.disparar(j, x, y, angulo, dano, 1.1, 'foguete');
        else if (tiro === 'metralha') this.disparar(j, x + (Math.random() - 0.5) * 14, y, angulo, dano, 0.7);
        else if (tiro === 'leque') for (const lado of [-1, 0, 1]) this.disparar(j, x + lado * 7, y, angulo + lado * 0.02, dano / 3, 1, 'gota-quindim');
        // torpedo: 4 no alvo e mais 2 em quem estiver em volta (o alvo leva os dois)
        else if (tiro === 'torpedo') this.disparar(j, x, y, angulo, (dano * 2) / 3, 1, 'torpedo-tiro', { area: dano / 3, raio: 60, velocidade: 300 });
        // a barra nasce com a parte de baixo no bico, para não parecer que sai de baixo do avião
        else if (tiro === 'laser') this.disparar(j, x + Math.sin(angulo) * 26, y - Math.cos(angulo) * 26, angulo, dano, 1, 'laser-tiro', { velocidade: 760, atravessa: true });
        else if (tiro === 'estilingue') this.disparar(j, x, y, angulo + (j.salva % 2 ? 0.03 : -0.03), dano, 1, 'pedra-tiro', { velocidade: 430 });
        else if (tiro === 'bobina') {
          const alvo = this.alvoPerto(j.x, j.y, this.altura + LARGURA);
          if (alvo) {
            alvo.ferir(dano);
            this.carregar(j, dano);
          }
        } else if (tiro === 'recheio') {
          // no capítulo 3 a bolinha leva o recheio da área; fora dele, vai simples
          // na tempestade o recheio troca a cada onda, entre os das quatro áreas anteriores
          const area = areaDe(this.fase.ilha);
          const recheio = this.capitulo !== 3 ? 0 : area === 4 ? (this.onda % 4) + 1 : area + 1;
          this.disparar(j, x, y, angulo, dano, 1, `recheio-${recheio}`, { velocidade: 480, recheio });
        } else this.disparar(j, x, y, angulo, dano);
      }
      som.tiro();
      // a sobra do quadro anterior entra na conta, senão quem atira rápido perderia dano
      j.esperaTiro = Math.max(j.esperaTiro, -0.05) + pausa;
    }
    this.recolherInimigos();
  }

  /** Um raio da rajada: vai até o inimigo mais perto, em qualquer ponto da tela; sem ninguém, estala para a frente. */
  private raioDaBobina(j: Jogador) {
    const g = this.desenhoFeixe;
    const solto = this.altura / 2 - 40; // tamanho do raio quando não há ninguém
    const alvo = this.alvoPerto(j.x, j.y, this.altura + LARGURA);
    // o desenho do zigue-zague muda 16 vezes por segundo
    const quadro = Math.floor(this.time.now / 60);
    const ruido = (i: number) => Math.abs(Math.sin(quadro * 12.9898 + i * 78.233) * 43758.5453) % 1;
    for (const [desloca, angulo, fracao] of ESPACADOS[j.nivelDe('selo')]) {
      // todos saem do mesmo ponto, no bico
      const x = j.x;
      const y = j.y - 40 * j.escala;
      const fx = alvo ? alvo.x + desloca * 0.4 : x + desloca + Math.sin(angulo) * solto;
      const fy = alvo ? alvo.y : y - Math.cos(angulo) * solto;
      const comprimento = Math.hypot(fx - x, fy - y) || 1;
      const [nx, ny] = [-(fy - y) / comprimento, (fx - x) / comprimento];
      const passos = Math.max(4, Math.round(comprimento / 24));
      const pontos = Array.from({ length: passos + 1 }, (_, i) => {
        const lado = i && i < passos ? (i % 2 ? 1 : -1) * (3 + 9 * ruido(i + desloca)) : 0;
        return new Phaser.Math.Vector2(x + ((fx - x) * i) / passos + nx * lado, y + ((fy - y) * i) / passos + ny * lado);
      });
      const k = 0.6 + 0.4 * fracao;
      for (const [largura, cor, alfa] of [[16, 0x6fc8ff, 0.28], [9, 0x2b1d17, 0.85], [5, 0x9fd8ff, 1], [2, 0xffffff, 1]])
        g.lineStyle(largura * k, cor, alfa).strokePoints(pontos);
      // um galhinho que escapa do meio
      const meio = pontos[1 + Math.floor(ruido(3) * (passos - 2))];
      const galho = ruido(5) < 0.5 ? -1 : 1;
      g.lineStyle(2 * k, 0xd8f0ff, 0.9).lineBetween(meio.x, meio.y, meio.x + nx * 18 * galho, meio.y + ny * 18 * galho - 8);
      // as faíscas na ponta
      for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI / 2) + ruido(i + 11) * 1.4;
        g.lineStyle(2.5, 0xfff6e0, 1).lineBetween(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, fx + Math.cos(a) * (10 + 6 * ruido(i + 17)), fy + Math.sin(a) * (10 + 6 * ruido(i + 17)));
      }
    }
    // a bolinha de energia no bico
    const r = 8 + ruido(23) * 3;
    const bico = j.y - 40 * j.escala;
    g.fillStyle(0x2b1d17, 1).fillCircle(j.x, bico, r + 2.5);
    g.fillStyle(0x9fd8ff, 1).fillCircle(j.x, bico, r);
    g.fillStyle(0xffffff, 1).fillCircle(j.x, bico, r * 0.45);
  }
}
