/**
 * Chefes das ilhas do Festival (área 4) e do Extravio (área 5).
 * Os de elite seguem a mesma regra dos anteriores: um golpe novo por etapa, sempre avisado.
 * Os dois chefões têm mais etapas e, no fim, golpes combinados.
 */
import * as Phaser from 'phaser';
import { LARGURA, type Perfil } from './config';
import { DeElite, limitar } from './chefes-de-elite';
import type { MundoDoChefe } from './inimigos';

const ROSA = 0xe8447a;
const TAU = Math.PI * 2;
const PI = Math.PI;

/** Golpes que vários chefes novos repartem, cada um com o seu desenho. */
abstract class Novo extends DeElite {
  /** Área redonda marcada no chão que depois vale por um instante. */
  protected estouro(x: number, y: number, raio: number, aviso: number, cor: number, aoEstourar?: () => void) {
    const dura = 0.8;
    let estourou = false;
    this.marcar({
      t: -aviso,
      dura,
      passo: (t, g) => {
        if (t < 0) {
          g.lineStyle(3, ROSA).strokeCircle(x, y, raio).fillStyle(ROSA, 0.15).fillCircle(x, y, raio);
          g.lineStyle(2, ROSA, 0.8).strokeCircle(x, y, raio * Math.max(0.1, 1 + t / aviso));
          return;
        }
        if (!estourou) {
          estourou = true;
          aoEstourar?.();
        }
        const resta = 1 - t / dura;
        g.fillStyle(ROSA, resta).fillCircle(x, y, raio + 4).fillStyle(cor, resta).fillCircle(x, y, raio - 6);
        for (let i = 0; i < 10; i++) {
          const a = (i * TAU) / 10 + t;
          g.lineStyle(5, 0xfff6e0, resta).lineBetween(x + Math.cos(a) * raio * 0.6, y + Math.sin(a) * raio * 0.6, x + Math.cos(a) * raio * (1 + t), y + Math.sin(a) * raio * (1 + t));
        }
      },
      fere: (px, py, t) => t < 0.45 && Math.hypot(px - x, py - y) < raio - 2,
    });
  }

  /** Fileiras de tiros que descem (ou sobem) deixando um corredor, marcado antes. */
  protected corredor(mundo: MundoDoChefe, vao: number, quando: number, textura: string, velocidade: number, deBaixo = false, fileiras = 3) {
    this.marcar({
      t: -quando,
      dura: 0.5 + fileiras * 0.32,
      passo: (t, g, altura) => {
        if (t > -this.antecedencia) g.fillStyle(0x6fe0a8, 0.18).fillRect(vao - 42, 250, 84, altura - 250);
      },
    });
    for (let r = 0; r < fileiras; r++)
      this.agendar(quando + r * 0.32, () => {
        for (let x = 20 + (r % 2) * 18; x < LARGURA; x += 36)
          if (Math.abs(x - vao) > 48) mundo.atirar(x, deBaixo ? mundo.altura + 10 : 70, deBaixo ? -PI / 2 : PI / 2, textura, velocidade);
      });
  }

  /** Braços girando: a espiral que se aprende a acompanhar. */
  protected espiral(mundo: MundoDoChefe, bracos: number, passos: number, giro: number, textura: string, velocidade: number, atraso = 0) {
    const lado = this.ciclo % 2 ? 1 : -1;
    for (let k = 0; k < passos; k++)
      this.agendar(this.antecedencia + atraso + k * 0.16, () => this.roda(mundo, bracos, lado * k * giro, textura, velocidade));
  }

  /** Mira perto de cada avião, um depois do outro. */
  protected sobreOsAvioes(mundo: MundoDoChefe, fazer: (x: number, y: number, i: number) => void) {
    mundo.alvos().slice(0, 3).forEach((a, i) => fazer(limitar(a.x), a.y, i));
  }

  protected bambolear(largura: number, ritmo: number, balanco = 0.08) {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * ritmo) * largura;
    if (this.img.y >= 180) this.img.y = 190 + Math.sin(this.idade * ritmo * 2) * 14;
    this.img.setRotation(Math.sin(this.idade * ritmo * 1.7) * balanco);
  }
}

// ---------- área 4: Ilha do Festival ----------

