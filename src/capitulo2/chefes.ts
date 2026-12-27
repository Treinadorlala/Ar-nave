/**
 * Chefes da Área 1 do capítulo 2. Um golpe novo por etapa, sempre avisado antes.
 * Cada um é "gêmeo" de um chefe do capítulo 1 (Balão, Rainha, Baleia e Maestro):
 * a quantidade de tiros por segundo fica parecida e o que muda é o jeito de desviar.
 */
import * as Phaser from 'phaser';
import { LARGURA, type Perfil, type TipoInimigo } from '../config';
import { DeElite, limitar } from '../chefes-de-elite';
import type { MundoDoChefe } from '../inimigos';
import { som } from '../som';

const ROSA = 0xe8447a;
const TAU = Math.PI * 2;

/** Alguns chefes chamam ajudantes numa das etapas, como os gêmeos deles. */
abstract class DoCeu extends DeElite {
  protected abstract readonly ajuda: { etapa: number; tipo: TipoInimigo } | null;
  private esperaReforco = 2;

  protected agir(dt: number, mundo: MundoDoChefe) {
    super.agir(dt, mundo);
    if (!this.ajuda || this.etapa !== this.ajuda.etapa || this.img.y < 180) return;
    this.esperaReforco -= dt;
    if (this.esperaReforco > 0) return;
    mundo.chamar(this.ajuda.tipo, this.perfil.nuvensReforco);
    this.esperaReforco = this.perfil.reforco;
  }
}

/** Dona Neblina: véu que desce num lado, cortina de gotas e redemoinho de névoa. */
export class DonaNeblina extends DoCeu {
  readonly nome = 'Dona Neblina';
  readonly etapas = ['Véu', 'Garoa', 'Redemoinho'] as const;
  protected readonly corpo: [number, number] = [70, 66];
  protected readonly ajuda = { etapa: 1, tipo: 'nuvenzinha' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-neblina');
  }

  protected mover() {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.7) * 95;
    if (this.img.y >= 180) this.img.y = 186 + Math.sin(this.idade * 1.6) * 14;
  }

  /** Um lado do céu (quase a metade) é coberto pelo véu. */
  private veu(lado: number, aviso: number) {
    const largo = LARGURA * 0.45;
    const x0 = lado < 0 ? 0 : LARGURA - largo;
    this.marcar({
      t: -aviso,
      dura: 1.1,
      passo: (t, g, altura) => {
        if (t < 0) {
          g.fillStyle(ROSA, 0.14).fillRect(x0, 0, largo, altura);
          g.lineStyle(3, ROSA, 0.9).strokeRect(x0 + 2, altura - 18, largo - 4, 16);
          return;
        }
        const pe = altura * Math.min(1, t / 0.22);
        g.fillStyle(0xdcd6f2, 0.78).fillRect(x0, 0, largo, pe);
        for (let i = 0; i < 6; i++) g.fillStyle(0xf4f1ff, 0.95).fillCircle(x0 + 15 + i * 30, pe + Math.sin(t * 14 + i) * 5, 19);
        g.lineStyle(4, ROSA, 0.95).lineBetween(lado < 0 ? largo : x0, 0, lado < 0 ? largo : x0, pe);
      },
      fere: (x, y, t) => x > x0 && x < x0 + largo && y < Math.min(1, t / 0.22) * 2000,
    });
  }

  protected golpes = [
    // o véu cai no lado em que o avião está, e um leque empurra para o outro
    (mundo: MundoDoChefe) => {
      const alvo = mundo.alvo(this.img.x, this.img.y);
      this.veu(alvo.x < LARGURA / 2 ? -1 : 1, this.antecedencia + 0.35);
      this.agendar(this.antecedencia + 0.9, () => this.leque(mundo, Math.max(3, this.tiros - 4), 0.26, 'gota-neblina', 140));
      return 2.6;
    },
    // duas cortinas de gotas, cada uma com um vão para passar
    (mundo: MundoDoChefe) => {
      let vao = 1 + Math.floor(Math.random() * 3);
      for (let fileira = 0; fileira < 2; fileira++) {
        const meu = vao;
        this.agendar(this.antecedencia + fileira * 0.8, () => {
          for (let i = 0; i < 6; i++) if (i !== meu && i !== meu + 1) mundo.atirar(30 + i * 68, this.img.y + 30, Math.PI / 2, 'gota-neblina', 140);
        });
        vao = Phaser.Math.Clamp(vao + (Math.random() < 0.5 ? -1 : 1), 0, 4);
      }
      return 3.6;
    },
    // o redemoinho: dois braços girando
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 7; k++) this.agendar(this.antecedencia + k * 0.3, () => this.roda(mundo, 2, k * 0.45, 'fiapo', 120));
      return 4;
    },
  ];
}

/** Senhor Cachecol: chicotada de um lado ao outro, laços que fecham e nevasca de fiapos. */
export class SenhorCachecol extends DoCeu {
  readonly nome = 'Senhor Cachecol';
  readonly etapas = ['Chicotada', 'Laços', 'Nevasca de lã'] as const;
  protected readonly corpo: [number, number] = [62, 74];
  protected readonly ajuda = { etapa: 2, tipo: 'corvo' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-cachecol');
  }

