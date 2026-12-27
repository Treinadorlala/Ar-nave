import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CHEFE, CORES, type Perfil } from './config';
import type { MundoDoChefe } from './inimigos';
import { som } from './som';

/** O que os chefões têm em comum: vida em três etapas e a exclamação de aviso. */
export abstract class Chefe {
  abstract readonly nome: string;
  abstract readonly etapas: readonly [string, string, string];
  readonly img: Phaser.GameObjects.Image;
  vida: number;
  readonly vidaTotal: number;
  etapa = 0;
  protected idade = 0;
  protected espera = 2.5;
  protected ciclo = 0;
  private piscar = 0;
  protected readonly desenho: Phaser.GameObjects.Graphics;
  protected readonly exclamacao: Phaser.GameObjects.Text;
  protected readonly antecedencia: number;

  constructor(cena: Phaser.Scene, protected readonly perfil: Perfil, textura: string, vida: number) {
    this.vida = this.vidaTotal = vida;
    this.antecedencia = perfil.aviso;
    this.img = cena.add.image(LARGURA / 2, -130, textura).setScale(1 / RESOLUCAO).setDepth(1);
    this.desenho = cena.add.graphics().setDepth(0.5);
    this.exclamacao = cena.add
      .text(0, 0, '!', { fontFamily: 'Rye', fontSize: '42px', color: CORES.perigo, stroke: CORES.tinta, strokeThickness: 5 })
      .setResolution(RESOLUCAO)
      .setOrigin(0.5)
      .setDepth(4)
      .setVisible(false);
  }

  /** Só leva tiro depois de entrar na tela. */
  get presente() {
    return this.img.y > 100;
  }

  /** Área do corpo usada nas colisões. */
  atinge(x: number, y: number, folga = 0) {
    const dx = (x - this.img.x) / (this.corpo[0] + folga);
    const dy = (y - this.img.y) / (this.corpo[1] + folga);
    return dx * dx + dy * dy < 1;
  }

  protected abstract readonly corpo: [number, number];

  /** Devolve true quando o golpe fez o chefão mudar de etapa. */
  ferir(dano: number) {
    this.vida = Math.max(0, this.vida - dano);
    this.piscar = 0.08;
    const nova = this.vida > (this.vidaTotal * 2) / 3 ? 0 : this.vida > this.vidaTotal / 3 ? 1 : 2;
    if (nova <= this.etapa || this.vida === 0) return false;
    this.etapa = nova;
    this.espera = 2;
    this.ciclo = 0;
    this.interromper();
    return true;
  }

  /** Cancela os ataques em andamento na virada de etapa. */
  protected abstract interromper(): void;

  /** Perigos além do corpo (raios, sacos). */
  abstract perigo(x: number, y: number): boolean;

  atualizar(dt: number, mundo: MundoDoChefe) {
    this.idade += dt;
    this.piscar -= dt;
    this.img.setAlpha(this.piscar > 0 ? 0.85 : 1);
    this.img.y += Math.min(120 * dt, Math.max(0, 180 - this.img.y));
    this.agir(dt, mundo);
  }

  protected abstract agir(dt: number, mundo: MundoDoChefe): void;

  destruir() {
    this.img.destroy();
    this.desenho.destroy();
    this.exclamacao.destroy();
  }
}

type Raio = { x: number; tempo: number };

