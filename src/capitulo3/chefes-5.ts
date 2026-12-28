/** Chefes da área 5 do capítulo 3 (tempestade). Todo golpe começa depois do aviso. */
import * as Phaser from 'phaser';
import { LARGURA, type Perfil } from '../config';
import { limitar } from '../chefes-de-elite';
import { DoCeu, ROSA, TAU } from '../capitulo2/base';
import type { MundoDoChefe } from '../inimigos';

/** Seu Guarda-Chuva do Avesso: varetas em roda, a espiral de pingos e o mergulho aberto. */
export class SeuAvesso extends DoCeu {
  readonly nome = 'Seu Guarda-Chuva do Avesso';
  readonly etapas = ['Varetas ao vento', 'Gira e pinga', 'Mergulho aberto'] as const;
  protected readonly corpo: [number, number] = [78, 68];
  /** o mergulho em curso: quanto já passou e até onde desce */
  private desce: { t: number; fundo: number } | null = null;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-avesso');
  }

  protected mover(dt: number) {
    this.img.setRotation(Math.sin(this.idade * 1.7) * 0.07);
    if (!this.desce) return this.pairar(90, 0.62, 10);
    const f = Math.min(1, (this.desce.t += dt) / 1.7);
    this.img.y = 188 + Math.sin(f * Math.PI) * (this.desce.fundo - 188);
    if (f >= 1) this.desce = null;
  }

  protected interromper() {
    super.interromper();
    this.desce = null;
  }

  protected golpes = [
    // as varetas saem em roda, com uma fresta que anda
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++) this.rodas(mundo, this.antecedencia + k * 0.7, this.tiros + 8, k * 0.26, 'vareta-c3', 120, (1 + k * 4) % (this.tiros + 5));
      this.leques(mundo, this.antecedencia + 1.9, this.tiros - 2, 0.24, 'chuvisco-c3', 158);
      return 3.4;
    },
    // gira e pinga em espiral
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, Math.max(2, this.tiros - 5), 11, 0.24, 0.19, 'chuvisco-c3', 118);
      for (const t of [0.7, 1.7]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.22, 'vareta-c3', 160);
      return 3.6;
    },
    // marca a coluna e mergulha de copa aberta, sem chegar ao pé da tela
    (mundo: MundoDoChefe) => {
      const x = this.img.x;
      const fundo = mundo.altura * 0.66;
      this.marcar({
        t: -this.antecedencia,
        dura: 0.01,
        passo: (t, g) => {
          if (t >= 0) return;
          g.fillStyle(ROSA, 0.14).fillRect(x - 74, 200, 148, fundo - 140);
          g.lineStyle(3, ROSA, 0.9).strokeRect(x - 74, 200, 148, fundo - 140);
        },
      });
      this.agendar(this.antecedencia, () => (this.desce = { t: 0, fundo }));
      this.rodas(mundo, this.antecedencia + 0.85, this.tiros + 6, 0.2, 'vareta-c3', 112);
      this.leques(mundo, this.antecedencia + 2.2, this.tiros, 0.2, 'chuvisco-c3', 156);
      return 3.8;
    },
  ];
}

/** Dona Ventania: as roupas do varal, os pregadores e o sopro que leva os próprios tiros. */
export class DonaVentania extends DoCeu {
  readonly nome = 'Dona Ventania';
  readonly etapas = ['Varal solto', 'Pregadores', 'Sopro forte'] as const;
  protected readonly corpo: [number, number] = [62, 82];
  private lado = 1;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-ventania');
  }

  protected mover() {
    this.pairar(96, 0.7, 16);
    this.img.setRotation(Math.sin(this.idade * 2.2) * 0.06);
  }

  protected golpes = [
    // roupas cruzam a tela rodando
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++)
        this.agendar(i * 0.55, () => {
          const [ax, ay] = this.perto(mundo, 30, 320, 70);
          const x0 = i % 2 ? LARGURA + 34 : -34;
          const y0 = 250 + i * 34;
          const estica = (LARGURA + 68) / Math.max(60, Math.abs(ax - x0));
          this.rolar('roupa-c3', 22, [x0, y0], [x0 + (ax - x0) * estica, y0 + (ay - y0) * estica], this.antecedencia, 1.6, 0, 3);
        });
      for (const t of [0.9, 2]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.23, 'pregador-c3', 150);
      return 3.8;
    },
    // pregadores em leque, ora fechado, ora aberto
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 5; k++) this.leques(mundo, this.antecedencia + k * 0.5, this.tiros - (k % 2), k % 2 ? 0.34 : 0.19, 'pregador-c3', 140 + (k % 2) * 24);
      return 3.6;
    },
    // as setas avisam: o vento puxa o avião e leva os tiros de lado
    (mundo: MundoDoChefe) => {
      this.lado = -this.lado;
      const sentido = this.lado;
      this.ventania(sentido, 62, 2.4);
      for (let k = 0; k < Math.round(this.tiros * 2.2); k++)
        this.agendar(this.antecedencia + k * 0.14, () =>
          mundo.atirar(LARGURA / 2 - sentido * 230 + Math.random() * 260 + sentido * 80, -10, Math.PI / 2 - sentido * 0.42, 'pregador-c3', 150));
      this.rodas(mundo, this.antecedencia + 1.2, this.tiros + 6, 0.4, 'chuvisco-c3', 112);
      return 3.8;
    },
  ];
}

