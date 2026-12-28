/** Cada avião tem o seu jeito de se mexer, no Hangar, no menu e no mapa. */
import type * as Phaser from 'phaser';
import { RESOLUCAO } from './config';
import { textura, traco, elipse, fofura } from './arte';
import { calmo } from './tela';

/** Posição e forma num instante; dx e dy valem para o avião de cartaz (300 de largura). */
type Quadro = { dx?: number; dy?: number; giro?: number; sx?: number; sy?: number };

const suave = (p: number) => (1 - Math.cos(p * Math.PI)) / 2;

const JEITOS: ((t: number) => Quadro)[] = [
  // Pipoca: pula como milho na panela
  (t) => {
    const c = t % 1.8;
    if (c < 0.6) {
      const a = Math.sin((c / 0.6) * Math.PI);
      return { dy: -34 * a, sx: 1 - 0.06 * a, sy: 1 + 0.08 * a, giro: Math.sin(t * 2.2) * 3 };
    }
    if (c < 0.85) {
      const a = Math.sin(((c - 0.6) / 0.25) * Math.PI);
      return { dy: 9 * a, sx: 1 + 0.14 * a, sy: 1 - 0.14 * a };
    }
    return { dy: Math.sin(t * 5) * 2, giro: Math.sin(t * 2.2) * 3 };
  },
  // Paçoca: ginga de um lado para o outro e, de vez em quando, dá um parafuso
  (t) => {
    const c = t % 5;
    return { dx: Math.sin(t * 1.7) * 24, dy: Math.cos(t * 3.4) * 6, giro: Math.cos(t * 1.7) * 10, sx: c > 4.3 ? Math.cos(((c - 4.3) / 0.7) * Math.PI * 2) : 1 };
  },
  // Jujuba: balança como gelatina
  (t) => {
    const a = Math.sin(t * 7);
    return { dy: -Math.abs(Math.sin(t * 3.5)) * 16, giro: Math.sin(t * 1.5) * 4, sx: 1 + 0.07 * a, sy: 1 - 0.07 * a };
  },
  // Cocada: foguetão, sobe de arrancada
  (t) => {
    const c = t % 3.5;
    const arrancada = c > 3 ? Math.sin(((c - 3) / 0.5) * Math.PI) : 0;
    return { dx: Math.sin(t * 38) * 1.4, dy: Math.sin(t * 1.8) * 10 - arrancada * 30, giro: Math.sin(t * 0.9) * 5, sy: 1 + 0.08 * arrancada };
  },
  // Brigadeiro: elétrico, não para quieto
  (t) => ({ dx: Math.sin(t * 29) * 2.2 + Math.sin(t * 2.3) * 18, dy: Math.sin(t * 11) * 5, giro: Math.sin(t * 6) * 6 }),
  // Quindim: flutua devagar e faz uma pirueta
  (t) => {
    const c = t % 4;
    if (c < 3.2) return { dy: Math.sin(t * 2) * 10, giro: Math.sin(t * 1.2) * 8 };
    const p = (c - 3.2) / 0.8;
    const a = Math.sin(p * Math.PI);
    return { dy: Math.sin(t * 2) * 10, giro: suave(p) * 360, sx: 1 + 0.12 * a, sy: 1 + 0.12 * a };
  },
  // Pamonha: balança como palha no vento e, antes do feixe, estufa o peito
  (t) => {
    const c = t % 2.8;
    const carga = c > 2.2 ? Math.sin(((c - 2.2) / 0.6) * Math.PI) : 0;
    return { dx: Math.sin(t * 1.1) * 14, dy: Math.sin(t * 2.2) * 5, giro: Math.sin(t * 1.1 + 1) * 9, sx: 1 + 0.1 * carga, sy: 1 + 0.1 * carga };
  },
  // Rapadura: pesada, leva um coice a cada torpedo
  (t) => {
    const c = t % 2.2;
    const coice = c < 0.4 ? Math.sin((c / 0.4) * Math.PI) : 0;
    return { dx: Math.sin(t * 0.8) * 8, dy: Math.sin(t * 1.6) * 7 + 30 * coice, sx: 1 + 0.08 * coice, sy: 1 - 0.08 * coice };
  },
  // Cajuzinho: dá saltinhos de um lugar para outro, como faísca
  (t) => {
    const casas = [[0, 0], [26, -18], [-22, -6], [14, 14], [-28, 12], [6, -24]];
    const n = Math.floor(t / 0.7);
    const p = Math.min(1, (t % 0.7) / 0.12);
    const [de, ate] = [casas[n % casas.length], casas[(n + 1) % casas.length]];
    return { dx: de[0] + (ate[0] - de[0]) * p + Math.sin(t * 45) * 1.2, dy: de[1] + (ate[1] - de[1]) * p, giro: p < 1 ? (ate[0] - de[0]) * 0.3 : Math.sin(t * 5) * 3 };
  },
  // Canjica: puxa para trás como o elástico e solta
  (t) => {
    const c = t % 2.4;
    if (c < 1.2) return { dy: 26 * suave(c / 1.2), sx: 1 + 0.08 * suave(c / 1.2), sy: 1 - 0.08 * suave(c / 1.2), giro: Math.sin(t * 30) * (c / 1.2) * 2 };
    const p = (c - 1.2) / 1.2;
    return { dy: 26 * Math.cos(p * 14) * Math.exp(-p * 4), giro: Math.sin(p * 16) * 7 * (1 - p) };
  },
  // Tapioca: pula e vira no ar, como na frigideira
  (t) => {
    const c = t % 3;
    if (c < 0.8) {
      const a = Math.sin((c / 0.8) * Math.PI);
      return { dy: -30 * a, sy: Math.cos((c / 0.8) * Math.PI * 2), giro: Math.sin(t * 2) * 4 };
    }
    return { dx: Math.sin(t * 1.3) * 16, dy: Math.sin(t * 2.6) * 5, giro: Math.sin(t * 1.3) * 7 };
  },
];

