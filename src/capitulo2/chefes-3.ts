/** Chefes da Área 3 do capítulo 2 (Feira dos Cometas). Um golpe novo por etapa, sempre avisado antes. */
import * as Phaser from 'phaser';
import { LARGURA, type Perfil } from '../config';
import { limitar } from '../chefes-de-elite';
import type { MundoDoChefe } from '../inimigos';
import { som } from '../som';
import { DoCeu, ROSA, TAU } from './base';

/** Seu Realejo: notas no compasso, a manivela que acelera e os macaquinhos de corda. */
export class SeuRealejo extends DoCeu {
  readonly nome = 'Seu Realejo';
  readonly etapas = ['No compasso', 'Manivela', 'Macaquinhos'] as const;
  protected readonly corpo: [number, number] = [66, 68];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-realejo');
  }

  protected mover() {
    this.pairar(90, 0.7, 10);
    this.img.setRotation(Math.sin(this.idade * 3) * 0.05);
  }

  protected golpes = [
    // quatro tempos, o quarto mais forte
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 4; k++) this.leques(mundo, this.antecedencia + k * 0.5, k === 3 ? this.tiros + 1 : this.tiros - 3, 0.24, 'nota', 150);
      return 3;
    },
    // a manivela gira cada vez mais depressa
    (mundo: MundoDoChefe) => {
      let t = 0;
      for (let k = 0; k < this.tiros * 2; k++) {
        this.rodas(mundo, this.antecedencia + t, 2, k * 0.42, 'nota', 120);
        t += Math.max(0.09, 0.32 - k * 0.018);
      }
      return 3.6;
    },
    (mundo: MundoDoChefe) => {
      const [, y] = this.perto(mundo, 40, 360, 80);
      for (let i = 0; i < 3; i++) {
        const lado = (this.ciclo + i) % 2 ? 1 : -1;
        this.rolar('macaquinho', 19, [LARGURA / 2 - lado * 235, y - 110 + i * 90], [LARGURA / 2 + lado * 235, y - 110 + i * 90], this.antecedencia + i * 0.6, 2.2, 22);
      }
      this.rodas(mundo, this.antecedencia + 0.4, this.tiros + 5, 0, 'nota', 110);
      this.rodas(mundo, this.antecedencia + 1.5, this.tiros + 5, 0.25, 'nota', 110);
      return 3.6;
    },
  ];
}

/** Dona Algodão-Doce: bolas que incham, fios que cruzam e tempestade de açúcar. */
export class DonaAlgodaoDoce extends DoCeu {
  readonly nome = 'Dona Algodão-Doce';
  readonly etapas = ['Bolas fofas', 'Fios de açúcar', 'Tempestade'] as const;
  protected readonly corpo: [number, number] = [70, 70];
  protected readonly ajuda = { etapa: 2, tipo: 'lanterna' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-algodao');
  }

  protected mover() {
    this.pairar(100, 0.6, 22);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      const [x, y] = this.perto(mundo);
      const onde: [number, number][] = [[x, y], [limitar(x + (x < 200 ? 170 : -170), 60), y - 90], [60 + Math.random() * 280, mundo.altura * 0.45]];
      onde.forEach(([px, py], i) => this.bomba(mundo, px, py, 52, this.antecedencia + 0.2 + i * 0.4, this.tiros - 2, 'fiapo', 100, 0xf6a8d0, 0.5));
      return 3.4;
    },
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 2; k++)
        this.agendar(k * 1.1, () => {
          const [x, y] = this.perto(mundo, 40, 330, 60);
          this.corte(x - 260, y - 260, x + 260, y + 260, this.antecedencia + 0.25);
          this.corte(x + 260, y - 260, x - 260, y + 260, this.antecedencia + 0.25);
        });
      this.leques(mundo, this.antecedencia + 0.9, this.tiros, 0.22, 'fiapo', 140);
      this.leques(mundo, this.antecedencia + 2, this.tiros, 0.22, 'fiapo', 140);
      return 3.4;
    },
    (mundo: MundoDoChefe) => {
      this.chuva(mundo, this.tiros * 2 + 6, 0.09, 'fiapo', 105, 0.45);
      return 3.6;
    },
  ];
}

