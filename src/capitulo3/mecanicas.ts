/**
 * As novidades das áreas do capítulo 3. Todas avisam antes.
 * Praia: rajadas de vento empurram o avião e os tiros inimigos. Mata: cipós prendem o avião.
 * Serra: placas de gelo fazem o avião escorregar. Deserto: miragens de inimigos que não são de verdade.
 * Tempestade: raios (estes tiram coração) e, a cada onda, um dos perigos anteriores de volta.
 * Vulcão: jatos de lava (tiram coração); o gelo apaga.
 */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, type Perfil } from '../config';
import type { Mecanica } from '../capitulo2/mecanicas';
import { som } from '../som';

export const VENTO = {
  /** segundos de calmaria entre as rajadas, sem e com chefe */
  calma: 7,
  calmaNoChefe: 10,
  dura: 2,
  /** empurrão no avião e nos tiros, em pixels por segundo (metade no fácil) */
  aviao: 90,
  tiro: 80,
  /** o aviso é o do modo mais isto */
  avisoAMais: 0.3,
};

export function ventoDaPraia(cena: Phaser.Scene, perfil: Perfil, altura: () => number, noChefe: () => boolean): Mecanica {
  const g = cena.add.graphics().setDepth(-0.5);
  // 5 tiros por leque é o fácil
  const forca = perfil.tirosLeque < 7 ? 0.5 : 1;
  const aviso = perfil.aviso + VENTO.avisoAMais;
  let sentido = Math.random() < 0.5 ? 1 : -1;
  /** negativo: ainda avisando */
  let t = -(VENTO.calma + aviso);
  let idade = 0;
  const soprando = () => t >= 0;

  /** Riscos correndo para o lado do vento, só na parte de cima da tela. */
  const riscos = (alfa: number, pressa: number) => {
    const faixa = altura() * 0.62;
    for (let i = 0; i < 9; i++) {
      const x = ((((i * 137 + idade * pressa * sentido) % 520) + 520) % 520) - 60;
      const y = 100 + ((i * 89) % Math.max(1, faixa - 100));
      g.lineStyle(3, 0xfff6e0, alfa).beginPath();
      g.moveTo(x - 46 * sentido, y + 4);
      g.lineTo(x - 18 * sentido, y - 2);
      g.lineTo(x, y);
      g.lineTo(x + 8 * sentido, y - 7);
      g.strokePath();
    }
  };

  return {
    parar() {
      t = -(VENTO.calma + aviso);
      g.clear();
    },
    mover(dt) {
      idade += dt;
      const antes = t;
      t += dt;
      if (antes < -aviso && t >= -aviso) som.aviso();
      if (t >= VENTO.dura) {
        t = -((noChefe() ? VENTO.calmaNoChefe : VENTO.calma) + aviso);
        sentido = -sentido;
      }
      g.clear();
      if (soprando()) riscos(0.75, 520);
      else if (t >= -aviso) {
        riscos(0.35 + 0.3 * Math.abs(Math.sin(t * 9)), 150);
        // setas grandes na beirada de onde o vento vem
        const x = sentido > 0 ? 20 : LARGURA - 20;
        g.lineStyle(6, 0xe8447a, 0.9);
        for (const y of [0.24, 0.4, 0.56].map((p) => p * altura()))
          for (const d of [0, 14]) g.beginPath().moveTo(x + (d - 8) * sentido, y - 11).lineTo(x + (d + 4) * sentido, y).lineTo(x + (d - 8) * sentido, y + 11).strokePath();
      }
    },
    tiro(b, dt) {
      if (soprando()) b.img.x += sentido * VENTO.tiro * forca * dt;
    },
    puxao: () => [0, 0],
    vento: () => (soprando() ? sentido * VENTO.aviao * forca : 0),
  };
}

export const CIPO = {
  /** segundos sem cipó, sem e com chefe */
  calma: 7,
  calmaNoChefe: 10,
  /** quanto tempo ele fica atravessado */
  dura: 2.4,
  /** quanto o avião fica lento depois de encostar (metade no fácil) */
  prende: 1.5,
  /** o aviso é o do modo mais isto */
  avisoAMais: 0.3,
  /** até onde ele atravessa, da largura da tela: sempre sobra passagem */
  alcance: 0.64,
  /** nunca abaixo desta parte da altura: o pé da tela fica livre */
  fundo: 0.72,
};