export class Lamparina extends Novo {
  readonly nome = 'Dona Lamparina';
  readonly etapas = ['Pavio aceso', 'Chuva de luzes', 'Incêndio de papel'] as const;
  protected readonly corpo: [number, number] = [58, 74];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-lamparina');
  }

  protected mover() {
    this.bambolear(105, 0.75, 0.16);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++) this.agendar(this.antecedencia + i * 0.45, () => this.leque(mundo, this.tiros - 2, i % 2 ? 0.2 : 0.28, 'faisca-brasa', 170));
      return 2.5;
    },
    (mundo: MundoDoChefe) => {
      this.sobreOsAvioes(mundo, (x, y, i) => {
        this.estouro(x, y, 48, this.antecedencia + i * 0.2, 0xf08a2e);
        this.estouro(limitar(x + (x > LARGURA / 2 ? -115 : 115)), y - 110, 48, this.antecedencia + 0.6 + i * 0.2, 0xf08a2e);
      });
      return 2.8;
    },
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, 3, 14, 0.27, 'faisca-brasa', 135);
      this.agendar(this.antecedencia + 1.2, () => this.leque(mundo, 3, 0.25, 'badalo', 190));
      return 4;
    },
  ];
}

export class Bambu extends Novo {
  readonly nome = 'Mestre Bambu';
  readonly etapas = ['Aquecimento', 'Golpe do junco', 'Faixa preta'] as const;
  protected readonly corpo: [number, number] = [66, 72];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-bambu');
  }

  protected mover() {
    // salta de um lado para o outro
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.9) * 100;
    if (this.img.y >= 180) this.img.y = 200 - Math.abs(Math.sin(this.idade * 2.7)) * 26;
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 2; i++) this.agendar(this.antecedencia + i * 0.6, () => this.roda(mundo, this.tiros + 5, i * 0.2, 'lasca', 150));
      return 2.4;
    },
    // varas varrendo de lado a lado
    (mundo: MundoDoChefe) => {
      const meio = mundo.alvos()[0].y;
      [0, -140, 130].slice(0, this.perfil.colunas).forEach((dy, i) => {
        const y = Phaser.Math.Clamp(meio + dy, 290, mundo.altura - 60);
        const x = i % 2 ? [LARGURA + 40, -40] : [-40, LARGURA + 40];
        this.corte(x[0], y, x[1], y, this.antecedencia + i * 0.5);
      });
      return 3;
    },
    (mundo: MundoDoChefe) => {
      this.sobreOsAvioes(mundo, (x, _, i) => {
        this.corte(x - 70, 250, x + 70, mundo.altura, this.antecedencia + i * 0.3);
        this.corte(x + 70, 250, x - 70, mundo.altura, this.antecedencia + 0.6 + i * 0.3);
      });
      this.agendar(this.antecedencia + 1.4, () => this.leque(mundo, this.tiros - 2, 0.24, 'lasca', 200));
      return 3.4;
    },
  ];
}

export class Carpa extends Novo {
  readonly nome = 'Dona Carpa';
  readonly etapas = ['Borbulhas', 'Correnteza', 'Enchente'] as const;
  protected readonly corpo: [number, number] = [70, 62];
  private sopro = 0;
  private lado = 1;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-carpa');
  }

  protected mover() {
    this.bambolear(110, 0.65, 0.12);
    this.img.setFlipX(Math.cos(this.idade * 0.65) < 0);
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    super.agir(dt, mundo);
    if (this.sopro > 0) {
      this.sopro -= dt;
      mundo.ventar(this.lado * 65, dt);
    }
  }

  protected interromper() {
    super.interromper();
    this.sopro = 0;
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++) this.agendar(this.antecedencia + i * 0.55, () => this.roda(mundo, this.tiros + 1, this.idade + i, 'bolha-lago', 105));
      return 2.8;
    },
    (mundo: MundoDoChefe) => {
      this.lado = -this.lado;
      this.agendar(this.antecedencia, () => (this.sopro = 2.4));
      for (let i = 0; i < 4; i++) this.agendar(this.antecedencia + i * 0.55, () => this.leque(mundo, this.tiros - 3, 0.3, 'bolha-lago', 160));
      return 3.2;
    },
    (mundo: MundoDoChefe) => {
      const primeiro = limitar(mundo.alvos()[0].x, 90);
      this.corredor(mundo, primeiro, this.antecedencia, 'bolha-lago', 190, true);
      this.corredor(mundo, limitar(primeiro + (primeiro > LARGURA / 2 ? -100 : 100), 60), this.antecedencia + 1.7, 'bolha-lago', 190);
      return 4.6;
    },
  ];
}

