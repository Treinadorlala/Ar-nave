/**
 * Base dos chefes do capítulo 2: os golpes que vários deles usam.
 * Todo golpe começa depois do aviso (`antecedencia`): tiro só por `agendar`, perigo só por marca com t negativo.
 */
import * as Phaser from 'phaser';
import { LARGURA, type TipoInimigo } from '../config';
import { DeElite, limitar } from '../chefes-de-elite';
import type { MundoDoChefe } from '../inimigos';
import { som } from '../som';
import type { Perfil } from '../config';
import { RITMO_DO_CEU } from './ritmo';

export const ROSA = 0xe8447a;
export const TAU = Math.PI * 2;

/** Alguns chefes chamam ajudantes numa das etapas, como os gêmeos deles. */
export abstract class DoCeu extends DeElite {
  protected readonly ajuda: { etapa: number; tipo: TipoInimigo } | null = null;
  private esperaReforco = 2;
  /** vento que o próprio golpe está fazendo (px/s) e por quanto tempo */
  protected puxando = 0;
  protected forcaDoPuxao = 0;
  /** acerto da quantidade de tiros por leque ou roda (ver `ritmo.ts`) */
  private readonly volume: number;

  constructor(cena: Phaser.Scene, perfil: Perfil, textura: string) {
    super(cena, perfil, textura);
    // 5, 7 e 9 tiros por leque dizem qual é o modo, também no grupo
    const acerto = (RITMO_DO_CEU[textura]?.[perfil.tirosLeque < 7 ? 0 : perfil.tirosLeque < 9 ? 1 : 2] ?? 1) * (perfil.folgaDoChefe ?? 1);
    // para atirar menos, corta mais tiros que ritmo; para atirar mais, enche os leques e encurta o descanso
    this.volume = acerto ** 0.65;
    this.folego = acerto ** -0.35;
  }

  protected override get tiros() {
    return Math.max(3, Math.round(this.perfil.tirosLeque * this.volume));
  }

  protected agir(dt: number, mundo: MundoDoChefe) {
    super.agir(dt, mundo);
    if (this.puxando > 0) {
      this.puxando -= dt;
      mundo.ventar(this.forcaDoPuxao, dt);
    }
    if (!this.ajuda || this.etapa !== this.ajuda.etapa || this.img.y < 180) return;
    this.esperaReforco -= dt;
    if (this.esperaReforco > 0) return;
    mundo.chamar(this.ajuda.tipo, this.perfil.nuvensReforco);
    this.esperaReforco = this.perfil.reforco;
  }

  protected interromper() {
    super.interromper();
    this.puxando = 0;
  }

  /** Vaivém parado no alto, o jeito comum de se mexer. */
  protected pairar(largura: number, ritmo: number, sobe = 14) {
    this.img.x = LARGURA / 2 + Math.sin(this.idade * ritmo) * largura;
    if (this.img.y >= 180) this.img.y = 188 + Math.sin(this.idade * ritmo * 2.2) * sobe;
  }

  /** Onde está o avião mais perto, dentro dos limites de um golpe no chão. */
  protected perto(mundo: MundoDoChefe, folga = 60, topo = 320, pe = 70): [number, number] {
    const a = mundo.alvo(this.img.x, this.img.y);
    return [limitar(a.x, folga), Phaser.Math.Clamp(a.y, topo, mundo.altura - pe)];
  }

  /** Um leque mirado daqui a `t` segundos. */
  protected leques(mundo: MundoDoChefe, t: number, quantos: number, abertura: number, textura: string, velocidade: number) {
    this.agendar(t, () => this.leque(mundo, Math.max(2, Math.round(quantos)), abertura, textura, velocidade));
  }

  /** Uma roda saindo do chefe daqui a `t` segundos. */
  protected rodas(mundo: MundoDoChefe, t: number, quantos: number, giro: number, textura: string, velocidade: number, vao = -1) {
    this.agendar(t, () => this.roda(mundo, Math.max(2, Math.round(quantos)), giro, textura, velocidade, vao));
  }