export function ciposDaMata(cena: Phaser.Scene, perfil: Perfil, altura: () => number, noChefe: () => boolean): Mecanica {
  const g = cena.add.graphics().setDepth(-0.5);
  const duracao = CIPO.prende * (perfil.tirosLeque < 7 ? 0.5 : 1);
  const aviso = perfil.aviso + CIPO.avisoAMais;
  let lado = Math.random() < 0.5 ? 1 : -1;
  let t = -(CIPO.calma + aviso);
  let y0 = 0;
  let y1 = 0;
  const sortearAltura = () => {
    const h = altura();
    y0 = h * (0.3 + Math.random() * 0.3);
    y1 = Math.min(h * CIPO.fundo, y0 + (Math.random() - 0.3) * h * 0.2);
  };
  sortearAltura();
  const esticado = () => t >= 0 && t < CIPO.dura;
  /** O ponto do cipó na fração `k` do caminho, da beirada até a ponta. */
  const ponto = (k: number): [number, number] => {
    const x = (lado > 0 ? 0 : LARGURA) + lado * LARGURA * CIPO.alcance * k;
    return [x, y0 + (y1 - y0) * k + Math.sin(k * 9) * 7];
  };
  const trecho = (ate: number) => {
    g.beginPath().moveTo(...ponto(0));
    for (let i = 1; i <= 16; i++) g.lineTo(...ponto((ate * i) / 16));
    g.strokePath();
  };
  /** A que distância (x, y) está do cipó esticado. */
  const distancia = (x: number, y: number) => {
    let menor = Infinity;
    for (let i = 0; i <= 24; i++) {
      const [px, py] = ponto(i / 24);
      menor = Math.min(menor, Math.hypot(px - x, py - y));
    }
    return menor;
  };

  return {
    parar() {
      t = -(CIPO.calma + aviso);
      g.clear();
    },
    mover(dt) {
      const antes = t;
      t += dt;
      if (antes < -aviso && t >= -aviso) som.aviso();
      if (t >= CIPO.dura) {
        t = -((noChefe() ? CIPO.calmaNoChefe : CIPO.calma) + aviso);
        lado = -lado;
        sortearAltura();
      }
      g.clear();
      if (esticado()) {
        // cresce depressa e fica
        const ate = Math.min(1, t / 0.2);
        g.lineStyle(13, 0x2b1d17);
        trecho(ate);
        g.lineStyle(8, 0x4e8a3e);
        trecho(ate);
        for (let i = 1; i <= 7; i++) {
          if (i / 7.5 > ate) break;
          const [x, y] = ponto(i / 7.5);
          const dy = i % 2 ? -9 : 9;
          // folha de um lado e espinho rosa do outro: este cipó é perigo, não é o reforço
          g.fillStyle(0x2b1d17).fillEllipse(x, y + dy, 17, 11).fillStyle(0x7fbf55).fillEllipse(x, y + dy, 13, 7);
          g.fillStyle(0xe8447a).lineStyle(2, 0x2b1d17);
          g.fillTriangle(x - 6, y - dy / 2.4, x + 6, y - dy / 2.4, x, y - dy * 1.5);
          g.strokeTriangle(x - 6, y - dy / 2.4, x + 6, y - dy / 2.4, x, y - dy * 1.5);
        }
      } else if (t >= -aviso) {
        g.lineStyle(18, 0xe8447a, 0.16);
        trecho(1);
        // pontilhado correndo no caminho por onde ele vem
        const corre = (1 - (-t % 0.4) / 0.4) / 10;
        g.fillStyle(0xe8447a, 0.55 + 0.4 * Math.abs(Math.sin(t * 9)));
        for (let k = corre; k <= 1; k += 0.1) g.fillCircle(...ponto(k), 4);
      }
    },
    tiro: () => {},
    puxao: () => [0, 0],
    prende: (x, y) => (esticado() && distancia(x, y) < 13 ? duracao : 0),
    cortar(x, y, raio) {
      if (!esticado() || distancia(x, y) > raio) return false;
      t = CIPO.dura;
      return true;
    },
  };
}

