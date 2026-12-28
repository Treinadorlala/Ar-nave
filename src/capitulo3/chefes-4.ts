/** Chefes da área 4 do capítulo 3 (deserto). Todo golpe começa depois do aviso. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, type Perfil } from '../config';
import { limitar } from '../chefes-de-elite';
import { DoCeu } from '../capitulo2/base';
import type { MundoDoChefe } from '../inimigos';

const AREIA = 0xd9bc85;

/** Seu Camaleão: a língua marcada, o sumiço e as escamas. */
export class SeuCamaleao extends DoCeu {
  readonly nome = 'Seu Camaleão';
  readonly etapas = ['Lambida', 'Cadê ele?', 'Todas as cores'] as const;
  protected readonly corpo: [number, number] = [72, 70];
  /** segundos que faltam do sumiço, e para onde ele vai */
  private some = 0;
  private destino = LARGURA / 2;
  private desvio = 0;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-camaleao');
  }

  protected mover(dt: number) {
    this.pairar(88, 0.6);
    if (this.some > 0) {
      this.some -= dt;
      // quase apagado, desliza para o outro lugar
      this.desvio += (this.destino - this.img.x - this.desvio) * Math.min(1, dt * 4);
      this.img.setAlpha(0.22);
    } else {
      this.desvio *= Math.max(0, 1 - dt * 0.8);
      this.img.setAlpha(Math.min(1, this.img.alpha + dt * 3));
    }
    this.img.x = limitar(this.img.x + this.desvio, 60);
    this.img.setRotation(Math.sin(this.idade * 1.8) * 0.05);
  }

  protected interromper() {
    super.interromper();
    this.some = 0;
    this.img.setAlpha(1);
  }

  protected golpes = [
    // três lambidas, cada uma marcada antes
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.75, () => {
          const [ax, ay] = this.perto(mundo, 40, 320, 60);
          const x0 = this.img.x;
          const y0 = this.img.y + 10;
          const estica = (mundo.altura + 30 - y0) / Math.max(60, ay - y0);
          this.corte(x0, y0, x0 + (ax - x0) * estica, mundo.altura + 30, this.antecedencia);
        });
      for (const t of [0.5, 1.3, 2.1]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.24, 'escama-c3', 150);
      return 3.4;
    },
    // some, aparece do outro lado e solta escamas
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 2; i++)
        this.agendar(this.antecedencia + i * 1.5, () => {
          this.destino = this.img.x < LARGURA / 2 ? LARGURA - 90 : 90;
          this.some = 0.9;
          this.rodas(mundo, 1.05, this.tiros + 5, i * 0.3, 'escama-c3', 116);
          this.leques(mundo, 1.3, this.tiros, 0.22, 'escama-c3', 158);
        });
      return 4;
    },
    // escamas de todas as cores: leques largos e uma espiral
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, Math.max(2, this.tiros - 5), 10, 0.21, 0.2, 'escama-c3', 122);
      for (const t of [0.6, 1.5]) this.leques(mundo, this.antecedencia + t, this.tiros, 0.21, 'escama-c3', 162);
      return 3.5;
    },
  ];
}

/** Dona Cacto: espinhos em roda, flores que caem e os braços que varrem. */
export class DonaCacto extends DoCeu {
  readonly nome = 'Dona Cacto';
  readonly etapas = ['Não encoste', 'Primavera seca', 'Abraço apertado'] as const;
  protected readonly corpo: [number, number] = [70, 80];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-cacto');
  }

  protected mover() {
    this.pairar(92, 0.55, 10);
    this.img.setRotation(Math.sin(this.idade * 2.1) * 0.04);
  }

  protected golpes = [
    // rodas de espinhos com uma fresta que anda
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++) this.rodas(mundo, this.antecedencia + k * 0.7, this.tiros + 8, k * 0.28, 'farpa-c3', 116, (2 + k * 4) % (this.tiros + 5));
      this.leques(mundo, this.antecedencia + 1.9, this.tiros - 2, 0.24, 'farpa-c3', 160);
      return 3.4;
    },
    // as flores caem devagar, e os espinhos miram
    (mundo: MundoDoChefe) => {
      this.chuva(mundo, this.tiros * 2, 0.16, 'flor-c3', 118, 0.24);
      for (const t of [0.5, 1.4, 2.2]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.2, 'farpa-c3', 165);
      return 3.6;
    },
    // os braços varrem, um de cada lado, na altura do avião
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.8, () => {
          const [, ay] = this.perto(mundo, 40, mundo.altura * 0.46, 90);
          const x0 = i % 2 ? LARGURA + 36 : -36;
          this.rolar('braco-c3', 20, [x0, ay], [LARGURA - x0, ay], this.antecedencia, 1.5, 0, 0);
        });
      for (const t of [0.8, 1.8]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.23, 'farpa-c3', 150);
      return 3.6;
    },
  ];
}

