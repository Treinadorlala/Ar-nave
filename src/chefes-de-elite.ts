/**
 * Chefes de elite: fecham os caminhos das ilhas do Moinho e da Caixa Postal.
 * Cada um tem três golpes e abre um novo a cada etapa; todo golpe é avisado antes.
 */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, type Perfil } from './config';
import { Chefe } from './chefe';
import type { MundoDoChefe } from './inimigos';
import { som } from './som';

const ROSA = 0xe8447a;
const TAU = Math.PI * 2;

/** Um perigo no céu: aparece avisando (t < 0), depois vale por "dura" segundos. */
type Marca = {
  t: number;
  dura: number;
  passo: (t: number, g: Phaser.GameObjects.Graphics, altura: number) => void;
  fere?: (x: number, y: number, t: number) => boolean;
  img?: Phaser.GameObjects.Image;
};

export abstract class DeElite extends Chefe {
  private marcas: Marca[] = [];
  private agenda: { t: number; fazer: () => void }[] = [];
  private avisando = 0;
  /** multiplica o descanso entre os golpes */
  protected folego = 1;

  constructor(private readonly tela: Phaser.Scene, perfil: Perfil, textura: string, vida = perfil.vidaChefe) {
    super(tela, perfil, textura, vida);
  }

  /** Os golpes, um por etapa. Devolvem quantos segundos descansar depois. */
  protected abstract golpes: ((mundo: MundoDoChefe) => number)[];
  /** O jeito de se mexer. */
  protected abstract mover(dt: number): void;

  protected agendar(t: number, fazer: () => void) {
    this.agenda.push({ t, fazer });
  }

  protected marcar(marca: Omit<Marca, 'img'>, textura?: string) {
    const img = textura ? this.tela.add.image(-99, -99, textura).setScale(1 / RESOLUCAO).setDepth(3).setVisible(false) : undefined;
    const nova: Marca = { ...marca, img };
    this.marcas.push(nova);
    return nova;
  }

  /** Objeto que cruza a tela em linha reta, com a faixa de onde vai passar marcada antes. */
  protected rolar(textura: string, raio: number, de: [number, number], ate: [number, number], aviso: number, dura: number, quica = 0, gira = 7, angulo = 0) {
    const [x0, y0] = de;
    const [x1, y1] = ate;
    const onde = (t: number): [number, number] => [x0 + ((x1 - x0) * t) / dura, y0 + ((y1 - y0) * t) / dura - Math.abs(Math.sin(t * 5)) * quica];
    const m: Marca = this.marcar(
      {
        t: -aviso,
        dura,
        passo: (t, g) => {
          if (t < 0) {
            g.lineStyle(raio * 2, ROSA, 0.16).lineBetween(x0, y0, x1, y1);
            g.lineStyle(3, ROSA, 0.9).lineBetween(x0, y0, x1, y1);
            return;
          }
          const [x, y] = onde(t);
          m.img!.setVisible(true).setPosition(x, y).setRotation(angulo + t * gira);
        },
        fere: (x, y, t) => {
          const [ox, oy] = onde(t);
          return Math.hypot(x - ox, y - oy) < raio + 6;
        },
      },
      textura,
    );
  }