export const GELO = {
  /** segundos sem gelo, sem e com chefe */
  calma: 6,
  calmaNoChefe: 10,
  /** quanto tempo as placas ficam no ar */
  dura: 4,
  /** quanto o avião escorrega depois de passar por uma (metade no fácil) */
  desliza: 1,
  /** o aviso é o do modo mais isto */
  avisoAMais: 0.3,
  quantas: 3,
  raio: 38,
  /** nunca abaixo desta parte da altura: o pé da tela fica livre */
  fundo: 0.7,
};

export function geloDaSerra(cena: Phaser.Scene, perfil: Perfil, altura: () => number, noChefe: () => boolean): Mecanica {
  const g = cena.add.graphics().setDepth(-0.5);
  const duracao = GELO.desliza * (perfil.tirosLeque < 7 ? 0.5 : 1);
  const aviso = perfil.aviso + GELO.avisoAMais;
  let t = -(GELO.calma + aviso);
  let placas: { x: number; y: number; r: number; giro: number }[] = [];
  /** Uma em cada faixa de largura, em alturas sorteadas. */
  const sortearPlacas = () => {
    const h = altura();
    placas = Array.from({ length: GELO.quantas }, (_, i) => ({
      x: (LARGURA / GELO.quantas) * (i + 0.5) + (Math.random() - 0.5) * 30,
      y: h * (0.34 + Math.random() * (GELO.fundo - 0.34)),
      r: GELO.raio,
      giro: Math.random() * 6,
    }));
  };
  sortearPlacas();
  const solidas = () => t >= 0 && t < GELO.dura;
  /** Os seis cantos de uma placa. */
  const cantos = (p: (typeof placas)[number], e: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = p.giro + (i * Math.PI) / 3;
      return new Phaser.Math.Vector2(p.x + Math.cos(a) * p.r * e, p.y + Math.sin(a) * p.r * e * 0.72);
    });

  return {
    parar() {
      t = -(GELO.calma + aviso);
      g.clear();
    },
    mover(dt) {
      const antes = t;
      t += dt;
      if (antes < -aviso && t >= -aviso) som.aviso();
      if (t >= GELO.dura) {
        t = -((noChefe() ? GELO.calmaNoChefe : GELO.calma) + aviso);
        sortearPlacas();
      }
      g.clear();
      if (solidas()) {
        const e = Math.min(1, 0.4 + t * 4);
        // nos últimos instantes a placa trinca e apaga
        const alfa = Math.min(1, (GELO.dura - t) * 2);
        for (const p of placas) {
          const c = cantos(p, e);
          g.fillStyle(0xcdeefb, 0.5 * alfa).fillPoints(c, true);
          g.lineStyle(4, 0x2b1d17, alfa).strokePoints(c, true);
          g.lineStyle(2.5, 0xffffff, 0.9 * alfa);
          g.lineBetween(p.x - p.r * 0.5, p.y - p.r * 0.12, p.x - p.r * 0.1, p.y - p.r * 0.36);
          g.lineBetween(p.x - p.r * 0.3, p.y + p.r * 0.14, p.x - p.r * 0.14, p.y + p.r * 0.04);
        }
      } else if (t >= -aviso) {
        const pisca = 0.5 + 0.45 * Math.abs(Math.sin(t * 9));
        for (const p of placas) {
          g.fillStyle(0xe8447a, 0.13).fillPoints(cantos(p, 1), true);
          g.lineStyle(3, 0xe8447a, pisca).strokePoints(cantos(p, 1), true);
          g.strokePoints(cantos(p, 1 + -t / aviso / 2), true);
        }
      }
    },
    tiro: () => {},
    puxao: () => [0, 0],
    desliza: (x, y) => (solidas() && placas.some((p) => Math.hypot(x - p.x, (y - p.y) / 0.72) < p.r * 0.85) ? duracao : 0),
    cortar(x, y, raio) {
      if (!solidas()) return false;
      const antes = placas.length;
      placas = placas.filter((p) => Math.hypot(x - p.x, y - p.y) > raio + p.r * 0.7);
      return placas.length < antes;
    },
  };
}

