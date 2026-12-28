/** Chefes da praia (área 1 do capítulo 3). Um golpe novo por etapa, sempre avisado antes. */
import type * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, type Perfil } from '../config';
import { limitar } from '../chefes-de-elite';
import type { MundoDoChefe } from '../inimigos';
import { DoCeu } from '../capitulo2/base';

/** Dona Concha: leques de pérolas, o abre e fecha e as ondinhas que vão e voltam. */
export class DonaConcha extends DoCeu {
  readonly nome = 'Dona Concha';
  readonly etapas = ['Colar de pérolas', 'Abre e fecha', 'Maré mansa'] as const;
  protected readonly corpo: [number, number] = [70, 66];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-concha');
  }

  protected mover() {
    this.pairar(95, 0.8);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++) this.leques(mundo, this.antecedencia + k * 0.55, this.tiros - 1 + (k % 2), 0.2, 'perola-c3', 160);
      return 2.7;
    },
    // duas rodas, com a saída mudando de lugar
    (mundo: MundoDoChefe) => {
      const n = this.tiros + 9;
      const baixo = Math.round(n / 4);
      this.rodas(mundo, this.antecedencia, n, 0, 'perola-c3', 115, baixo - 3);
      this.rodas(mundo, this.antecedencia + 0.9, n, 0, 'perola-c3', 115, baixo + 1);
      return 3;
    },
    // a ondinha cruza, bate na borda e volta mais em cima
    (mundo: MundoDoChefe) => {
      const [, y] = this.perto(mundo, 40, 440, 90);
      const lado = this.ciclo % 2 ? 1 : -1;
      const x = LARGURA / 2 + lado * 230;
      this.rolar('ondinha-c3', 22, [x, y], [LARGURA - x, y], this.antecedencia, 1.7, 26);
      this.rolar('ondinha-c3', 22, [LARGURA - x, y - 130], [x, y - 130], this.antecedencia + 1.3, 1.7, 26);
      this.leques(mundo, this.antecedencia + 1.6, this.tiros - 1, 0.24, 'perola-c3', 145);
      return 3.8;
    },
  ];
}

/** Sargento Siri: pinças que fecham, boias em fila e a correria de lado a lado. */
export class SargentoSiri extends DoCeu {
  readonly nome = 'Sargento Siri';
  readonly etapas = ['Em posição', 'Apito', 'Correria'] as const;
  protected readonly corpo: [number, number] = [76, 58];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-siri');
  }

  protected mover() {
    // corre de lado, aos pulinhos
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.85) * 100;
    if (this.img.y >= 180) this.img.y = 192 - Math.abs(Math.sin(this.idade * 6)) * 9;
  }

  protected golpes = [
    // as pinças vêm das duas bordas e fecham no meio: sair por cima ou por baixo
    (mundo: MundoDoChefe) => {
      const [, y] = this.perto(mundo, 40, 360, 90);
      for (const [i, altura] of [y, y > mundo.altura / 2 + 80 ? y - 170 : y + 170].entries()) {
        const t = this.antecedencia + i * 0.8;
        this.rolar('pinca-c3', 26, [-40, altura], [LARGURA / 2 - 28, altura], t, 0.9);
        this.rolar('pinca-c3', 26, [LARGURA + 40, altura], [LARGURA / 2 + 28, altura], t, 0.9);
      }
      this.leques(mundo, this.antecedencia + 1.5, this.tiros - 1, 0.22, 'boia-c3', 150);
      return 3.2;
    },
    (mundo: MundoDoChefe) => {
      this.cortinas(mundo, 3, 7, 0.75, 'boia-c3', 130);
      return 3.8;
    },
    // um sirizinho atrás do outro, em alturas diferentes
    (mundo: MundoDoChefe) => {
      const [, y] = this.perto(mundo, 40, 420, 90);
      [y, y - 140, y - 70].forEach((altura, i) => {
        const x = LARGURA / 2 + ((this.ciclo + i) % 2 ? 240 : -240);
        this.rolar('sirizinho-c3', 24, [x, altura], [LARGURA - x, altura], this.antecedencia + i * 0.7, 1.2, 12);
      });
      this.rodas(mundo, this.antecedencia + 1.2, this.tiros + 4, this.idade, 'boia-c3', 115);
      return 3.4;
    },
  ];
}

