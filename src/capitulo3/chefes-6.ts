/**
 * Chefes da área 6 do capítulo 3 (vulcão), a última. Todo golpe começa depois do aviso.
 * Todos vêm com um escudo a cada etapa, como os da última área do capítulo 2 (ver `Fase.ts`).
 */
import * as Phaser from 'phaser';
import { LARGURA, type Perfil } from '../config';
import { limitar } from '../chefes-de-elite';
import { DoCeu, ROSA } from '../capitulo2/base';
import type { MundoDoChefe } from '../inimigos';
import { som } from '../som';

/** Um objeto que vai atrás do avião, virando devagar, e some depois de `dura` segundos. */
type Persegue = { x: number; y: number; rumo: number; antes: number };

abstract class DoVulcao extends DoCeu {
  protected perseguidor(mundo: MundoDoChefe, textura: string, x: number, y: number, velocidade: number, dura: number, aviso = this.antecedencia) {
    const p: Persegue = { x, y, rumo: Math.PI / 2, antes: 0 };
    const m = this.marcar(
      {
        t: -aviso,
        dura,
        passo: (t, g) => {
          if (t < 0) {
            g.lineStyle(3, ROSA, 0.9).strokeCircle(x, y, 14 + Math.sin(t * 12) * 3);
            g.fillStyle(ROSA, 0.2).fillCircle(x, y, 14);
            return;
          }
          const dt = Math.max(0, t - p.antes);
          p.antes = t;
          const a = mundo.alvo(p.x, p.y);
          const quer = Math.atan2(a.y - p.y, a.x - p.x);
          const diferenca = Phaser.Math.Angle.Wrap(quer - p.rumo);
          // vira pouco: dá para fugir fazendo a curva
          p.rumo += Math.sign(diferenca) * Math.min(Math.abs(diferenca), 1.5 * dt);
          p.x += Math.cos(p.rumo) * velocidade * dt;
          p.y += Math.sin(p.rumo) * velocidade * dt;
          m.img!.setVisible(true).setPosition(p.x, p.y).setRotation(p.rumo - Math.PI / 2);
        },
        fere: (px, py) => Math.hypot(px - p.x, py - p.y) < 17,
      },
      textura,
    );
  }

  /** Cone que avisa e depois solta um leque cheio para baixo, na direção do avião. */
  protected cone(mundo: MundoDoChefe, t: number, quantos: number, abertura: number, textura: string, velocidade: number) {
    this.agendar(t, () => {
      const x = this.img.x;
      const y = this.img.y + 40;
      const a = mundo.alvo(x, y);
      const mira = Math.atan2(a.y - y, a.x - x);
      const n = Math.max(3, Math.round(quantos));
      const meia = (abertura * (n - 1)) / 2;
      this.marcar({
        t: -this.antecedencia,
        dura: 0.01,
        passo: (s, g) => {
          if (s >= 0) return;
          const ponta = (lado: number) => [x + Math.cos(mira + lado * meia) * 620, y + Math.sin(mira + lado * meia) * 620] as const;
          const [ax, ay] = ponta(-1);
          const [bx, by] = ponta(1);
          g.fillStyle(ROSA, 0.13).fillTriangle(x, y, ax, ay, bx, by);
          g.lineStyle(3, ROSA, 0.9).lineBetween(x, y, ax, ay).lineBetween(x, y, bx, by);
        },
      });
      this.agendar(this.antecedencia, () => {
        for (let i = 0; i < n; i++) mundo.atirar(x, y, mira - meia + i * abertura, textura, velocidade);
      });
    });
  }
}

/**
 * Para onde vai a pedra que sai de `de` e passa por `por`: atravessa até o outro lado sempre na mesma
 * velocidade (sem isto, com o avião perto da borda de saída, ela disparava).
 */
function travessia(de: [number, number], por: [number, number]): [[number, number], number] {
  const estica = (LARGURA + 80) / Math.max(80, Math.abs(por[0] - de[0]));
  const ate: [number, number] = [de[0] + (por[0] - de[0]) * estica, de[1] + (por[1] - de[1]) * estica];
  return [ate, Math.max(1.4, Math.hypot(ate[0] - de[0], ate[1] - de[1]) / 320)];
}

