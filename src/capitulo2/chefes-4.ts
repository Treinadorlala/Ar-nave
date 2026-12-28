/** Chefes da Área 4 do capítulo 2 (Cidade da Lua). Um golpe novo por etapa, sempre avisado antes. */
import * as Phaser from 'phaser';
import { LARGURA, type Perfil } from '../config';
import { limitar } from '../chefes-de-elite';
import type { MundoDoChefe } from '../inimigos';
import { som } from '../som';
import { DoCeu, ROSA, TAU } from './base';

/** Dona Coelha Lunar: pulos que levantam poeira, orelhas em hélice e sementes de prata. */
export class DonaCoelhaLunar extends DoCeu {
  readonly nome = 'Dona Coelha Lunar';
  readonly etapas = ['Pulos', 'Orelhas em hélice', 'Sementes de prata'] as const;
  protected readonly corpo: [number, number] = [60, 76];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-coelha');
  }

  protected mover() {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * 0.9) * 110;
    if (this.img.y >= 180) this.img.y = 214 - Math.abs(Math.sin(this.idade * 2.7)) * 40;
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.6, () => {
          const [x, y] = this.perto(mundo, 50, 340, 70);
          this.bomba(mundo, x, y, 46, this.antecedencia, this.tiros - 3, 'poeira', 105, 0xd8d0c0);
        });
      return 3;
    },
    // dois braços girando para um lado, dois para o outro
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, 2, this.tiros + 1, 0.4, 0.22, 'semente-c2', 125);
      this.espiral(mundo, 2, this.tiros + 1, -0.4, 0.22, 'semente-c2', 100, 0.11);
      return 3.8;
    },
    (mundo: MundoDoChefe) => {
      this.chuva(mundo, this.tiros * 2 + 3, 0.1, 'semente-c2', 150, 0.12);
      this.leques(mundo, this.antecedencia + 1.2, this.tiros - 1, 0.26, 'poeira', 140);
      return 3.4;
    },
  ];
}

/** Seu Gancho, o telefonista: fios que dão choque, toques em roda e linha cruzada. */
export class SeuGancho extends DoCeu {
  readonly nome = 'Seu Gancho';
  readonly etapas = ['Fios', 'Toques', 'Linha cruzada'] as const;
  protected readonly corpo: [number, number] = [70, 66];
  protected readonly ajuda = { etapa: 2, tipo: 'selo' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-gancho');
  }

  protected mover() {
    this.pairar(90, 0.75, 8);
    // o telefone toca: treme de vez em quando
    this.img.setRotation(this.idade % 2.6 < 0.7 ? Math.sin(this.idade * 45) * 0.08 : 0);
  }

  protected golpes = [
    // fios na vertical, de duas levas que se alternam
    (mundo: MundoDoChefe) => {
      const base = 30 + Math.random() * 40;
      for (let leva = 0; leva < 2; leva++)
        for (let x = base + leva * 60; x < LARGURA; x += 120) this.corte(x, 100, x, mundo.altura, this.antecedencia + 0.25 + leva * 0.9);
      this.leques(mundo, this.antecedencia + 0.6, this.tiros - 1, 0.24, 'toque', 140);
      this.leques(mundo, this.antecedencia + 1.6, this.tiros - 1, 0.24, 'toque', 140);
      return 3.2;
    },
    // trim, trim, trim: rodas com um trecho mudo
    (mundo: MundoDoChefe) => {
      const n = this.tiros + 4;
      for (let k = 0; k < 4; k++) this.rodas(mundo, this.antecedencia + k * 0.55, n, 0.1, 'toque', 110, Math.floor(n * 0.2) + k * 2);
      return 3.6;
    },
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 2; k++)
        this.agendar(k * 1.1, () => {
          const [x, y] = this.perto(mundo, 30, 330, 60);
          this.corte(0, y - x * 0.7, LARGURA, y + (LARGURA - x) * 0.7, this.antecedencia + 0.25);
          this.corte(0, y + x * 0.7, LARGURA, y - (LARGURA - x) * 0.7, this.antecedencia + 0.25);
        });
      this.leques(mundo, this.antecedencia + 0.9, this.tiros, 0.2, 'toque', 150);
      this.leques(mundo, this.antecedencia + 2, this.tiros, 0.2, 'toque', 150);
      return 3.4;
    },
  ];
}

