/** Chefes da área 3 do capítulo 3 (Serra Gelada). Todo golpe começa depois do aviso. */
import type * as Phaser from 'phaser';
import { LARGURA, type Perfil } from '../config';
import { limitar } from '../chefes-de-elite';
import { DoCeu } from '../capitulo2/base';
import { Dupla } from './chefes-2';
import type { MundoDoChefe } from '../inimigos';

const VAPOR = 0xcfe6f0;
const GELO = 0x8fd0ea;

/** Dona Chaleira: colunas de vapor, chocolate em leque e o apito que solta rodas. */
export class DonaChaleira extends DoCeu {
  readonly nome = 'Dona Chaleira';
  readonly etapas = ['Vapor no telhado', 'Chocolate quente', 'Apitando sem parar'] as const;
  protected readonly corpo: [number, number] = [74, 70];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-chaleira');
  }

  protected mover() {
    this.pairar(84, 0.62);
    this.img.setRotation(Math.sin(this.idade * 2.4) * 0.04);
  }

  protected golpes = [
    // o vapor sobe em colunas marcadas, com chocolate entre elas
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.65, () => {
          const [ax] = this.perto(mundo, 40);
          const x = i === 1 ? limitar(LARGURA - ax, 34) : ax;
          this.zona(x - 26, mundo.altura * 0.46, 52, mundo.altura * 0.54, this.antecedencia, 0.55, VAPOR, 0.7);
        });
      for (const t of [0.4, 1.2, 1.9]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.24, 'gota-choco-c3', 150);
      return 3.3;
    },
    // leques largos de chocolate e respingos caindo
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++) this.leques(mundo, this.antecedencia + k * 0.6, this.tiros + (k % 2), 0.22, 'gota-choco-c3', 158);
      this.chuva(mundo, this.tiros + 3, 0.2, 'gota-choco-c3', 140);
      return 3.4;
    },
    // o apito: rodas com uma fresta
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++) this.rodas(mundo, this.antecedencia + k * 0.7, this.tiros + 9, k * 0.35, 'gota-choco-c3', 112, (k * 4) % (this.tiros + 6));
      return 3.4;
    },
  ];
}

/** Seu Patinho Patinador: rasante, rastros de gelo que ficam e piruetas. */
export class PatinhoPatinador extends DoCeu {
  readonly nome = 'Seu Patinho Patinador';
  readonly etapas = ['Aquecimento', 'Riscando o gelo', 'Pirueta final'] as const;
  protected readonly corpo: [number, number] = [74, 72];
  private rasante: { t: number; x: number; y: number } | null = null;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-patinho');
  }

  protected mover(dt: number) {
    this.pairar(112, 0.62);
    const r = this.rasante;
    if (!r) return void this.img.setRotation(Math.sin(this.idade * 1.7) * 0.08);
    r.t += dt;
    const k = Math.sin(Math.min(1, r.t / 1.3) * Math.PI);
    this.img.x += (r.x - this.img.x) * k;
    this.img.y += (r.y - this.img.y) * k;
    this.img.setRotation(k * (r.x > LARGURA / 2 ? 0.5 : -0.5));
    if (r.t >= 1.3) this.rasante = null;
  }

  protected interromper() {
    super.interromper();
    this.rasante = null;
  }

  protected golpes = [
    // desce em curva até onde o avião estava e espirra gelo
    (mundo: MundoDoChefe) => {
      const [x, y] = this.perto(mundo, 60, 340, 90);
      this.bomba(mundo, x, y, 46, this.antecedencia + 0.65, this.tiros + 1, 'risco-c3', 108, GELO);
      this.agendar(this.antecedencia, () => (this.rasante = { t: 0, x, y }));
      for (const t of [0.2, 1.3]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.24, 'risco-c3', 160);
      return 3.1;
    },
    // os rastros de gelo ficam: passe pela ponta livre
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++) {
        const y = mundo.altura * (0.5 + i * 0.13);
        this.zona(i % 2 ? LARGURA * 0.4 : 0, y, LARGURA * 0.6, 24, this.antecedencia + i * 0.55, 1.1, GELO);
      }
      for (const t of [0.3, 1, 1.8]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.22, 'risco-c3', 148);
      return 3.4;
    },
    // pirueta: braços de riscos girando
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, Math.max(2, this.tiros - 4), 8, 0.24, 0.19, 'risco-c3', 126);
      this.leques(mundo, this.antecedencia + 1.5, this.tiros - 1, 0.24, 'risco-c3', 160);
      return 3.2;
    },
  ];
}

