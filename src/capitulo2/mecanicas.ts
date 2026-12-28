/**
 * A novidade de cada área do capítulo 2, das áreas 2 a 4 (a da 1 é a neblina, a da 5 é o escudo dos chefes):
 * 2, faixas de aurora que curvam os tiros inimigos; 3, tiros inimigos que quicam nas bordas;
 * 4, gravidade que puxa o avião e os tiros para um ponto, sempre avisada antes.
 */
import type * as Phaser from 'phaser';
import { LARGURA } from '../config';

export type TiroNoAr = {
  img: Phaser.GameObjects.Image; vx: number; vy: number; quicou?: boolean;
  /** segundos até sumir sozinho (o rastro da Brasinha); sem isto, só some ao sair da tela */
  dura?: number;
  /** segundos ainda andando pela metade (Sopro gelado) */
  gelo?: number;
};

export type Mecanica = {
  /** Anda o desenho e o relógio da área. */
  mover(dt: number): void;
  /** Muda o rumo de um tiro inimigo. */
  tiro(b: TiroNoAr, dt: number): void;
  /** Quanto o avião em (x, y) é puxado, em pixels por segundo. */
  puxao(x: number, y: number): [number, number];
  /** Vento de lado que empurra todos os aviões, em pixels por segundo (praia do capítulo 3). */
  vento?(): number;
  /** Quantos segundos de lentidão dá encostar em (x, y) agora; 0 se não há nada ali (cipós do capítulo 3). */
  prende?(x: number, y: number): number;
  /** Quantos segundos de escorregão dá passar em (x, y) agora (placas de gelo do capítulo 3). */
  desliza?(x: number, y: number): number;
  /** Corta (cipó) ou derrete (gelo) o que estiver a até `raio` de (x, y); devolve se cortou. */
  cortar?(x: number, y: number, raio: number): boolean;
  /** Se (x, y) está sendo atingido agora por algo que tira coração (raios da tempestade). */
  fere?(x: number, y: number): boolean;
  /** O para-raios: os raios marcados a até `raio` de (x, y) caem nele, sem ferir. Devolve quantos. */
  aterrar?(x: number, y: number, raio: number): number;
  /** As colunas de lava marcadas ou acesas agora, para o Bloco de gelo saber onde cair. */
  colunas?(): { x: number; y: number }[];
  /** O gelo apaga as colunas de lava a até `raio` de (x, y); devolve quantas apagou. */
  apagar?(x: number, y: number, raio: number): number;
  /** Some da tela e volta a contar do zero (a tempestade troca o perigo a cada onda). */
  parar?(): void;
};

const PARADO = (): [number, number] => [0, 0];

/** Área 2: duas faixas onduladas, cada uma empurrando os tiros para um lado. */
export const FAIXAS = [
  { altura: 0.36, sentido: 1, cor: 0x7ae0b8 },
  { altura: 0.6, sentido: -1, cor: 0xf08ab0 },
];
export const LARGURA_DA_FAIXA = 70;
export const FORCA_DA_AURORA = 90;

function aurora(cena: Phaser.Scene, altura: () => number): Mecanica {
  const g = cena.add.graphics().setDepth(-0.5);
  let idade = 0;
  const meio = (f: (typeof FAIXAS)[number], x: number) => altura() * f.altura + Math.sin(x / 62 + idade * 0.9 * f.sentido) * 22;
  return {
    mover(dt) {
      idade += dt;
      g.clear();
      for (const f of FAIXAS) {
        for (const [grossura, alfa] of [[LARGURA_DA_FAIXA, 0.1], [LARGURA_DA_FAIXA * 0.5, 0.1], [8, 0.4]]) {
          g.lineStyle(grossura, f.cor, alfa).beginPath();
          for (let x = -20; x <= LARGURA + 20; x += 20) g.lineTo(x, meio(f, x));
          g.strokePath();
        }
        // setas mostrando para que lado a faixa empurra
        g.lineStyle(3, f.cor, 0.75);
        for (let i = 0; i < 4; i++) {
          const x = (((i * 110 + idade * 45 * f.sentido) % 440) + 440) % 440 - 20;
          const y = meio(f, x);
          g.beginPath().moveTo(x - 7 * f.sentido, y - 9).lineTo(x + 5 * f.sentido, y).lineTo(x - 7 * f.sentido, y + 9).strokePath();
        }
      }
    },
    tiro(b, dt) {
      for (const f of FAIXAS)
        if (Math.abs(b.img.y - meio(f, b.img.x)) < LARGURA_DA_FAIXA / 2) {
          b.vx += f.sentido * FORCA_DA_AURORA * dt;
          b.img.rotation = 0;
        }
    },
    puxao: PARADO,
  };
}

