/** Chefes da área 2 do capítulo 3 (Mata dos Recados). Todo golpe começa depois do aviso. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, type Perfil } from '../config';
import { garantirQuadro } from '../arte';
import { limitar } from '../chefes-de-elite';
import { DoCeu } from '../capitulo2/base';
import type { MundoDoChefe } from '../inimigos';

/** Dona Samambaia: leque de folhas girando, brotos que sobem e cortina de esporos. */
export class DonaSamambaia extends DoCeu {
  readonly nome = 'Dona Samambaia';
  readonly etapas = ['Abanando as folhas', 'Brotos na trilha', 'Esporos no ar'] as const;
  protected readonly corpo: [number, number] = [62, 68];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-samambaia');
  }

  protected mover() {
    this.pairar(96, 0.72);
    this.img.setRotation(Math.sin(this.idade * 1.6) * 0.05);
  }

  protected golpes = [
    // o leque de folhas gira, abrindo em espiral
    (mundo: MundoDoChefe) => {
      this.espiral(mundo, Math.max(2, this.tiros - 4), 6, 0.27, 0.21, 'folha-c3', 122);
      return 2.6;
    },
    // brotos sobem onde o avião está, um atrás do outro, e a mata chama os marimbondos
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.55, () => {
          const [ax] = this.perto(mundo, 40);
          const x = i === 1 ? limitar(ax + (Math.random() < 0.5 ? -120 : 120), 30) : ax;
          this.rolar('broto-c3', 20, [x, mundo.altura + 34], [x, mundo.altura * 0.4], this.antecedencia, 1.15, 0, 0);
        });
      this.agendar(this.antecedencia + 0.8, () => mundo.chamar('abelha', this.perfil.nuvensReforco));
      this.leques(mundo, this.antecedencia + 0.4, this.tiros - 3, 0.24, 'folha-c3', 150);
      return 3.2;
    },
    // cortina de esporos, com um vão que muda de lugar
    (mundo: MundoDoChefe) => {
      this.cortinas(mundo, 3, 8, 0.85, 'esporo-c3', 115);
      return 3.8;
    },
  ];
}

/** Capitão Tucano: bicadas em linha reta, frutas quicando e revoada de penas. */
export class CapitaoTucano extends DoCeu {
  readonly nome = 'Capitão Tucano';
  readonly etapas = ['Bicada certeira', 'Feira de frutas', 'Revoada'] as const;
  protected readonly corpo: [number, number] = [66, 70];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-tucano');
  }

  protected mover() {
    this.pairar(108, 0.78);
  }

  protected golpes = [
    // o bico vai em linha reta até onde o avião estava
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.7, () => {
          const [ax, ay] = this.perto(mundo, 40, 320, 60);
          const x0 = this.img.x;
          const y0 = this.img.y + 60;
          const estica = (mundo.altura + 40 - y0) / Math.max(60, ay - y0);
          const x1 = x0 + (ax - x0) * estica;
          const y1 = mundo.altura + 40;
          this.rolar('bico-c3', 22, [x0, y0], [x1, y1], this.antecedencia, 0.8, 0, 0, Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2);
        });
      for (const t of [0.4, 1.1, 1.8]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.2, 'pena-c3', 165);
      return 3.2;
    },
    // frutas quicam de um lado ao outro
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++) {
        const y = mundo.altura * (0.48 + i * 0.13);
        const x0 = i % 2 ? LARGURA + 34 : -34;
        this.rolar('fruta-c3', 19, [x0, y], [LARGURA - x0, y], this.antecedencia + i * 0.6, 2.2, 74);
      }
      for (const t of [0.5, 1.4]) this.leques(mundo, this.antecedencia + t, this.tiros - 1, 0.24, 'pena-c3', 150);
      return 3.4;
    },
    // a revoada: penas em leque e caindo
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++) this.leques(mundo, this.antecedencia + k * 0.55, this.tiros - 2, 0.2, 'pena-c3', 170);
      this.chuva(mundo, this.tiros + 3, 0.22, 'pena-c3', 138);
      return 3.4;
    },
  ];
}

const LONGE = 82;