  /** Braços girando: `bracos` tiros por pulso, o ângulo andando `passo` a cada `intervalo`. */
  protected espiral(mundo: MundoDoChefe, bracos: number, pulsos: number, passo: number, intervalo: number, textura: string, velocidade: number, atraso = 0) {
    for (let k = 0; k < pulsos; k++) this.rodas(mundo, this.antecedencia + atraso + k * intervalo, bracos, k * passo, textura, velocidade);
  }

  /** Cortina de tiros que desce, com um vão de duas casas. Os vãos mudam de lugar a cada fileira. */
  protected cortinas(mundo: MundoDoChefe, fileiras: number, casas: number, intervalo: number, textura: string, velocidade: number) {
    let vao = 1 + Math.floor(Math.random() * (casas - 3));
    const passo = (LARGURA - 40) / (casas - 1);
    for (let f = 0; f < fileiras; f++) {
      const meu = vao;
      this.agendar(this.antecedencia + f * intervalo, () => {
        for (let i = 0; i < casas; i++) if (i !== meu && i !== meu + 1) mundo.atirar(20 + i * passo, this.img.y + 30, Math.PI / 2, textura, velocidade);
      });
      vao = Phaser.Math.Clamp(vao + (Math.random() < 0.5 ? -1 : 1), 0, casas - 2);
    }
  }

  /** Cortina que cruza de lado, com vão na altura do avião. */
  protected cortinaDeLado(mundo: MundoDoChefe, t: number, daEsquerda: boolean, textura: string, velocidade: number) {
    const [, alvo] = this.perto(mundo, 40, 300, 80);
    const casas = 9;
    const passo = (mundo.altura - 300) / casas;
    const vao = Phaser.Math.Clamp(Math.floor((alvo - 280) / passo) - 1, 0, casas - 3);
    this.marcar({
      t: -t,
      dura: 0.01,
      passo: (s, g) => {
        if (s >= 0) return;
        const x = daEsquerda ? 6 : LARGURA - 6;
        for (let i = 0; i < casas; i++) if (i < vao || i > vao + 2) g.fillStyle(ROSA, 0.85).fillCircle(x, 280 + i * passo + passo / 2, 5);
      },
    });
    this.agendar(t, () => {
      for (let i = 0; i < casas; i++)
        if (i < vao || i > vao + 2) mundo.atirar(daEsquerda ? -10 : LARGURA + 10, 280 + i * passo + passo / 2, daEsquerda ? 0 : Math.PI, textura, velocidade);
    });
  }

  /** Tiros caindo de lugares sorteados. */
  protected chuva(mundo: MundoDoChefe, quantos: number, intervalo: number, textura: string, velocidade: number, inclina = 0.2) {
    for (let k = 0; k < Math.round(quantos); k++)
      this.agendar(this.antecedencia + k * intervalo, () => mundo.atirar(20 + Math.random() * (LARGURA - 40), -10, Math.PI / 2 + Math.sin(k * 1.7) * inclina, textura, velocidade));
  }

  /** Anel que se fecha em volta de um ponto, com uma abertura. */
  protected laco(mundo: MundoDoChefe, cx: number, cy: number, raio: number, quantos: number, textura: string, velocidade: number, t = this.antecedencia) {
    const n = Math.max(6, Math.round(quantos));
    const buraco = Math.floor(Math.random() * n);
    this.marcar({
      t: -t,
      dura: 0.01,
      passo: (s, g) => {
        if (s < 0) g.lineStyle(3, ROSA, 0.9).strokeCircle(cx, cy, raio).lineStyle(16, ROSA, 0.13).strokeCircle(cx, cy, raio);
      },
    });
    this.agendar(t, () => {
      for (let i = 0; i < n; i++) {
        if ((i - buraco + n) % n < 3) continue;
        const a = (i * TAU) / n;
        mundo.atirar(cx + Math.cos(a) * raio, cy + Math.sin(a) * raio, a + Math.PI, textura, velocidade);
      }
    });
  }

