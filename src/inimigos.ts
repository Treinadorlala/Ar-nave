import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, INIMIGOS, CORES, type TipoInimigo, type Perfil } from './config';
import { som } from './som';

/** O que um inimigo precisa da fase para agir. */
export type Mundo = {
  altura: number;
  alvo: { x: number; y: number };
  /** velocidade lateral do alvo, para quem mira à frente */
  alvoVx: number;
  atirar(x: number, y: number, angulo: number): void;
};

/** Aumentado pelo chefão: notas musicais e reforços. */
export type MundoDoChefe = Mundo & {
  nota(x: number, y: number, angulo: number): void;
  chamarNuvens(quantas: number): void;
};

export class Inimigo {
  readonly img: Phaser.GameObjects.Image;
  private readonly exclamacao: Phaser.GameObjects.Text;
  vida: number;
  private readonly vidaCheia: number;
  private idade = 0;
  private baseX: number;
  private paradaY = 100 + Math.random() * 170;
  private recarga: number;
  private mergulho: Phaser.Math.Vector2 | null = null;
  private piscar = 0;

  constructor(cena: Phaser.Scene, readonly tipo: TipoInimigo, private readonly perfil: Perfil, onda: number) {
    this.baseX = 70 + Math.random() * (LARGURA - 140);
    // cada onda vem um pouco mais resistente
    this.vida = this.vidaCheia = Math.round(INIMIGOS[tipo].vida * perfil.vidaInimigo * (1 + onda * 0.18));
    this.recarga = this.recargaCheia() + Math.random();
    this.img = cena.add.image(this.baseX, -50, tipo).setScale(1 / RESOLUCAO).setDepth(1);
    this.exclamacao = cena.add
      .text(0, 0, '!', { fontFamily: 'Rye', fontSize: '30px', color: CORES.perigo, stroke: CORES.tinta, strokeThickness: 4 })
      .setResolution(RESOLUCAO)
      .setOrigin(0.5)
      .setDepth(4)
      .setVisible(false);
  }

  /** Machucado, nos modos com "raiva": fica vermelho, mais rápido e atira mais. */
  private get raivoso() {
    return this.perfil.raiva && this.vida <= this.vidaCheia / 2;
  }

  private recargaCheia() {
    const base = INIMIGOS[this.tipo].recarga * this.perfil.cadencia * (this.raivoso ? 0.7 : 1);
    return Math.max(this.perfil.aviso + 0.25, base); // sempre sobra tempo para o aviso
  }

  get raio() {
    return INIMIGOS[this.tipo].raio;
  }

  ferir(dano: number) {
    this.vida -= dano;
    this.piscar = 0.08;
  }

  atualizar(dt: number, mundo: Mundo) {
    const img = this.img;
    this.idade += this.raivoso ? dt * 1.35 : dt;
    this.piscar -= dt;
    if (this.raivoso) img.setTint(0xffa090);
    img.setAlpha(this.piscar > 0 ? 0.55 : 1);

    if (this.mergulho) {
      img.x += this.mergulho.x * dt;
      img.y += this.mergulho.y * dt;
      // errou o mergulho: volta por cima
      if (img.y > mundo.altura + 60 || img.x < -60 || img.x > LARGURA + 60) {
        this.mergulho = null;
        img.y = -50;
        this.recarga = this.recargaCheia();
      }
      return;
    }

    const descida = this.tipo === 'corvo' ? 120 : 90;
    img.y += Math.min(descida * dt, Math.max(0, this.paradaY - img.y));
    const [vai, largura] = this.tipo === 'corvo' ? [3, 80] : [1.4, 40];
    // persegue a Pipoca devagar
    const passo = this.perfil.persegue * dt;
    this.baseX += Phaser.Math.Clamp(mundo.alvo.x - this.baseX, -passo, passo);
    img.x = Phaser.Math.Clamp(this.baseX + Math.sin(this.idade * vai) * largura, 30, LARGURA - 30);

    const chegou = img.y >= this.paradaY - 1;
    if (chegou) this.recarga -= dt;
    // ataque forte sempre avisa antes
    const avisando = this.tipo !== 'nuvenzinha' && chegou && this.recarga <= this.perfil.aviso;
    if (this.tipo === 'corvo') img.setTexture(Math.floor(this.idade * 7) % 2 ? 'corvo2' : 'corvo');
    if (avisando && !this.exclamacao.visible) som.aviso();
    this.exclamacao.setVisible(avisando).setPosition(img.x, img.y - 52);
    const pulso = avisando ? 1.18 : 1 + Math.sin(this.idade * 6) * 0.05;
    img.setScale(pulso / RESOLUCAO, (2 - pulso) / RESOLUCAO);

    if (this.recarga > 0) return;
    const alvoX = mundo.alvo.x + mundo.alvoVx * this.perfil.antecipa;
    const mira = Math.atan2(mundo.alvo.y - img.y, alvoX - img.x);
    if (this.tipo === 'corvo') {
      this.mergulho = new Phaser.Math.Vector2(Math.cos(mira), Math.sin(mira)).scale(this.perfil.mergulho);
      this.exclamacao.setVisible(false);
    } else {
      const quantos = this.tipo === 'guardachuva' ? this.perfil.tirosGuarda : 1;
      for (let i = 0; i < quantos; i++) mundo.atirar(img.x, img.y + 14, mira + (i - (quantos - 1) / 2) * 0.33);
    }
    this.recarga = this.recargaCheia();
  }

  destruir() {
    this.img.destroy();
    this.exclamacao.destroy();
  }
}