  /** Linha de corte: aparece pontilhada e depois corta de uma vez. */
  protected corte(x0: number, y0: number, x1: number, y1: number, aviso: number) {
    const dura = 0.45;
    const passo = 1 / Math.hypot(x1 - x0, y1 - y0);
    this.marcar({
      t: -aviso,
      dura,
      passo: (t, g) => {
        if (t < 0) {
          g.lineStyle(22, ROSA, 0.16).lineBetween(x0, y0, x1, y1);
          g.lineStyle(3, ROSA, 0.9);
          for (let k = 0; k < 1; k += 22 * passo) {
            const f = Math.min(1, k + 12 * passo);
            g.lineBetween(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
          }
          return;
        }
        g.lineStyle(20, 0x2b1d17).lineBetween(x0, y0, x1, y1);
        g.lineStyle(13, ROSA).lineBetween(x0, y0, x1, y1);
        g.lineStyle(4, 0xfff6e0).lineBetween(x0, y0, x1, y1);
      },
      fere: (px, py) => {
        const dx = x1 - x0;
        const dy = y1 - y0;
        const k = Phaser.Math.Clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy), 0, 1);
        return Math.hypot(px - x0 - dx * k, py - y0 - dy * k) < 13;
      },
    });
  }

  protected roda(mundo: MundoDoChefe, quantos: number, giro: number, textura: string, velocidade: number, buraco = -1) {
    for (let i = 0; i < quantos; i++) {
      if (buraco >= 0 && (i - buraco + quantos) % quantos < 3) continue;
      mundo.atirar(this.img.x, this.img.y, giro + (i * TAU) / quantos, textura, velocidade);
    }
  }

  protected leque(mundo: MundoDoChefe, quantos: number, abertura: number, textura: string, velocidade: number) {
    const { x, y } = this.img;
    const alvo = mundo.alvo(x, y);
    const mira = Math.atan2(alvo.y - y, alvo.x - x);
    for (let i = 0; i < quantos; i++) mundo.atirar(x, y + 20, mira + (i - (quantos - 1) / 2) * abertura, textura, velocidade);
  }

  protected get tiros() {
    return this.perfil.tirosLeque;
  }

  protected interromper() {
    for (const m of this.marcas) m.img?.destroy();
    this.marcas = [];
    this.agenda = [];
    this.avisando = 0;
    this.desenho.clear();
  }

  perigo(x: number, y: number) {
    return this.marcas.some((m) => m.t >= 0 && m.fere?.(x, y, m.t));
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    const img = this.img;
    this.mover(dt);
    this.avisando -= dt;
    this.exclamacao.setVisible(this.avisando > 0).setPosition(img.x, img.y + 120);
    if (this.avisando > 0) img.scaleX *= 1.06 + Math.sin(this.idade * 30) * 0.03;

    const g = this.desenho.clear();
    this.marcas = this.marcas.filter((m) => {
      m.t += dt;
      if (m.t >= m.dura) {
        m.img?.destroy();
        return false;
      }
      m.passo(m.t, g, mundo.altura);
      return true;
    });
    const prontos = this.agenda.filter((a) => (a.t -= dt) <= 0);
    this.agenda = this.agenda.filter((a) => a.t > 0);
    for (const a of prontos) a.fazer();
    if (img.y < 180) return;

    this.espera -= dt;
    if (this.espera > 0 || this.agenda.length) return;
    // na primeira etapa só o primeiro golpe; depois vão entrando os outros
    const golpe = this.golpes[this.etapa === 0 ? 0 : this.ciclo % (this.etapa + 1)];
    this.ciclo++;
    som.aviso();
    this.avisando = this.antecedencia;
    this.espera = golpe(mundo) * this.perfil.ritmoChefe * this.folego + this.antecedencia;
  }

  destruir() {
    this.interromper();
    super.destruir();
  }
}

export const limitar = (x: number, folga = 40) => Phaser.Math.Clamp(x, folga, LARGURA - folga);

export class Zumbidela extends DeElite {
  readonly nome = 'Dona Zumbidela';
  readonly etapas = ['Ferroadas', 'Enxame', 'Colmeia em fúria'] as const;
  protected readonly corpo: [number, number] = [64, 70];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-zumbidela');
  }

  protected mover() {
    // voa em oito
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 1.1) * 115;
    if (this.img.y >= 180) this.img.y = 190 + Math.sin(this.idade * 2.2) * 22;
    this.img.setTexture(Math.floor(this.idade * 14) % 2 ? 'elite-zumbidela2' : 'elite-zumbidela');
  }

  protected golpes = [
    // três ferroadas miradas, uma atrás da outra
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++) this.agendar(this.antecedencia + i * 0.42, () => this.leque(mundo, this.tiros - 3, 0.2, 'ferrao', 205));
      return 2.2;
    },
    // o enxame e um favo em roda
    (mundo: MundoDoChefe) => {
      this.agendar(this.antecedencia, () => {
        mundo.chamar('abelha', this.perfil.nuvensReforco);
        this.roda(mundo, this.tiros + 5, this.idade, 'ferrao', 120);
      });
      return 2.6;
    },
    // ferroada de verdade: ferrões gigantes caem cruzando em X
    (mundo: MundoDoChefe) => {
      mundo.alvos().forEach((a, i) => {
        const lado = i % 2 ? 1 : -1;
        this.rolar('ferrao', 16, [limitar(a.x + lado * 160), 60], [limitar(a.x - lado * 160), mundo.altura + 40], this.antecedencia + 0.2 + i * 0.25, 1.3);
        this.rolar('ferrao', 16, [limitar(a.x - lado * 160), 60], [limitar(a.x + lado * 160), mundo.altura + 40], this.antecedencia + 0.5 + i * 0.25, 1.3);
      });
      return 3;
    },
  ];
}