/** Seu Carvão: brasas em leque, pedras que acendem e estouram e a fumaça em colunas. */
export class SeuCarvao extends DoVulcao {
  readonly nome = 'Seu Carvão';
  readonly etapas = ['Brasas soltas', 'Pedras acesas', 'Fumaceira'] as const;
  protected readonly corpo: [number, number] = [84, 72];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-carvao');
  }

  protected mover() {
    this.pairar(68, 0.6, 12);
    this.img.setRotation(Math.sin(this.idade * 1.3) * 0.05);
  }

  protected golpes = [
    // brasas em leque, alternando largo e fechado
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 5; k++) this.leques(mundo, this.antecedencia + k * 0.52, this.tiros + (k % 2 ? -1 : 0), k % 2 ? 0.3 : 0.2, 'brasa-c3f', 140 + (k % 2) * 22);
      this.rodas(mundo, this.antecedencia + 1.4, this.tiros + 5, 0.3, 'brasa-c3f', 108);
      return 3.6;
    },
    // pedras que acendem perto do avião e estouram em roda
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++)
        this.agendar(i * 0.8, () => {
          const [ax, ay] = this.perto(mundo, 55, mundo.altura * 0.42, 120);
          const x = i % 2 ? limitar(LARGURA - ax, 55) : ax;
          this.bomba(mundo, x, ay, 40, this.antecedencia, this.tiros + 1, 'lasca-c3f', 116, 0xf08a2e);
        });
      this.leques(mundo, this.antecedencia + 1.6, this.tiros - 2, 0.25, 'brasa-c3f', 154);
      return 4.1;
    },
    // colunas de fumaça, uma de cada vez, sempre sobrando lugar ao lado
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++)
        this.agendar(i * 0.75, () => {
          const [ax] = this.perto(mundo, 40, 320, 70);
          const x = i % 2 ? limitar(LARGURA - ax, 40) : ax;
          this.zona(x - 33, this.img.y + 60, 66, mundo.altura - this.img.y - 60, this.antecedencia, 0.55, 0x5a4a44, 0.8);
        });
      for (const t of [0.6, 1.8, 2.8]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.3, 'brasa-c3f', 146);
      return 4.2;
    },
  ];
}

/** Dona Pimenta: sementes ardidas, o espirro em cone e as pimentinhas que perseguem. */
export class DonaPimenta extends DoVulcao {
  readonly nome = 'Dona Pimenta';
  readonly etapas = ['Sementes ardidas', 'Espirro', 'Pimentinhas atrevidas'] as const;
  protected readonly corpo: [number, number] = [64, 86];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-pimenta');
  }

  protected mover() {
    this.pairar(72, 0.66, 16);
    this.img.setRotation(Math.sin(this.idade * 2) * 0.07);
  }

  protected golpes = [
    // rodas de sementes que giram, com leques no meio
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 4; k++) this.rodas(mundo, this.antecedencia + k * 0.6, this.tiros + 5, k * 0.27, 'semente-c3f', 112 + k * 8);
      for (const t of [0.9, 2.1]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.21, 'semente-c3f', 166);
      return 3.6;
    },
    // o espirro: um cone marcado, depois cheio de sementes
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++) this.cone(mundo, i * 0.95, this.tiros + 4, 0.1, 'semente-c3f', 176);
      this.rodas(mundo, this.antecedencia + 1.5, this.tiros + 3, 0.5, 'semente-c3f', 104);
      return 4;
    },
    // as pimentinhas vão atrás do avião
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++)
        this.agendar(i * 0.55, () => {
          const lado = i % 2 ? 1 : -1;
          this.perseguidor(mundo, 'pimenta-c3f', limitar(this.img.x + lado * 70, 30), this.img.y + 30, 132, 3);
        });
      for (const t of [1, 2.3]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.3, 'semente-c3f', 150);
      return 4.3;
    },
  ];
}

/** Irmãos Pedra-Pomes: a pedrona que vai e volta, as lascas e a prensa. */
export class IrmaosPedraPomes extends DoVulcao {
  readonly nome = 'Irmãos Pedra-Pomes';
  readonly etapas = ['Peteca de pedra', 'Chuva de lascas', 'Prensa'] as const;
  protected readonly corpo: [number, number] = [112, 68];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-pomes');
  }

  protected mover() {
    this.pairar(48, 0.6, 14);
    this.img.setRotation(Math.sin(this.idade * 2.6) * 0.05);
  }

  protected golpes = [
    // rebatem a pedrona de um lado para o outro, mirando no avião
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 1.05, () => {
          const [ax, ay] = this.perto(mundo, 60, mundo.altura * 0.4, 100);
          const da = i % 2 ? LARGURA + 40 : -40;
          const y0 = this.img.y + 50;
          const [ate, dura] = travessia([da, y0], [ax, ay]);
          this.rolar('pedrona-c3f', 25, [da, y0], ate, this.antecedencia + 0.25, dura, 0, i % 2 ? -5 : 5);
        });
      for (const t of [0.8, 2.3]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.24, 'lasca-c3f', 150);
      return 4.4;
    },
    // lascas caindo por toda parte
    (mundo: MundoDoChefe) => {
      this.chuva(mundo, this.tiros * 3.5, 0.11, 'lasca-c3f', 152, 0.3);
      for (const t of [1, 2.2]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.26, 'lasca-c3f', 162);
      return 3.8;
    },
    // a prensa fecha dos dois lados e deixa um corredor
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 2; i++)
        this.agendar(i * 1.75, () => {
          const [ax] = this.perto(mundo, 80, 320, 70);
          // o corredor nunca fica longe demais de onde o avião está
          const meio = limitar(ax + (i % 2 ? 1 : -1) * 60, 90);
          const topo = this.img.y + 80;
          const esquerda = meio - 80;
          const direita = meio + 80;
          if (esquerda > 8) this.zona(0, topo, esquerda, mundo.altura - topo, this.antecedencia + 0.4, 0.6, 0x8a6a5a);
          if (direita < LARGURA - 8) this.zona(direita, topo, LARGURA - direita, mundo.altura - topo, this.antecedencia + 0.4, 0.6, 0x8a6a5a);
        });
      for (const t of [1.2, 2.9]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.16, 'lasca-c3f', 150);
      return 4.2;
    },
  ];
}