export class Zabumba extends Novo {
  readonly nome = 'Zé Zabumba';
  readonly etapas = ['Marcação', 'Baião', 'Quadrilha'] as const;
  protected readonly corpo: [number, number] = [68, 68];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-zabumba');
  }

  protected mover() {
    this.bambolear(80, 1.2, 0.05);
    // pula no compasso
    this.img.scaleY *= 1 + Math.max(0, Math.sin(this.idade * 7)) * 0.05;
  }

  protected golpes = [
    // três batidas, cada roda com o vão num lugar
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(this.antecedencia + i * 0.7, () => this.roda(mundo, this.tiros + 9, 0, 'badalo', 140, (i * 5 + this.ciclo * 3) % (this.tiros + 9)));
      return 3.1;
    },
    (mundo: MundoDoChefe) => {
      this.sobreOsAvioes(mundo, (x, y, i) => {
        for (let k = 0; k < 3; k++) this.estouro(limitar(x + [0, -90, 90][k]), y, 42, this.antecedencia + k * 0.4 + i * 0.15, 0xc9452f);
      });
      return 3;
    },
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++) {
        const y = Phaser.Math.Clamp(mundo.alvos()[0].y - 140 + i * 90, 290, mundo.altura - 50);
        this.rolar('badalo', 16, [i % 2 ? LARGURA + 40 : -40, y], [i % 2 ? -40 : LARGURA + 40, y], this.antecedencia + i * 0.35, 1.3, 45);
      }
      this.agendar(this.antecedencia + 1.5, () => this.roda(mundo, this.tiros + 6, this.idade, 'badalo', 130));
      return 3.6;
    },
  ];
}

/** Mestre Rojão, o chefão do Festival: quatro etapas, a última junta tudo. */
export class Rojao extends Novo {
  readonly nome = 'Mestre Rojão';
  readonly etapas = ['Estalinhos', 'Busca-pé', 'Girândola', 'Show final'] as const;
  protected readonly corpo: [number, number] = [64, 86];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'rojao', Math.round(perfil.vidaChefe * 1.45));
  }

  protected mover() {
    this.bambolear(95, 0.85, 0.1);
    this.img.setTexture(this.etapa >= 2 ? 'rojao-bravo' : 'rojao');
  }

  private fogos(mundo: MundoDoChefe, atraso: number) {
    this.sobreOsAvioes(mundo, (x, y, i) => {
      for (const [k, [dx, dy]] of [[0, 0], [x > LARGURA / 2 ? -130 : 130, -100]].entries()) {
        const px = limitar(x + dx);
        const py = y + dy;
        this.estouro(px, py, 46, this.antecedencia + atraso + i * 0.2 + k * 0.55, 0xffd85c, () => {
          for (let n = 0; n < 6; n++) mundo.atirar(px, py, (n * TAU) / 6 + k * 0.5, 'faisca-brasa', 115);
        });
      }
    });
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      this.fogos(mundo, 0);
      return 2.9;
    },
    // rojões cruzando o céu em zigue-zague
    (mundo: MundoDoChefe) => {
      const x = limitar(mundo.alvos()[0].x, 90);
      for (let i = 0; i < 3; i++) {
        const de = i % 2 ? LARGURA + 30 : -30;
        this.rolar('foguetinho', 17, [de, 250 + i * 150], [LARGURA - de, 420 + i * 150], this.antecedencia + i * 0.45, 1);
      }
      this.agendar(this.antecedencia + 0.9, () => this.leque(mundo, this.tiros - 2, 0.22, 'faisca-brasa', 190));
      this.estouro(x, mundo.altura - 90, 52, this.antecedencia + 1.6, 0xffd85c);
      return 3.3;
    },
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, 4, 18, 0.22, 'faisca-brasa', 130);
      return 3.8;
    },
    (mundo: MundoDoChefe) => {
      this.fogos(mundo, 0);
      this.espiral(mundo, 2, 12, 0.3, 'badalo', 120, 0.8);
      this.agendar(this.antecedencia + 2.6, () => this.roda(mundo, this.tiros + 10, 0.1, 'faisca-brasa', 150, this.ciclo % 9));
      return 4.6;
    },
  ];
}

// ---------- área 5: Ilha do Extravio ----------