/** Chefe de dois corpos (os Irmãos Cogumelo e os Gêmeos Trenó): o segundo usa a textura com final 2. */
export abstract class Dupla extends DoCeu {
  protected readonly outro: Phaser.GameObjects.Image;
  private readonly textura2: string;
  /** 0 = como começaram, 1 = trocados de lugar */
  private lugar = 0;
  protected para = 0;
  protected pulo: { quem: number; t: number; x: number; y: number } | null = null;

  constructor(private readonly cena: Phaser.Scene, perfil: Perfil, textura: string) {
    super(cena, perfil, textura);
    this.textura2 = `${textura}2`;
    this.outro = cena.add.image(LARGURA / 2 + LONGE, -130, this.textura2).setScale(1 / RESOLUCAO).setDepth(1);
    this.img.x = LARGURA / 2 - LONGE;
  }

  protected irmao(quem: number) {
    return quem ? this.outro : this.img;
  }

  protected mover(dt: number) {
    this.lugar += Phaser.Math.Clamp(this.para - this.lugar, -dt / 1.5, dt / 1.5);
    if (this.pulo) {
      this.pulo.t += dt;
      if (this.pulo.t >= 1.2) this.pulo = null;
    }
    const chegou = this.img.y >= 180 || this.outro.y >= 180;
    const meio = LARGURA / 2 + Math.sin(this.idade * 0.5) * 26;
    const lado = Math.cos(this.lugar * Math.PI);
    // na troca, um passa por cima e o outro por baixo
    const arco = Math.sin(this.lugar * Math.PI) * 46;
    [this.img, this.outro].forEach((img, quem) => {
      const sinal = quem ? 1 : -1;
      let x = meio + sinal * LONGE * lado;
      let y = chegou ? 190 + Math.sin(this.idade * 2.2 + quem * 3) * 9 + sinal * arco : this.img.y;
      const p = this.pulo;
      if (p && p.quem === quem) {
        const k = Math.sin((p.t / 1.2) * Math.PI);
        x += (p.x - x) * k;
        y += (p.y - y) * k;
      }
      img.setPosition(x, y);
    });
  }

  atualizar(dt: number, mundo: MundoDoChefe) {
    super.atualizar(dt, mundo);
    // o outro irmão pisca e faz careta junto
    const quadro = this.img.texture.key.split('~')[1];
    const chave = quadro ? `${this.textura2}~${quadro}` : this.textura2;
    garantirQuadro(this.cena, chave);
    this.outro.setTexture(chave).setScale(this.img.scaleX, this.img.scaleY).setAlpha(this.img.alpha);
  }

  atinge(x: number, y: number, folga = 0) {
    return [this.img, this.outro].some((i) => ((x - i.x) / (this.corpo[0] + folga)) ** 2 + ((y - i.y) / (this.corpo[1] + folga)) ** 2 < 1);
  }

  protected interromper() {
    super.interromper();
    this.pulo = null;
  }

  destruir() {
    this.outro.destroy();
    super.destruir();
  }

  protected lequeDe(mundo: MundoDoChefe, quem: number, quantos: number, textura = 'esporo-c3', velocidade = 150) {
    const { x, y } = this.irmao(quem);
    const alvo = mundo.alvo(x, y);
    const mira = Math.atan2(alvo.y - y, alvo.x - x);
    for (let i = 0; i < quantos; i++) mundo.atirar(x, y + 24, mira + (i - (quantos - 1) / 2) * 0.22, textura, velocidade);
  }
}