/** Cabo Boneco de Neve: bolas de neve, o nariz que mira e a cabeça que sai rolando. */
export class CaboBoneco extends DoCeu {
  readonly nome = 'Cabo Boneco de Neve';
  readonly etapas = ['Guerra de bolas', 'Mira de cenoura', 'Perdeu a cabeça'] as const;
  protected readonly corpo: [number, number] = [58, 84];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-boneco');
  }

  protected mover() {
    this.pairar(96, 0.55, 8);
  }

  protected golpes = [
    // três bolas de neve jogadas no avião
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.65, () => {
          const [ax, ay] = this.perto(mundo, 40, 320, 60);
          const x0 = this.img.x + (i % 2 ? 46 : -46);
          const y0 = this.img.y + 30;
          const estica = (mundo.altura + 50 - y0) / Math.max(60, ay - y0);
          this.rolar('bola-neve-c3', 21, [x0, y0], [x0 + (ax - x0) * estica, mundo.altura + 50], this.antecedencia, 1.15);
        });
      for (const t of [0.5, 1.6]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.23, 'neve-c3', 146);
      return 3.3;
    },
    // o nariz mira, trava e sai em linha reta
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.7, () => {
          const [ax, ay] = this.perto(mundo, 40, 320, 60);
          const x0 = this.img.x;
          const y0 = this.img.y - 20;
          const estica = (mundo.altura + 40 - y0) / Math.max(60, ay - y0);
          const x1 = x0 + (ax - x0) * estica;
          const y1 = mundo.altura + 40;
          this.rolar('cenoura-c3', 18, [x0, y0], [x1, y1], this.antecedencia, 0.75, 0, 0, Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2);
        });
      for (const t of [0.4, 1.1, 1.8]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.22, 'neve-c3', 158);
      return 3.2;
    },
    // a cabeça atravessa quicando, duas vezes, com neve caindo
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 2; i++) {
        const y = mundo.altura * (0.56 + i * 0.16);
        const x0 = i % 2 ? LARGURA + 40 : -40;
        this.rolar('cabeca-c3', 26, [x0, y], [LARGURA - x0, y], this.antecedencia + i * 0.9, 2.2, 66);
      }
      this.chuva(mundo, this.tiros * 2, 0.17, 'neve-c3', 142, 0.16);
      return 3.6;
    },
  ];
}

/** Os Gêmeos Trenó: dois trenós que cruzam o céu e disputam quem atira mais. */
export class GemeosTreno extends Dupla {
  readonly nome = 'Os Gêmeos Trenó';
  readonly etapas = ['Corrida na pista', 'Sinos da serra', 'Quem atira primeiro'] as const;
  protected readonly corpo: [number, number] = [54, 58];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-treno');
  }

  protected golpes = [
    // os trenozinhos cruzam em alturas diferentes enquanto os dois atiram
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++) {
        const y = mundo.altura * (0.5 + i * 0.13);
        const x0 = i % 2 ? LARGURA + 36 : -36;
        this.rolar('treninho-c3', 17, [x0, y], [LARGURA - x0, y], this.antecedencia + i * 0.55, 1.7, 0, 0);
      }
      for (let k = 0; k < 3; k++) this.agendar(this.antecedencia + 0.3 + k * 0.6, () => this.lequeDe(mundo, k % 2, this.tiros - 2, 'sino-c3', 150));
      return 3.3;
    },
    // rodas de sinos, uma de cada irmão
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++)
        this.agendar(this.antecedencia + k * 0.65, () => {
          const { x, y } = this.irmao(k % 2);
          const quantos = this.tiros + 3;
          for (let i = 0; i < quantos; i++) mundo.atirar(x, y, k * 0.3 + (i * Math.PI * 2) / quantos, 'sino-c3', 110);
        });
      return 3.2;
    },
    // trocam de lugar atirando um depois do outro
    (mundo: MundoDoChefe) => {
      this.agendar(this.antecedencia, () => (this.para = 1 - this.para));
      for (let k = 0; k < 5; k++)
        this.agendar(this.antecedencia + 0.2 + k * 0.42, () => this.lequeDe(mundo, k % 2, this.tiros - 3, 'sino-c3', 155));
      return 3.4;
    },
  ];
}

/** Tio Peludão, chefão da área: pegadas gigantes, rugido em anéis e a avalanche. */
export class TioPeludao extends DoCeu {
  readonly nome = 'Tio Peludão';
  readonly etapas = ['Pegadas gigantes', 'Rugido da serra', 'Avalanche'] as const;
  protected readonly corpo: [number, number] = [96, 100];
  protected readonly ajuda = { etapa: 1, tipo: 'selo' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-peludao');
  }

  protected mover() {
    this.pairar(46, 0.5, 6);
  }

  protected golpes = [
    // as pegadas vêm atrás do avião, uma depois da outra
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++)
        this.agendar(i * 0.55, () => {
          const [x, y] = this.perto(mundo, 56, 330, 70);
          this.bomba(mundo, x, y, 48, this.antecedencia, i === 3 ? this.tiros + 2 : 0, 'neve-c3', 110, GELO);
        });
      for (const t of [0.5, 1.4]) this.leques(mundo, this.antecedencia + t, this.tiros, 0.22, 'neve-c3', 150);
      return 3.4;
    },
    // o rugido sai em anéis com uma fresta que muda de lugar
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++) this.rodas(mundo, this.antecedencia + k * 0.75, this.tiros + 11, k * 0.2, 'risco-c3', 112, (3 + k * 3) % (this.tiros + 8));
      this.leques(mundo, this.antecedencia + 2, this.tiros - 1, 0.24, 'neve-c3', 165);
      return 3.6;
    },
    // a avalanche desce em fileiras, sempre com uma passagem
    (mundo: MundoDoChefe) => {
      this.cortinas(mundo, 4, 8, 0.8, 'neve-c3', 122);
      for (const t of [1.2, 2.4]) {
        this.agendar(t, () => {
          const [x, y] = this.perto(mundo, 56, 340, 60);
          this.bomba(mundo, x, y, 40, this.antecedencia, 0, 'neve-c3', 110, 0xffffff);
        });
      }
      return 4;
    },
  ];
}

export const CHEFES_DA_SERRA = { chaleira: DonaChaleira, patinho: PatinhoPatinador, boneco: CaboBoneco, treno: GemeosTreno, peludao: TioPeludao };