/** Capitão Fumaça: os canos que sopram, as engrenagens quentes e a descarga de pressão. */
export class CapitaoFumaca extends DoVulcao {
  readonly nome = 'Capitão Fumaça';
  readonly etapas = ['Canos que sopram', 'Engrenagens quentes', 'Descarga'] as const;
  protected readonly corpo: [number, number] = [90, 82];
  private lado = 1;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-fumaca');
  }

  protected mover() {
    this.pairar(60, 0.52, 8);
  }

  protected golpes = [
    // jatos de fumaça saindo de um lado e do outro
    (mundo: MundoDoChefe) => {
      this.lado = -this.lado;
      for (let i = 0; i < 4; i++)
        this.agendar(i * 0.7, () => {
          const [, ay] = this.perto(mundo, 40, 320, 80);
          const daEsquerda = (i % 2 === 0) === this.lado > 0;
          this.zona(daEsquerda ? 0 : LARGURA - 250, ay - 27, 250, 54, this.antecedencia, 0.55, 0x8a8290, 0.8);
        });
      for (const t of [0.8, 2]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.22, 'fumo-c3f', 148);
      return 4;
    },
    // engrenagens cruzando em alturas diferentes
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++)
        this.agendar(i * 0.62, () => {
          const [, ay] = this.perto(mundo, 40, 330, 90);
          const y = Phaser.Math.Clamp(ay + [0, -80, 80, 0][i], 290, mundo.altura - 80);
          const daEsquerda = i % 2 === 0;
          this.rolar('engrenagem-c3f', 22, [daEsquerda ? -34 : LARGURA + 34, y], [daEsquerda ? LARGURA + 34 : -34, y], this.antecedencia, 1.7, 0, daEsquerda ? 6 : -6);
        });
      for (const t of [0.7, 2.1]) this.rodas(mundo, this.antecedencia + t, this.tiros + 5, t, 'fumo-c3f', 112);
      return 4.1;
    },
    // a pressão escapa toda de uma vez
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, Math.max(3, Math.round(this.tiros / 2)), 12, 0.21, 0.2, 'fumo-c3f', 124);
      for (const t of [0.6, 1.5, 2.3]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.2, 'brasa-c3f', 168);
      this.agendar(this.antecedencia + 1.4, () => som.explosao());
      return 4;
    },
  ];
}