/** Irmãs Gota: cortinas de chuva, a gota que se junta e a ciranda. */
export class IrmasGota extends DoCeu {
  readonly nome = 'Irmãs Gota';
  readonly etapas = ['Cortina de chuva', 'Gota gigante', 'Ciranda'] as const;
  protected readonly corpo: [number, number] = [104, 74];
  private ciranda = 0;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-gotas');
  }

  protected mover(dt: number) {
    if (this.ciranda <= 0) {
      this.pairar(62, 0.66, 12);
      this.img.setRotation(Math.sin(this.idade * 1.5) * 0.05);
      return;
    }
    // dançam em volta do meio do céu
    this.ciranda -= dt;
    const a = this.idade * 2.4;
    this.img.x += (LARGURA / 2 + Math.cos(a) * 62 - this.img.x) * Math.min(1, dt * 5);
    this.img.y += (206 + Math.sin(a) * 34 - this.img.y) * Math.min(1, dt * 5);
    this.img.setRotation(Math.sin(a) * 0.14);
  }

  protected interromper() {
    super.interromper();
    this.ciranda = 0;
  }

  protected golpes = [
    // cortinas de chuva, cada uma com o seu vão
    (mundo: MundoDoChefe) => {
      this.cortinas(mundo, 5, 8, 0.66, 'chuvisco-c3', 134);
      for (const t of [1.2, 2.6]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.24, 'chuvisco-c3', 160);
      return 3.9;
    },
    // os pingos se juntam numa gota grande, que desce no avião
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.95, () => {
          const cx = limitar(this.img.x + (i - 1) * 90, 50);
          const cy = this.img.y + 96;
          const aviso = this.antecedencia;
          this.marcar({
            t: -aviso,
            dura: 0.01,
            passo: (t, g) => {
              if (t >= 0) return;
              const longe = (-t / aviso) * 56;
              g.fillStyle(ROSA, 0.85);
              for (let k = 0; k < 6; k++) g.fillCircle(cx + Math.cos((k * TAU) / 6) * longe, cy + Math.sin((k * TAU) / 6) * longe, 5);
              g.lineStyle(3, ROSA, 0.7).strokeCircle(cx, cy, 24);
            },
          });
          this.agendar(aviso, () => {
            const [ax, ay] = this.perto(mundo, 40, 340, 60);
            const estica = (mundo.altura + 50 - cy) / Math.max(60, ay - cy);
            this.rolar('gotona-c3', 24, [cx, cy], [cx + (ax - cx) * estica, mundo.altura + 50], 0.45, 1.5, 0, 0);
          });
        });
      for (const t of [1.1, 2.6]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.22, 'chuvisco-c3', 152);
      return 4.2;
    },
    // a ciranda: rodas que giram junto com elas
    (mundo: MundoDoChefe) => {
      this.agendar(this.antecedencia, () => (this.ciranda = 2.8));
      for (let k = 0; k < 5; k++) this.rodas(mundo, this.antecedencia + 0.2 + k * 0.52, this.tiros + 6, k * 0.34, 'chuvisco-c3', 118);
      return 3.8;
    },
  ];
}