function efeitos(cena: Phaser.Scene) {
  if (cena.textures.exists('fx-pipoca')) return;
  textura(cena, 'fx-pipoca', 24, 24, (g) => fofura(g, '#FFF3C4', [[9, 13, 5], [14, 9, 5], [16, 15, 4]]));
  textura(cena, 'fx-granulado', 8, 14, (g) => {
    g.lineWidth = 1.5;
    elipse(g, 4, 7, 2.6, 5.5, '#FFFFFF');
  });
  textura(cena, 'fx-estrela', 24, 24, (g) => {
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, r = i % 2 ? 3.5 : 10;
      g.lineTo(12 + Math.cos(a) * r, 12 + Math.sin(a) * r);
    }
    g.closePath();
    g.fillStyle = '#FFE58A';
    g.fill();
    g.stroke();
  });
  textura(cena, 'fx-chama', 24, 44, (g) => {
    g.lineWidth = 2.5;
    for (const [cor, l, c] of [['#FF7A3A', 10, 40], ['#FFD85C', 5, 25]] as const) {
      g.beginPath();
      g.moveTo(12, 2);
      g.bezierCurveTo(12 + l * 1.4, 6, 12 + l * 0.8, c * 0.7, 12, c);
      g.bezierCurveTo(12 - l * 0.8, c * 0.7, 12 - l * 1.4, 6, 12, 2);
      g.fillStyle = cor;
      g.fill();
      if (l > 5) g.stroke();
    }
  });
  textura(cena, 'fx-raio', 16, 24, (g) => {
    g.lineWidth = 1.5;
    g.beginPath();
    for (const [x, y] of [[9, 1], [3, 13], [8, 13], [5, 23], [14, 9], [9, 9], [12, 1]]) g.lineTo(x, y);
    g.closePath();
    g.fillStyle = '#AEE8FF';
    g.fill();
    g.stroke();
  });
  textura(cena, 'fx-vento', 30, 8, (g) => {
    g.strokeStyle = '#FFF6E0';
    traco(g, 3, () => {
      g.moveTo(3, 4);
      g.lineTo(27, 4);
    });
  });
}

type Grao = { img: Phaser.GameObjects.Image; vx: number; vy: number; peso: number; vida: number; total: number; e: number; ate: number; roda: number };

/** Para quem pede menos movimento no aparelho: só um sobe e desce. */
const parado = (t: number): Quadro => ({ dy: Math.sin(t * 2) * 6 });

