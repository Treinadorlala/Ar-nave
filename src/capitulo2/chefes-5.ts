/**
 * Chefes da Área 5 do capítulo 2 (O Fim do Céu). Todos vêm com um escudo a cada etapa,
 * que só cai a tiro (o escudo sai da própria vida deles). Todo golpe é avisado antes.
 */
import * as Phaser from 'phaser';
import { LARGURA, type Perfil } from '../config';
import { limitar } from '../chefes-de-elite';
import type { MundoDoChefe } from '../inimigos';
import { DoCeu, ROSA, TAU } from './base';

/** Senhorita Ampulheta: areia em colunas, tiros parados no ar e a virada. */
export class SenhoritaAmpulheta extends DoCeu {
  readonly nome = 'Senhorita Ampulheta';
  readonly etapas = ['Areia', 'Tempo parado', 'A virada'] as const;
  protected readonly corpo: [number, number] = [58, 76];
  private virada = 0;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-ampulheta');
  }

  protected mover(dt: number) {
    this.pairar(100, 0.6, 14);
    this.virada = Math.max(0, this.virada - dt);
    this.img.setRotation(this.virada > 0 ? (1 - this.virada) * TAU : 0);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      const [x] = this.perto(mundo);
      const lado = x < LARGURA / 2 ? 1 : -1;
      [x, limitar(x + lado * 125), limitar(x + lado * 250)].forEach((cx, i) =>
        this.zona(cx - 32, 100, 64, mundo.altura - 100, this.antecedencia + 0.2 + i * 0.7, 0.5, 0xe9c46a));
      this.leques(mundo, this.antecedencia + 1, this.tiros, 0.22, 'areia', 145);
      this.leques(mundo, this.antecedencia + 2, this.tiros, 0.22, 'areia', 145);
      return 3.4;
    },
    // os grãos ficam parados no céu e depois disparam juntos
    (mundo: MundoDoChefe) => {
      const n = this.tiros * 2;
      const lista = Array.from({ length: n }, (_, i): [number, number] => [28 + (i * (LARGURA - 56)) / (n - 1), 280 + (i % 2) * 70]);
      this.pontos(mundo, lista, 0.3, 'areia', 140, 0.09);
      return 3.2;
    },
    // vira de cabeça para baixo: uma cortina de cima e outra de baixo
    (mundo: MundoDoChefe) => {
      this.virada = 1;
      this.cortinas(mundo, 2, 7, 1.5, 'areia', 135);
      const vao = 1 + Math.floor(Math.random() * 4);
      this.marcar({
        t: -(this.antecedencia + 0.7),
        dura: 0.01,
        passo: (s, g, altura) => {
          if (s < 0) for (let i = 0; i < 7; i++) if (i !== vao && i !== vao + 1) g.fillStyle(ROSA, 0.9).fillTriangle(20 + i * 60 - 9, altura - 4, 20 + i * 60 + 9, altura - 4, 20 + i * 60, altura - 22);
        },
      });
      this.agendar(this.antecedencia + 0.7, () => {
        for (let i = 0; i < 7; i++) if (i !== vao && i !== vao + 1) mundo.atirar(20 + i * 60, mundo.altura + 12, -Math.PI / 2, 'areia', 120);
      });
      return 4;
    },
  ];
}