export const MIRAGEM = {
  /** segundos sem miragem, sem e com chefe */
  calma: 6,
  calmaNoChefe: 10,
  /** quanto tempo as cópias ficam no ar */
  dura: 2,
  /** quantas aparecem (metade no fácil) */
  quantas: 4,
  /** o quanto elas são transparentes */
  alfa: 0.55,
  /** o aviso é o do modo mais isto */
  avisoAMais: 0.3,
  /** nunca abaixo desta parte da altura: o pé da tela fica livre */
  fundo: 0.62,
};

/** Cópias transparentes dos inimigos (as `caras`): não atiram, o tiro atravessa e a água desfaz. */
export function miragensDoDeserto(
  cena: Phaser.Scene, perfil: Perfil, altura: () => number, noChefe: () => boolean, caras = ['corvo-c3d', 'abelha-c3d', 'catavento-c3d'],
): Mecanica {
  const g = cena.add.graphics().setDepth(-0.5);
  const quantas = MIRAGEM.quantas * (perfil.tirosLeque < 7 ? 0.5 : 1);
  const aviso = perfil.aviso + MIRAGEM.avisoAMais;
  const imagens = Array.from({ length: quantas }, () => cena.add.image(-200, -200, caras[0]).setScale(1 / RESOLUCAO).setDepth(1).setVisible(false));
  let t = -(MIRAGEM.calma + aviso);
  let copias: { img: Phaser.GameObjects.Image; x: number; y: number; fase: number }[] = [];
  /** Uma em cada faixa de largura, com a cara de um dos inimigos. */
  const sortear = () => {
    const h = altura();
    const vez = Math.floor(Math.random() * 3);
    copias = imagens.map((img, i) => ({
      img: img.setTexture(caras[(vez + i) % 3]),
      x: (LARGURA / quantas) * (i + 0.5) + (Math.random() - 0.5) * 30,
      y: h * (0.2 + Math.random() * (MIRAGEM.fundo - 0.2)),
      fase: Math.random() * 6,
    }));
  };
  sortear();
  const noAr = () => t >= 0 && t < MIRAGEM.dura;

  return {
    parar() {
      t = -(MIRAGEM.calma + aviso);
      g.clear();
      for (const img of imagens) img.setVisible(false);
    },
    mover(dt) {
      const antes = t;
      t += dt;
      if (antes < -aviso && t >= -aviso) som.aviso();
      if (t >= MIRAGEM.dura) {
        t = -((noChefe() ? MIRAGEM.calmaNoChefe : MIRAGEM.calma) + aviso);
        sortear();
      }
      g.clear();
      for (const img of imagens) img.setVisible(false);
      if (noAr()) {
        // aparecem e somem tremendo, como o ar quente
        const alfa = MIRAGEM.alfa * Math.min(1, t * 4, (MIRAGEM.dura - t) * 3);
        for (const c of copias)
          c.img.setVisible(true).setPosition(c.x + Math.sin(t * 3 + c.fase) * 26, c.y + Math.sin(t * 7 + c.fase) * 3).setAlpha(alfa * (0.85 + 0.15 * Math.sin(t * 23 + c.fase)));
      } else if (t >= -aviso && t < 0) {
        const pisca = 0.5 + 0.45 * Math.abs(Math.sin(t * 9));
        for (const c of copias) {
          g.lineStyle(3, 0xe8447a, pisca);
          // o ar treme onde a miragem vai aparecer
          for (const dy of [-16, 0, 16]) {
            g.beginPath().moveTo(c.x - 26, c.y + dy);
            for (let k = 1; k <= 6; k++) g.lineTo(c.x - 26 + k * 8.7, c.y + dy + (k % 2 ? -6 : 0));
            g.strokePath();
          }
        }
      }
    },
    tiro: () => {},
    puxao: () => [0, 0],
    cortar(x, y, raio) {
      if (!noAr()) return false;
      const antes = copias.length;
      copias = copias.filter((c) => {
        const desfez = Math.hypot(x - c.img.x, y - c.img.y) < raio + 30;
        if (desfez) c.img.setVisible(false);
        return !desfez;
      });
      return copias.length < antes;
    },
  };
}

