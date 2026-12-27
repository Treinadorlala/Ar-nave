/** Dona Gaveta, a caixa postal que manda na última ilha: leque de cartas, carimbadas e a greve. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CHEFE, type Perfil } from './config';
import { Chefe } from './chefe';
import type { MundoDoChefe } from './inimigos';
import { som } from './som';

type Carimbada = { img: Phaser.GameObjects.Image; x: number; y: number; t: number };

/** raio da marca no chão onde o carimbo bate */
const MARCA = 42;
const DURA_CHUVA = 3.6;
/** largura do corredor livre na chuva de cartas */
const VAO = 124;

export class Gaveta extends Chefe {
  readonly nome = 'Dona Gaveta';
  readonly etapas = ['Expediente', 'Carimbada', 'Greve geral'] as const;
  protected readonly corpo: [number, number] = [70, 76];
  private carimbadas: Carimbada[] = [];
  private aviso: 'leque' | 'carimbos' | 'chuva' | null = null;
  private tempoAviso = 0;
  private chuva = 0;
  private fileira = 0;
  private vao = LARGURA / 2;
  private rumo = 1;
  private leques = 0;
  private proximoLeque = 0;
  private esperaReforco = 3;

  constructor(private readonly cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'gaveta', Math.round(perfil.vidaChefe * 1.3));
  }

  protected interromper() {
    this.aviso = null;
    this.chuva = 0;
    this.leques = 0;
    for (const c of this.carimbadas) c.img.destroy();
    this.carimbadas = [];
  }

  perigo(x: number, y: number) {
    return this.carimbadas.some((c) => c.t >= 0 && c.t < 0.3 && Phaser.Math.Distance.Between(x, y, c.x, c.y) < MARCA);
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    const img = this.img;
    img.x = LARGURA / 2 + Math.sin(this.idade * 0.65) * 64;
    const bravo = this.aviso !== null || this.chuva > 0 || this.leques > 0;
    img.setTexture(bravo ? 'gaveta-brava' : 'gaveta');
    const pulso = this.aviso ? 1.12 : 1 + Math.sin(this.idade * 3.4) * 0.04;
    img.setScale(pulso / RESOLUCAO, (2 - pulso) / RESOLUCAO);
    img.setRotation(Math.sin(this.idade * 1.7) * 0.05);
    this.exclamacao.setVisible(this.aviso !== null).setPosition(img.x, img.y + 125);
    this.desenho.clear();
    this.moverCarimbadas(dt);
    if (img.y < 180) return;

    if (this.etapa > 0) {
      this.esperaReforco -= dt;
      if (this.esperaReforco <= 0) {
        mundo.chamar('selo', this.perfil.nuvensReforco);
        this.esperaReforco = this.perfil.reforco;
      }
    }

    if (this.chuva > 0) return this.chover(dt, mundo);
    if (this.leques > 0) return this.soltarLeques(dt, mundo);

    if (this.aviso) {
      if (this.aviso === 'chuva') this.desenharVao(mundo.altura);
      this.tempoAviso -= dt;
      if (this.tempoAviso <= 0) this.atacar(mundo);
      return;
    }

    this.espera -= dt;
    if (this.espera > 0) return;
    const roda = this.ciclo++;
    this.aviso = this.etapa === 0 ? 'leque' : this.etapa === 1 ? (roda % 2 ? 'leque' : 'carimbos') : (['chuva', 'carimbos', 'leque'] as const)[roda % 3];
    this.tempoAviso = this.antecedencia + (this.aviso === 'chuva' ? 0.5 : 0);
    if (this.aviso === 'chuva') {
      // o corredor nasce perto de um avião e anda para o lado com mais espaço
      this.vao = Phaser.Math.Clamp(mundo.alvos()[0].x, VAO / 2, LARGURA - VAO / 2);
      this.rumo = this.vao < LARGURA / 2 ? 1 : -1;
    }
    som.aviso();
  }

  private atacar(mundo: MundoDoChefe) {
    const ritmo = this.perfil.ritmoChefe;
    if (this.aviso === 'leque') {
      this.leques = this.etapa === 0 ? 2 : 3;
      this.proximoLeque = 0;
      this.espera = CHEFE.intervaloLeque * ritmo;
    } else if (this.aviso === 'carimbos') {
      const alvos = mundo.alvos();
      const n = this.perfil.colunas + 1;
      for (let i = 0; i < n; i++) {
        const alvo = alvos[i % alvos.length];
        const desvio = i < alvos.length ? 0 : (i % 2 ? 1 : -1) * (80 + i * 22);
        this.carimbadas.push({
          img: this.cena.add.image(0, -60, 'carimbao').setScale(1.3 / RESOLUCAO).setDepth(3),
          x: Phaser.Math.Clamp(alvo.x + desvio, MARCA, LARGURA - MARCA),
          y: Phaser.Math.Clamp(alvo.y - (i % 3) * 40, 260, mundo.altura - 50),
          // o primeiro bate depois do aviso do modo; os outros, em sequência
          t: -(this.antecedencia + 0.2 + i * 0.25),
        });
      }
      this.espera = 2 * ritmo + 0.6;
    } else {
      this.chuva = DURA_CHUVA;
      this.fileira = 0;
      this.espera = 1.6 * ritmo;
    }
    this.aviso = null;
  }

  private soltarLeques(dt: number, mundo: MundoDoChefe) {
    this.proximoLeque -= dt;
    if (this.proximoLeque > 0) return;
    this.proximoLeque = 0.55;
    this.leques--;
    const { x, y } = this.img;
    const alvo = mundo.alvo(x, y);
    const mira = Math.atan2(alvo.y - y, alvo.x - x) + (this.leques % 2 ? 0.13 : 0);
    const n = this.perfil.tirosLeque;
    for (let i = 0; i < n; i++) mundo.atirar(x, y + 24, mira + (i - (n - 1) / 2) * 0.27, 'envelope', 165);
  }

  private desenharVao(altura: number) {
    const pisca = Math.floor(this.idade * 6) % 2 ? 0.28 : 0.14;
    const de = this.vao - VAO / 2;
    const ate = this.vao + VAO / 2;
    this.desenho.fillStyle(0xe8447a, pisca).fillRect(0, 0, de, altura).fillRect(ate, 0, LARGURA - ate, altura);
    this.desenho.lineStyle(3, 0xfff6e0, 0.9).lineBetween(de, 0, de, altura).lineBetween(ate, 0, ate, altura);
  }

  private chover(dt: number, mundo: MundoDoChefe) {
    this.chuva -= dt;
    this.vao += this.rumo * 34 * dt;
    if (this.vao < VAO / 2 || this.vao > LARGURA - VAO / 2) this.rumo *= -1;
    this.fileira -= dt;
    if (this.fileira > 0) return;
    this.fileira = 0.62;
    for (let x = 18; x < LARGURA; x += 40)
      if (Math.abs(x - this.vao) > VAO / 2) mundo.atirar(x, -10, Math.PI / 2, 'envelope', 190);
  }

  private moverCarimbadas(dt: number) {
    this.carimbadas = this.carimbadas.filter((c) => {
      const antes = c.t;
      c.t += dt;
      if (c.t < 0) {
        const falta = Math.min(1, -c.t);
        this.desenho.fillStyle(0xe8447a, 0.22).fillCircle(c.x, c.y, MARCA);
        this.desenho.lineStyle(3, 0xe8447a).strokeCircle(c.x, c.y, MARCA).strokeCircle(c.x, c.y, MARCA * (1 - falta) + 3);
      }
      if (antes < 0 && c.t >= 0) som.explosao();
      // cai no último quarto de segundo e fica um instante parado
      const queda = Phaser.Math.Clamp(1 + c.t / 0.25, 0, 1);
      c.img.setVisible(c.t > -0.25).setPosition(c.x, -60 + (c.y - 14 + 60) * queda * queda);
      if (c.t < 0.45) return true;
      c.img.destroy();
      return false;
    });
  }

  destruir() {
    this.interromper();
    super.destruir();
  }
}