/** Seu Apontador: lascas em leque, lápis caindo e o rabisco que fecha o caminho. */
export class SeuApontador extends DoCeu {
  readonly nome = 'Seu Apontador';
  readonly etapas = ['Lascas', 'Lápis', 'Rabisco'] as const;
  protected readonly corpo: [number, number] = [68, 68];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-apontador');
    // no fácil os leques já estão no mínimo de 3 tiros: o acerto de ritmo que falta vai no descanso
    if (perfil.tirosLeque < 7) this.folego *= 1.5;
  }

  protected mover() {
    this.pairar(95, 0.8, 8);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++) this.leques(mundo, this.antecedencia + k * 0.5, this.tiros + (k % 2), 0.24, 'lasca-c2', 155);
      return 2.8;
    },
    (mundo: MundoDoChefe) => {
      const [x] = this.perto(mundo, 30);
      const lado = x < LARGURA / 2 ? 1 : -1;
      [x, limitar(x + lado * 110, 30), limitar(x + lado * 220, 30), limitar(x + lado * 55, 30)].forEach((cx, i) =>
        this.rolar('lapis', 18, [cx, -30], [cx, mundo.altura + 30], this.antecedencia + i * 0.5, 1.3));
      this.rodas(mundo, this.antecedencia + 0.8, this.tiros + 2, 0, 'lasca-c2', 110);
      this.rodas(mundo, this.antecedencia + 1.9, this.tiros + 2, 0.25, 'lasca-c2', 110);
      return 3.4;
    },
    // um zigue-zague risca o céu de cima a baixo
    (mundo: MundoDoChefe) => {
      const [, y] = this.perto(mundo, 40, 330, 90);
      const espelho = this.ciclo % 2 === 0;
      const xs = espelho ? [0, 260, 80, LARGURA] : [LARGURA, 140, 320, 0];
      const ys = [y - 190, y - 70, y + 40, y + 120];
      for (let i = 0; i < 3; i++) this.corte(xs[i], ys[i], xs[i + 1], ys[i + 1], this.antecedencia + 0.25 + i * 0.3);
      this.leques(mundo, this.antecedencia + 0.9, this.tiros, 0.2, 'lasca-c2', 150);
      this.leques(mundo, this.antecedencia + 1.8, this.tiros, 0.2, 'lasca-c2', 150);
      return 3.2;
    },
  ];
}

/** Irmãs Cata-Estrela: redes, arrastão em zigue-zague e a constelação. */
export class IrmasCataEstrela extends DoCeu {
  readonly nome = 'Irmãs Cata-Estrela';
  readonly etapas = ['Redes', 'Arrastão', 'Constelação'] as const;
  protected readonly corpo: [number, number] = [108, 56];
  protected readonly ajuda = { etapa: 1, tipo: 'selo' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-catadoras');
  }

  protected mover() {
    this.pairar(45, 0.7, 10);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 2; k++)
        this.agendar(k * 1.3, () => {
          const [x, y] = this.perto(mundo, 60, 330, 100);
          this.laco(mundo, x, y, 140, this.tiros + 4, 'no-de-rede', 75);
        });
      this.leques(mundo, this.antecedencia + 0.8, this.tiros - 1, 0.24, 'estrela-tiro', 145);
      return 3.4;
    },
    // o arrastão vai de um lado ao outro, descendo
    (mundo: MundoDoChefe) => {
      const [, y] = this.perto(mundo, 40, 420, 60);
      const lado = this.ciclo % 2 ? 1 : -1;
      for (let i = 0; i < 3; i++) {
        const s = i % 2 ? -lado : lado;
        this.rolar('rede', 28, [LARGURA / 2 - s * 240, y - 190 + i * 95], [LARGURA / 2 + s * 240, y - 95 + i * 95], this.antecedencia + i * 0.75, 1.5);
      }
      this.rodas(mundo, this.antecedencia + 0.9, this.tiros + 2, 0.15, 'no-de-rede', 105);
      return 3.6;
    },
    // pontos acendem e as linhas entre eles cortam o céu
    (mundo: MundoDoChefe) => {
      const [, y] = this.perto(mundo, 40, 340, 100);
      const p: [number, number][] = [[20, y - 150], [150 + Math.random() * 100, y - 40], [LARGURA - 20, y - 120], [70 + Math.random() * 60, y + 90], [LARGURA - 40, y + 60]];
      [[0, 1], [1, 2], [1, 3], [1, 4]].forEach(([a, b], i) => this.corte(...p[a], ...p[b], this.antecedencia + 0.25 + i * 0.35));
      this.pontos(mundo, p, 1.4, 'estrela-tiro', 150, 0.15);
      return 3.2;
    },
  ];
}