  protected mover() {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.9) * 105;
    this.img.setRotation(Math.sin(this.idade * 2.1) * 0.08);
  }

  protected golpes = [
    // uma faixa de lado a lado, na altura do avião, e depois os fiapos
    (mundo: MundoDoChefe) => {
      const alvo = mundo.alvo(this.img.x, this.img.y);
      const y = Phaser.Math.Clamp(alvo.y, 300, mundo.altura - 50);
      const daEsquerda = this.ciclo % 2 === 0;
      this.corte(daEsquerda ? 0 : LARGURA, y, daEsquerda ? LARGURA : 0, y, this.antecedencia + 0.3);
      this.agendar(this.antecedencia + 0.7, () => this.leque(mundo, Math.max(3, this.tiros - 3), 0.24, 'fiapo', 165));
      return 2.6;
    },
    // um laço de fiapos que se fecha em volta do avião, com uma abertura
    (mundo: MundoDoChefe) => {
      const alvo = mundo.alvo(this.img.x, this.img.y);
      const cx = limitar(alvo.x, 60);
      const cy = Phaser.Math.Clamp(alvo.y, 320, mundo.altura - 90);
      const quantos = this.tiros + 5;
      const buraco = Math.floor(Math.random() * quantos);
      this.marcar({
        t: -this.antecedencia,
        dura: 0.01,
        passo: (t, g) => {
          if (t < 0) g.lineStyle(3, ROSA, 0.9).strokeCircle(cx, cy, 150).lineStyle(18, ROSA, 0.14).strokeCircle(cx, cy, 150);
        },
      });
      this.agendar(this.antecedencia, () => {
        for (let i = 0; i < quantos; i++) {
          if ((i - buraco + quantos) % quantos < 3) continue;
          const a = (i * TAU) / quantos;
          mundo.atirar(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150, a + Math.PI, 'fiapo', 70);
        }
      });
      return 3.2;
    },
    // fiapos caindo como neve, balançando
    (mundo: MundoDoChefe) => {
      const quantos = this.tiros * 2 + 2;
      for (let k = 0; k < quantos; k++)
        this.agendar(this.antecedencia + k * 0.12, () => mundo.atirar(20 + Math.random() * (LARGURA - 40), -10, Math.PI / 2 + Math.sin(k) * 0.25, 'fiapo', 115));
      return 3.6;
    },
  ];
}

/** Irmãos Granizo: pedras alternadas, peteca entre os dois e avalanche dupla. */
export class IrmaosGranizo extends DoCeu {
  readonly nome = 'Irmãos Granizo';
  readonly etapas = ['Um de cada vez', 'Peteca', 'Avalanche dupla'] as const;
  protected readonly corpo: [number, number] = [108, 54];
  protected readonly ajuda = null;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-granizo');
  }

  protected mover() {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.55) * 40;
    if (this.img.y >= 180) this.img.y = 186 + Math.sin(this.idade * 2.4) * 8;
  }

  /** Um irmão atira de um lado, o outro responde do outro. */
  private jogar(mundo: MundoDoChefe, lado: number, quantos: number) {
    const x = this.img.x + lado * 66;
    const y = this.img.y + 24;
    const alvo = mundo.alvo(x, y);
    const mira = Math.atan2(alvo.y - y, alvo.x - x);
    for (let i = 0; i < quantos; i++) mundo.atirar(x, y, mira + (i - (quantos - 1) / 2) * 0.23, 'pedra-gelo', 160);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 4; k++) this.agendar(this.antecedencia + k * 0.45, () => this.jogar(mundo, k % 2 ? 1 : -1, 2));
      return 3;
    },
    // a pedrona vai e volta, cada vez mais baixo, quicando
    (mundo: MundoDoChefe) => {
      const alturas = [0.45, 0.62, 0.8];
      alturas.forEach((parte, i) => {
        const y = mundo.altura * parte;
        const esquerda: [number, number] = [-30, y];
        const direita: [number, number] = [LARGURA + 30, y + 60];
        this.rolar('granizo-grande', 22, i % 2 ? direita : esquerda, i % 2 ? esquerda : direita, this.antecedencia + i * 0.65, 1.7, 46);
      });
      this.agendar(this.antecedencia + 1.2, () => this.jogar(mundo, 0, this.tiros));
      return 3;
    },
    // duas levas de pedras em coluna, com o vão mudando de lugar
    (mundo: MundoDoChefe) => {
      let vao = Math.floor(Math.random() * 5);
      for (let leva = 0; leva < 2; leva++) {
        for (let i = 0; i < 7; i++) {
          if (i === vao || i === vao + 1) continue;
          const x = 26 + i * 58;
          this.rolar('granizo-grande', 22, [x, -30], [x, mundo.altura + 30], this.antecedencia + leva * 1.2, 1.7);
        }
        vao = (vao + 3) % 6;
      }
      this.agendar(this.antecedencia + 0.6, () => this.jogar(mundo, -1, this.tiros - 3));
      this.agendar(this.antecedencia + 1.6, () => this.jogar(mundo, 1, this.tiros - 3));
      return 3.3;
    },
  ];
}

