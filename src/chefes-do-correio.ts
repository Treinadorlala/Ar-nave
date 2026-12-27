/** Os chefes das três primeiras fases, cada um com um jeito próprio de atacar. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, type Perfil } from './config';
import { Chefe } from './chefe';
import type { MundoDoChefe } from './inimigos';
import { som } from './som';

/** Leque de tiros mirado num avião. */
function leque(mundo: MundoDoChefe, x: number, y: number, quantos: number, abertura: number, textura: string, velocidade: number) {
  const alvo = mundo.alvo(x, y);
  const mira = Math.atan2(alvo.y - y, alvo.x - x);
  for (let i = 0; i < quantos; i++) mundo.atirar(x, y, mira + (i - (quantos - 1) / 2) * abertura, textura, velocidade);
}

/** Colunas em cima dos aviões e, se sobrarem, espalhadas: sempre fica por onde fugir. */
function colunas(mundo: MundoDoChefe, quantas: number) {
  const alvos = mundo.alvos();
  return Array.from({ length: quantas }, (_, i) => {
    const x = i < alvos.length ? alvos[i].x : (alvos[0].x + (i * LARGURA) / quantas) % LARGURA;
    return Phaser.Math.Clamp(x, 34, LARGURA - 34);
  });
}

type Areia = { img: Phaser.GameObjects.Image; x: number; t: number };

/** Balão Bartolomeu: solta sacos de areia, chama nuvens e, furado, sai voando desgovernado. */
export class Balao extends Chefe {
  readonly nome = 'Balão Bartolomeu';
  readonly etapas = ['Lastro', 'Nuvens amigas', 'Furado!'] as const;
  protected readonly corpo: [number, number] = [68, 82];
  private sacos: Areia[] = [];
  private tempoAviso = 0;
  private aviso = false;
  private esperaReforco = 2;
  private fase = 0;

  constructor(private readonly cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'balao', Math.round(perfil.vidaChefe * 0.38));
  }

  protected interromper() {
    this.aviso = false;
    for (const s of this.sacos) s.img.destroy();
    this.sacos = [];
  }

  perigo(x: number, y: number) {
    return this.sacos.some((s) => s.img.visible && Phaser.Math.Distance.Between(x, y, s.img.x, s.img.y) < 24);
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    const img = this.img;
    const furado = this.etapa === 2;
    this.fase += dt * (furado ? 1.9 : 0.7);
    img.x = LARGURA / 2 + Math.sin(this.fase) * (furado ? 120 : 75);
    img.setTexture(this.aviso || furado ? 'balao-bravo' : 'balao');
    const pulso = this.aviso ? 1.1 : 1 + Math.sin(this.idade * 3) * 0.04;
    img.setScale(pulso / RESOLUCAO, (2 - pulso) / RESOLUCAO);
    img.setRotation(furado ? Math.sin(this.idade * 7) * 0.22 : Math.sin(this.idade * 1.5) * 0.06);
    this.exclamacao.setVisible(this.aviso).setPosition(img.x, img.y + 125);
    this.desenho.clear();
    this.cair(dt, mundo.altura);
    if (img.y < 180) return;

    if (this.etapa === 1) {
      this.esperaReforco -= dt;
      if (this.esperaReforco <= 0) {
        mundo.chamar('nuvenzinha', this.perfil.nuvensReforco);
        this.esperaReforco = this.perfil.reforco;
      }
    }
    if (this.aviso) {
      this.tempoAviso -= dt;
      if (this.tempoAviso > 0) return;
      this.aviso = false;
      // furado, o ar escapa em roda
      const n = this.perfil.tirosLeque + 2;
      for (let i = 0; i < n; i++) mundo.atirar(img.x, img.y, this.idade + (i * Math.PI * 2) / n, 'bala', 125);
      return;
    }
    this.espera -= dt;
    if (this.espera > 0) return;
    som.aviso();
    if (furado && this.ciclo++ % 2) {
      this.aviso = true;
      this.tempoAviso = this.antecedencia;
      this.espera = 1.4 * this.perfil.ritmoChefe;
      return;
    }
    this.espera = 2.3 * this.perfil.ritmoChefe + 0.5;
    colunas(mundo, this.perfil.colunas).forEach((x, i) =>
      this.sacos.push({ img: this.cena.add.image(x, 0, 'saco').setScale(1.15 / RESOLUCAO).setDepth(3).setVisible(false), x, t: -(this.antecedencia + i * 0.2) }),
    );
  }

  private cair(dt: number, altura: number) {
    this.sacos = this.sacos.filter((s) => {
      s.t += dt;
      if (s.t < 0) {
        this.desenho.fillStyle(0xe8447a, 0.18).fillRect(s.x - 24, 0, 48, altura);
        this.desenho.lineStyle(3, 0xe8447a).strokeRect(s.x - 24, altura - 16, 48, 14);
        return true;
      }
      const y = 120 + s.t * s.t * 900 + s.t * 120;
      s.img.setVisible(true).setPosition(s.x, y).setRotation(s.t * 3);
      if (y < altura + 30) return true;
      s.img.destroy();
      return false;
    });
  }

  destruir() {
    this.interromper();
    super.destruir();
  }
}