/** Capitão Poeira: nuvens que explodem, o rastro que fica e o sopro final. */
export class CapitaoPoeira extends DoCeu {
  readonly nome = 'Capitão Poeira';
  readonly etapas = ['Nuvens de pó', 'Rastro', 'Sopro final'] as const;
  protected readonly corpo: [number, number] = [72, 68];
  private sentido = 1;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-poeira');
  }

  protected mover() {
    this.pairar(110, 0.7, 24);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      const [x, y] = this.perto(mundo);
      const onde: [number, number][] = [[x, y], [limitar(x + 150, 60), y - 110], [limitar(x - 150, 60), y - 70]];
      onde.forEach(([px, py], i) => this.bomba(mundo, px, py, 50, this.antecedencia + 0.2 + i * 0.35, this.tiros - 2, 'poeira', 110, 0xbfae98, 0.45));
      return 3.2;
    },
    // o caminho por onde o avião passou fica sujo por um tempo
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 5; i++)
        this.agendar(i * 0.4, () => {
          const [x, y] = this.perto(mundo, 30, 300, 50);
          this.marcar({
            t: -this.antecedencia,
            dura: 1.3,
            passo: (t, g) => {
              if (t < 0) {
                g.lineStyle(3, ROSA, 0.9).strokeCircle(x, y, 30).fillStyle(ROSA, 0.14).fillCircle(x, y, 30);
                return;
              }
              g.fillStyle(0xbfae98, 0.85).fillCircle(x, y, 30).fillCircle(x - 14, y - 10, 18).fillCircle(x + 15, y + 8, 17);
              g.lineStyle(3, ROSA, 0.9).strokeCircle(x, y, 30);
            },
            fere: (px, py) => Math.hypot(px - x, py - y) < 30,
          });
        });
      this.leques(mundo, this.antecedencia + 0.8, this.tiros, 0.22, 'poeira', 140);
      this.leques(mundo, this.antecedencia + 2, this.tiros, 0.22, 'poeira', 140);
      return 3.4;
    },
    (mundo: MundoDoChefe) => {
      this.sentido = -this.sentido;
      this.ventania(this.sentido, 100, 2);
      for (let k = 0; k < 4; k++) this.leques(mundo, this.antecedencia + 0.2 + k * 0.5, this.tiros, 0.2, 'poeira', 150);
      return 3.8;
    },
  ];
}

/** Dom Envelope Negro: dobras que viram lâminas, selos pesados e o envelope que se abre. */
export class DomEnvelopeNegro extends DoCeu {
  readonly nome = 'Dom Envelope Negro';
  readonly etapas = ['Dobras', 'Selos pesados', 'Aberto'] as const;
  protected readonly corpo: [number, number] = [84, 60];
  protected readonly ajuda = { etapa: 2, tipo: 'carimbao' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-envelope');
  }

  protected mover() {
    this.pairar(85, 0.6, 12);
    this.img.setTexture(this.etapa >= 2 ? 'elite-envelope2' : 'elite-envelope');
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 2; k++)
        this.agendar(k * 1.1, () => {
          const [x, y] = this.perto(mundo, 30, 340, 60);
          const s = k ? -1 : 1;
          this.corte(x - 250 * s, y - 180, x + 250 * s, y + 180, this.antecedencia + 0.25);
          this.corte(0, y + 90, LARGURA, y + 90, this.antecedencia + 0.55);
        });
      this.leques(mundo, this.antecedencia + 0.8, this.tiros, 0.22, 'dobra', 150);
      this.leques(mundo, this.antecedencia + 2, this.tiros, 0.22, 'dobra', 150);
      return 3.4;
    },
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++)
        this.agendar(i * 0.6, () => {
          const [x] = this.perto(mundo, 36);
          this.rolar('selo-pesado', 28, [x, -40], [x, mundo.altura + 40], this.antecedencia, 1.4);
        });
      this.rodas(mundo, this.antecedencia + 1, this.tiros + 4, 0, 'dobra', 110);
      this.rodas(mundo, this.antecedencia + 2.2, this.tiros + 4, 0.25, 'dobra', 110);
      return 3.6;
    },
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++) {
        this.rodas(mundo, this.antecedencia + k * 0.8, this.tiros + 8, k * 0.13, 'dobra', 112);
        this.leques(mundo, this.antecedencia + 0.4 + k * 0.8, this.tiros - 2, 0.2, 'bolinha', 165);
      }
      return 3.8;
    },
  ];
}

