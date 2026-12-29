/** Um avião na partida: controles, vidas, reforços e especial. Há de um a três por partida. */
import type { Inimigo } from './inimigos';
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO } from './config';
import type { Id, Poderes } from './habilidades';
import type { Equipe, Poder } from './equipe';
import { texturaDaRoupa } from './roupas';

/**
 * A frota. `tiro` muda o jeito de atirar, mas o dano por segundo é o mesmo em todos.
 * `fase`: o que precisa vencer para o avião aparecer. `ela`: o nome pede artigo feminino.
 */
export const AVIOES = [
  { nome: 'Pipoca', ela: false, fase: '', textura: 'pipoca', coracao: 'coracao', cor: 0xb8432f, especial: 'carimbaco', tiro: 'simples', arma: 'Tiro direto, um atrás do outro.' },
  { nome: 'Paçoca', ela: true, fase: '', textura: 'pipoca2', coracao: 'coracao-2', cor: 0x2f7f79, especial: 'guarda', tiro: 'duplo', arma: 'Tiro duplo, lado a lado.' },
  { nome: 'Jujuba', ela: true, fase: '', textura: 'pipoca3', coracao: 'coracao-3', cor: 0x7a4fa0, especial: 'curativo', tiro: 'rajada', arma: 'Rajadas de três tiros.' },
  { nome: 'Cocada', ela: true, fase: '2-2', textura: 'pipoca4', coracao: 'coracao-4', cor: 0xc98a5a, especial: 'trovao', tiro: 'foguete', arma: 'Foguetão: menos tiros, cada um vale três.' },
  { nome: 'Brigadeiro', ela: false, fase: '3-2', textura: 'pipoca5', coracao: 'coracao-5', cor: 0x7a4a30, especial: 'rajada', tiro: 'metralha', arma: 'Chuva de tirinhos, muito rápida.' },
  { nome: 'Quindim', ela: false, fase: '4-3', textura: 'pipoca6', coracao: 'coracao-6', cor: 0xe8a21f, especial: 'quindao', tiro: 'leque', arma: 'Leque: três gotas de calda, um pouco abertas.' },
  { nome: 'Pamonha', ela: true, fase: 'c2-2-5', textura: 'pipoca7', coracao: 'coracao-7', cor: 0x7a9a2f, especial: 'eletrica', tiro: 'laser', arma: 'Rajadas de laser que atravessam os inimigos.' },
  { nome: 'Rapadura', ela: true, fase: 'c2-3-5', textura: 'pipoca8', coracao: 'coracao-8', cor: 0x8a4a22, especial: 'torpedo', tiro: 'torpedo', arma: 'Torpedo lento que explode e pega o grupo.' },
  { nome: 'Cajuzinho', ela: false, fase: 'c2-4-5', textura: 'pipoca9', coracao: 'coracao-9', cor: 0xe2702f, especial: 'buraconegro', tiro: 'bobina', arma: 'Rajadas de raio que procuram o inimigo, até meia tela.' },
  { nome: 'Canjica', ela: true, fase: 'c2-5-5', textura: 'pipoca10', coracao: 'coracao-10', cor: 0xc9a85a, especial: 'meteoros', tiro: 'estilingue', arma: 'Pedras pesadas, soltas um pouco para cada lado.' },
  { nome: 'Tapioca', ela: true, fase: 'c3-2-4', textura: 'pipoca11', coracao: 'coracao-11', cor: 0xd8688a, especial: 'onda', tiro: 'recheio', arma: 'Bolinhas certeiras; na Costa, levam o recheio de cada área.' },
] as const;

type Tecla = Phaser.Input.Keyboard.Key;
export type Teclas = { cima: Tecla[]; baixo: Tecla[]; esquerda: Tecla[]; direita: Tecla[] };