/** Área 3: cada tiro inimigo quica uma vez nas bordas. As bordas brilham para lembrar. */
function quique(cena: Phaser.Scene, altura: () => number): Mecanica {
  const g = cena.add.graphics().setDepth(-0.5);
  let idade = 0;
  return {
    mover(dt) {
      idade += dt;
      g.clear();
      const alfa = 0.45 + Math.sin(idade * 4) * 0.15;
      for (const x of [0, LARGURA - 7]) {
        g.fillStyle(0xffd85c, alfa * 0.5).fillRect(x, 0, 7, altura());
        for (let y = (idade * 30) % 46; y < altura(); y += 46) g.fillStyle(0xfff6e0, alfa).fillCircle(x + 3.5, y, 3.5);
      }
    },
    tiro(b) {
      if (b.quicou) return;
      if ((b.img.x < 8 && b.vx < 0) || (b.img.x > LARGURA - 8 && b.vx > 0)) {
        b.vx = -b.vx;
        b.quicou = true;
      }
    },
    puxao: PARADO,
  };
}

/** Os tempos da gravidade: calmaria, aviso e puxão. */
export const GRAVIDADE = { calma: 4.5, aviso: 1.2, puxa: 3.5, aviao: 40, tiro: 80 };

/** Área 4: um redemoinho lunar aparece de um lado, avisa, puxa por um tempo e muda de lado. */
function gravidade(cena: Phaser.Scene, altura: () => number): Mecanica {
  const g = cena.add.graphics().setDepth(-0.5);
  const { calma, aviso, puxa, aviao, tiro } = GRAVIDADE;
  let tempo = 0;
  let lado = 1;
  let voltas = 0;
  const ciclo = calma + aviso + puxa;
  const ponto = () => ({ x: lado > 0 ? LARGURA - 40 : 40, y: altura() * 0.55 });
  const puxando = () => tempo >= calma + aviso;
  /** Direção do ponto, com o puxão diminuindo bem perto dele para ninguém ficar preso. */
  const rumo = (x: number, y: number): [number, number] => {
    const p = ponto();
    const d = Math.hypot(p.x - x, p.y - y) || 1;
    const f = Math.min(1, d / 90);
    return [((p.x - x) / d) * f, ((p.y - y) / d) * f];
  };
  return {
    mover(dt) {
      tempo += dt;
      if (tempo >= ciclo) {
        tempo -= ciclo;
        lado = -lado;
        voltas++;
      }
      g.clear();
      if (tempo < calma) return;
      const p = ponto();
      if (!puxando()) {
        const resta = (calma + aviso - tempo) / aviso;
        g.lineStyle(3, 0xc9a0ff, 0.9).strokeCircle(p.x, p.y, 26).strokeCircle(p.x, p.y, 26 + resta * 90);
        return;
      }
      g.fillStyle(0x140d28, 0.55).fillCircle(p.x, p.y, 26);
      for (let k = 0; k < 3; k++) {
        const r = ((tempo * 60 + k * 40) % 120) + 20;
        g.lineStyle(3, 0xc9a0ff, 0.7 * (1 - r / 140)).strokeCircle(p.x, p.y, 140 - r);
      }
    },
    tiro(b, dt) {
      if (!puxando()) return;
      const [dx, dy] = rumo(b.img.x, b.img.y);
      b.vx += dx * tiro * dt;
      b.vy += dy * tiro * dt;
    },
    puxao(x, y) {
      if (!puxando()) return [0, 0];
      const [dx, dy] = rumo(x, y);
      return [dx * aviao, dy * aviao];
    },
  };
}

/** `area` de 0 a 4 dentro do capítulo 2. */
export function criarMecanica(cena: Phaser.Scene, area: number, altura: () => number): Mecanica | null {
  if (area === 1) return aurora(cena, altura);
  if (area === 2) return quique(cena, altura);
  if (area === 3) return gravidade(cena, altura);
  return null;
}