export const RAIOS = {
  /** segundos sem raio, sem e com chefe */
  calma: 4.5,
  calmaNoChefe: 8,
  /** por vez (metade no fácil): o primeiro no avião, o outro perto */
  quantos: 2,
  raio: 30,
  /** quanto o clarão fica na tela, e até quando ele fere */
  dura: 0.35,
  fere: 0.18,
  /** o aviso é o do modo mais isto */
  avisoAMais: 0.3,
};

type Onde = { x: number; y: number };

/** O alvo é marcado no chão e o raio cai. É o único perigo de área que tira coração. */
export function raiosDaTempestade(cena: Phaser.Scene, perfil: Perfil, altura: () => number, noChefe: () => boolean, avioes: () => Onde[]): Mecanica {
  const g = cena.add.graphics().setDepth(2.8);
  const quantos = perfil.tirosLeque < 7 ? RAIOS.quantos / 2 : RAIOS.quantos;
  const aviso = perfil.aviso + RAIOS.avisoAMais;
  const folga = perfil.folgaDoRaio ?? 1;
  let t = -(RAIOS.calma * folga + aviso);
  let alvos: (Onde & { aterrado: boolean })[] = [];
  const mirar = () => {
    const vivos = avioes();
    const a = vivos[Math.floor(Math.random() * vivos.length)] ?? { x: LARGURA / 2, y: altura() * 0.7 };
    alvos = [{ x: a.x, y: a.y, aterrado: false }];
    for (let i = 1; i < quantos; i++) {
      const lado = a.x > LARGURA / 2 ? -1 : 1;
      alvos.push({
        x: Phaser.Math.Clamp(a.x + lado * (90 + Math.random() * 90) * i, 30, LARGURA - 30),
        y: Phaser.Math.Clamp(a.y + (Math.random() - 0.5) * 160, 120, altura() - 60),
        aterrado: false,
      });
    }
  };
  const caindo = () => t >= 0 && t < RAIOS.dura;
  /** Um zigue-zague do alto até o alvo. */
  const raio = (x: number, y: number, grossura: number, cor: number, alfa: number) => {
    g.lineStyle(grossura, cor, alfa).beginPath();
    g.moveTo(x, -10);
    const passos = 9;
    for (let i = 1; i <= passos; i++) g.lineTo(x + (i === passos ? 0 : i % 2 ? 13 : -11), -10 + ((y + 10) * i) / passos);
    g.strokePath();
  };

  return {
    parar() {
      t = -(RAIOS.calma * folga + aviso);
      g.clear();
    },
    mover(dt) {
      const antes = t;
      t += dt;
      if (antes < -aviso && t >= -aviso) {
        mirar();
        som.aviso();
      }
      if (antes < 0 && t >= 0) som.explosao();
      if (t >= RAIOS.dura) t = -((noChefe() ? RAIOS.calmaNoChefe : RAIOS.calma) * folga + aviso);
      g.clear();
      if (caindo()) {
        for (const p of alvos) {
          raio(p.x, p.y, 13, 0x2b1d17, 1);
          raio(p.x, p.y, 8, p.aterrado ? 0x9fd8ff : 0xfff2a8, 1);
          raio(p.x, p.y, 3, 0xffffff, 1);
          g.fillStyle(0xfff2a8, 0.85).fillCircle(p.x, p.y, p.aterrado ? 12 : RAIOS.raio);
          g.lineStyle(4, 0xe8447a, 1).strokeCircle(p.x, p.y, p.aterrado ? 12 : RAIOS.raio);
        }
      } else if (t >= -aviso && t < 0) {
        const pisca = 0.5 + 0.45 * Math.abs(Math.sin(t * 9));
        for (const p of alvos) {
          g.fillStyle(0xe8447a, 0.18).fillCircle(p.x, p.y, RAIOS.raio);
          g.lineStyle(3, 0xe8447a, pisca).strokeCircle(p.x, p.y, RAIOS.raio);
          // o anel que encolhe mostra quanto falta
          g.strokeCircle(p.x, p.y, RAIOS.raio + -t * 40);
          for (let y = 80; y < p.y - RAIOS.raio; y += 22) g.lineBetween(p.x, y, p.x, y + 8);
        }
      }
    },
    tiro: () => {},
    puxao: () => [0, 0],
    fere: (x, y) => t >= 0 && t < RAIOS.fere && alvos.some((p) => !p.aterrado && Math.hypot(x - p.x, y - p.y) < RAIOS.raio),
    aterrar(x, y, alcance) {
      if (t < -aviso || t >= 0) return 0;
      let n = 0;
      for (const p of alvos)
        if (!p.aterrado && Math.hypot(x - p.x, y - p.y) < alcance) {
          // o raio muda de rumo e cai no para-raios
          Object.assign(p, { x, y, aterrado: true });
          n++;
        }
      return n;
    },
  };
}

