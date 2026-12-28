import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CHEFE, CORES, type Perfil } from './config';
import type { MundoDoChefe } from './inimigos';
import { garantirQuadro } from './arte';
import { som } from './som';

/** O que os chefões têm em comum: vida dividida em etapas e a exclamação de aviso. */
export abstract class Chefe {
  abstract readonly nome: string;
  abstract readonly etapas: readonly string[];
  readonly img: Phaser.GameObjects.Image;
  vida: number;
  vidaTotal: number;
  /** escudo que cai a tiro e volta a cada etapa (chefes da Área 5 do capítulo 2) */
  escudo = 0;
  private escudoCheio = 0;
  etapa = 0;
  protected idade = 0;
  protected espera = 2.5;
  protected ciclo = 0;
  private piscar = 0;
  /** chefe de elite: aura dourada e menos vida */
  elite = false;
  private readonly aura: Phaser.GameObjects.Graphics;
  private dor = 0;
  private mola = 0;
  private chegou = false;
  private onda = 0;
  protected readonly desenho: Phaser.GameObjects.Graphics;
  protected readonly exclamacao: Phaser.GameObjects.Text;
  protected readonly antecedencia: number;

  constructor(private readonly palco: Phaser.Scene, protected readonly perfil: Perfil, textura: string, vida: number) {
    this.aura = palco.add.graphics().setDepth(0.4);
    const cena = palco;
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

  /** Os avisos passam para a frente de algo que cubra o céu (a neblina). */
  avisosEm(profundidade: number) {
    this.desenho.setDepth(profundidade);
  }

  /** Separa uma parte da vida em escudos, um por etapa: o total de tiros para vencer não muda. */
  blindar(parte = 0.05) {
    this.escudoCheio = this.escudo = Math.round(this.vida * parte);
    this.vida = this.vidaTotal = this.vida - this.escudoCheio * this.etapas.length;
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
    this.piscar = 0.08;
    if (this.escudo > 0) {
      const sobra = dano - this.escudo;
      this.escudo = Math.max(0, -sobra);
      if (this.escudo === 0) this.onda = 0.5; // o escudo estoura
      if (sobra <= 0) return false;
      dano = sobra;
    }
    this.vida = Math.max(0, this.vida - dano);
    if (dano >= 10) this.dor = Math.max(this.dor, 0.3); // golpe forte: faz careta
    // partes iguais da vida: três etapas, ou mais nos chefões das áreas novas
    const total = this.etapas.length;
    const nova = Math.min(total - 1, Math.floor((1 - this.vida / this.vidaTotal) * total));
    if (nova <= this.etapa || this.vida === 0) return false;
    this.etapa = nova;
    this.dor = 1.1;
    this.onda = 0.9;
    this.espera = 2;
    this.ciclo = 0;
    this.escudo = this.escudoCheio;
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
    this.img.setScale(1 / RESOLUCAO);
    this.agir(dt, mundo);
    this.animar(dt);
  }

  /** Vale para todos: piscar, mexer as mãos, amassar ao levar tiro, tremer na virada e a aura. */
  private animar(dt: number) {
    const img = this.img;
    this.dor -= dt;
    this.onda -= dt;
    if (!this.chegou && img.y >= 178) {
      this.chegou = true;
      this.mola = 1; // estica e amassa ao chegar
    }
    this.mola = Math.max(0, this.mola - dt * 1.3);
    const quique = Math.sin(this.mola * 16) * this.mola * 0.14 + (this.piscar > 0 ? 0.025 : 0);
    img.scaleX *= 1 + quique;
    img.scaleY *= 1 - quique;
    if (this.dor > 0) img.x += Math.sin(this.idade * 70) * 5 * Math.min(1, this.dor);

    const base = img.texture.key.split('~')[0];
    const gesto = ['', '~1', '', '~2'][Math.floor(this.idade * (this.etapa >= 2 ? 9 : 5)) % 4];
    const quadro = base + (this.dor > 0 ? '~a' : this.idade % 3.1 < 0.13 ? '~p' : gesto);
    garantirQuadro(this.palco, quadro);
    img.setTexture(quadro);

    const g = this.aura.clear();
    const { x, y } = img;
    const [w, h] = this.corpo;
    g.fillStyle(0x140d18, 0.18).fillEllipse(x + 14, y + h + 62, w * 1.7, 24);
    const cor = this.elite ? 0xffd85c : this.etapa >= 2 ? 0xc9452f : this.etapa === 1 ? 0xf08a2e : 0xfff6e0;
    const pulso = 1 + Math.sin(this.idade * (3 + this.etapa * 2)) * 0.05;
    for (const [tamanho, forca] of [[1.55, 0.08], [1.34, 0.11], [1.14, 0.15]]) g.fillStyle(cor, forca).fillEllipse(x, y, w * 2 * tamanho * pulso, h * 2 * tamanho * pulso);
    // raios girando atrás, quando fica brabo (e sempre nos de elite)
    if (this.elite || this.etapa >= 2) {
      g.fillStyle(cor, 0.22);
      for (let i = 0; i < 10; i++) {
        const a = this.idade * 0.5 + (i * Math.PI) / 5;
        g.fillTriangle(x, y, x + Math.cos(a - 0.09) * w * 2.1, y + Math.sin(a - 0.09) * w * 2.1, x + Math.cos(a + 0.09) * w * 2.1, y + Math.sin(a + 0.09) * w * 2.1);
      }
    }
    // estrelinhas em órbita: a marca do elite e, na última etapa, a tontura da raiva
    if (this.elite || this.etapa >= 2) {
      for (let i = 0; i < 5; i++) {
        const a = this.idade * 1.8 + (i * Math.PI * 2) / 5;
        const ex = x + Math.cos(a) * w * 1.45;
        const ey = y - h * 0.9 + Math.sin(a) * 18;
        g.fillStyle(0x2b1d17).fillCircle(ex, ey, 6.5).fillStyle(cor).fillCircle(ex, ey, 4.5);
      }
    }
    if (this.escudo > 0) {
      const forca = 0.35 + (0.65 * this.escudo) / this.escudoCheio;
      g.fillStyle(0x9fd8ff, 0.16 * forca).fillEllipse(x, y, w * 2.3, h * 2.3);
      g.lineStyle(5, 0x9fd8ff, 0.9 * forca).strokeEllipse(x, y, w * 2.3, h * 2.3);
      g.lineStyle(2, 0xfff6e0, forca).strokeEllipse(x, y, w * 2.3 - 10, h * 2.3 - 10);
    }
    if (this.onda > 0) {
      const raio = (0.9 - this.onda) * 420 + 40;
      g.lineStyle(14 * this.onda + 2, 0xfff6e0, this.onda).strokeCircle(x, y, raio);
      g.lineStyle(5, cor, this.onda).strokeCircle(x, y, raio * 0.75);
    }
  }

  protected abstract agir(dt: number, mundo: MundoDoChefe): void;

  destruir() {
    this.img.destroy();
    this.aura.destroy();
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