/** Carteiro do Amanhã: tiros atrasados, o seu caminho repetido e o futuro em dobro. */
export class CarteiroDoAmanha extends DoCeu {
  readonly nome = 'Carteiro do Amanhã';
  readonly etapas = ['Atrasados', 'Caminho repetido', 'Futuro em dobro'] as const;
  protected readonly corpo: [number, number] = [60, 72];
  private rastro: [number, number][] = [];
  private gravando = 0;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-amanha');
  }

  protected mover() {
    this.pairar(115, 0.9, 16);
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    super.agir(dt, mundo);
    this.gravando -= dt;
    if (this.gravando <= 0) {
      this.gravando = 0.35;
      this.rastro = [...this.rastro, this.perto(mundo, 30, 260, 40)].slice(-6);
    }
  }

  protected golpes = [
    // as cartas ficam paradas e só depois partem
    (mundo: MundoDoChefe) => {
      for (let leva = 0; leva < 2; leva++)
        this.agendar(leva, () => {
          const n = this.tiros;
          const lista = Array.from({ length: n }, (_, i): [number, number] => {
            const a = Math.PI * (0.05 + (0.9 * i) / (n - 1));
            return [this.img.x + Math.cos(a) * 130, this.img.y + Math.sin(a) * 90];
          });
          this.pontos(mundo, lista, 0.2, 'carta-tiro', 150, 0.07);
        });
      return 3.2;
    },
    // o que você acabou de voar volta para pegar
    (mundo: MundoDoChefe) => {
      this.rastro.forEach(([x, y], i) => this.bomba(mundo, x, y, 34, this.antecedencia + 0.3 + i * 0.3, 0, 'carta-tiro', 100, 0x9fd8ff));
      this.leques(mundo, this.antecedencia + 0.5, this.tiros, 0.22, 'carta-tiro', 145);
      this.leques(mundo, this.antecedencia + 1.5, this.tiros, 0.22, 'carta-tiro', 145);
      return 3.4;
    },
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++) {
        const t = this.antecedencia + k * 0.75;
        this.leques(mundo, t, this.tiros, 0.22, 'carta-tiro', 140);
        this.agendar(t + 0.2, () => {
          const x = LARGURA - this.img.x;
          const y = this.img.y;
          const a = mundo.alvo(x, y);
          const mira = Math.atan2(a.y - y, a.x - x);
          for (let i = 0; i < this.tiros - 1; i++) mundo.atirar(x, y, mira + (i - (this.tiros - 2) / 2) * 0.22, 'bolinha', 140);
        });
      }
      this.marcar({
        t: -this.antecedencia,
        dura: 2.4,
        // o "outro carteiro", do futuro, do outro lado
        passo: (t, g) => g.lineStyle(3, t < 0 ? ROSA : 0x9fd8ff, 0.9).strokeCircle(LARGURA - this.img.x, this.img.y, 44 + Math.sin(this.idade * 10) * 4),
      });
      return 3.4;
    },
  ];
}

/** Madame Borracha, super chefona do capítulo, em cinco etapas. */
export class MadameBorracha extends DoCeu {
  readonly nome = 'Madame Borracha';
  readonly etapas = ['Apaga-tudo', 'Farelos', 'Endereços em branco', 'Borrão gigante', 'O céu em branco'] as const;
  protected readonly corpo: [number, number] = [96, 80];
  protected readonly ajuda = { etapa: 1, tipo: 'traca' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-borracha');
  }

  protected mover() {
    this.pairar(75, 0.55, 14);
    this.img.setTexture(this.etapa >= 3 ? 'elite-borracha2' : 'elite-borracha');
  }