export class Chaveiro extends Novo {
  readonly nome = 'Guarda Chaveiro';
  readonly etapas = ['Ronda', 'Trancas', 'Segurança máxima'] as const;
  protected readonly corpo: [number, number] = [60, 82];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-chaveiro');
  }

  protected mover() {
    this.bambolear(100, 0.8, 0.06);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++) this.agendar(this.antecedencia + i * 0.38, () => this.leque(mundo, 3 + (i % 2), 0.16, 'chave', 215));
      return 2.6;
    },
    // grades descendo, depois atravessando
    (mundo: MundoDoChefe) => {
      const x0 = mundo.alvos()[0].x;
      for (let i = 0; i <= this.perfil.colunas; i++) {
        const x = limitar(x0 + [0, -105, 105, -210][i], 24);
        this.corte(x, 250, x, mundo.altura, this.antecedencia + i * 0.4);
      }
      const y = Phaser.Math.Clamp(mundo.alvos()[0].y, 340, mundo.altura - 80);
      this.corte(-20, y, LARGURA + 20, y, this.antecedencia + 1.8);
      return 3.8;
    },
    (mundo: MundoDoChefe) => {
      const vao = limitar(mundo.alvos()[0].x, 80);
      this.corredor(mundo, vao, this.antecedencia, 'chave', 200, false, 4);
      this.agendar(this.antecedencia + 2.2, () => this.roda(mundo, this.tiros + 7, this.idade, 'chave', 140));
      return 4;
    },
  ];
}

export class Sapo extends Novo {
  readonly nome = 'Sapo Selador';
  readonly etapas = ['Coaxo', 'Saltos', 'Brejo fervendo'] as const;
  protected readonly corpo: [number, number] = [72, 64];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-sapo');
  }

  protected mover() {
    this.img.x = LARGURA / 2 + Math.round(Math.sin(this.idade * 0.55) * 2) * 52;
    if (this.img.y >= 180) this.img.y = 205 - Math.abs(Math.sin(this.idade * 1.75)) * 40;
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++) this.agendar(this.antecedencia + i * 0.5, () => this.leque(mundo, this.tiros - 1 - (i % 2) * 2, 0.22, 'bolha-lago', 180));
      return 2.6;
    },
    // o selo gigante cai onde cada um está, três vezes
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++)
        this.agendar(k * 0.75, () => this.sobreOsAvioes(mundo, (x, y) => this.estouro(x, y, 50, this.antecedencia, 0x4f8a50, () => {
          if (this.etapa === 2) for (let n = 0; n < 5; n++) mundo.atirar(x, y, -PI / 2 + (n - 2) * 0.55, 'bolha-lago', 100);
        })));
      return 3.4;
    },
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 6; i++) {
        const x = 45 + ((i * 137 + this.ciclo * 61) % (LARGURA - 90));
        this.rolar('bolha-lago', 14, [x, mundo.altura + 30], [x, 120], this.antecedencia + i * 0.28, 2.2);
      }
      this.agendar(this.antecedencia + 1, () => this.roda(mundo, this.tiros + 6, this.idade, 'bolha-lago', 120));
      return 3.8;
    },
  ];
}

export class Mariposa extends Novo {
  readonly nome = 'Madame Traça';
  readonly etapas = ['Poeira', 'Voo cego', 'Roeção'] as const;
  protected readonly corpo: [number, number] = [78, 62];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-mariposa');
  }

  protected mover() {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 1.3) * 90 + Math.sin(this.idade * 3.1) * 28;
    if (this.img.y >= 180) this.img.y = 195 + Math.sin(this.idade * 2.6) * 26;
    this.img.setTexture(Math.floor(this.idade * 9) % 2 ? 'elite-mariposa2' : 'elite-mariposa');
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, 3, 10, 0.34, 'po', 125);
      return 3;
    },
    (mundo: MundoDoChefe) => {
      this.sobreOsAvioes(mundo, (x, y, i) => {
        const lado = i % 2 ? 1 : -1;
        for (let k = 0; k < 2; k++) {
          this.rolar('po', 18, [limitar(x + lado * 170), 120], [limitar(x - lado * 170), mundo.altura + 30], this.antecedencia + k * 0.5 + i * 0.2, 1.4);
          this.estouro(limitar(x - lado * k * 100), y - k * 80, 44, this.antecedencia + 0.9 + k * 0.4 + i * 0.2, 0x9a7a9a);
        }
      });
      return 3.3;
    },
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++) this.agendar(this.antecedencia + i * 0.6, () => this.roda(mundo, this.tiros + 10, i * 0.35, 'po', 135, (i * 4 + this.ciclo) % (this.tiros + 10)));
      this.agendar(this.antecedencia + 1.9, () => this.leque(mundo, this.tiros - 3, 0.18, 'po', 220));
      return 3.6;
    },
  ];
}