/** Doutor Telescópio: a mira que segue e trava, lentes que multiplicam e chuva de estrelas. */
export class DoutorTelescopio extends DoCeu {
  readonly nome = 'Doutor Telescópio';
  readonly etapas = ['Mira', 'Lentes', 'Chuva de estrelas'] as const;
  protected readonly corpo: [number, number] = [60, 74];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-telescopio');
  }

  protected mover() {
    this.pairar(105, 0.55, 10);
    this.img.setRotation(Math.sin(this.idade * 1.3) * 0.12);
  }

  /** A mira acompanha o avião e trava um pouco antes de disparar. */
  private mira(mundo: MundoDoChefe) {
    const aviso = this.antecedencia + 0.6;
    let [x, y] = this.perto(mundo, 30, 260, 40);
    this.marcar({
      t: -aviso,
      dura: 0.3,
      passo: (t, g) => {
        if (t < -0.4) [x, y] = this.perto(mundo, 30, 260, 40);
        if (t < 0) {
          const trava = t >= -0.4;
          g.lineStyle(trava ? 4 : 2, ROSA, 0.95).strokeCircle(x, y, 38).strokeCircle(x, y, 14);
          g.lineBetween(x - 52, y, x - 20, y).lineBetween(x + 20, y, x + 52, y).lineBetween(x, y - 52, x, y - 20).lineBetween(x, y + 20, x, y + 52);
          if (trava) g.fillStyle(ROSA, 0.22).fillCircle(x, y, 38);
          return;
        }
        g.fillStyle(0xfff6e0, 0.95).fillCircle(x, y, 38).fillStyle(ROSA).fillCircle(x, y, 20);
        g.lineStyle(8, ROSA, 0.7).lineBetween(this.img.x, this.img.y + 40, x, y);
      },
      fere: (px, py) => Math.hypot(px - x, py - y) < 38,
    });
    this.agendar(aviso, () => {
      som.explosao();
      const n = this.tiros;
      for (let i = 0; i < n; i++) mundo.atirar(x, y, (i * TAU) / n, 'estrela-tiro', 100);
    });
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      this.mira(mundo);
      this.agendar(1, () => this.mira(mundo));
      return 3;
    },
    // três lentes no céu, cada uma dispara o seu leque
    (mundo: MundoDoChefe) => {
      const lentes: [number, number][] = [[70, 260], [LARGURA / 2, 310], [LARGURA - 70, 260]];
      lentes.forEach(([x, y], i) => {
        const t = this.antecedencia + i * 0.6;
        this.marcar({
          t: -t,
          dura: 0.4,
          passo: (s, g) => {
            g.lineStyle(4, s < 0 ? ROSA : 0xfff6e0, 0.95).strokeCircle(x, y, 26);
            g.fillStyle(0xaee8ff, 0.4).fillCircle(x, y, 24);
          },
        });
        this.agendar(t, () => {
          const a = mundo.alvo(x, y);
          const mira = Math.atan2(a.y - y, a.x - x);
          const n = this.tiros;
          for (let k = 0; k < n; k++) mundo.atirar(x, y, mira + (k - (n - 1) / 2) * 0.22, 'raio-lente', 140);
        });
      });
      this.rodas(mundo, this.antecedencia + 2, this.tiros + 4, 0, 'raio-lente', 105);
      return 3.4;
    },
    (mundo: MundoDoChefe) => {
      this.chuva(mundo, this.tiros * 2 + 4, 0.1, 'estrela-tiro', 140, 0.5);
      this.agendar(0.8, () => this.mira(mundo));
      return 3.6;
    },
  ];
}