export class Jogador {
  readonly aviao: Phaser.GameObjects.Image;
  readonly helice: Phaser.GameObjects.Image;
  readonly pombo: Phaser.GameObjects.Image;
  readonly clarao: Phaser.GameObjects.Image;
  readonly destino = new Phaser.Math.Vector2();
  /** dedo (ou mouse) que está levando este avião */
  dedo: number | null = null;
  vidas: number;
  maxVidas: number;
  poderes: Poderes = {};
  carga = 0;
  /** reforços do céu repetidos no nível máximo: cada um acelera o especial */
  sobras = 0;
  /** níveis de reforço com que começou a fase (piloto e poderes ligados) */
  forcaInicial = 0;
  invencivel = 0;
  /** proteção curta, sem piscar: depois de escolher uma carta ou quando o escudo segura um golpe */
  graca = 0;
  escudoPronto = false;
  esperaEscudo = 0;
  esperaTiro = 0;
  esperaDobradura = 1;
  esperaPombo = 0;
  esperaRaio = 2;
  esperaFoguete = 1;
  esperaLaser = 2;
  esperaChuva = 3;
  esperaBumerangue = 1;
  esperaBomba = 3;
  esperaGeada = 6;
  esperaFumaca = 0;
  vx = 0;
  xAnterior: number;
  /** o amigo perdeu a ligação: o avião sai do céu até ele voltar */
  ausente = false;
  /** quando ficou sem vida: quem caiu primeiro revive primeiro */
  caiuEm = 0;
  /** em grupo: tirou o dedo (não atira), está no escudo e quantas vezes já usou */
  solto = false;
  guarda = false;
  saidas = 0;
  /** proteção do especial Guarda-chuva */
  bolha = 0;
  /** tempo que ainda resta do especial Rajada */
  rajada = 0;
  equipe: Equipe = { pilotos: AVIOES.map(() => 'nenhum'), itens: AVIOES.map(() => 'nenhum'), especiais: AVIOES.map((a) => a.especial), poderes: [], novos: [], roupas: AVIOES.map(() => 0) };
  /** quanto falta para o equipamento que protege (para-choque, galochas) voltar */
  esperaItem = 0;
  /** Seu Jabuti: dos golpes do cenário, um passa e o outro não */
  meioGolpe = false;
  /** tiros já dados, para o ritmo das rajadas */
  salva = 0;
  /** quanto ainda falta para o raio da bobina sumir da tela */
  raioResta = 0;
  /** o avião de mentira do Espelho mágico e o tempo até o próximo tiro dele */
  reflexo: Phaser.GameObjects.Image | null = null;
  esperaReflexo = 0;
  esperaDragao = 2;
  esperaCanhao = 1.5;
  esperaCometa = 2.5;
  /** lâminas que giram em volta (reforço Hélices em órbita) */
  orbitas: Phaser.GameObjects.Image[] = [];
  /** Segunda olhada: já trocou as cartas nesta fase */
  olhou = false;
  /** Última carta e Paraquedas reserva: já usados nesta fase */
  usouUltima = false;
  usouReserva = false;
  /** esperas dos reforços do capítulo 2 */
  esperaBolha = 2;
  esperaTorpedeiro = 1.5;
  esperaRede = 3;
  esperaSoldado = 2;
  soldado: { img: Phaser.GameObjects.Image; resta: number; espera: number } | null = null;
  esperaArco = 2;
  esperaPlasma = 2.5;
  esperaBuraco = 3;
  /** tempo até a próxima pedra do estilingue */
  esperaEstilingue = 1;
  /** reforços da praia */
  esperaBola = 1.5;
  esperaSopro = 3;
  esperaPipa = 0;
  pipa: Phaser.GameObjects.Image | null = null;
  /** reforços da mata */
  esperaTrepadeira = 2;
  esperaPinhas = 3;
  folhas: { img: Phaser.GameObjects.Image; volta: number }[] = [];
  /** preso num cipó: quanto falta para voar solto de novo */
  lento = 0;
  /** escorregando no gelo: quanto falta, e a velocidade que ele carrega */
  deslize = 0;
  impulsoX = 0;
  impulsoY = 0;
  /** reforços da serra */
  esperaFogo = 2;
  esperaBrasas = 0;
  esperaFogareiro = 0;
  calor: Phaser.GameObjects.Image | null = null;
  /** reforços do deserto (o jato do cantil dura um segundo) */
  esperaCantil = 2;
  jatoResta = 0;
  jato: Phaser.GameObjects.Image | null = null;
  esperaEspinhos = 3;
  esperaFeno = 2.5;
  /** reforços da tempestade: o para-raios fincado, a calmaria e a nuvem de estimação */
  esperaPararaios = 3;
  pararaiosResta = 0;
  pararaios: Phaser.GameObjects.Image | null = null;
  esperaCalma = 4;
  calmaResta = 0;
  aro: Phaser.GameObjects.Image | null = null;
  estimacao: Phaser.GameObjects.Image | null = null;
  /** reforços de gelo do vulcão */
  esperaSopGelo = 2;
  sopGeloResta = 0;
  sopGelo: Phaser.GameObjects.Image | null = null;
  esperaCristal = 2.5;
  cristais: { img: Phaser.GameObjects.Image; alvo: Inimigo; t: number }[] = [];
  esperaBloco = 3;
  blocos: { img: Phaser.GameObjects.Image; y: number }[] = [];
  /** Segunda chance (Paçoca): ainda não usada nesta fase */
  reserva = false;
  /** Lancheira (Jujuba): cartas apanhadas desde o último coração */
  lanche = 0;
  /** lugar na sala (0 é quem criou) */
  lugar = 0;