export class Rabiola extends DeElite {
  readonly nome = 'Capitão Rabiola';
  readonly etapas = ['Cerol', 'Vendaval', 'Ao abordar!'] as const;
  protected readonly corpo: [number, number] = [56, 70];
  private sopro = 0;
  private lado = 1;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-rabiola');
  }

  protected mover() {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.8) * 100 + Math.sin(this.idade * 2.3) * 30;
    this.img.setRotation(Math.sin(this.idade * 2.3) * 0.2);
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    super.agir(dt, mundo);
    if (this.sopro > 0) {
      this.sopro -= dt;
      mundo.ventar(this.lado * 70, dt);
    }
  }

  protected golpes = [
    // linhas de cerol cortam o céu de lado a lado
    (mundo: MundoDoChefe) => {
      const meio = mundo.alvos()[0].y;
      [0, -150, 140].slice(0, this.perfil.colunas).forEach((dy, i) => {
        const y = Phaser.Math.Clamp(meio + dy, 280, mundo.altura - 60);
        const x: [number, number] = i % 2 ? [LARGURA + 40, -40] : [-40, LARGURA + 40];
        this.rolar('losango', 17, [x[0], y], [x[1], y], this.antecedencia + i * 0.3, 1.1);
      });
      return 2.7;
    },
    // vendaval empurra para um lado enquanto caem losangos
    (mundo: MundoDoChefe) => {
      this.lado = -this.lado;
      this.agendar(this.antecedencia, () => (this.sopro = 2.2));
      for (let i = 0; i < 4; i++) this.agendar(this.antecedencia + i * 0.55, () => this.leque(mundo, this.tiros - 2, 0.34, 'losango', 150));
      return 3.2;
    },
    // a pipa mergulha em cima: rabiola em zigue-zague
    (mundo: MundoDoChefe) => {
      const x = limitar(mundo.alvos()[0].x, 90);
      for (let i = 0; i < 3; i++) {
        const de = x + (i % 2 ? 80 : -80);
        this.rolar('losango', 17, [de, 230 + i * 170], [x * 2 - de, 400 + i * 170], this.antecedencia + i * 0.35, 0.8);
      }
      this.agendar(this.antecedencia + 0.6, () => this.roda(mundo, this.tiros + 4, this.idade, 'losango', 125));
      return 3;
    },
  ];
}

export class Espinho extends DeElite {
  readonly nome = 'Xerife Espinho';
  readonly etapas = ['Duelo', 'Bola de palha', 'Lei do deserto'] as const;
  protected readonly corpo: [number, number] = [58, 76];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-espinho');
  }

  protected mover() {
    // anda aos pulinhos
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.7) * 95;
    if (this.img.y >= 180) this.img.y = 195 - Math.abs(Math.sin(this.idade * 4)) * 18;
  }

  protected golpes = [
    // saca rápido: dois canos, um de cada braço, com um corredor no meio
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(this.antecedencia + i * 0.5, () => {
          const alvo = mundo.alvo(this.img.x, this.img.y);
          for (const braco of [-66, 66]) {
            const x = this.img.x + braco;
            const y = this.img.y - 40;
            const mira = Math.atan2(alvo.y - y, alvo.x - x);
            for (const a of i === 1 ? [-0.18, 0.18] : [0]) mundo.atirar(x, y, mira + a, 'espinhada', 190);
          }
        });
      return 2.4;
    },
    // bolas de palha rolam e quicam atravessando a tela
    (mundo: MundoDoChefe) => {
      const base = mundo.alvos()[0].y;
      for (let i = 0; i < this.perfil.colunas; i++) {
        const y = Phaser.Math.Clamp(base - i * 170 + 40, 320, mundo.altura - 30);
        const x: [number, number] = i % 2 ? [LARGURA + 30, -30] : [-30, LARGURA + 30];
        this.rolar('bola-palha', 24, [x[0], y], [x[1], y], this.antecedencia + i * 0.45, 2, 46);
      }
      return 3.1;
    },
    // arrepia todos os espinhos: duas rodas com o buraco em lugares diferentes
    (mundo: MundoDoChefe) => {
      const n = this.tiros + 11;
      const baixo = Math.round(n / 4); // o índice que aponta para baixo
      this.agendar(this.antecedencia, () => this.roda(mundo, n, 0, 'espinhada', 135, baixo - 3));
      this.agendar(this.antecedencia + 0.9, () => this.roda(mundo, n, 0, 'espinhada', 135, baixo + 1));
      return 2.8;
    },
  ];
}

