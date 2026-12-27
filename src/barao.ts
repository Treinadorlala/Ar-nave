/** Barão Ventoinha, o chefão da Ilha do Moinho: sacos que estouram, ventania e pás de grãos. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, type Perfil } from './config';
import { Chefe } from './chefe';
import type { MundoDoChefe } from './inimigos';
import { som } from './som';

type Saco = { img: Phaser.GameObjects.Image; de: Phaser.Math.Vector2; para: Phaser.Math.Vector2; t: number };

/** quanto o saco fica no ar até estourar; a mira aparece o tempo todo */
const VOO = 1.1;
const DURA_VENTO = 3.2;

export class Barao extends Chefe {
  readonly nome = 'Barão Ventoinha';
  readonly etapas = ['Moagem', 'Ventania', 'Moinho doido'] as const;
  protected readonly corpo: [number, number] = [62, 80];
  private readonly pas: Phaser.GameObjects.Image;
  private readonly folhas: Phaser.GameObjects.Image[];
  private sacos: Saco[] = [];
  private aviso: 'sacos' | 'vento' | 'pas' | null = null;
  private tempoAviso = 0;
  private vento = 0;
  private sentido = 1;
  private rajada = 0;
  private giroDasPas = 0;
  private girando = 0;
  private proximoGrao = 0;
  private esperaReforco = 3;