  constructor(cena: Phaser.Scene, readonly indice: number, readonly modelo: number, x: number, y: number, vidas: number, readonly teclas: Teclas, readonly escala = 1) {
    const { textura } = AVIOES[modelo];
    this.vidas = this.maxVidas = vidas;
    this.aviao = cena.add.image(x, y, textura).setScale(escala / RESOLUCAO).setDepth(2);
    this.helice = cena.add.image(x, y, 'helice').setScale(escala / RESOLUCAO).setDepth(3);
    this.clarao = cena.add.image(x, y, 'clarao').setDepth(3).setVisible(false);
    this.pombo = cena.add.image(x + 62, y + 18, 'pombo').setScale(0.8 / RESOLUCAO).setDepth(2).setVisible(false);
    this.destino.set(x, y);
    this.xAnterior = x;
  }

  get x() {
    return this.aviao.x;
  }

  get y() {
    return this.aviao.y;
  }

  get vivo() {
    return this.vidas > 0 && !this.ausente;
  }

  /** o piloto e o equipamento deste avião */
  get piloto() {
    return this.equipe.pilotos[this.modelo];
  }

  get item() {
    return this.equipe.itens[this.modelo];
  }

  /** quanto o perigo do cenário pesa neste avião (Seu Jabuti: a metade) */
  get pesoDoCenario() {
    return this.piloto === 'jabuti' ? 0.5 : 1;
  }

  /** o especial que este piloto escolheu para este avião */
  get especial() {
    return this.equipe.especiais[this.modelo];
  }

  /** este poder está ligado? (a lista é a mesma em todos os aviões) */
  tem(poder: Poder) {
    return this.equipe.poderes.includes(poder);
  }

  get textura() {
    return texturaDaRoupa(this.modelo, this.equipe.roupas[this.modelo]);
  }

  nivelDe(id: Id) {
    return this.poderes[id] ?? 0;
  }

  teclando() {
    return Object.values(this.teclas).some((lista) => lista.some((t) => t.isDown));
  }

  eixo(mais: Tecla[], menos: Tecla[]) {
    return Number(mais.some((t) => t.isDown)) - Number(menos.some((t) => t.isDown));
  }

  mostrar(visivel: boolean) {
    this.aviao.setVisible(visivel);
    this.helice.setVisible(visivel);
    this.pipa?.setVisible(visivel);
    if (!visivel) this.calor?.setVisible(false);
    if (!visivel) this.jato?.setVisible(false);
    if (!visivel) this.pararaios?.setVisible(false);
    if (!visivel) this.aro?.setVisible(false);
    if (!visivel) this.estimacao?.setVisible(false);
    if (!visivel) this.sopGelo?.setVisible(false);
    if (!visivel) for (const f of this.folhas) f.img.setVisible(false);
    if (!visivel) this.clarao.setVisible(false);
    if (!visivel) for (const o of this.orbitas) o.setVisible(false);
    if (!visivel) this.reflexo?.setVisible(false);
    this.pombo.setVisible(visivel && this.nivelDe('pombo') > 0);
  }

  /** Mantém o avião dentro da tela. */
  limitar(altura: number) {
    this.destino.x = Phaser.Math.Clamp(this.destino.x, 34, LARGURA - 34);
    this.destino.y = Phaser.Math.Clamp(this.destino.y, 90, altura - 44);
  }
}