/** Capitão Baiacu: incha e solta espinhos, sopra bolhas e sai rolando. */
export class CapitaoBaiacu extends DoCeu {
  readonly nome = 'Capitão Baiacu';
  readonly etapas = ['Inspira fundo', 'Borbulhas', 'Bola de espinhos'] as const;
  protected readonly corpo: [number, number] = [68, 66];
  /** de 0 a 1: quanto está inflado */
  private inchado = 0;
  private ar = 0;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-baiacu');
  }

  protected mover(dt: number) {
    this.pairar(90, 0.7, 18);
    this.ar -= dt;
    this.inchado = Math.max(0, Math.min(1, this.inchado + (this.ar > 0 ? 3 : -2) * dt));
    this.img.setScale((1 + this.inchado * 0.22) / RESOLUCAO);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      this.ar = this.antecedencia + 1;
      const n = this.tiros + 9;
      const baixo = Math.round(n / 4);
      this.rodas(mundo, this.antecedencia, n, 0, 'espinho-c3', 125, baixo - 2);
      this.rodas(mundo, this.antecedencia + 0.8, n, Math.PI / n, 'espinho-c3', 105, baixo + 1);
      return 3.1;
    },
    // bolhas sobem do fundo, com um corredor livre; os pontos embaixo mostram de onde
    (mundo: MundoDoChefe) => {
      const casas = 7;
      const passo = (LARGURA - 40) / (casas - 1);
      for (let f = 0; f < 2; f++) {
        const vao = Math.floor(Math.random() * (casas - 1));
        const t = this.antecedencia + f * 1.1;
        const xs = Array.from({ length: casas }, (_, i) => i).filter((i) => i !== vao && i !== vao + 1).map((i) => 20 + i * passo);
        this.marcar({
          t: -t,
          dura: 0.01,
          passo: (s, g, altura) => {
            if (s >= 0 || s < -this.antecedencia) return;
            for (const x of xs) g.lineStyle(3, 0xe8447a, 0.9).strokeCircle(x, altura - 8, 6 + Math.sin(s * 14) * 2);
          },
        });
        this.agendar(t, () => {
          for (const x of xs) mundo.atirar(x, mundo.altura + 12, -Math.PI / 2, 'bolha-c3', 95);
        });
      }
      this.leques(mundo, this.antecedencia + 0.6, this.tiros - 2, 0.3, 'espinho-c3', 140);
      return 3.6;
    },
    // sai rolando de um canto ao outro
    (mundo: MundoDoChefe) => {
      const [, y] = this.perto(mundo, 40, 430, 90);
      const lado = this.ciclo % 2 ? 1 : -1;
      const x = LARGURA / 2 + lado * 260;
      this.rolar('baiacu-bola-c3', 40, [x, y - 90], [LARGURA - x, y + 40], this.antecedencia, 1.5);
      this.rolar('baiacu-bola-c3', 40, [LARGURA - x, limitar(y - 170, 60) + 60], [x, y - 40], this.antecedencia + 1.2, 1.5);
      this.leques(mundo, this.antecedencia + 1.9, this.tiros - 1, 0.24, 'espinho-c3', 140);
      return 3.8;
    },
  ];
}

/** Dona Maré Cheia: a chefona da praia, com ondas, redemoinho e o paredão de água. */
export class DonaMareCheia extends DoCeu {
  readonly nome = 'Dona Maré Cheia';
  readonly etapas = ['Maré subindo', 'Redemoinho', 'Ressaca'] as const;
  protected readonly corpo: [number, number] = [92, 66];
  protected readonly ajuda = { etapa: 1, tipo: 'nuvenzinha' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-mare');
  }

  protected mover() {
    this.pairar(75, 0.65, 16);
    this.img.setRotation(Math.sin(this.idade * 1.4) * 0.05);
  }

  protected golpes = [
    // fileiras de gotas, como ondas, com um vão
    (mundo: MundoDoChefe) => {
      this.cortinas(mundo, 3, 8, 0.8, 'gota-c3', 140);
      this.leques(mundo, this.antecedencia + 0.4, this.tiros - 2, 0.3, 'conchinha-c3', 150);
      return 3.8;
    },
    // o redemoinho puxa para um lado enquanto a água gira
    (mundo: MundoDoChefe) => {
      this.agendar(this.antecedencia, () => {
        const a = mundo.alvo(this.img.x, this.img.y);
        this.forcaDoPuxao = a.x < this.img.x ? 62 : -62;
        this.puxando = 1.8;
      });
      this.espiral(mundo, 3, this.tiros + 2, 0.34, 0.2, 'gota-c3', 115);
      return 3.6;
    },
    // chuva de conchas e, depois, o paredão de água com uma passagem
    (mundo: MundoDoChefe) => {
      this.chuva(mundo, this.tiros + 4, 0.13, 'conchinha-c3', 135, 0.22);
      const [, y] = this.perto(mundo, 40, 400, 90);
      const vao = limitar(mundo.alvos()[0].x + (Math.random() < 0.5 ? -120 : 120), 80);
      const t = this.antecedencia + 1.4;
      this.zona(0, y - 32, vao - 52, 64, t, 0.6, 0x4fa9c0, 0.9);
      this.zona(vao + 52, y - 32, LARGURA - vao - 52, 64, t, 0.6, 0x4fa9c0, 0.9);
      return 3.8;
    },
  ];
}

export const CHEFES_DA_COSTA = { concha: DonaConcha, siri: SargentoSiri, baiacu: CapitaoBaiacu, mare: DonaMareCheia };
