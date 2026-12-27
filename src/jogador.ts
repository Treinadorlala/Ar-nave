/** Um avião na partida: controles, vidas, reforços e especial. Há de um a três por partida. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO } from './config';
import type { Id, Poderes } from './habilidades';
import type { Equipe } from './equipe';
import { texturaDaRoupa } from './roupas';

export const AVIOES = [
  { nome: 'Pipoca', textura: 'pipoca', coracao: 'coracao', cor: 0xb8432f, especial: 'carimbaco' },
  { nome: 'Paçoca', textura: 'pipoca2', coracao: 'coracao-2', cor: 0x2f7f79, especial: 'guarda' },
  { nome: 'Jujuba', textura: 'pipoca3', coracao: 'coracao-3', cor: 0x7a4fa0, especial: 'curativo' },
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
  /** em dupla: cartas que ainda faltam para quem caiu voltar */
  faltaParaVoltar = 0;
  /** em grupo: tirou o dedo (não atira), está no escudo e quantas vezes já usou */
  solto = false;
  guarda = false;
  saidas = 0;
  /** proteção do especial Guarda-chuva */
  bolha = 0;
  /** tempo que ainda resta do especial Rajada */
  rajada = 0;
  equipe: Equipe = { piloto: 'nenhum', item: 'nenhum', especiais: AVIOES.map((a) => a.especial), voo: [0, 0, 0], novos: [], roupas: [0, 0, 0] };
  /** lâminas que giram em volta (reforço Hélices em órbita) */
  orbitas: Phaser.GameObjects.Image[] = [];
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

  /** o especial que este piloto escolheu para este avião */
  get especial() {
    return this.equipe.especiais[this.modelo];
  }

  /** a habilidade número n (1 a 5) deste avião está aberta? */
  tem(n: number) {
    return this.equipe.voo[this.modelo] >= n;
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
    if (!visivel) this.clarao.setVisible(false);
    if (!visivel) for (const o of this.orbitas) o.setVisible(false);
    this.pombo.setVisible(visivel && this.nivelDe('pombo') > 0);
  }

  /** Mantém o avião dentro da tela. */
  limitar(altura: number) {
    this.destino.x = Phaser.Math.Clamp(this.destino.x, 34, LARGURA - 34);
    this.destino.y = Phaser.Math.Clamp(this.destino.y, 90, altura - 44);
  }
}