/** Irmãs Miragem: três iguais no céu, e só uma é de verdade (nos reflexos o tiro atravessa). */
export class IrmasMiragem extends DoCeu {
  readonly nome = 'Irmãs Miragem';
  readonly etapas = ['Qual é a de verdade?', 'Dança das cadeiras', 'Reflexos cruzados'] as const;
  protected readonly corpo: [number, number] = [62, 80];
  private readonly reflexos: Phaser.GameObjects.Image[];
  /** em qual dos três lugares está a de verdade, e quanto os reflexos ainda duram */
  private vez = 1;
  private resta = 0;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-miragem');
    this.reflexos = [0, 1].map(() => cena.add.image(-200, -200, 'elite-miragem').setScale(1 / RESOLUCAO).setDepth(1).setAlpha(0));
  }

  private lugar(i: number) {
    return 70 + i * 130;
  }

  /** Os dois lugares onde não está a de verdade. */
  private outros() {
    return [0, 1, 2].filter((i) => i !== this.vez);
  }

  protected mover(dt: number) {
    this.resta = Math.max(0, this.resta - dt);
    const balanco = Math.sin(this.idade * 1.3) * 12;
    const x = this.lugar(this.vez) + balanco;
    this.img.x += (x - this.img.x) * Math.min(1, dt * 5);
    if (this.img.y >= 180) this.img.y = 188 + Math.sin(this.idade * 2) * 12;
    const lugares = this.outros();
    this.reflexos.forEach((r, k) => {
      const alvo = this.resta > 0 ? 0.78 + Math.sin(this.idade * 9 + k * 2) * 0.1 : 0;
      r.setAlpha(r.alpha + (alvo - r.alpha) * Math.min(1, dt * 5));
      r.setTexture(this.img.texture.key);
      r.x += (this.lugar(lugares[k]) - balanco - r.x) * Math.min(1, dt * 5);
      r.y = this.img.y + Math.sin(this.idade * 2.3 + k * 3) * 10;
    });
  }

  protected interromper() {
    super.interromper();
    this.resta = 0;
    for (const r of this.reflexos ?? []) r.setAlpha(0);
  }

  destruir() {
    for (const r of this.reflexos) r.destroy();
    super.destruir();
  }

  /** Mostra os reflexos e põe a de verdade num lugar sorteado. */
  private embaralhar(dura: number) {
    this.vez = (this.vez + 1 + Math.floor(Math.random() * 2)) % 3;
    this.resta = dura;
    const lugares = this.outros();
    this.reflexos.forEach((r, k) => r.setPosition(this.lugar(lugares[k]), this.img.y));
  }

  protected golpes = [
    // três iguais, mas só uma atira
    (mundo: MundoDoChefe) => {
      this.embaralhar(3.4);
      for (let k = 0; k < 4; k++) this.leques(mundo, this.antecedencia + k * 0.55, this.tiros - (k % 2), 0.22, 'reflexo-c3', 154);
      return 3.5;
    },
    // trocam de lugar depois de cada leva
    (mundo: MundoDoChefe) => {
      this.embaralhar(3.8);
      for (let k = 0; k < 3; k++) {
        this.agendar(this.antecedencia + k * 0.95, () => (this.vez = (this.vez + 1) % 3));
        this.rodas(mundo, this.antecedencia + k * 0.95 + 0.55, this.tiros + 7, k * 0.3, 'reflexo-c3', 118);
      }
      return 3.7;
    },
    // os três lugares atiram cruzado, marcados antes
    (mundo: MundoDoChefe) => {
      this.embaralhar(3.6);
      this.pontos(mundo, [0, 1, 2].map((i) => [this.lugar(i), 232] as [number, number]), 0.2, 'reflexo-c3', 176, 0.34);
      this.pontos(mundo, [2, 0, 1].map((i) => [this.lugar(i), 232] as [number, number]), 1.5, 'reflexo-c3', 176, 0.34);
      for (const t of [0.8, 2.1]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.24, 'reflexo-c3', 148);
      return 3.6;
    },
  ];
}