/** Comandante Zepelim, chefão da área: bombas de confete, hélices que puxam e o canhão do convés. */
export class ComandanteZepelim extends DoCeu {
  readonly nome = 'Comandante Zepelim';
  readonly etapas = ['Salva de confete', 'Hélices a toda', 'Canhão do convés'] as const;
  protected readonly corpo: [number, number] = [112, 62];
  protected readonly ajuda = { etapa: 1, tipo: 'nuvenzinha' as const };
  private puxando = 0;
  private sentido = 1;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'zepelim');
  }

  protected mover(dt: number) {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.45) * 55;
    if (this.img.y >= 180) this.img.y = 188 + Math.sin(this.idade * 1.2) * 10;
    this.img.setTexture(this.etapa >= 2 || this.puxando > 0 ? 'zepelim-bravo' : 'zepelim');
    this.puxando -= dt;
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    super.agir(dt, mundo);
    if (this.puxando > 0) mundo.ventar(this.sentido * 115, dt);
  }

  protected interromper() {
    super.interromper();
    this.puxando = 0;
  }

  /** Bomba de confete: o círculo avisa onde vai estourar; do estouro sai uma roda de tiros. */
  private bomba(mundo: MundoDoChefe, x: number, y: number, aviso: number) {
    this.marcar({
      t: -aviso,
      dura: 0.3,
      passo: (t, g) => {
        if (t < 0) {
          g.fillStyle(ROSA, 0.16).fillCircle(x, y, 46);
          g.lineStyle(3, ROSA, 0.9).strokeCircle(x, y, 46);
          // o anel que encolhe mostra quanto falta
          g.strokeCircle(x, y, 46 + -t * 70);
          return;
        }
        g.fillStyle(0xffd85c, 0.9).fillCircle(x, y, 46).fillStyle(ROSA).fillCircle(x, y, 26);
      },
      fere: (px, py) => Math.hypot(px - x, py - y) < 46,
    });
    this.agendar(aviso, () => {
      som.explosao();
      const quantos = Math.round(this.tiros * 0.6);
      for (let i = 0; i < quantos; i++) mundo.atirar(x, y, (i * TAU) / quantos + 0.3, 'confete', 110);
    });
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      const alvo = mundo.alvo(this.img.x, this.img.y);
      const onde: [number, number][] = [
        [limitar(alvo.x, 50), Phaser.Math.Clamp(alvo.y, 330, mundo.altura - 60)],
        [limitar(alvo.x + (alvo.x < LARGURA / 2 ? 190 : -190), 50), 330 + Math.random() * 90],
        [50 + Math.random() * (LARGURA - 100), mundo.altura * 0.62 + Math.random() * 90],
      ];
      onde.forEach(([x, y], i) => this.bomba(mundo, x, y, this.antecedencia + 0.2 + i * 0.35));
      return 3.4;
    },
    // as hélices puxam para um lado enquanto saem leques
    (mundo: MundoDoChefe) => {
      this.sentido = -this.sentido;
      const sentido = this.sentido;
      this.marcar({
        t: -this.antecedencia,
        dura: 2,
        passo: (t, g, altura) => {
          // setas correndo para o lado do vento
          const anda = ((this.idade * 160 * sentido) % 100 + 100) % 100;
          g.lineStyle(5, t < 0 ? ROSA : 0xfff6e0, t < 0 ? 0.9 : 0.5);
          for (let i = 0; i < 5; i++)
            for (const parte of [0.45, 0.66, 0.86]) {
              const x = i * 100 + anda - 50;
              const y = altura * parte;
              g.lineBetween(x - 10 * sentido, y - 10, x + 8 * sentido, y).lineBetween(x + 8 * sentido, y, x - 10 * sentido, y + 10);
            }
        },
      });
      this.agendar(this.antecedencia, () => (this.puxando = 2));
      for (let k = 0; k < 3; k++) this.agendar(this.antecedencia + 0.2 + k * 0.65, () => this.leque(mundo, Math.round(this.tiros * 0.5), 0.3, 'confete', 140));
      return 3.8;
    },
    // três balaços do canhão, um depois do outro, mirados
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.7, () => {
          const alvo = mundo.alvo(this.img.x, this.img.y);
          const x0 = this.img.x;
          const y0 = this.img.y + 70;
          const k = (mundo.altura + 60 - y0) / Math.max(80, alvo.y - y0);
          this.rolar('bala-conves', 24, [x0, y0], [x0 + (alvo.x - x0) * k, mundo.altura + 60], this.antecedencia, 1.2);
          this.agendar(this.antecedencia, () => this.roda(mundo, Math.round(this.tiros * 0.6), i * 0.4, 'confete', 110));
        });
      return 4.1;
    },
  ];
}