export type Opcoes = {
  /** solta pipoca, fumaça, estrelas... (só onde há espaço) */
  efeitos?: boolean;
  /** nome da textura de olhos fechados, para piscar */
  piscar?: string;
  /** exagera o movimento dos aviões pequenos, para dar para ver */
  amplitude?: number;
  /** desencontra dois aviões iguais */
  atraso?: number;
};

/** Anima uma imagem de avião a partir de onde ela está. Para sozinho quando a imagem ou a cena acabam. */
export function animarAviao(cena: Phaser.Scene, img: Phaser.GameObjects.Image, aviao: number, opcoes: Opcoes = {}) {
  efeitos(cena);
  const quieto = calmo();
  const jeito = quieto ? parado : (JEITOS[aviao] ?? JEITOS[0]);
  const base = { x: img.x, y: img.y, sx: img.scaleX, sy: img.scaleY, textura: img.texture.key };
  // 1 no avião de cartaz (300 de largura); os pequenos se mexem na mesma proporção
  const k = img.displayWidth / 300;
  const fundo = Math.max(1, img.depth);
  if (opcoes.efeitos) img.setDepth(fundo);
  // a Cocada leva o fogo dos foguetes preso embaixo
  const chamas = opcoes.efeitos && aviao === 3 ? [-30, 30].map((dx) => ({ dx, img: cena.add.image(base.x, base.y, 'fx-chama').setOrigin(0.5, 0.06).setDepth(fundo - 0.1) })) : [];
  const graos: Grao[] = [];
  let t = opcoes.atraso ?? 0;
  let relogio = 0;

  const soltar = (nome: string, x: number, y: number, g: Partial<Grao> & { tinta?: number; frente?: boolean }) => {
    const e = (g.e ?? 1) * k;
    const total = g.total ?? 0.8;
    const p = cena.add.image(x, y, nome).setScale(e / RESOLUCAO).setDepth(fundo + (g.frente ? 0.1 : -0.1));
    if (g.tinta !== undefined) p.setTint(g.tinta);
    graos.push({ img: p, vx: (g.vx ?? 0) * k, vy: (g.vy ?? 0) * k, peso: (g.peso ?? 0) * k, vida: total, total, e, ate: (g.ate ?? g.e ?? 1) * k, roda: g.roda ?? 0 });
  };
  const sorteio = (a: number) => (Math.random() - 0.5) * a;

  /** O que cada um solta pelo caminho. */
  const soltarEfeitos = (dt: number) => {
    const { x, y } = img;
    const cada = (s: number) => {
      relogio += dt;
      if (relogio < s) return false;
      relogio = 0;
      return true;
    };
    if (aviao === 0) {
      // na saída do pulo estouram as pipocas
      if ((t % 1.8) - dt <= 0.08 && t % 1.8 > 0.08)
        for (let i = 0; i < 6; i++) soltar('fx-pipoca', x + sorteio(90) * k, y + 80 * k, { vx: sorteio(260), vy: -60 - Math.random() * 120, peso: 420, total: 0.9, e: 1.3, roda: sorteio(10) });
    } else if (aviao === 1) {
      if (cada(0.16)) {
        const lado = Math.cos(t * 1.7) > 0 ? -1 : 1;
        soltar('fx-vento', x + lado * (130 + Math.random() * 30) * k, y + sorteio(120) * k, { vx: lado * 130, total: 0.45, e: 1.4, ate: 0.5 });
      }
    } else if (aviao === 2) {
      if (cada(0.14)) soltar('fx-estrela', x + sorteio(280) * k, y + sorteio(200) * k, { total: 0.6, e: 0.3, ate: 1.3, tinta: 0xf0c8ff, frente: true, roda: 3 });
    } else if (aviao === 3) {
      if (cada(0.14)) soltar('fumaca', x + sorteio(80) * k, y + 150 * k, { vy: 90, vx: sorteio(90), total: 0.7, e: 0.5, ate: 1.3 });
    } else if (aviao === 4) {
      if (cada(0.07)) soltar('fx-granulado', x + sorteio(240) * k, y + 40 * k + sorteio(40) * k, { vy: 60, vx: sorteio(50), peso: 260, total: 0.8, e: 1.3, roda: sorteio(8), tinta: [0x6b3f2a, 0xe8447a, 0xffd85c, 0x5fc4b0][(Math.random() * 4) | 0] });
    } else if (aviao === 6) {
      // fagulhas verdes subindo do nariz, por onde sai o laser
      if (cada(0.09)) soltar('fx-estrela', x + sorteio(40) * k, y - 120 * k, { vy: -220, total: 0.5, e: 0.7, ate: 0.2, tinta: 0xc8ff7a, frente: true, roda: 6 });
    } else if (aviao === 7) {
      if ((t % 2.2) - dt <= 0.05 && t % 2.2 > 0.05)
        for (let i = 0; i < 5; i++) soltar('fumaca', x + sorteio(120) * k, y - 90 * k, { vx: sorteio(220), vy: -40 - Math.random() * 60, total: 0.8, e: 0.6, ate: 1.5, frente: true });
    } else if (aviao === 8) {
      if (cada(0.1)) soltar('fx-raio', x + sorteio(300) * k, y + sorteio(200) * k, { total: 0.22, e: 2, ate: 1.2, frente: Math.random() > 0.5, roda: sorteio(6) });
    } else if (aviao === 9) {
      if (cada(0.12)) soltar('fx-pipoca', x + sorteio(200) * k, y + 90 * k, { vy: 40, vx: sorteio(80), peso: 300, total: 0.8, e: 0.8, tinta: 0xffe08a, roda: sorteio(8) });
    } else if (aviao === 10) {
      if (cada(0.13)) soltar('fx-pipoca', x + sorteio(240) * k, y + sorteio(120) * k, { vy: 70, vx: sorteio(40), total: 0.8, e: 0.6, ate: 0.2, roda: sorteio(8) });
    } else if (cada(0.11)) {
      const a = t * 3.2;
      soltar('fx-estrela', x + Math.cos(a) * 150 * k, y + Math.sin(a) * 85 * k, { total: 0.55, e: 1.4, ate: 0.2, frente: Math.sin(a) > 0, roda: 4 });
    }
  };

  const passo = (_: number, delta: number) => {
    const dt = Math.min(delta / 1000, 0.05);
    t += dt;
    const q = jeito(t);
    const passada = k * (opcoes.amplitude ?? 1);
    img.setPosition(base.x + (q.dx ?? 0) * passada, base.y + (q.dy ?? 0) * passada)
      .setAngle(q.giro ?? 0)
      .setScale(base.sx * (q.sx ?? 1), base.sy * (q.sy ?? 1));
    if (opcoes.piscar) {
      const fechado = t % 3.4 > 3.27;
      const nome = fechado ? opcoes.piscar : base.textura;
      if (img.texture.key !== nome) img.setTexture(nome);
    }
    for (const [n, chama] of chamas.entries()) {
      const forca = (t % 3.5 > 3 ? 1.7 : 1) * (0.85 + 0.15 * Math.sin(t * 40 + n * 2));
      const cos = Math.cos(img.rotation), sen = Math.sin(img.rotation);
      chama.img.setPosition(img.x + cos * chama.dx * k - sen * 78 * k, img.y + sen * chama.dx * k + cos * 78 * k)
        .setRotation(img.rotation)
        .setScale((1.7 * k) / RESOLUCAO, (1.7 * k * forca) / RESOLUCAO);
    }
    if (opcoes.efeitos && !quieto) soltarEfeitos(dt);
    for (let i = graos.length - 1; i >= 0; i--) {
      const g = graos[i];
      g.vida -= dt;
      if (g.vida <= 0) {
        g.img.destroy();
        graos.splice(i, 1);
        continue;
      }
      const resta = g.vida / g.total;
      g.vy += g.peso * dt;
      g.img.x += g.vx * dt;
      g.img.y += g.vy * dt;
      g.img.rotation += g.roda * dt;
      g.img.setScale((g.ate + (g.e - g.ate) * resta) / RESOLUCAO).setAlpha(Math.min(1, resta * 2.5));
    }
  };

  const parar = () => {
    cena.events.off('update', passo);
    cena.events.off('shutdown', parar);
  };
  cena.events.on('update', passo);
  cena.events.once('shutdown', parar);
  img.once('destroy', parar);
  passo(0, 0);
}
