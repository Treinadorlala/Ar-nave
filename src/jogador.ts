/** Um avião na partida: controles, vidas, reforços e especial. Há um ou dois por partida. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO } from './config';
import type { Id, Poderes } from './habilidades';

export const AVIOES = [
  { nome: 'Pipoca', textura: 'pipoca', coracao: 'coracao', cor: 0xb8432f },
  { nome: 'Paçoca', textura: 'pipoca2', coracao: 'coracao-2', cor: 0x2f7f79 },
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
  esperaFumaca = 0;
  vx = 0;
  xAnterior: number;
  /** em dupla: cartas que ainda faltam para quem caiu voltar */
  faltaParaVoltar = 0;
  readonly coracoes: Phaser.GameObjects.Image[] = [];

  constructor(private readonly cena: Phaser.Scene, readonly indice: number, x: number, y: number, vidas: number, readonly teclas: Teclas) {
    const { textura } = AVIOES[indice];
    this.vidas = this.maxVidas = vidas;
    this.aviao = cena.add.image(x, y, textura).setScale(1 / RESOLUCAO).setDepth(2);
    this.helice = cena.add.image(x, y, 'helice').setScale(1 / RESOLUCAO).setDepth(3);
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
    return this.vidas > 0;
  }

  get textura() {
    return AVIOES[this.indice].textura;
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

  desenharCoracoes(x: number, y: number) {
    while (this.coracoes.length < this.maxVidas)
      this.coracoes.push(this.cena.add.image(x + this.coracoes.length * 27, y, 'coracao').setScale(0.8 / RESOLUCAO).setDepth(5));
    this.coracoes.forEach((c, i) => c.setTexture(i < this.vidas ? AVIOES[this.indice].coracao : 'coracao-vazio'));
  }

  mostrar(visivel: boolean) {
    this.aviao.setVisible(visivel);
    this.helice.setVisible(visivel);
    if (!visivel) this.clarao.setVisible(false);
    this.pombo.setVisible(visivel && this.nivelDe('pombo') > 0);
  }

  /** Mantém o avião dentro da tela. */
  limitar(altura: number) {
    this.destino.x = Phaser.Math.Clamp(this.destino.x, 34, LARGURA - 34);
    this.destino.y = Phaser.Math.Clamp(this.destino.y, 90, altura - 44);
  }
}