export class Cadeado extends Novo {
  readonly nome = 'Dom Cadeado';
  readonly etapas = ['Trinco', 'Correntes', 'Cofre fechado'] as const;
  protected readonly corpo: [number, number] = [66, 78];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-cadeado');
  }

  protected mover() {
    this.bambolear(75, 0.7, 0.1);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 2; i++)
        this.agendar(this.antecedencia + i * 0.8, () => this.roda(mundo, this.tiros + 8, 0, 'chave', 135, (i * 6 + this.ciclo * 2) % (this.tiros + 8)));
      return 2.7;
    },
    // correntes em leque a partir dele
    (mundo: MundoDoChefe) => {
      const x = this.img.x;
      const y = this.img.y + 60;
      const alvo = mundo.alvos()[0];
      const mira = Math.atan2(alvo.y - y, alvo.x - x);
      [0, -0.45, 0.45].forEach((a, i) => this.corte(x, y, x + Math.cos(mira + a) * 900, y + Math.sin(mira + a) * 900, this.antecedencia + i * 0.35));
      return 2.8;
    },
    (mundo: MundoDoChefe) => {
      this.sobreOsAvioes(mundo, (x, y, i) => {
        this.corte(x - 90, y - 170, x - 90, mundo.altura, this.antecedencia + i * 0.2);
        this.corte(x + 90, y - 170, x + 90, mundo.altura, this.antecedencia + i * 0.2);
        for (let k = 0; k < 2; k++) this.estouro(x, y - k * 90, 40, this.antecedencia + 1 + k * 0.5 + i * 0.2, 0xc9a43a);
      });
      return 3.5;
    },
  ];
}

export class Engrenagem extends Novo {
  readonly nome = 'Capitão Engrenagem';
  readonly etapas = ['Ajuste', 'Esteira', 'Sobrecarga'] as const;
  protected readonly corpo: [number, number] = [70, 70];
  private sopro = 0;
  private lado = 1;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-engrenagem');
  }

  protected mover() {
    this.bambolear(90, 0.95, 0);
    this.img.setRotation(this.sopro > 0 ? Math.sin(this.idade * 14) * 0.12 : 0);
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    super.agir(dt, mundo);
    if (this.sopro > 0) {
      this.sopro -= dt;
      mundo.ventar(this.lado * 85, dt);
    }
  }

  protected interromper() {
    super.interromper();
    this.sopro = 0;
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, 4, 12, 0.19, 'dente', 145);
      return 2.8;
    },
    (mundo: MundoDoChefe) => {
      this.lado = -this.lado;
      this.agendar(this.antecedencia, () => (this.sopro = 2.6));
      for (let i = 0; i < 4; i++) {
        const y = Phaser.Math.Clamp(mundo.alvos()[0].y - 120 + i * 80, 290, mundo.altura - 50);
        this.rolar('dente', 16, [this.lado > 0 ? -40 : LARGURA + 40, y], [this.lado > 0 ? LARGURA + 40 : -40, y], this.antecedencia + i * 0.45, 1.5);
      }
      return 3.5;
    },
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, 3, 16, 0.25, 'dente', 130);
      this.sobreOsAvioes(mundo, (x, y, i) => this.estouro(x, y, 46, this.antecedencia + 1.2 + i * 0.3, 0x8c9a96));
      this.agendar(this.antecedencia + 2.4, () => this.leque(mundo, this.tiros - 2, 0.2, 'dente', 210));
      return 4;
    },
  ];
}