/** Dona Caldeira, a super chefona: cinco etapas, a quarta com um golpe de cada área. */
export class DonaCaldeira extends DoVulcao {
  readonly nome = 'Dona Caldeira';
  readonly etapas = ['Jatos de lava', 'Tampa que cai', 'Transbordou', 'Lembranças', 'Erupção'] as const;
  protected readonly corpo: [number, number] = [118, 100];
  protected readonly ajuda = { etapa: 2, tipo: 'abelha' as const };
  private lado = 1;
  /** qual lembrança vem agora */
  private lembranca = 0;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-caldeira');
  }

  protected mover() {
    this.pairar(36, 0.42, 6);
    this.img.setRotation(Math.sin(this.idade * 1.4) * 0.04);
  }

  /** Uma coluna de lava: avisa, depois sobe. */
  private coluna(x: number, altura: number) {
    this.zona(x - 29, this.img.y + 84, 58, altura - this.img.y - 84, this.antecedencia + 0.1, 0.5, 0xf08a2e, 0.92);
  }

  /** As lembranças das cinco áreas, na ordem em que o carteiro passou por elas. */
  private readonly lembrancas = [
    // praia: o vento puxa e a maré vem com um vão
    (mundo: MundoDoChefe) => {
      this.lado = -this.lado;
      this.ventania(this.lado, 56, 2.2);
      this.cortinas(mundo, 3, 8, 0.8, 'brasa-c3f', 130);
    },
    // mata: raízes marcadas que sobem
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++) this.agendar(i * 0.6, () => this.coluna(this.perto(mundo, 34, 330, 70)[0], mundo.altura));
    },
    // serra: bolas de neve rolando
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.8, () => {
          const [ax, ay] = this.perto(mundo, 40, 340, 80);
          const x0 = i % 2 ? LARGURA + 40 : -40;
          const [ate, dura] = travessia([x0, 260], [ax, ay]);
          this.rolar('pedrona-c3f', 25, [x0, 260], ate, this.antecedencia + 0.2, dura, 0, 4);
        });
    },
    // deserto: o anel que se fecha, como o das miragens
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 2; i++)
        this.agendar(i * 1.3, () => {
          const [ax, ay] = this.perto(mundo, 90, mundo.altura * 0.5, 130);
          this.laco(mundo, ax, ay, 150, this.tiros + 7, 'semente-c3f', 88);
        });
    },
    // tempestade: os raios, agora de lava
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++)
        this.agendar(i * 0.55, () => {
          const [ax, ay] = this.perto(mundo, 46, 330, 60);
          this.bomba(mundo, i % 2 ? limitar(LARGURA - ax, 46) : ax, ay, 36, this.antecedencia, 0, 'brasa-c3f', 0, 0xfff2a8);
        });
    },
  ];

  protected golpes = [
    // jatos de lava marcados onde o avião está, e o leque de brasas
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 5; i++)
        this.agendar(i * 0.6, () => {
          const [ax] = this.perto(mundo, 34, 330, 70);
          this.coluna(i % 2 ? limitar(LARGURA - ax, 34) : ax, mundo.altura);
        });
      for (const t of [0.9, 2.2]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.23, 'brasa-c3f', 152);
      return 4.2;
    },
    // a tampa pula e cai em cima do avião, espalhando lascas
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 1.15, () => {
          const [ax, ay] = this.perto(mundo, 60, mundo.altura * 0.45, 130);
          this.marcar({
            t: -this.antecedencia,
            dura: 0.01,
            passo: (t, g) => {
              if (t < 0) g.lineStyle(3, ROSA, 0.7).lineBetween(this.img.x, this.img.y - 60, ax, ay);
            },
          });
          this.bomba(mundo, ax, ay, 58, this.antecedencia, this.tiros + 4, 'lasca-c3f', 112, 0xc9a43a);
        });
      for (const t of [0.6, 1.8]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.26, 'brasa-c3f', 156);
      return 4.3;
    },
    // o caldo derrama em fileiras, com um vão que anda
    (mundo: MundoDoChefe) => {
      this.cortinas(mundo, 6, 9, 0.6, 'brasa-c3f', 140);
      for (const t of [1.3, 2.9]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.3, 'lasca-c3f', 164);
      return 4.3;
    },
    // duas lembranças por vez, na ordem das áreas
    (mundo: MundoDoChefe) => {
      const n = this.lembrancas.length;
      const primeira = this.lembranca++ % n;
      this.lembrancas[primeira](mundo);
      for (const t of [1.1, 2.5]) this.leques(mundo, this.antecedencia + t, this.tiros - 2, 0.24, 'brasa-c3f', 150);
      return 4;
    },
    // a erupção: a lava fecha os lados e sobra um corredor, com brasas caindo nele
    (mundo: MundoDoChefe) => {
      this.lado = -this.lado;
      const meio = LARGURA / 2 + this.lado * 74;
      const topo = this.img.y + 84;
      this.zona(0, topo, meio - 78, mundo.altura - topo, this.antecedencia + 0.45, 2, 0xf08a2e, 0.9);
      this.zona(meio + 78, topo, LARGURA - meio - 78, mundo.altura - topo, this.antecedencia + 0.45, 2, 0xf08a2e, 0.9);
      for (let k = 0; k < Math.round(this.tiros * 1.6); k++)
        this.agendar(this.antecedencia + 0.5 + k * 0.2, () => mundo.atirar(meio - 60 + Math.random() * 120, this.img.y + 60, Math.PI / 2, 'brasa-c3f', 160));
      this.rodas(mundo, this.antecedencia + 3, this.tiros + 8, 0.2, 'lasca-c3f', 112);
      this.agendar(this.antecedencia + 0.45, () => som.explosao());
      return 4.6;
    },
  ];
}

export const CHEFES_DO_VULCAO = { carvao: SeuCarvao, pimenta: DonaPimenta, pomes: IrmaosPedraPomes, fumaca: CapitaoFumaca, caldeira: DonaCaldeira };