export class Ponteiro extends DeElite {
  readonly nome = 'Seu Ponteiro';
  readonly etapas = ['Tique-taque', 'Hora do rush', 'Meia-noite'] as const;
  protected readonly corpo: [number, number] = [72, 72];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-ponteiro');
  }

  protected mover() {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.5) * 80;
    this.img.setRotation(Math.sin(this.idade * 5) * 0.09); // pêndulo
  }

  /** Ponteiro de luz que varre a metade de baixo do céu, saindo do relógio. */
  private varrer(de: number, ate: number, aviso: number, dura: number) {
    const angulo = (t: number) => de + (ate - de) * Math.max(0, t / dura);
    this.marcar({
      t: -aviso,
      dura,
      passo: (t, g) => {
        const a = angulo(t);
        const { x, y } = this.img;
        const fim = [x + Math.cos(a) * 900, y + Math.sin(a) * 900] as const;
        if (t < 0) {
          g.lineStyle(24, ROSA, 0.18).lineBetween(x, y, ...fim);
          g.lineStyle(3, ROSA, 0.9).lineBetween(x, y, ...fim);
          // seta mostrando para que lado vai girar
          const s = Math.sign(ate - de);
          g.lineStyle(5, ROSA).beginPath().arc(x, y, 130, a, a + s * 0.45, s < 0).strokePath();
          g.fillStyle(ROSA).fillCircle(x + Math.cos(a + s * 0.45) * 130, y + Math.sin(a + s * 0.45) * 130, 9);
          return;
        }
        g.lineStyle(24, 0x2b1d17).lineBetween(x, y, ...fim);
        g.lineStyle(17, 0xffd85c).lineBetween(x, y, ...fim);
        g.lineStyle(6, 0xfff6e0).lineBetween(x, y, ...fim);
      },
      fere: (px, py, t) => {
        const a = angulo(t);
        const dx = px - this.img.x;
        const dy = py - this.img.y;
        const ao = dx * Math.cos(a) + dy * Math.sin(a);
        return ao > 0 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < 15;
      },
    });
  }

  protected golpes = [
    // badaladas: rodas com um vão que vai andando
    (mundo: MundoDoChefe) => {
      const n = this.tiros + 9;
      const inicio = Math.round(n / 4) - 1;
      for (let i = 0; i < 3; i++) this.agendar(this.antecedencia + i * 0.75, () => this.roda(mundo, n, 0, 'badalo', 120, inicio + (i - 1) * 2));
      return 3.2;
    },
    // um ponteiro varre o céu
    () => {
      const ida = this.ciclo % 4 < 2;
      this.varrer(ida ? 0.15 : Math.PI - 0.15, ida ? Math.PI - 0.6 : 0.6, this.antecedencia + 0.4, 2.6);
      return 3.6;
    },
    // meia-noite: os dois ponteiros se fecham, sobra o meio
    (mundo: MundoDoChefe) => {
      this.varrer(0.1, 1.2, this.antecedencia + 0.4, 2);
      this.varrer(Math.PI - 0.1, Math.PI - 1.2, this.antecedencia + 0.4, 2);
      this.agendar(this.antecedencia + 1, () => this.leque(mundo, 3, 0.16, 'badalo', 150));
      return 3.4;
    },
  ];
}