/** Mágico Cartolão: pombas da cartola, cartas que somem e voltam, troca de lugar. */
export class MagicoCartolao extends DoCeu {
  readonly nome = 'Mágico Cartolão';
  readonly etapas = ['Pombas', 'Cartas que voltam', 'Troca de lugar'] as const;
  protected readonly corpo: [number, number] = [60, 74];
  private lugar = 0;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-cartolao');
  }

  protected mover() {
    this.img.x = LARGURA / 2 + this.lugar + Math.sin(this.idade * 0.8) * 30;
    if (this.img.y >= 180) this.img.y = 188 + Math.sin(this.idade * 1.7) * 14;
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 2; k++) this.leques(mundo, this.antecedencia + k * 0.8, this.tiros + 1, 0.19, 'pomba', 160);
      this.rodas(mundo, this.antecedencia + 1.7, this.tiros + 3, 0.1, 'pomba', 105);
      return 3;
    },
    // a carta passa, some e volta mais embaixo
    (mundo: MundoDoChefe) => {
      const [, y] = this.perto(mundo, 40, 360, 90);
      const lado = this.ciclo % 2 ? 1 : -1;
      const ida: [number, number] = [LARGURA / 2 - lado * 240, y - 90];
      const volta: [number, number] = [LARGURA / 2 + lado * 240, y + 20];
      this.rolar('baralho', 21, ida, [volta[0], ida[1]], this.antecedencia, 1.5);
      this.rolar('baralho', 21, volta, [ida[0], volta[1]], this.antecedencia + 1.6, 1.5);
      this.leques(mundo, this.antecedencia + 0.7, this.tiros - 1, 0.22, 'pomba', 150);
      this.leques(mundo, this.antecedencia + 2.2, this.tiros - 1, 0.22, 'pomba', 150);
      return 3.2;
    },
    // some numa fumaça e reaparece do outro lado, soltando um anel nos dois lugares
    (mundo: MundoDoChefe) => {
      const novo = this.lugar > 0 ? -95 : 95;
      const y = 188;
      const x = LARGURA / 2 + novo;
      this.marcar({
        t: -this.antecedencia,
        dura: 0.4,
        passo: (t, g) => {
          if (t < 0) {
            g.lineStyle(3, ROSA, 0.9).strokeCircle(x, y, 56).strokeCircle(x, y, 40 + -t * 40);
            return;
          }
          g.fillStyle(0xd8c8f0, 0.8 * (1 - t / 0.4)).fillCircle(x, y, 40 + t * 90).fillCircle(this.img.x, this.img.y, 40 + t * 90);
        },
      });
      this.rodas(mundo, this.antecedencia, this.tiros + 5, 0.2, 'pomba', 110);
      this.agendar(this.antecedencia + 0.05, () => {
        this.lugar = novo;
        this.img.x = LARGURA / 2 + novo;
        som.explosao();
      });
      this.rodas(mundo, this.antecedencia + 0.5, this.tiros + 5, 0.4, 'pomba', 110);
      this.leques(mundo, this.antecedencia + 1.4, this.tiros, 0.24, 'pomba', 150);
      return 3.2;
    },
  ];
}

/** Trapezista Estrela: o balanço com rastro, argolas de fogo e o salto triplo. */
export class TrapezistaEstrela extends DoCeu {
  readonly nome = 'Trapezista Estrela';
  readonly etapas = ['Balanço', 'Argolas de fogo', 'Salto triplo'] as const;
  protected readonly corpo: [number, number] = [66, 66];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-trapezista');
  }

  protected mover() {
    const vai = Math.sin(this.idade * 1.15);
    this.img.x = LARGURA / 2 + vai * 125;
    if (this.img.y >= 180) this.img.y = 205 - vai * vai * 40;
    this.img.setRotation(-vai * 0.3);
  }

  protected golpes = [
    // enquanto balança, vai pingando estrelinhas
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < this.tiros * 2 + 2; k++)
        this.agendar(this.antecedencia + k * 0.17, () => mundo.atirar(this.img.x, this.img.y + 40, Math.PI / 2 + Math.sin(k * 0.9) * 0.12, 'estrela-tiro', 145));
      this.leques(mundo, this.antecedencia + 1.4, this.tiros - 2, 0.26, 'estrela-tiro', 150);
      return 3;
    },
    // argolas inteiras descendo, com um lado aberto
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++)
        this.agendar(k * 0.9, () => {
          const [x] = this.perto(mundo, 80);
          const n = 14;
          const buraco = 2 + Math.floor(Math.random() * 4);
          this.marcar({
            t: -this.antecedencia,
            dura: 0.01,
            passo: (s, g) => s < 0 && g.lineStyle(3, ROSA, 0.9).strokeCircle(x, 130, 70),
          });
          this.agendar(this.antecedencia, () => {
            for (let i = 0; i < n; i++) {
              if ((i - buraco + n) % n < 3) continue;
              const a = (i * TAU) / n;
              mundo.atirar(x + Math.cos(a) * 70, 130 + Math.sin(a) * 70, Math.PI / 2, 'argola-fogo', 125);
            }
          });
        });
      return 3.6;
    },
    (mundo: MundoDoChefe) => {
      const [x, y] = this.perto(mundo);
      const lado = x < LARGURA / 2 ? 1 : -1;
      [[x, y], [limitar(x + lado * 110, 50), y - 130], [limitar(x + lado * 220, 50), y]].forEach(([px, py], i) =>
        this.bomba(mundo, px, py, 50, this.antecedencia + 0.2 + i * 0.45, this.tiros - 1, 'estrela-tiro', 115));
      return 3.4;
    },
  ];
}