/** Dona Duna, chefona da área: colunas, redemoinhos, pedrinhas e a tempestade com corredor. */
export class DonaDuna extends DoCeu {
  readonly nome = 'Dona Duna';
  readonly etapas = ['Areia que sobe', 'Redemoinhos', 'Chuva de pedrinhas', 'Tempestade de areia'] as const;
  protected readonly corpo: [number, number] = [100, 96];
  protected readonly ajuda = { etapa: 1, tipo: 'corvo' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-duna');
  }

  protected mover() {
    this.pairar(48, 0.48, 6);
  }

  protected golpes = [
    // colunas de areia sobem onde o avião está
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++)
        this.agendar(i * 0.6, () => {
          const [ax] = this.perto(mundo, 40);
          const x = i % 2 ? limitar(LARGURA - ax, 34) : ax;
          this.zona(x - 24, mundo.altura * 0.45, 48, mundo.altura * 0.55, this.antecedencia, 0.45, AREIA, 0.85);
        });
      for (const t of [0.5, 1.4, 2.3]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.22, 'pedrinha-c3', 152);
      return 3.6;
    },
    // redemoinhos andam pela tela
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.75, () => {
          const [ax, ay] = this.perto(mundo, 40, 340, 60);
          const x0 = i % 2 ? LARGURA - 50 : 50;
          const y0 = this.img.y + 60;
          const estica = (mundo.altura + 50 - y0) / Math.max(60, ay - y0);
          this.rolar('redemoinho-c3', 22, [x0, y0], [x0 + (ax - x0) * estica, mundo.altura + 50], this.antecedencia, 1.7, 0, 0);
        });
      for (const t of [0.7, 1.9]) this.rodas(mundo, this.antecedencia + t, this.tiros + 8, t, 'pedrinha-c3', 114);
      return 3.7;
    },
    // a chuva de pedrinhas, sempre com um vão
    (mundo: MundoDoChefe) => {
      this.cortinas(mundo, 5, 8, 0.7, 'pedrinha-c3', 128);
      for (const t of [1.4, 2.8]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.26, 'reflexo-c3', 150);
      return 4;
    },
    // a tempestade cobre os lados e deixa um corredor, que muda de lugar
    (mundo: MundoDoChefe) => {
      const vao = 128;
      let x = 40 + Math.random() * (LARGURA - 80 - vao);
      // um aviso de cada vez: o seguinte só aparece quando a rajada anterior acaba
      for (let i = 0; i < 3; i++)
        this.agendar(i * (this.antecedencia + 1.05), () => {
          const topo = mundo.altura * 0.42;
          this.zona(0, topo, x, mundo.altura - topo, this.antecedencia + 0.25, 0.75, AREIA, 0.8);
          this.zona(x + vao, topo, LARGURA - x - vao, mundo.altura - topo, this.antecedencia + 0.25, 0.75, AREIA, 0.8);
          // o corredor seguinte fica perto o bastante para dar tempo
          x = Phaser.Math.Clamp(x + (x > (LARGURA - vao) / 2 ? -90 : 90), 20, LARGURA - vao - 20);
        });
      this.leques(mundo, this.antecedencia + 1.1, this.tiros - 3, 0.3, 'pedrinha-c3', 140);
      return 3 * this.antecedencia + 3.4;
    },
  ];
}

export const CHEFES_DO_DESERTO = { camaleao: SeuCamaleao, cacto: DonaCacto, miragem: IrmasMiragem, duna: DonaDuna };