/** O Coral dos Trovões: notas no compasso, o clarão com anéis e as três vozes. */
export class CoralDosTrovoes extends DoCeu {
  readonly nome = 'O Coral dos Trovões';
  readonly etapas = ['No compasso', 'Clarão', 'Três vozes'] as const;
  protected readonly corpo: [number, number] = [112, 72];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-coral');
  }

  protected mover() {
    this.pairar(52, 0.55, 8);
    // canta balançando no compasso
    this.img.setRotation(Math.sin(this.idade * 5.2) * 0.035);
  }

  protected golpes = [
    // um, dois, um, dois: cada batida uma leva de notas
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 6; k++)
        this.agendar(this.antecedencia + k * 0.5, () => {
          const x = this.img.x + [-72, 0, 72][k % 3];
          const a = mundo.alvo(x, this.img.y);
          const mira = Math.atan2(a.y - this.img.y - 20, a.x - x);
          const n = Math.max(2, this.tiros - 3 + (k % 2));
          for (let i = 0; i < n; i++) mundo.atirar(x, this.img.y + 20, mira + (i - (n - 1) / 2) * 0.24, 'colcheia-c3', 150);
        });
      return 3.7;
    },
    // o clarão estoura perto do avião e abre em anel
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.95, () => {
          const [ax, ay] = this.perto(mundo, 60, mundo.altura * 0.4, 130);
          this.bomba(mundo, ax, ay, 46, this.antecedencia, this.tiros + 3, 'colcheia-c3', 104, 0xfff2a8);
        });
      for (const t of [0.6, 1.9]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.26, 'colcheia-c3', 154);
      return 4;
    },
    // três vozes: uma de cada lado e a do meio
    (mundo: MundoDoChefe) => {
      this.cortinaDeLado(mundo, this.antecedencia, true, 'colcheia-c3', 142);
      this.cortinaDeLado(mundo, this.antecedencia + 1.3, false, 'colcheia-c3', 142);
      for (const t of [0.6, 1.9, 2.5]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.23, 'chuvisco-c3', 156);
      return 4;
    },
  ];
}

/** Mestre Cata-Tempo, chefão da área: vento, setas, raios e os quatro cantos. */
export class MestreCataTempo extends DoCeu {
  readonly nome = 'Mestre Cata-Tempo';
  readonly etapas = ['Gira e sopra', 'Setas do catavento', 'Raios marcados', 'Os quatro ventos'] as const;
  protected readonly corpo: [number, number] = [96, 94];
  protected readonly ajuda = { etapa: 1, tipo: 'traca' as const };
  private lado = 1;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-catatempo');
  }

  protected mover() {
    this.pairar(46, 0.46, 6);
    this.img.setRotation(Math.sin(this.idade * 1.1) * 0.1);
  }

  protected golpes = [
    // gira, sopra para um lado e solta os braços em espiral
    (mundo: MundoDoChefe) => {
      this.lado = -this.lado;
      this.ventania(this.lado, 58, 2.6);
      this.espiral(mundo, Math.round(this.tiros / 2), 10, 0.2 * this.lado, 0.23, 'chuvisco-c3', 120);
      for (const t of [1, 2.2]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.22, 'seta-c3', 158);
      return 3.8;
    },
    // setas que saem em cruz e vão girando
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++) this.rodas(mundo, this.antecedencia + k * 0.72, Math.max(5, this.tiros), k * 0.3, 'seta-c3', 132);
      this.pontos(mundo, [[60, 250], [LARGURA - 60, 250], [LARGURA / 2, 300]], 0.6, 'seta-c3', 178, 0.3);
      for (const t of [1.4, 2.5]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.24, 'seta-c3', 150);
      return 3.8;
    },
    // os raios dele, marcados onde o avião está
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 5; i++)
        this.agendar(i * 0.55, () => {
          const [ax, ay] = this.perto(mundo, 46, 330, 60);
          const x = i % 2 ? limitar(LARGURA - ax, 46) : ax;
          this.bomba(mundo, x, ay, 36, this.antecedencia, 0, 'chuvisco-c3', 0, 0xfff2a8);
        });
      for (const t of [0.5, 1.5, 2.4]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.22, 'chuvisco-c3', 150);
      return 3.8;
    },
    // vem de todo lado de uma vez, e sobra sempre um vão
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 2; i++)
        this.agendar(i * 1.9, () => {
          const [ax, ay] = this.perto(mundo, 90, mundo.altura * 0.5, 130);
          this.laco(mundo, ax, ay, 150, this.tiros + 6, 'seta-c3', 86);
        });
      this.cortinaDeLado(mundo, this.antecedencia + 0.9, this.lado > 0, 'chuvisco-c3', 138);
      this.rodas(mundo, this.antecedencia + 1.6, this.tiros + 2, 0.5, 'chuvisco-c3', 110);
      return 4.4;
    },
  ];
}

export const CHEFES_DA_TEMPESTADE = { avesso: SeuAvesso, ventania: DonaVentania, gotas: IrmasGota, coral: CoralDosTrovoes, catatempo: MestreCataTempo };