  protected golpes = [
    // faixas apagadas: primeiro em pé, depois deitada
    (mundo: MundoDoChefe) => {
      const [x, y] = this.perto(mundo, 40, 340, 80);
      this.zona(x - 40, 100, 80, mundo.altura - 100, this.antecedencia + 0.25, 0.6, 0xfdfaf4, 0.96);
      this.zona(0, y - 36, LARGURA, 72, this.antecedencia + 1.25, 0.6, 0xfdfaf4, 0.96);
      this.leques(mundo, this.antecedencia + 0.7, this.tiros + 1, 0.2, 'farelo', 145);
      this.leques(mundo, this.antecedencia + 1.9, this.tiros + 1, 0.2, 'farelo', 145);
      return 3.2;
    },
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 5; k++) this.leques(mundo, this.antecedencia + k * 0.45, 2 + (k % 2), 0.3, 'farelo', 165);
      this.rodas(mundo, this.antecedencia + 1.4, this.tiros + 6, 0, 'farelo', 100);
      return 3.6;
    },
    // envelopes em branco carimbam o céu
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++)
        this.agendar(i * 0.6, () => {
          const [x, y] = this.perto(mundo, 56, 320, 60);
          this.zona(x - 54, y - 36, 108, 72, this.antecedencia, 0.4, 0xfdfaf4, 0.96);
        });
      this.rodas(mundo, this.antecedencia + 1, this.tiros + 5, 0.15, 'bolinha', 110);
      this.rodas(mundo, this.antecedencia + 2.4, this.tiros + 5, 0.4, 'bolinha', 110);
      return 3.6;
    },
    (mundo: MundoDoChefe) => {
      const [x, y] = this.perto(mundo, 70, 380, 90);
      this.bomba(mundo, x, y, 110, this.antecedencia + 0.7, this.tiros + 9, 'farelo', 105, 0xfdfaf4, 0.7);
      this.agendar(1.6, () => {
        const [a, b] = this.perto(mundo, 70, 380, 90);
        this.bomba(mundo, a, b, 90, this.antecedencia + 0.5, this.tiros + 5, 'farelo', 110, 0xfdfaf4, 0.6);
      });
      return 3.6;
    },
    // quase tudo apaga; sobra um corredor, marcado com calma antes, que muda de lugar uma vez
    (mundo: MundoDoChefe) => {
      const largo = 110;
      const x1 = 40 + Math.random() * (LARGURA - largo - 80);
      const x2 = x1 > (LARGURA - largo) / 2 ? x1 - 90 : x1 + 90;
      const topo = 100;
      const aviso = this.antecedencia + 0.9;
      const onde = (t: number) => x1 + (x2 - x1) * Phaser.Math.Clamp((t - 1) / 0.9, 0, 1);
      this.marcar({
        t: -aviso,
        dura: 2.6,
        passo: (t, g, altura) => {
          const x = onde(t);
          if (t < 0) {
            g.fillStyle(ROSA, 0.16).fillRect(0, topo, x, altura - topo).fillRect(x + largo, topo, LARGURA - x - largo, altura - topo);
            g.lineStyle(4, 0x7ae0b8, 1).strokeRect(x, topo, largo, altura - topo);
            // a seta mostra para onde o corredor vai
            const s = x2 > x1 ? 1 : -1;
            g.lineBetween(x + largo / 2 - 14 * s, altura - 60, x + largo / 2 + 14 * s, altura - 46).lineBetween(x + largo / 2 + 14 * s, altura - 46, x + largo / 2 - 14 * s, altura - 32);
            return;
          }
          g.fillStyle(0xfdfaf4, 0.95).fillRect(0, topo, x, altura - topo).fillRect(x + largo, topo, LARGURA - x - largo, altura - topo);
          g.lineStyle(4, ROSA, 0.95).lineBetween(x, topo, x, altura).lineBetween(x + largo, topo, x + largo, altura);
        },
        fere: (px, py, t) => py > topo && (px < onde(t) - 4 || px > onde(t) + largo + 4),
      });
      this.leques(mundo, aviso + 0.3, this.tiros - 3, 0.4, 'farelo', 110);
      this.leques(mundo, aviso + 2.2, this.tiros - 3, 0.4, 'farelo', 110);
      return 4.4;
    },
  ];
}