/** Dona Roda-Gigante: cabines que giram, lâmpadas em roda e a roda que se solta. */
export class DonaRodaGigante extends DoCeu {
  readonly nome = 'Dona Roda-Gigante';
  readonly etapas = ['Cabines', 'Lâmpadas', 'Roda solta'] as const;
  protected readonly corpo: [number, number] = [70, 70];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-roda');
  }

  protected mover() {
    this.pairar(80, 0.55, 12);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 4; k++) this.rodas(mundo, this.antecedencia + k * 0.5, this.tiros + 2, k * 0.21, 'lampada', 112);
      return 3.2;
    },
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 2; k++)
        this.agendar(k * 1.3, () => {
          const [x, y] = this.perto(mundo, 60, 330, 100);
          this.laco(mundo, x, y, 145, this.tiros + 6, 'lampada', 75);
        });
      this.leques(mundo, this.antecedencia + 0.7, this.tiros - 1, 0.24, 'lampada', 150);
      return 3.4;
    },
    (mundo: MundoDoChefe) => {
      const [x, y] = this.perto(mundo, 40, 360, 80);
      const lado = x < LARGURA / 2 ? 1 : -1;
      this.rolar('roda-solta', 34, [LARGURA / 2 + lado * 250, y], [LARGURA / 2 - lado * 250, y], this.antecedencia + 0.3, 2.2, 70);
      this.cortinas(mundo, 2, 7, 1.1, 'lampada', 130);
      return 3.8;
    },
  ];
}

/** Domador Cometa, chefão da área: cometas que quicam, o chicote de estrelas e o desfile final. */
export class DomadorCometa extends DoCeu {
  readonly nome = 'Domador Cometa';
  readonly etapas = ['Cometas', 'Chicote de estrelas', 'Desfile final'] as const;
  protected readonly corpo: [number, number] = [96, 72];
  protected readonly ajuda = { etapa: 1, tipo: 'abelha' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-domador');
  }

  protected mover() {
    this.pairar(65, 0.6, 12);
    this.img.setTexture(this.etapa >= 2 ? 'elite-domador2' : 'elite-domador');
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.55, () => {
          const [x, y] = this.perto(mundo, 30, 300, 40);
          const x0 = this.img.x;
          const y0 = this.img.y + 50;
          const k = (mundo.altura + 60 - y0) / Math.max(80, y - y0);
          this.rolar('cometa-bala', 22, [x0, y0], [x0 + (x - x0) * k, mundo.altura + 60], this.antecedencia, 1.5, 30);
        });
      this.rodas(mundo, this.antecedencia + 1.6, this.tiros + 7, 0, 'estrela-tiro', 110);
      return 3.6;
    },
    // três estaladas em leque a partir do chefe
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 2; k++)
        this.agendar(k * 1.2, () => {
          const [x, y] = this.perto(mundo, 40, 320, 50);
          const x0 = this.img.x;
          const y0 = this.img.y + 50;
          const mira = Math.atan2(y - y0, x - x0) + (k ? 0.22 : -0.22);
          for (const d of [-0.44, 0, 0.44]) this.corte(x0, y0, x0 + Math.cos(mira + d) * 900, y0 + Math.sin(mira + d) * 900, this.antecedencia + 0.25);
        });
      this.leques(mundo, this.antecedencia + 0.9, this.tiros + 1, 0.2, 'estrela-tiro', 150);
      this.leques(mundo, this.antecedencia + 2.1, this.tiros + 1, 0.2, 'estrela-tiro', 150);
      return 3.6;
    },
    (mundo: MundoDoChefe) => {
      this.cortinaDeLado(mundo, this.antecedencia, true, 'estrela-tiro', 125);
      this.cortinaDeLado(mundo, this.antecedencia + 1.3, false, 'estrela-tiro', 125);
      for (let k = 0; k < 3; k++) this.rodas(mundo, this.antecedencia + 0.6 + k * 0.9, this.tiros + 6, k * 0.2, 'lampada', 105);
      return 4.2;
    },
  ];
}