/** Irmãos Cogumelo: dois corpos. Um pula enquanto o outro atira, e os dois trocam de lugar. */
export class IrmaosCogumelo extends Dupla {
  readonly nome = 'Irmãos Cogumelo';
  readonly etapas = ['Um pula, outro atira', 'Roda de esporos', 'Troca-troca'] as const;
  protected readonly corpo: [number, number] = [48, 58];

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-cogumelos');
  }

  protected golpes = [
    // um mergulha em cima do avião e solta esporos na queda; o outro atira do alto
    (mundo: MundoDoChefe) => {
      const quem = this.ciclo % 2;
      const [x, y] = this.perto(mundo, 60, 340, 90);
      this.bomba(mundo, x, y, 46, this.antecedencia + 0.6, this.tiros, 'esporo-c3', 105, 0xe9c46a);
      this.agendar(this.antecedencia, () => (this.pulo = { quem, t: 0, x, y }));
      for (const t of [0.2, 0.95]) this.agendar(this.antecedencia + t, () => this.lequeDe(mundo, 1 - quem, this.tiros - 2));
      return 2.8;
    },
    // rodas de esporos, uma de cada irmão
    (mundo: MundoDoChefe) => {
      for (let k = 0; k < 3; k++)
        this.agendar(this.antecedencia + k * 0.65, () => {
          const { x, y } = this.irmao(k % 2);
          const quantos = this.tiros + 2;
          for (let i = 0; i < quantos; i++) mundo.atirar(x, y, k * 0.3 + (i * Math.PI * 2) / quantos, 'esporo-c3', 108);
        });
      return 3.2;
    },
    // trocam de lugar atirando
    (mundo: MundoDoChefe) => {
      this.agendar(this.antecedencia, () => (this.para = 1 - this.para));
      for (let k = 0; k < 3; k++)
        this.agendar(this.antecedencia + 0.2 + k * 0.6, () => this.lequeDe(mundo, k % 2, this.tiros - 2));
      return 3.4;
    },
  ];
}

/** Vovô Jequitibá, chefão da área: raízes que sobem, chuva de bolotas e cipós cruzando o céu. */
export class VovoJequitiba extends DoCeu {
  readonly nome = 'Vovô Jequitibá';
  readonly etapas = ['Raízes acordando', 'Chuva de bolotas', 'A mata inteira'] as const;
  protected readonly corpo: [number, number] = [88, 104];
  protected readonly ajuda = { etapa: 1, tipo: 'abelha' as const };

  constructor(cena: Phaser.Scene, perfil: Perfil) {
    super(cena, perfil, 'elite-jequitiba');
  }

  protected mover() {
    this.pairar(34, 0.45, 5);
  }

  protected golpes = [
    // as raízes avisam no chão e sobem em colunas, uma depois da outra
    (mundo: MundoDoChefe) => {
      for (let i = 0; i < 3; i++)
        this.agendar(i * 0.6, () => {
          const [ax] = this.perto(mundo, 40);
          const x = i === 1 ? limitar(LARGURA - ax, 34) : ax;
          this.zona(x - 27, mundo.altura * 0.45, 54, mundo.altura * 0.55, this.antecedencia, 0.55, 0x8a5a38);
        });
      for (const t of [0.3, 0.9, 1.6]) this.leques(mundo, this.antecedencia + t, this.tiros, 0.2, 'folha-c3', 155);
      return 3.2;
    },
    // chuva de bolotas, com uma roda no meio
    (mundo: MundoDoChefe) => {
      this.chuva(mundo, this.tiros * 3, 0.13, 'bolota-c3', 168, 0.14);
      for (const [t, giro] of [[0.6, 0], [1.9, 0.3]]) this.rodas(mundo, this.antecedencia + t, this.tiros + 6, giro, 'folha-c3', 108, 3);
      return 3.8;
    },
    // cipós cortam o céu de lado a lado, e caem bolotas entre eles
    (mundo: MundoDoChefe) => {
      const base = mundo.altura * 0.45;
      for (let i = 0; i < 3; i++) {
        const y = base + i * mundo.altura * 0.17;
        const sobe = i % 2 ? -70 : 70;
        this.corte(-20, y - sobe / 2, LARGURA + 20, y + sobe / 2, this.antecedencia + i * 0.55);
      }
      for (const t of [0.3, 0.9, 1.5, 2.1]) this.leques(mundo, this.antecedencia + t, this.tiros, 0.26, 'bolota-c3', 140);
      return 3.4;
    },
  ];
}

export const CHEFES_DA_MATA = { samambaia: DonaSamambaia, tucano: CapitaoTucano, cogumelos: IrmaosCogumelo, jequitiba: VovoJequitiba };