/** Dona Cratera: pedras em arco, buracos que sugam e o terremoto lunar. */
export class DonaCratera extends DoCeu {
  readonly nome = 'Dona Cratera';
  readonly etapas = ['Pedradas', 'Buracos', 'Terremoto'] as const;
  protected readonly corpo: [number, number] = [76, 64];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-cratera');
  }

  protected mover() {
    this.pairar(75, 0.5, 8);
  }

  protected golpes = [
    (mundo: MundoDoChefe) => {
      const [, y] = this.perto(mundo, 40, 360, 80);
      for (let i = 0; i < 3; i++) {
        const lado = (this.ciclo + i) % 2 ? 1 : -1;
        this.rolar('pedra-lua', 26, [LARGURA / 2 - lado * 240, y - 40 + i * 30], [LARGURA / 2 + lado * 240, y + 20 + i * 30], this.antecedencia + i * 0.65, 1.9, 120);
      }
      this.leques(mundo, this.antecedencia + 1, this.tiros, 0.22, 'poeira', 140);
      return 3.2;
    },
    // um buraco puxa o avião para o lado dele
    (mundo: MundoDoChefe) => {
      const [x, y] = this.perto(mundo, 60, 360, 100);
      const bx = x < LARGURA / 2 ? limitar(x + 170, 60) : limitar(x - 170, 60);
      this.marcar({
        t: -this.antecedencia,
        dura: 2.2,
        passo: (t, g) => {
          const r = 34;
          if (t < 0) {
            g.lineStyle(3, ROSA, 0.9).strokeCircle(bx, y, r).strokeCircle(bx, y, r + -t * 50);
            return;
          }
          g.fillStyle(0x140d18, 0.85).fillCircle(bx, y, r);
          g.lineStyle(3, 0xc9a0ff, 0.8);
          for (let k = 0; k < 3; k++) g.beginPath().arc(bx, y, r - 8 - k * 7, t * 6 + k * 2, t * 6 + k * 2 + 4).strokePath();
        },
        fere: (px, py) => Math.hypot(px - bx, py - y) < 30,
      });
      this.agendar(this.antecedencia, () => {
        this.puxando = 2.2;
        this.forcaDoPuxao = (bx > x ? 1 : -1) * 70;
      });
      this.leques(mundo, this.antecedencia + 0.5, this.tiros, 0.26, 'poeira', 135);
      this.leques(mundo, this.antecedencia + 1.4, this.tiros, 0.26, 'poeira', 135);
      return 3.4;
    },
    // o chão treme e as pedras caem em colunas
    (mundo: MundoDoChefe) => {
      let vao = Math.floor(Math.random() * 5);
      for (let leva = 0; leva < 2; leva++) {
        for (let i = 0; i < 7; i++) {
          if (i === vao || i === vao + 1) continue;
          const x = 26 + i * 58;
          this.rolar('pedra-lua', 22, [x, -30], [x, mundo.altura + 30], this.antecedencia + leva * 1.2, 1.7);
        }
        vao = (vao + 3) % 6;
      }
      this.rodas(mundo, this.antecedencia + 0.6, this.tiros + 4, 0.1, 'poeira', 105);
      this.rodas(mundo, this.antecedencia + 1.8, this.tiros + 4, 0.35, 'poeira', 105);
      return 3.4;
    },
  ];
}

/** Prefeito Lua Cheia, chefão da área, em quatro etapas. */
export class PrefeitoLuaCheia extends DoCeu {
  readonly nome = 'Prefeito Lua Cheia';
  readonly etapas = ['Decretos', 'Fases da lua', 'Maré', 'Noite sem luar'] as const;
  protected readonly corpo: [number, number] = [92, 82];
  protected readonly ajuda = { etapa: 2, tipo: 'traca' as const };
  private sentido = 1;

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-luacheia');
  }

  protected mover() {
    this.pairar(60, 0.45, 10);
    this.img.setTexture(this.etapa >= 3 ? 'elite-luacheia2' : 'elite-luacheia');
  }

  protected golpes = [
    // carimbos de decreto, um atrás do outro onde o avião estiver
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 4; i++)
        this.agendar(i * 0.65, () => {
          const [x, y] = this.perto(mundo, 46, 320, 60);
          this.zona(x - 44, y - 44, 88, 88, this.antecedencia, 0.35, 0xc9452f);
        });
      this.leques(mundo, this.antecedencia + 0.8, this.tiros + 1, 0.2, 'decreto', 140);
      this.leques(mundo, this.antecedencia + 2.1, this.tiros + 1, 0.2, 'decreto', 140);
      return 3.2;
    },
    // meias rodas: a lua crescente e a minguante
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 4; k++) {
        const n = this.tiros * 2 + 4;
        this.rodas(mundo, this.antecedencia + k * 0.65, n, k * 0.2, 'meia-lua', 112, Math.floor((k % 2 ? 0.1 : 0.4) * n));
      }
      return 3.8;
    },
    (mundo: MundoDoChefe) => {
      this.sentido = -this.sentido;
      this.ventania(this.sentido, 105, 2.2);
      for (let k = 0; k < 4; k++) this.leques(mundo, this.antecedencia + 0.2 + k * 0.6, this.tiros - 1, 0.28, 'meia-lua', 140);
      return 3.8;
    },
    // o céu escurece; os tiros continuam bem visíveis, mas devagar
    (mundo: MundoDoChefe) => {
      this.marcar({
        t: -this.antecedencia,
        dura: 3.4,
        passo: (t, g, altura) => {
          const forca = t < 0 ? 0.2 : 0.55 * Math.min(1, (3.4 - t) * 2);
          g.fillStyle(0x0a0818, forca).fillRect(0, 0, LARGURA, altura);
        },
      });
      this.espiral(mundo, 3, this.tiros * 2, 0.33, 0.2, 'meia-lua', 95);
      this.leques(mundo, this.antecedencia + 1, this.tiros, 0.3, 'decreto', 125);
      this.leques(mundo, this.antecedencia + 2.4, this.tiros, 0.3, 'decreto', 125);
      return 4.2;
    },
  ];
}
