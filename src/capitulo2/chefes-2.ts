/** Chefes da Área 2 do capítulo 2 (Estrada da Aurora). Um golpe novo por etapa, sempre avisado antes. */
import * as Phaser from 'phaser';
import { LARGURA, type Perfil } from '../config';
import { limitar } from '../chefes-de-elite';
import type { MundoDoChefe } from '../inimigos';
import { DoCeu, ROSA } from './base';

/** Dona Prisma: o raio que se abre em três, leques que varrem e chuva de cacos. */
export class DonaPrisma extends DoCeu {
  readonly nome = 'Dona Prisma';
  readonly etapas = ['Três cores', 'Leques curvos', 'Chuva de cacos'] as const;
  protected readonly corpo: [number, number] = [60, 72];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-prisma');
  }

  protected mover() {
    this.pairar(100, 0.8);
  }

  protected golpes = [
    // o raio desce até um ponto marcado e lá se divide em três
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++)
        this.agendar(k * 0.75, () => {
          const [ax, ay] = this.perto(mundo, 40, 320);
          const x0 = this.img.x;
          const y0 = this.img.y + 40;
          const x = (x0 + ax) / 2;
          const y = Math.min(ay - 90, (y0 + ay) / 2);
          const t = this.antecedencia;
          this.marcar({
            t: -t,
            dura: 0.01,
            passo: (s, g) => {
              if (s >= 0) return;
              const anda = Math.max(0, 1 + s / 0.3);
              g.lineStyle(3, ROSA, 0.8).lineBetween(x0, y0, x, y).strokeCircle(x, y, 14);
              if (anda > 0) g.fillStyle(0xfff6e0, 1).fillCircle(x0 + (x - x0) * anda, y0 + (y - y0) * anda, 9);
            },
          });
          this.agendar(t, () => {
            const meio = Math.atan2(ay - y, ax - x);
            for (const d of [-0.34, 0, 0.34]) mundo.atirar(x, y, meio + d, 'caco', 150);
          });
        });
      return 3;
    },
    // um leque que varre o céu de um lado ao outro, depois o outro
    (mundo: MundoDoChefe) => {
      const quantos = this.tiros + 3;
      for (const lado of [1, -1])
        for (let k = 0; k < quantos; k++)
          this.agendar(this.antecedencia + (lado > 0 ? 0 : 1.2) + k * 0.09, () =>
            mundo.atirar(this.img.x, this.img.y + 30, Math.PI / 2 + lado * (0.95 - (k * 1.9) / quantos), 'caco', 135));
      return 3.4;
    },
    (mundo: MundoDoChefe) => {
      this.chuva(mundo, this.tiros * 2 + 3, 0.11, 'caco', 130, 0.3);
      return 3.4;
    },
  ];
}

/** Professor Bússola: agulhas que fecham, o norte que gira e tiros em cruz. */
export class ProfessorBussola extends DoCeu {
  readonly nome = 'Professor Bússola';
  readonly etapas = ['Agulhas', 'Norte que gira', 'Em cruz'] as const;
  protected readonly corpo: [number, number] = [66, 66];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-bussola');
  }

  protected mover() {
    this.pairar(90, 0.65);
    this.img.setRotation(Math.sin(this.idade * 2.4) * 0.07);
  }

  protected golpes = [
    // agulhas aparecem em volta do avião e apontam para ele
    (mundo: MundoDoChefe) => {
      for (let leva = 0; leva < 2; leva++)
        this.agendar(leva * 0.9, () => {
          const [x, y] = this.perto(mundo, 50, 340, 80);
          const giro = Math.random() * 6;
          const lista = Array.from({ length: this.tiros - 1 }, (_, i): [number, number] => {
            const a = giro + (i * 6.283) / (this.tiros - 1);
            return [x + Math.cos(a) * 150, y + Math.sin(a) * 150];
          });
          this.pontos(mundo, lista, 0, 'agulha-c2', 130, 0.04);
        });
      return 3;
    },
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, 4, Math.round(this.tiros * 1.1), 0.27, 0.24, 'agulha-c2', 115);
      return 3.6;
    },
    // uma cruz passa pelo avião; depois um leque de agulhas
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 2; k++)
        this.agendar(k * 1.1, () => {
          const [x, y] = this.perto(mundo, 30, 320, 50);
          this.corte(0, y, LARGURA, y, this.antecedencia + 0.25);
          this.corte(x, 120, x, mundo.altura, this.antecedencia + 0.25);
        });
      this.leques(mundo, this.antecedencia + 1.9, this.tiros + 1, 0.22, 'agulha-c2', 160);
      return 3.2;
    },
  ];
}