export class Nevasca extends DeElite {
  readonly nome = 'Coronel Nevasca';
  readonly etapas = ['Guerra de neve', 'Geada', 'Avalanche'] as const;
  protected readonly corpo: [number, number] = [58, 80];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-nevasca');
  }

  protected mover(dt: number) {
    const meta = LARGURA / 2 + Math.sin(this.idade * 0.55) * 110;
    this.img.x += Phaser.Math.Clamp(meta - this.img.x, -90 * dt, 90 * dt);
    this.img.setRotation(Math.sin(this.idade * 2) * 0.07);
  }

  /** Bolão que voa até um ponto marcado e estoura em flocos. */
  private bolao(mundo: MundoDoChefe, x: number, y: number, aviso: number) {
    const de = [this.img.x, this.img.y] as const;
    const m = this.marcar(
      {
        t: -aviso,
        dura: 0.7,
        passo: (t, g) => {
          g.lineStyle(3, ROSA).strokeCircle(x, y, 34).fillStyle(ROSA, 0.16).fillCircle(x, y, 34);
          if (t < 0) return;
          const k = t / 0.7;
          m.img!.setVisible(true).setPosition(de[0] + (x - de[0]) * k, de[1] + (y - de[1]) * k - Math.sin(k * Math.PI) * 120).setRotation(t * 6);
        },
        fere: (px, py, t) => t > 0.55 && Math.hypot(px - x, py - y) < 36,
      },
      'bolao-neve',
    );
    this.agendar(aviso + 0.69, () => {
      for (let i = 0; i < 6; i++) mundo.atirar(x, y, (i * TAU) / 6 + 0.5, 'floco', 105);
    });
  }

  protected golpes = [
    // bolões nos aviões
    (mundo: MundoDoChefe) => {
      mundo.alvos().slice(0, 3).forEach((a, i) => this.bolao(mundo, limitar(a.x), a.y, this.antecedencia + i * 0.3));
      this.agendar(this.antecedencia + 1.2, () => this.leque(mundo, this.tiros - 2, 0.25, 'floco', 160));
      return 2.8;
    },
    // geada: cortina de flocos caindo com um corredor marcado
    (mundo: MundoDoChefe) => {
      const vao = limitar(mundo.alvos()[0].x + (Math.random() < 0.5 ? -110 : 110), 60);
      this.marcar({
        t: -this.antecedencia,
        dura: 1.6,
        passo: (_t, g, altura) => g.fillStyle(0x6fe0a8, 0.16).fillRect(vao - 40, 260, 80, altura - 260),
      });
      for (let r = 0; r < 4; r++)
        this.agendar(this.antecedencia + r * 0.4, () => {
          for (let x = 20 + (r % 2) * 18; x < LARGURA; x += 36) if (Math.abs(x - vao) > 46) mundo.atirar(x, 70, Math.PI / 2, 'floco', 190);
        });
      return 3.3;
    },
    // avalanche: bolões gigantes descem rolando pelas colunas
    (mundo: MundoDoChefe) => {
      const x0 = mundo.alvos()[0].x;
      for (let i = 0; i < this.perfil.colunas + 1; i++) {
        const x = limitar(i === 0 ? x0 : (x0 + i * 137) % LARGURA);
        this.rolar('bolao-neve', 28, [x, -30], [x, mundo.altura + 40], this.antecedencia + i * 0.3, 1.5);
      }
      return 3;
    },
  ];
}