/** Maestro Trovoada. Todo ataque é avisado antes (this.antecedencia). */
export class Maestro extends Chefe {
  readonly nome = 'Maestro Trovoada';
  readonly etapas = ['Ensaio', 'Temporal', 'Gran finale'] as const;
  protected readonly corpo: [number, number] = [86, 58];
  private esperaReforco = 2;
  private aviso: 'leque' | 'raios' | 'espiral' | null = null;
  private tempoAviso = 0;
  private espiral = 0;
  private proximaNota = 0;
  private angulo = 0;
  private vez = 0;
  private raios: Raio[] = [];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'maestro-0', perfil.vidaChefe);
  }

  protected interromper() {
    this.aviso = null;
    this.espiral = 0;
    this.raios = [];
  }

  perigo(x: number) {
    return this.raios.some((r) => r.tempo <= 0 && Math.abs(x - r.x) < CHEFE.larguraRaio / 2);
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    const img = this.img;
    img.x = LARGURA / 2 + Math.sin(this.idade * 0.8) * 70;
    const pulso = this.aviso ? 1.14 : 1 + Math.sin(this.idade * 4) * 0.05;
    img.setScale(pulso / RESOLUCAO, (2 - pulso) / RESOLUCAO);
    this.moverRaios(dt, mundo.altura);
    img.setTexture(this.aviso || this.espiral > 0 ? 'maestro-bravo' : `maestro-${Math.floor(this.idade * 3) % 2}`);
    img.setRotation(Math.sin(this.idade * 2.2) * 0.04);
    this.exclamacao.setVisible(this.aviso !== null && this.aviso !== 'raios').setPosition(img.x, img.y + 130);
    if (img.y < 180) return;

    if (this.etapa === 1) {
      this.esperaReforco -= dt;
      if (this.esperaReforco <= 0) {
        mundo.chamar('nuvenzinha', this.perfil.nuvensReforco);
        this.esperaReforco = this.perfil.reforco;
      }
    }

    if (this.espiral > 0) {
      this.espiral -= dt;
      this.proximaNota -= dt;
      if (this.proximaNota <= 0) {
        this.angulo += 0.34;
        const bracos = this.perfil.bracos;
        for (let i = 0; i < bracos; i++) mundo.nota(img.x, img.y + 10, this.angulo + (i * Math.PI * 2) / bracos);
        this.proximaNota = 0.2;
      }
      return;
    }

    if (this.aviso) {
      this.tempoAviso -= dt;
      if (this.tempoAviso <= 0) this.atacar(mundo);
      return;
    }

    this.espera -= dt;
    if (this.espera <= 0) this.avisar(mundo);
  }

  private avisar(mundo: MundoDoChefe) {
    const escolha = this.etapa === 0 ? 'leque' : this.etapa === 1 ? 'raios' : this.ciclo++ % 2 ? 'raios' : 'espiral';
    this.aviso = escolha;
    this.tempoAviso = this.antecedencia;
    som.aviso();
    if (escolha !== 'raios') return;
    // uma coluna em cima de cada avião e as outras espalhadas: sempre sobra por onde fugir
    const alvos = mundo.alvos();
    const n = this.perfil.colunas;
    this.raios = Array.from({ length: n }, (_, i) => {
      const x = i < alvos.length ? alvos[i].x : (alvos[0].x + (i * LARGURA) / n) % LARGURA;
      return { x: Phaser.Math.Clamp(x, 28, LARGURA - 28), tempo: this.antecedencia };
    });
  }

  private atacar(mundo: MundoDoChefe) {
    const { x, y } = this.img;
    if (this.aviso === 'leque') {
      const alvos = mundo.alvos();
      const alvo = alvos[this.vez++ % alvos.length]; // em dupla, um de cada vez
      const mira = Math.atan2(alvo.y - y, alvo.x - x);
      const n = this.perfil.tirosLeque;
      for (let i = 0; i < n; i++) mundo.nota(x, y + 20, mira + (i - (n - 1) / 2) * 0.26);
      this.espera = (CHEFE.intervaloLeque - this.antecedencia) * this.perfil.ritmoChefe;
    } else if (this.aviso === 'raios') {
      this.espera = 1.6 * this.perfil.ritmoChefe;
    } else {
      this.espiral = 3;
      this.proximaNota = 0;
      this.espera = 1.5 * this.perfil.ritmoChefe;
    }
    this.aviso = null;
  }

  private moverRaios(dt: number, altura: number) {
    const d = this.desenho.clear();
    const meia = CHEFE.larguraRaio / 2;
    this.raios = this.raios.filter((r) => {
      const antes = r.tempo;
      r.tempo -= dt;
      if (antes > 0 && r.tempo <= 0) som.raio();
      return r.tempo > -CHEFE.duracaoRaio;
    });
    for (const r of this.raios) {
      if (r.tempo > 0) {
        d.fillStyle(0xe8447a, 0.2).fillRect(r.x - meia, 0, CHEFE.larguraRaio, altura);
        d.lineStyle(3, 0xe8447a).strokeRect(r.x - meia, altura - 16, CHEFE.larguraRaio, 14);
        continue;
      }
      const meio = [0, 0.2, 0.4, 0.6, 0.8, 1].map((f, i) => new Phaser.Math.Vector2(r.x + (i % 2 ? 14 : -14), f * altura));
      d.fillStyle(0xfff3b0, 0.45).fillRect(r.x - meia, 0, CHEFE.larguraRaio, altura);
      d.lineStyle(16, 0x2b1d17).strokePoints(meio);
      d.lineStyle(9, 0xffd85c).strokePoints(meio);
    }
  }
}