/** Dona Foca da Aurora: a bola do nariz, ondas de gelo e fitas de luz. */
export class DonaFoca extends DoCeu {
  readonly nome = 'Dona Foca da Aurora';
  readonly etapas = ['Bola no nariz', 'Ondas de gelo', 'Fitas de luz'] as const;
  protected readonly corpo: [number, number] = [68, 68];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-foca');
  }

  protected mover() {
    this.pairar(95, 0.75, 20);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 2; i++) {
        const lado = (this.ciclo + i) % 2 ? 1 : -1;
        const [, y] = this.perto(mundo, 40, 340, 90);
        this.rolar('bola-foca', 24, [LARGURA / 2 - lado * 240, y - 60 + i * 40], [LARGURA / 2 + lado * 240, y + 50 + i * 40], this.antecedencia + i * 0.8, 1.9, 55);
        this.leques(mundo, this.antecedencia + 0.5 + i * 0.8, this.tiros - 1, 0.22, 'floco-c2', 145);
      }
      return 3;
    },
    (mundo: MundoDoChefe) => {
      this.cortinas(mundo, 3, 7, 0.75, 'floco-c2', 135);
      return 3.8;
    },
    // duas fitas descem em colunas; ficar entre elas
    (mundo: MundoDoChefe) => {
      const [x] = this.perto(mundo);
      for (const [i, cx] of [x, x < LARGURA / 2 ? x + 165 : x - 165].entries())
        this.zona(cx - 30, 100, 60, mundo.altura - 100, this.antecedencia + 0.25 + i * 0.5, 0.8, 0x7ae0b8, 0.7);
      this.leques(mundo, this.antecedencia + 1.5, this.tiros, 0.24, 'floco-c2', 150);
      return 3.2;
    },
  ];
}

/** Tenente Pião: giro em espiral, corrida de parede a parede e piões filhotes. */
export class TenentePiao extends DoCeu {
  readonly nome = 'Tenente Pião';
  readonly etapas = ['Rodopio', 'Parede a parede', 'Piõezinhos'] as const;
  protected readonly corpo: [number, number] = [62, 70];
  protected readonly ajuda = { etapa: 2, tipo: 'catavento' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-piao');
  }

  protected mover() {
    this.pairar(110, 1.05, 10);
    this.img.setRotation(Math.sin(this.idade * 9) * 0.05);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, 3, Math.round(this.tiros * 1.6), 0.36, 0.17, 'bolinha', 120);
      return 3.4;
    },
    (mundo: MundoDoChefe) => {
      const [, y] = this.perto(mundo, 40, 340, 80);
      [y, y - 130].forEach((altura, i) => {
        const lado = (this.ciclo + i) % 2 ? 1 : -1;
        this.rolar('piao-bala', 24, [LARGURA / 2 - lado * 240, altura], [LARGURA / 2 + lado * 240, altura], this.antecedencia + i * 0.7, 1.4);
      });
      this.leques(mundo, this.antecedencia + 0.8, this.tiros, 0.22, 'bolinha', 155);
      this.leques(mundo, this.antecedencia + 1.6, this.tiros, 0.22, 'bolinha', 155);
      return 3;
    },
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++) {
        const de = 50 + i * 100;
        this.rolar('piao-bala', 20, [de, -30], [limitar(de + (i % 2 ? -90 : 90)), mundo.altura + 30], this.antecedencia + i * 0.4, 2, 34);
      }
      this.rodas(mundo, this.antecedencia + 0.5, this.tiros + 2, 0.2, 'bolinha', 105);
      return 3.4;
    },
  ];
}

/** Baronesa Arco-Íris, chefona da área: faixas de cor, pontes com vão e o céu em arco. */
export class BaronesaArcoIris extends DoCeu {
  readonly nome = 'Baronesa Arco-Íris';
  readonly etapas = ['Faixas de cor', 'Pontes com vão', 'O céu em arco'] as const;
  protected readonly corpo: [number, number] = [104, 66];
  protected readonly ajuda = { etapa: 1, tipo: 'corvo' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-baronesa');
  }

  protected mover() {
    this.pairar(55, 0.5, 9);
    this.img.setTexture(this.etapa >= 2 ? 'elite-baronesa2' : 'elite-baronesa');
  }

  protected golpes = [
    // três faixas de cor, uma depois da outra, com o céu livre entre elas
    (mundo: MundoDoChefe) => {
      const [x] = this.perto(mundo, 40);
      const cores = [0xf08ab0, 0xffd85c, 0x7ae0b8];
      [x, limitar(x + (x < LARGURA / 2 ? 140 : -140)), limitar(x + (x < LARGURA / 2 ? 70 : -70))].forEach((cx, i) =>
        this.zona(cx - 34, 100, 68, mundo.altura - 100, this.antecedencia + 0.2 + i * 0.75, 0.55, cores[i]));
      this.leques(mundo, this.antecedencia + 1.1, this.tiros + 2, 0.2, 'caco', 145);
      this.leques(mundo, this.antecedencia + 2.1, this.tiros + 2, 0.2, 'caco', 145);
      return 3.6;
    },
    (mundo: MundoDoChefe) => {
      this.cortinaDeLado(mundo, this.antecedencia, this.ciclo % 2 === 0, 'bolinha', 130);
      this.cortinaDeLado(mundo, this.antecedencia + 1.4, this.ciclo % 2 !== 0, 'bolinha', 130);
      this.cortinas(mundo, 2, 7, 1.3, 'caco', 130);
      return 4;
    },
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 5; k++) this.rodas(mundo, this.antecedencia + k * 0.55, this.tiros + 9, k * 0.17, k % 2 ? 'caco' : 'bolinha', 105);
      return 4.2;
    },
  ];
}