export class Brasa extends DeElite {
  readonly nome = 'Tio Brasa';
  readonly etapas = ['Cusparada', 'Chuva de pedra', 'Erupção'] as const;
  protected readonly corpo: [number, number] = [74, 66];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-brasa');
  }

  protected mover() {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.45) * 70 + (this.etapa === 2 ? Math.sin(this.idade * 40) * 4 : 0);
  }

  /** Pedra que cai no alvo marcado e deixa fogo no lugar por um tempo. */
  private pedra(x: number, y: number, aviso: number) {
    const m = this.marcar(
      {
        t: -aviso,
        dura: 2.3,
        passo: (t, g) => {
          if (t < 0.35) {
            g.lineStyle(3, ROSA).strokeCircle(x, y, 38).fillStyle(ROSA, 0.16).fillCircle(x, y, 38);
            if (t >= 0) m.img!.setVisible(true).setPosition(x, y - (0.35 - t) * 900).setRotation(t * 9);
            return;
          }
          m.img!.setVisible(false);
          const resta = 1 - (t - 0.35) / 1.95;
          g.fillStyle(0x2b1d17, 0.5 * resta).fillCircle(x, y, 40);
          for (let i = 0; i < 7; i++) {
            const a = (i * TAU) / 7;
            const h = (13 + Math.sin(this.idade * 12 + i) * 5) * resta;
            g.fillStyle(i % 2 ? 0xf0632e : 0xffc24a).fillCircle(x + Math.cos(a) * 21, y + Math.sin(a) * 21, h);
          }
          g.fillStyle(0xf0632e).fillCircle(x, y, 17 * resta);
        },
        fere: (px, py, t) => t >= 0.3 && t < 1.8 && Math.hypot(px - x, py - y) < 34,
      },
      'pedra-lava',
    );
  }

  protected golpes = [
    // faíscas cuspidas em leque que abre e fecha
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++) this.agendar(this.antecedencia + i * 0.36, () => this.leque(mundo, this.tiros - 2, i % 2 ? 0.2 : 0.34, 'faisca-brasa', 175));
      return 2.6;
    },
    // pedras nos aviões e ao redor
    (mundo: MundoDoChefe) => {
      mundo.alvos().slice(0, 3).forEach((a, i) => {
        this.pedra(limitar(a.x), a.y, this.antecedencia + i * 0.2);
        this.pedra(limitar(a.x + (a.x > LARGURA / 2 ? -130 : 130)), a.y - 110, this.antecedencia + 0.5 + i * 0.2);
      });
      return 3;
    },
    // erupção: brasas em espiral e pedras pelo céu todo
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 14; i++)
        this.agendar(this.antecedencia + i * 0.17, () => {
          for (let b = 0; b < this.perfil.bracos; b++) mundo.atirar(this.img.x, this.img.y - 50, i * 0.47 + (b * TAU) / this.perfil.bracos, 'faisca-brasa', 115);
        });
      for (let i = 0; i < this.perfil.colunas; i++) this.pedra(60 + Math.random() * (LARGURA - 120), mundo.altura - 80 - i * 160, this.antecedencia + 0.3 + i * 0.5);
      return 3.8;
    },
  ];
}

export class Espantalho extends DeElite {
  readonly nome = 'Major Espantalho';
  readonly etapas = ['Semeadura', 'Espanta-pássaros', 'Ceifa'] as const;
  protected readonly corpo: [number, number] = [60, 78];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-espantalho');
  }

  protected mover() {
    // balança no pau que o segura
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.6) * 105;
    this.img.setRotation(Math.sin(this.idade * 1.8) * 0.16);
  }

  protected golpes = [
    // punhados de semente, abrindo cada vez mais
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++) this.agendar(this.antecedencia + i * 0.45, () => this.leque(mundo, this.tiros - 3 + i, 0.2, 'semente', 180));
      return 2.4;
    },
    // chama os corvos amigos e solta palha em roda
    (mundo: MundoDoChefe) => {
      this.agendar(this.antecedencia, () => {
        mundo.chamar('corvo', this.perfil.nuvensReforco);
        this.roda(mundo, this.tiros + 6, this.idade, 'semente', 125);
      });
      return 2.8;
    },
    // foices caem girando pelas colunas marcadas
    (mundo: MundoDoChefe) => {
      const x0 = mundo.alvos()[0].x;
      for (let i = 0; i <= this.perfil.colunas; i++) {
        const x = limitar(i === 0 ? x0 : (x0 + i * 151) % LARGURA);
        this.rolar('foice', 22, [x, -30], [x, mundo.altura + 40], this.antecedencia + i * 0.35, 1.25);
      }
      return 3;
    },
  ];
}