/** Rainha Corvo: penas em leque, rasantes avisados e o bando. */
export class Rainha extends Chefe {
  readonly nome = 'Rainha Corvo';
  readonly etapas = ['Penas ao vento', 'Rasante', 'O bando inteiro'] as const;
  protected readonly corpo: [number, number] = [74, 62];
  private aviso: 'penas' | 'rasante' | null = null;
  private tempoAviso = 0;
  private alvoX = LARGURA / 2;
  private voo: 'descendo' | null = null;
  private leques = 0;
  private proximo = 0;
  private esperaReforco = 3;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'rainha', Math.round(perfil.vidaChefe * 0.48));
  }

  protected interromper() {
    this.aviso = null;
    this.leques = 0;
  }

  perigo() {
    return false;
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    const img = this.img;
    const bate = Math.floor(this.idade * (this.voo ? 12 : 5)) % 2;
    img.setTexture(bate ? 'rainha-2' : 'rainha');
    this.desenho.clear();
    this.exclamacao.setVisible(this.aviso !== null).setPosition(img.x, img.y + 115);
    if (this.voo) {
      img.y += this.perfil.mergulho * 1.15 * dt;
      // passou por baixo: volta por cima
      if (img.y > mundo.altura + 100) {
        img.y = -130;
        this.voo = null;
      }
      return;
    }
    const meta = this.aviso === 'rasante' ? this.alvoX : LARGURA / 2 + Math.sin(this.idade * 0.9) * 105;
    img.x += Phaser.Math.Clamp(meta - img.x, -190 * dt, 190 * dt);
    img.setScale(1 / RESOLUCAO);
    if (img.y < 180) return;

    if (this.etapa === 2) {
      this.esperaReforco -= dt;
      if (this.esperaReforco <= 0) {
        mundo.chamar('corvo', this.perfil.nuvensReforco);
        this.esperaReforco = this.perfil.reforco;
      }
    }
    if (this.leques > 0) {
      this.proximo -= dt;
      if (this.proximo <= 0) {
        this.leques--;
        this.proximo = 0.5;
        leque(mundo, img.x, img.y + 30, this.perfil.tirosLeque, 0.24 + (this.leques % 2) * 0.07, 'pena', 165);
      }
      return;
    }
    if (this.aviso) {
      if (this.aviso === 'rasante') {
        this.desenho.fillStyle(0xe8447a, 0.18).fillRect(this.alvoX - 70, 0, 140, mundo.altura);
        this.desenho.lineStyle(3, 0xe8447a).strokeRect(this.alvoX - 70, mundo.altura - 16, 140, 14);
      }
      this.tempoAviso -= dt;
      if (this.tempoAviso > 0) return;
      if (this.aviso === 'rasante') this.voo = 'descendo';
      else this.leques = this.etapa === 0 ? 2 : 3;
      this.aviso = null;
      this.espera = 1.9 * this.perfil.ritmoChefe;
      return;
    }
    this.espera -= dt;
    if (this.espera > 0) return;
    this.aviso = this.etapa > 0 && this.ciclo++ % 2 === 0 ? 'rasante' : 'penas';
    this.tempoAviso = this.antecedencia + (this.aviso === 'rasante' ? 0.35 : 0);
    if (this.aviso === 'rasante') this.alvoX = Phaser.Math.Clamp(mundo.alvos()[0].x, 80, LARGURA - 80);
    som.aviso();
  }
}

type Jato = { x: number; t: number };
const LARGO = 54;
const DURA_JATO = 0.7;