export class Sombra extends Novo {
  readonly nome = 'Sombra Carteira';
  readonly etapas = ['Imitação', 'Rasante', 'Eclipse'] as const;
  protected readonly corpo: [number, number] = [74, 56];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-sombra');
  }

  protected mover() {
    this.bambolear(115, 1.05, 0.18);
  }

  protected golpes = [
    // atira de duas asas, como o jogador, mas para baixo
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 6; i++)
        this.agendar(this.antecedencia + i * 0.3, () => {
          const alvo = mundo.alvo(this.img.x, this.img.y);
          const mira = Math.atan2(alvo.y - this.img.y, alvo.x - this.img.x);
          for (const asa of [-52, 52]) mundo.atirar(this.img.x + asa, this.img.y + 20, mira, 'sombrinha', 200);
        });
      return 3;
    },
    (mundo: MundoDoChefe) => {
      this.sobreOsAvioes(mundo, (x, y, i) => {
        this.corte(x, 230, x, mundo.altura, this.antecedencia + i * 0.25);
        this.corte(-20, y, LARGURA + 20, y, this.antecedencia + 0.9 + i * 0.25);
      });
      return 3;
    },
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, 3, 12, 0.3, 'sombrinha', 125);
      const x = limitar(mundo.alvos()[0].x, 80);
      this.corredor(mundo, x, this.antecedencia + 2, 'sombrinha', 210);
      return 4.3;
    },
  ];
}

/** Conde Extravio, o último chefe do jogo: cinco etapas e, da quarta em diante, golpes combinados. */
export class Extravio extends Novo {
  readonly nome = 'Conde Extravio';
  readonly etapas = ['Extraviadas', 'Devolvidas', 'Selos de chumbo', 'Buraco sem fundo', 'Último endereço'] as const;
  protected readonly corpo: [number, number] = [76, 92];
  private sucao = 0;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'extravio', Math.round(perfil.vidaChefe * 1.8));
  }

  protected mover() {
    this.bambolear(70, 0.7, 0.07);
    this.img.setTexture(this.etapa >= 3 || this.sucao > 0 ? 'extravio-bravo' : 'extravio');
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    super.agir(dt, mundo);
    // o buraco puxa todo mundo para debaixo dele
    if (this.sucao > 0) {
      this.sucao -= dt;
      mundo.ventar(Math.sign(this.img.x - mundo.alvos()[0].x) * 70, dt);
    }
  }

  protected interromper() {
    super.interromper();
    this.sucao = 0;
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++) this.agendar(this.antecedencia + i * 0.55, () => this.leque(mundo, this.tiros - (i % 2), 0.25, 'envelope', 175));
      return 2.6;
    },
    // as cartas devolvidas sobem de baixo e depois descem
    (mundo: MundoDoChefe) => {
      const x = limitar(mundo.alvos()[0].x, 90);
      this.corredor(mundo, x, this.antecedencia + 0.2, 'envelope', 185, true);
      this.corredor(mundo, limitar(x + (x > LARGURA / 2 ? -110 : 110), 60), this.antecedencia + 2, 'envelope', 200);
      return 4.6;
    },
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++)
        this.agendar(k * 0.7, () => this.sobreOsAvioes(mundo, (x, y) => this.estouro(x, y, 54, this.antecedencia, 0x6e6a86)));
      this.agendar(this.antecedencia + 1.7, () => this.roda(mundo, this.tiros + 8, this.idade, 'sombrinha', 130));
      return 3.6;
    },
    (mundo: MundoDoChefe) => {
      this.agendar(this.antecedencia, () => (this.sucao = 2.8));
      for (let i = 0; i < 4; i++)
        this.agendar(this.antecedencia + i * 0.7, () => this.roda(mundo, this.tiros + 10, i * 0.2, 'sombrinha', 125, (i * 5 + this.ciclo) % (this.tiros + 10)));
      return 4.2;
    },
    // tudo junto: cortes em X, espiral e selos
    (mundo: MundoDoChefe) => {
      const y = Phaser.Math.Clamp(mundo.alvos()[0].y, 390, mundo.altura - 130);
      this.corte(0, y - 150, LARGURA, y + 150, this.antecedencia);
      this.corte(LARGURA, y - 150, 0, y + 150, this.antecedencia + 0.4);
      this.espiral(mundo, 3, 14, 0.24, 'envelope', 120, 1);
      this.sobreOsAvioes(mundo, (x, ay, i) => this.estouro(x, ay, 48, this.antecedencia + 2.4 + i * 0.25, 0x6e6a86));
      return 4.8;
    },
  ];
}

export const CHEFES_NOVOS = {
  lamparina: Lamparina, bambu: Bambu, carpa: Carpa, zabumba: Zabumba, rojao: Rojao,
  chaveiro: Chaveiro, sapo: Sapo, mariposa: Mariposa, cadeado: Cadeado, engrenagem: Engrenagem, sombra: Sombra, extravio: Extravio,
};