export class Tinteiro extends DeElite {
  readonly nome = 'Seu Tinteiro';
  readonly etapas = ['Respingos', 'Borrões', 'Maré de tinta'] as const;
  protected readonly corpo: [number, number] = [64, 68];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-tinteiro');
  }

  protected mover() {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.65) * 100;
    if (this.img.y >= 180) this.img.y = 188 + Math.sin(this.idade * 3) * 10;
  }

  /** Borrão: marca o lugar, depois mancha e machuca por um instante. */
  private borrao(x: number, y: number, aviso: number) {
    this.marcar({
      t: -aviso,
      dura: 1.6,
      passo: (t, g) => {
        if (t < 0) {
          g.lineStyle(3, ROSA).strokeCircle(x, y, 42).fillStyle(ROSA, 0.16).fillCircle(x, y, 42);
          return;
        }
        const resta = Math.min(1, (1.6 - t) * 2);
        g.fillStyle(ROSA, resta).fillCircle(x, y, 44);
        g.fillStyle(0x232a55, resta).fillCircle(x, y, 38);
        for (let i = 0; i < 7; i++) {
          const a = (i * TAU) / 7;
          g.fillCircle(x + Math.cos(a) * 36, y + Math.sin(a) * 36, 9 + (i % 3) * 3);
        }
      },
      fere: (px, py, t) => t < 1.3 && Math.hypot(px - x, py - y) < 40,
    });
  }

  protected golpes = [
    // respingos mirados, alternando largo e fechado
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++) this.agendar(this.antecedencia + i * 0.4, () => this.leque(mundo, this.tiros - (i % 2 ? 4 : 2), i % 2 ? 0.16 : 0.3, 'pingo', 170));
      return 2.7;
    },
    // borrões nos aviões e ao lado
    (mundo: MundoDoChefe) => {
      mundo.alvos().slice(0, 3).forEach((a, i) => {
        this.borrao(limitar(a.x), a.y, this.antecedencia + i * 0.2);
        this.borrao(limitar(a.x + (a.x > LARGURA / 2 ? -120 : 120)), a.y - 100, this.antecedencia + 0.55 + i * 0.2);
      });
      return 3;
    },
    // maré: fileiras de pingos com um corredor que muda de lugar
    (mundo: MundoDoChefe) => {
      const primeiro = limitar(mundo.alvos()[0].x, 90);
      const segundo = limitar(primeiro + (primeiro > LARGURA / 2 ? -100 : 100), 60);
      [primeiro, segundo].forEach((vao, onda) => {
        const quando = this.antecedencia + onda * 1.6;
        this.marcar({
          t: -quando,
          dura: 1.3,
          passo: (t, g, altura) => {
            if (t > -this.antecedencia) g.fillStyle(0x6fe0a8, 0.16).fillRect(vao - 42, 260, 84, altura - 260);
          },
        });
        for (let r = 0; r < 3; r++)
          this.agendar(quando + r * 0.32, () => {
            for (let x = 20 + (r % 2) * 18; x < LARGURA; x += 36) if (Math.abs(x - vao) > 48) mundo.atirar(x, 70, Math.PI / 2, 'pingo', 200);
          });
      });
      return 4.4;
    },
  ];
}

export class Tesoura extends DeElite {
  readonly nome = 'Dona Tesoura';
  readonly etapas = ['Alfinetadas', 'Corte reto', 'Picote geral'] as const;
  protected readonly corpo: [number, number] = [52, 80];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-tesoura');
  }

  protected mover() {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.9) * 90;
    this.img.setRotation(Math.sin(this.idade * 1.3) * 0.12);
    this.img.setTexture(Math.floor(this.idade * 4) % 2 ? 'elite-tesoura2' : 'elite-tesoura');
  }

  protected golpes = [
    // agulhas saindo das duas lâminas
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(this.antecedencia + i * 0.5, () => {
          const alvo = mundo.alvo(this.img.x, this.img.y);
          for (const lamina of [-40, 40]) {
            const x = this.img.x + lamina;
            const y = this.img.y + 50;
            const mira = Math.atan2(alvo.y - y, alvo.x - x);
            for (const a of [-0.13, 0.13]) mundo.atirar(x, y, mira + a, 'agulha', 195);
          }
        });
      return 2.5;
    },
    // cortes de cima a baixo, um depois do outro
    (mundo: MundoDoChefe) => {
      const x0 = mundo.alvos()[0].x;
      for (let i = 0; i <= this.perfil.colunas; i++) {
        const x = limitar(x0 + [0, -110, 110, -220][i], 24);
        this.corte(x, 250, x, mundo.altura, this.antecedencia + i * 0.45);
      }
      return 3.1;
    },
    // dois cortes em X e uma chuva de agulhas
    (mundo: MundoDoChefe) => {
      const y = Phaser.Math.Clamp(mundo.alvos()[0].y, 380, mundo.altura - 130);
      this.corte(0, y - 140, LARGURA, y + 140, this.antecedencia + 0.2);
      this.corte(LARGURA, y - 140, 0, y + 140, this.antecedencia + 0.6);
      this.agendar(this.antecedencia + 1.3, () => this.roda(mundo, this.tiros + 8, this.idade, 'agulha', 130));
      return 3.4;
    },
  ];
}