  constructor(private readonly cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'barao', Math.round(perfil.vidaChefe * 1.15));
    this.pas = cena.add.image(LARGURA / 2, -130, 'pas').setScale(2.1 / RESOLUCAO).setDepth(0.9);
    this.folhas = Array.from({ length: 16 }, () => cena.add.image(0, 0, 'folha').setScale(1 / RESOLUCAO).setDepth(3).setVisible(false));
  }

  protected interromper() {
    this.aviso = null;
    this.vento = 0;
    this.girando = 0;
    for (const s of this.sacos) s.img.destroy();
    this.sacos = [];
    for (const f of this.folhas) f.setVisible(false);
  }

  perigo(x: number, y: number) {
    return this.sacos.some((s) => Phaser.Math.Distance.Between(x, y, s.img.x, s.img.y) < 22);
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    const img = this.img;
    img.x = LARGURA / 2 + Math.sin(this.idade * 0.55) * 58;
    const bravo = this.aviso !== null || this.vento > 0 || this.girando > 0;
    img.setTexture(bravo ? 'barao-bravo' : 'barao');
    const pulso = this.aviso ? 1.1 : 1 + Math.sin(this.idade * 3) * 0.03;
    img.setScale(pulso / RESOLUCAO, (2 - pulso) / RESOLUCAO);
    this.giroDasPas += dt * (this.girando > 0 ? 5 : bravo ? 3 : 1);
    this.pas.setPosition(img.x, img.y - 30).setRotation(this.giroDasPas);
    this.exclamacao.setVisible(this.aviso !== null).setPosition(img.x, img.y + 125);
    this.desenho.clear();
    this.moverSacos(dt, mundo);
    if (img.y < 180) return;

    if (this.etapa > 0) {
      this.esperaReforco -= dt;
      if (this.esperaReforco <= 0) {
        mundo.chamar('abelha', this.perfil.nuvensReforco + 1);
        this.esperaReforco = this.perfil.reforco;
      }
    }

    if (this.vento > 0) return this.ventania(dt, mundo);
    if (this.girando > 0) return this.moer(dt, mundo);

    if (this.aviso) {
      if (this.aviso === 'vento') this.desenharSeta(mundo.altura);
      this.tempoAviso -= dt;
      if (this.tempoAviso <= 0) this.atacar(mundo);
      return;
    }

    this.espera -= dt;
    if (this.espera > 0) return;
    const roda = this.ciclo++;
    this.aviso = this.etapa === 0 ? 'sacos' : this.etapa === 1 ? (roda % 2 ? 'sacos' : 'vento') : (['pas', 'sacos', 'vento'] as const)[roda % 3];
    this.tempoAviso = this.antecedencia + (this.aviso === 'vento' ? 0.35 : 0);
    if (this.aviso === 'vento') this.sentido = mundo.alvos()[0].x > LARGURA / 2 ? 1 : -1; // empurra para a parede mais perto
    som.aviso();
  }

  private atacar(mundo: MundoDoChefe) {
    const ritmo = this.perfil.ritmoChefe;
    if (this.aviso === 'sacos') {
      const alvos = mundo.alvos();
      const n = this.perfil.colunas;
      for (let i = 0; i < n; i++) {
        const alvo = alvos[i % alvos.length];
        const desvio = i < alvos.length ? 0 : (i % 2 ? 1 : -1) * 120;
        this.sacos.push({
          img: this.cena.add.image(this.img.x, this.img.y, 'saco').setScale(1 / RESOLUCAO).setDepth(3),
          de: new Phaser.Math.Vector2(this.img.x, this.img.y),
          para: new Phaser.Math.Vector2(Phaser.Math.Clamp(alvo.x + desvio, 40, LARGURA - 40), Math.min(alvo.y - 40, mundo.altura - 180)),
          t: -i * 0.22,
        });
      }
      this.espera = 2.2 * ritmo + 0.4;
    } else if (this.aviso === 'vento') {
      this.vento = DURA_VENTO;
      this.rajada = 0.4;
      for (const f of this.folhas) f.setVisible(true).setPosition(Math.random() * LARGURA, Math.random() * mundo.altura);
      this.espera = 1.2 * ritmo;
    } else {
      this.girando = 3.2;
      this.proximoGrao = 0;
      this.espera = 1.5 * ritmo;
    }
    this.aviso = null;
  }

  private desenharSeta(altura: number) {
    const d = this.desenho;
    const s = this.sentido;
    const pisca = Math.floor(this.idade * 6) % 2 ? 0.9 : 0.45;
    for (const f of [0.45, 0.62, 0.79]) {
      for (const x of [130, 200, 270]) {
        const y = altura * f;
        d.lineStyle(10, 0x2b1d17, pisca).strokePoints([new Phaser.Math.Vector2(x - s * 14, y - 16), new Phaser.Math.Vector2(x + s * 10, y), new Phaser.Math.Vector2(x - s * 14, y + 16)]);
        d.lineStyle(5, 0xfff6e0, pisca).strokePoints([new Phaser.Math.Vector2(x - s * 14, y - 16), new Phaser.Math.Vector2(x + s * 10, y), new Phaser.Math.Vector2(x - s * 14, y + 16)]);
      }
    }
  }

  private ventania(dt: number, mundo: MundoDoChefe) {
    this.vento -= dt;
    mundo.ventar(this.sentido * 105 * this.perfil.fatorTiro, dt);
    for (const f of this.folhas) {
      f.x += this.sentido * 520 * dt;
      f.y += 40 * dt;
      f.rotation += 9 * dt;
      if (f.x < -20 || f.x > LARGURA + 20) f.setPosition(this.sentido > 0 ? -20 : LARGURA + 20, Math.random() * mundo.altura);
    }
    this.rajada -= dt;
    if (this.rajada <= 0) {
      this.rajada = 0.95 * this.perfil.ritmoChefe + 0.2;
      const alvo = mundo.alvo(this.img.x, this.img.y);
      const mira = Math.atan2(alvo.y - this.img.y, alvo.x - this.img.x);
      for (let i = -1; i <= 1; i++) mundo.atirar(this.img.x, this.img.y + 20, mira + i * 0.3, 'grao', 170);
    }
    if (this.vento <= 0) for (const f of this.folhas) f.setVisible(false);
  }

  private moer(dt: number, mundo: MundoDoChefe) {
    this.girando -= dt;
    this.proximoGrao -= dt;
    if (this.proximoGrao > 0) return;
    this.proximoGrao = 0.24;
    const bracos = this.perfil.bracos + 1;
    for (let i = 0; i < bracos; i++)
      mundo.atirar(this.img.x, this.img.y - 30, this.giroDasPas * 0.45 + (i * Math.PI * 2) / bracos, 'grao', 140);
  }

  private moverSacos(dt: number, mundo: MundoDoChefe) {
    this.sacos = this.sacos.filter((s) => {
      s.t += dt;
      const f = Phaser.Math.Clamp(s.t / VOO, 0, 1);
      s.img.setVisible(s.t > 0).setRotation(f * 7);
      s.img.setPosition(s.de.x + (s.para.x - s.de.x) * f, s.de.y + (s.para.y - s.de.y) * f - Math.sin(f * Math.PI) * 70);
      if (s.t < 0) return true;
      this.desenho.lineStyle(3, 0xe8447a).strokeCircle(s.para.x, s.para.y, 30 - f * 12).strokeCircle(s.para.x, s.para.y, 5);
      if (f < 1) return true;
      const quantos = this.perfil.tirosLeque + 1;
      const giro = Math.random() * 6.3;
      for (let i = 0; i < quantos; i++) mundo.atirar(s.para.x, s.para.y, giro + (i * Math.PI * 2) / quantos, 'grao', 135);
      som.explosao();
      s.img.destroy();
      return false;
    });
  }

  destruir() {
    this.interromper();
    this.pas.destroy();
    for (const f of this.folhas) f.destroy();
    super.destruir();
  }
}