/**
 * A tempestade: os raios sempre e, a cada onda, um dos perigos das áreas anteriores, um de cada vez
 * (vento, cipó, gelo, miragem). Com o chefe na tela, só os raios.
 */
export function tempestadeDoOlho(
  cena: Phaser.Scene, perfil: Perfil, altura: () => number, noChefe: () => boolean, avioes: () => Onde[], onda: () => number,
): Mecanica {
  const raios = raiosDaTempestade(cena, perfil, altura, noChefe, avioes);
  const antigos = [
    ventoDaPraia(cena, perfil, altura, noChefe),
    ciposDaMata(cena, perfil, altura, noChefe),
    geloDaSerra(cena, perfil, altura, noChefe),
    miragensDoDeserto(cena, perfil, altura, noChefe, ['nuvenzinha-c3e', 'guardachuva-c3e', 'traca-c3e']),
  ];
  let vez: Mecanica | null = antigos[0];
  return {
    parar() {
      raios.parar!();
      vez?.parar?.();
    },
    mover(dt) {
      const agora = noChefe() ? null : antigos[onda() % antigos.length];
      if (agora !== vez) {
        vez?.parar?.();
        vez = agora;
      }
      raios.mover(dt);
      vez?.mover(dt);
    },
    tiro: (b, dt) => vez?.tiro(b, dt),
    puxao: () => [0, 0],
    vento: () => vez?.vento?.() ?? 0,
    prende: (x, y) => vez?.prende?.(x, y) ?? 0,
    desliza: (x, y) => vez?.desliza?.(x, y) ?? 0,
    cortar: (x, y, r) => vez?.cortar?.(x, y, r) ?? false,
    fere: (x, y) => raios.fere!(x, y),
    aterrar: (x, y, r) => raios.aterrar!(x, y, r),
  };
}

export const LAVA = {
  /** segundos sem jato, sem e com chefe */
  calma: 5,
  calmaNoChefe: 9,
  /** por vez (metade no fácil): o primeiro no avião, o outro longe dele */
  quantos: 2,
  largura: 54,
  /** quanto o jato fica de pé */
  dura: 0.9,
  /** o aviso é o do modo mais isto */
  avisoAMais: 0.3,
  /** o jato nasce nesta parte da altura: o pé da tela fica livre */
  fundo: 0.74,
  /** e sobe até aqui */
  topo: 110,
};