  /** Círculo que avisa e estoura; se `tiros`, sai uma roda do estouro. */
  protected bomba(mundo: MundoDoChefe, x: number, y: number, raio: number, aviso: number, tiros: number, textura: string, velocidade = 110, cor = 0xffd85c, dura = 0.3) {
    this.marcar({
      t: -aviso,
      dura,
      passo: (t, g) => {
        if (t < 0) {
          g.fillStyle(ROSA, 0.16).fillCircle(x, y, raio);
          g.lineStyle(3, ROSA, 0.9).strokeCircle(x, y, raio);
          // o anel que encolhe mostra quanto falta
          g.strokeCircle(x, y, raio + -t * 60);
          return;
        }
        g.fillStyle(cor, 0.9).fillCircle(x, y, raio).fillStyle(ROSA).fillCircle(x, y, raio * 0.55);
      },
      fere: (px, py) => Math.hypot(px - x, py - y) < raio,
    });
    if (tiros < 2) return;
    this.agendar(aviso, () => {
      som.explosao();
      const n = Math.round(tiros);
      for (let i = 0; i < n; i++) mundo.atirar(x, y, (i * TAU) / n + 0.3, textura, velocidade);
    });
  }

  /** Retângulo que avisa e depois vale por `dura` segundos. */
  protected zona(x: number, y: number, w: number, h: number, aviso: number, dura: number, cor: number, alfa = 0.85) {
    this.marcar({
      t: -aviso,
      dura,
      passo: (t, g) => {
        if (t < 0) {
          g.fillStyle(ROSA, 0.14).fillRect(x, y, w, h);
          g.lineStyle(3, ROSA, 0.9).strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
          return;
        }
        g.fillStyle(cor, alfa).fillRect(x, y, w, h);
        g.lineStyle(4, ROSA, 0.95).strokeRect(x, y, w, h);
      },
      fere: (px, py) => px > x + 4 && px < x + w - 4 && py > y + 4 && py < y + h - 4,
    });
  }

  /** Pontos que aparecem parados no céu e depois disparam no avião. */
  protected pontos(mundo: MundoDoChefe, onde: [number, number][], espera: number, textura: string, velocidade: number, intervalo = 0.18) {
    onde.forEach(([x, y], i) => {
      const t = this.antecedencia + espera + i * intervalo;
      this.marcar({
        t: -t,
        dura: 0.01,
        passo: (s, g) => {
          if (s >= 0) return;
          g.lineStyle(3, ROSA, 0.9).strokeCircle(x, y, 9 + Math.sin(s * 12) * 3);
          g.fillStyle(ROSA, 0.35).fillCircle(x, y, 7);
        },
      });
      this.agendar(t, () => {
        const a = mundo.alvo(x, y);
        mundo.atirar(x, y, Math.atan2(a.y - y, a.x - x), textura, velocidade);
      });
    });
  }

  /** Vento do golpe: setas avisam para onde vai puxar, depois puxa por `dura` segundos. */
  protected ventania(sentido: number, forca: number, dura: number) {
    this.marcar({
      t: -this.antecedencia,
      dura,
      passo: (t, g, altura) => {
        const anda = (((this.idade * 160 * sentido) % 100) + 100) % 100;
        g.lineStyle(5, t < 0 ? ROSA : 0xfff6e0, t < 0 ? 0.9 : 0.5);
        for (let i = 0; i < 5; i++)
          for (const parte of [0.45, 0.66, 0.86]) {
            const x = i * 100 + anda - 50;
            const y = altura * parte;
            g.lineBetween(x - 10 * sentido, y - 10, x + 8 * sentido, y).lineBetween(x + 8 * sentido, y, x - 10 * sentido, y + 10);
          }
      },
    });
    this.agendar(this.antecedencia, () => {
      this.puxando = dura;
      this.forcaDoPuxao = sentido * forca;
    });
  }
}