/** Capitão Jorro, a baleia: jatos que sobem do mar, bolhas e a tromba d'água. */
export class Baleia extends Chefe {
  readonly nome = 'Capitão Jorro';
  readonly etapas = ['Maré', 'Ressaca', "Tromba d'água"] as const;
  protected readonly corpo: [number, number] = [88, 58];
  private jatos: Jato[] = [];
  private aviso = false;
  private tempoAviso = 0;
  private tromba = 0;
  private proximo = 0;
  private angulo = 0;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'baleia', Math.round(perfil.vidaChefe * 0.58));
  }

  protected interromper() {
    this.aviso = false;
    this.tromba = 0;
    this.jatos = [];
  }

  perigo(x: number) {
    return this.jatos.some((j) => j.t >= 0 && Math.abs(x - j.x) < LARGO / 2);
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    const img = this.img;
    img.x = LARGURA / 2 + Math.sin(this.idade * 0.6) * 80;
    const bravo = this.aviso || this.tromba > 0;
    img.setTexture(bravo ? 'baleia-brava' : 'baleia');
    const pulso = this.aviso ? 1.1 : 1 + Math.sin(this.idade * 2.5) * 0.04;
    img.setScale(pulso / RESOLUCAO, (2 - pulso) / RESOLUCAO);
    img.setRotation(Math.sin(this.idade * 1.3) * 0.05);
    this.exclamacao.setVisible(this.aviso).setPosition(img.x, img.y + 110);
    this.desenho.clear();
    this.jorrar(dt, mundo.altura);
    if (img.y < 180) return;

    if (this.tromba > 0) {
      this.tromba -= dt;
      this.proximo -= dt;
      if (this.proximo <= 0) {
        this.proximo = 0.22;
        this.angulo += 0.42;
        for (let i = 0; i < this.perfil.bracos; i++)
          mundo.atirar(img.x, img.y - 30, Math.PI / 2 + Math.sin(this.angulo + i * 2.1) * 1.25, 'bolha', 145);
      }
      return;
    }
    if (this.aviso) {
      this.tempoAviso -= dt;
      if (this.tempoAviso > 0) return;
      this.aviso = false;
      this.tromba = 2.6;
      return;
    }
    this.espera -= dt;
    if (this.espera > 0) return;
    som.aviso();
    const roda = this.ciclo++;
    if (this.etapa === 2 && roda % 2) {
      this.aviso = true;
      this.tempoAviso = this.antecedencia;
      this.espera = 1.5 * this.perfil.ritmoChefe;
      return;
    }
    if (this.etapa > 0 && roda % 2 === 0) {
      // ressaca: um jato depois do outro, atravessando a tela e deixando um buraco
      const buraco = 1 + Math.floor(Math.random() * 4);
      const deLa = Math.random() < 0.5;
      for (let i = 0; i < 6; i++) {
        if (i === buraco) continue;
        const coluna = deLa ? 5 - i : i;
        this.jatos.push({ x: 33 + coluna * 67, t: -(this.antecedencia + 0.2 + i * 0.22) });
      }
      this.espera = 3.2 * this.perfil.ritmoChefe + 0.6;
    } else {
      for (const x of colunas(mundo, this.perfil.colunas)) this.jatos.push({ x, t: -(this.antecedencia + 0.1) });
      leque(mundo, img.x, img.y + 20, this.perfil.tirosLeque - 2, 0.3, 'bolha', 130);
      this.espera = 2.4 * this.perfil.ritmoChefe + 0.4;
    }
  }

  private jorrar(dt: number, altura: number) {
    const d = this.desenho;
    this.jatos = this.jatos.filter((j) => {
      const antes = j.t;
      j.t += dt;
      if (antes < 0 && j.t >= 0) som.raio();
      return j.t < DURA_JATO;
    });
    for (const j of this.jatos) {
      const esquerda = j.x - LARGO / 2;
      if (j.t < 0) {
        d.fillStyle(0xe8447a, 0.18).fillRect(esquerda, 0, LARGO, altura);
        d.lineStyle(3, 0xe8447a).strokeRect(esquerda, altura - 16, LARGO, 14);
        // bolhas anunciando de onde o jato sobe
        d.lineStyle(2, 0xfff6e0);
        for (let i = 0; i < 4; i++) d.strokeCircle(j.x - 15 + i * 10, altura - 26 - ((this.idade * 90 + i * 17) % 40), 3 + (i % 2) * 2);
        continue;
      }
      const topo = altura * (1 - Math.min(1, j.t / 0.16));
      d.fillStyle(0xbfe6ee, 0.85).fillRect(esquerda + 6, topo, LARGO - 12, altura - topo);
      d.fillStyle(0xffffff, 0.9).fillRect(j.x - 7, topo, 14, altura - topo);
      d.lineStyle(3, 0x2b1d17).lineBetween(esquerda + 6, topo, esquerda + 6, altura).lineBetween(esquerda + LARGO - 6, topo, esquerda + LARGO - 6, altura);
      for (const dx of [-17, 0, 17]) d.fillStyle(0xffffff).fillCircle(j.x + dx, topo, 13).lineStyle(2.5, 0x2b1d17).strokeCircle(j.x + dx, topo, 13);
    }
  }

  destruir() {
    this.interromper();
    super.destruir();
  }
}