/** A coluna é marcada e o jato sobe logo depois. Nunca chega ao pé da tela. */
export function lavaDoVulcao(cena: Phaser.Scene, perfil: Perfil, altura: () => number, noChefe: () => boolean, avioes: () => Onde[]): Mecanica {
  const g = cena.add.graphics().setDepth(0.7);
  const quantos = perfil.tirosLeque < 7 ? LAVA.quantos / 2 : LAVA.quantos;
  const aviso = perfil.aviso + LAVA.avisoAMais;
  const folga = perfil.folgaDoRaio ?? 1;
  let t = -(LAVA.calma * folga + aviso);
  let jatos: { x: number; apagado: boolean }[] = [];
  const meia = LAVA.largura / 2;
  const pe = () => altura() * LAVA.fundo;
  const mirar = () => {
    const vivos = avioes();
    const a = vivos[Math.floor(Math.random() * vivos.length)] ?? { x: LARGURA / 2, y: altura() * 0.6 };
    const x = Phaser.Math.Clamp(a.x, meia + 4, LARGURA - meia - 4);
    jatos = [{ x, apagado: false }];
    for (let i = 1; i < quantos; i++) {
      // o outro vai para o lado mais largo, sempre com folga para passar no meio
      const lado = x > LARGURA / 2 ? -1 : 1;
      jatos.push({ x: Phaser.Math.Clamp(x + lado * (130 + Math.random() * 90), meia + 4, LARGURA - meia - 4), apagado: false });
    }
  };
  const noAr = () => t >= 0 && t < LAVA.dura;
  const marcado = () => t >= -aviso && t < LAVA.dura;

  return {
    parar() {
      t = -(LAVA.calma * folga + aviso);
      g.clear();
    },
    mover(dt) {
      const antes = t;
      t += dt;
      if (antes < -aviso && t >= -aviso) {
        mirar();
        som.aviso();
      }
      if (antes < 0 && t >= 0 && jatos.some((j) => !j.apagado)) som.explosao();
      if (t >= LAVA.dura) t = -((noChefe() ? LAVA.calmaNoChefe : LAVA.calma) * folga + aviso);
      g.clear();
      const chao = pe();
      const alto = chao - LAVA.topo;
      for (const j of jatos) {
        if (j.apagado || !marcado()) continue;
        if (t < 0) {
          const pisca = 0.5 + 0.45 * Math.abs(Math.sin(t * 9));
          g.fillStyle(0xe8447a, 0.13).fillRect(j.x - meia, LAVA.topo, LAVA.largura, alto);
          g.lineStyle(3, 0xe8447a, pisca).strokeRect(j.x - meia, LAVA.topo, LAVA.largura, alto);
          // a boca do jato, e o nível que sobe mostrando quanto falta
          g.fillStyle(0xf08a2e, 0.9).fillEllipse(j.x, chao, LAVA.largura, 16);
          g.fillStyle(0xf08a2e, 0.3).fillRect(j.x - 8, chao - alto * Math.max(0, 1 + t / aviso), 16, alto * Math.max(0, 1 + t / aviso));
          continue;
        }
        // o jato de pé, com a beirada ondulando
        const onda = Math.sin(t * 30) * 4;
        g.fillStyle(0x2b1d17, 0.9).fillRect(j.x - meia - 3, LAVA.topo, LAVA.largura + 6, alto);
        g.fillStyle(0xf08a2e, 0.95).fillRect(j.x - meia + onda * 0.5, LAVA.topo, LAVA.largura - onda, alto);
        g.fillStyle(0xffc24a, 0.95).fillRect(j.x - 11 - onda * 0.5, LAVA.topo, 22 + onda, alto);
        for (let y = chao; y > LAVA.topo; y -= 56) g.fillStyle(0xfff2a8, 0.8).fillCircle(j.x + onda * 2, y - ((t * 420) % 56), 6);
        g.lineStyle(3, 0xe8447a, 1).strokeRect(j.x - meia, LAVA.topo, LAVA.largura, alto);
        g.fillStyle(0xf08a2e, 1).fillEllipse(j.x, chao, LAVA.largura + 14, 20);
        g.fillEllipse(j.x, LAVA.topo, LAVA.largura + 6, 26);
      }
    },
    tiro: () => {},
    puxao: () => [0, 0],
    fere: (x, y) =>
      noAr() && t < LAVA.dura - 0.12 && y > LAVA.topo && y < pe() && jatos.some((j) => !j.apagado && Math.abs(x - j.x) < meia - 3),
    colunas: () => (marcado() ? jatos.filter((j) => !j.apagado).map((j) => ({ x: j.x, y: pe() - 50 })) : []),
    apagar(x, y, raio) {
      if (!marcado() || y < LAVA.topo - raio || y > pe() + raio) return 0;
      let n = 0;
      for (const j of jatos)
        if (!j.apagado && Math.abs(x - j.x) < meia + raio) {
          j.apagado = true;
          n++;
        }
      return n;
    },
  };
}
