/**
 * Som original, todo gerado na hora (sem arquivos).
 * Nada toca antes de ligar(), chamado pelo botão Jogar.
 */
import { opcoes, salvarOpcoes } from './opcoes';

export type Tema = 'passeio' | 'chefe1' | 'chefe2' | 'chefe3';

const nota = (n: number) => 440 * 2 ** ((n - 69) / 12);

// Cada compasso: baixo "andando" (4 tempos), acorde e melodia (8 colcheias; 0 = pausa). Números MIDI.
type Compasso = { baixo: number[]; acorde: number[]; melodia: number[] };

type Arranjo = {
  bpm: number;
  compassos: Compasso[];
  /** colcheias (0 a 7) em que cada peça toca */
  bumbo: number[];
  caixa: number[];
  metais: number[];
  /** tambor grave rolando e chuva ao fundo */
  temporal?: boolean;
  /** metais dobrando a melodia */
  dobra?: boolean;
};

const TEMAS: Record<Tema, Arranjo> = {
  // voo alegre, com um refrão curto que repete
  passeio: {
    bpm: 138,
    bumbo: [0, 4],
    caixa: [2, 6],
    metais: [3, 7],
    compassos: [
      { baixo: [41, 45, 48, 50], acorde: [57, 60, 64], melodia: [72, 72, 0, 76, 77, 0, 76, 72] },
      { baixo: [50, 48, 45, 42], acorde: [54, 60, 62], melodia: [74, 0, 69, 0, 0, 66, 69, 74] },
      { baixo: [43, 46, 50, 53], acorde: [58, 62, 65], melodia: [70, 70, 0, 74, 77, 0, 74, 70] },
      { baixo: [48, 52, 55, 46], acorde: [58, 64, 69], melodia: [72, 0, 67, 0, 64, 0, 67, 0] },
      { baixo: [41, 45, 48, 45], acorde: [57, 60, 64], melodia: [72, 72, 0, 76, 77, 0, 79, 81] },
      { baixo: [46, 50, 53, 47], acorde: [58, 62, 68], melodia: [82, 0, 81, 77, 0, 74, 77, 0] },
      { baixo: [45, 50, 43, 48], acorde: [55, 60, 64], melodia: [81, 0, 77, 0, 76, 74, 72, 0] },
      { baixo: [41, 48, 45, 48], acorde: [57, 60, 65], melodia: [77, 0, 0, 77, 0, 60, 64, 67] },
    ],
  },
  // Ensaio: marcha sorrateira em tom menor
  chefe1: {
    bpm: 150,
    bumbo: [0, 4],
    caixa: [2, 6, 7],
    metais: [0, 3],
    dobra: true,
    compassos: [
      { baixo: [38, 45, 38, 45], acorde: [53, 57, 62], melodia: [62, 0, 65, 0, 69, 0, 68, 69] },
      { baixo: [38, 45, 38, 44], acorde: [53, 57, 62], melodia: [70, 0, 69, 0, 65, 0, 62, 0] },
      { baixo: [43, 50, 43, 50], acorde: [55, 58, 62], melodia: [67, 0, 70, 0, 74, 0, 73, 74] },
      { baixo: [45, 52, 45, 49], acorde: [55, 61, 64], melodia: [76, 74, 73, 70, 69, 0, 57, 0] },
    ],
  },
  // Temporal: baixo correndo, tambores e chuva
  chefe2: {
    bpm: 172,
    bumbo: [0, 3, 4],
    caixa: [2, 6],
    metais: [0, 1],
    temporal: true,
    compassos: [
      { baixo: [40, 41, 40, 39], acorde: [55, 59, 64], melodia: [76, 75, 76, 75, 76, 0, 71, 0] },
      { baixo: [40, 41, 40, 39], acorde: [55, 59, 64], melodia: [79, 78, 79, 78, 79, 0, 76, 0] },
      { baixo: [45, 46, 45, 44], acorde: [57, 60, 64], melodia: [81, 80, 81, 0, 76, 0, 72, 0] },
      { baixo: [47, 45, 43, 42], acorde: [57, 63, 66], melodia: [83, 0, 81, 0, 78, 75, 71, 0] },
    ],
  },
  // Gran finale: tudo junto, mais agudo e mais rápido
  chefe3: {
    bpm: 192,
    bumbo: [0, 2, 4, 6],
    caixa: [2, 6, 7],
    metais: [0, 3, 6],
    temporal: true,
    dobra: true,
    compassos: [
      { baixo: [42, 45, 49, 45], acorde: [57, 61, 66], melodia: [78, 0, 78, 81, 85, 0, 84, 85] },
      { baixo: [38, 42, 45, 42], acorde: [57, 62, 66], melodia: [86, 0, 85, 0, 81, 0, 78, 0] },
      { baixo: [47, 50, 54, 50], acorde: [59, 62, 66], melodia: [83, 0, 83, 86, 90, 0, 89, 90] },
      { baixo: [49, 53, 56, 53], acorde: [59, 65, 68], melodia: [89, 86, 83, 80, 77, 0, 73, 77] },
    ],
  },
};

let ctx: AudioContext | null = null;
let saida: GainNode;
let musicaGanho: GainNode;
let efeitosGanho: GainNode;
let ruido: AudioBuffer;
let tema: Tema = 'passeio';
let tocandoMusica = true;
let passo = 0;
let proximo = 0;
const ultimo: Record<string, number> = {};
let musicaBaixa = false;

function ajustarVolumes() {
  if (!ctx) return;
  saida.gain.value = opcoes.som ? 1 : 0;
  musicaGanho.gain.value = (musicaBaixa ? 0.18 : 0.5) * opcoes.volumeMusica;
  efeitosGanho.gain.value = 0.6 * opcoes.volumeSons;
}

function tom(freq: number, quando: number, dura: number, volume: number, tipo: OscillatorType, destino: AudioNode, ate = freq) {
  const o = ctx!.createOscillator();
  const g = ctx!.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, quando);
  if (ate !== freq) o.frequency.exponentialRampToValueAtTime(ate, quando + dura);
  g.gain.setValueAtTime(0.0001, quando);
  g.gain.exponentialRampToValueAtTime(volume, quando + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, quando + dura);
  o.connect(g).connect(destino);
  o.start(quando);
  o.stop(quando + dura + 0.02);
}

function chiado(quando: number, dura: number, volume: number, corte: number, tipo: BiquadFilterType, destino: AudioNode) {
  const fonte = ctx!.createBufferSource();
  const filtro = ctx!.createBiquadFilter();
  const g = ctx!.createGain();
  fonte.buffer = ruido;
  filtro.type = tipo;
  filtro.frequency.value = corte;
  g.gain.setValueAtTime(volume, quando);
  g.gain.exponentialRampToValueAtTime(0.0001, quando + dura);
  fonte.connect(filtro).connect(g).connect(destino);
  fonte.start(quando);
  fonte.stop(quando + dura);
}

const bumbo = (q: number, volume = 0.55) => tom(150, q, 0.16, volume, 'sine', musicaGanho, 45);

function caixa(q: number) {
  chiado(q, 0.12, 0.24, 1900, 'bandpass', musicaGanho);
  tom(210, q, 0.07, 0.14, 'triangle', musicaGanho, 150);
}

/** Naipe de metais: duas serras levemente desafinadas com o filtro "abrindo". */
function metal(freq: number, quando: number, dura: number, volume: number, destino: AudioNode = musicaGanho) {
  const filtro = ctx!.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.setValueAtTime(500, quando);
  filtro.frequency.exponentialRampToValueAtTime(2800, quando + 0.05);
  filtro.frequency.exponentialRampToValueAtTime(900, quando + dura);
  filtro.connect(destino);
  for (const desvio of [0.996, 1.004]) tom(freq * desvio, quando, dura, volume, 'sawtooth', filtro);
}

/** Agenda a música um pouco à frente, colcheia por colcheia, com "swing". */
function agendar() {
  if (!ctx || ctx.state !== 'running' || !tocandoMusica) return;
  const t = TEMAS[tema];
  const tempo = 60 / t.bpm;
  if (proximo < ctx.currentTime) proximo = ctx.currentTime + 0.05;
  while (proximo < ctx.currentTime + 0.2) {
    const compasso = t.compassos[Math.floor(passo / 8) % t.compassos.length];
    const i = passo % 8;
    const forte = i % 2 === 0;
    const dura = tempo * (forte ? 0.62 : 0.38);
    if (forte) {
      const f = nota(compasso.baixo[i / 2]);
      tom(f, proximo, tempo * 0.9, 0.3, 'triangle', musicaGanho);
      tom(f / 2, proximo, tempo * 0.6, 0.18, 'sine', musicaGanho);
    }
    if (t.bumbo.includes(i)) bumbo(proximo);
    if (t.caixa.includes(i)) caixa(proximo);
    if (t.metais.includes(i)) for (const n of compasso.acorde) metal(nota(n), proximo, tempo * 0.45, 0.04);
    chiado(proximo, 0.04, forte ? 0.07 : 0.035, 8000, 'highpass', musicaGanho);
    if (t.temporal) {
      if (i === 0) chiado(proximo, tempo * 4, 0.045, 5000, 'highpass', musicaGanho); // chuva
      if (i >= 6) bumbo(proximo + dura / 2, 0.25); // rufo antes do próximo compasso
    }
    const m = compasso.melodia[i];
    if (m) {
      tom(nota(m), proximo, dura * 1.5, 0.11, 'square', musicaGanho);
      if (t.dobra) metal(nota(m - 12), proximo, dura * 1.5, 0.06);
    }
    proximo += dura;
    passo++;
  }
}

function pronto(nome: string, intervalo: number) {
  if (!ctx || !opcoes.som || ctx.state !== 'running') return false;
  if (ctx.currentTime - (ultimo[nome] ?? -9) < intervalo) return false;
  ultimo[nome] = ctx.currentTime;
  return true;
}

/** A dois, quem roda a partida repassa os sons ao outro celular. */
let escuta: ((nome: string) => void) | null = null;
export const escutarSons = (f: typeof escuta) => (escuta = f);

function efeito(nome: string, intervalo: number, tocar: (agora: number) => void) {
  escuta?.(nome);
  if (pronto(nome, intervalo)) tocar(ctx!.currentTime);
}

export const som = {
  ligar() {
    if (ctx) return void ctx.resume();
    try {
      ctx = new AudioContext();
    } catch {
      return; // aparelho sem áudio: o jogo segue mudo
    }
    saida = ctx.createGain();
    const limitador = ctx.createDynamicsCompressor(); // segura os picos para não estourar
    limitador.threshold.value = -12;
    limitador.ratio.value = 8;
    saida.connect(limitador).connect(ctx.destination);
    musicaGanho = ctx.createGain();
    const abafado = ctx.createBiquadFilter(); // tira o agudo, com cara de rádio antigo
    abafado.type = 'lowpass';
    abafado.frequency.value = 3200;
    musicaGanho.connect(abafado).connect(saida);
    efeitosGanho = ctx.createGain();
    efeitosGanho.connect(saida);
    ajustarVolumes();
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(agendar, 40);
    addEventListener('pointerup', () => !document.hidden && void ctx?.resume());
    document.addEventListener('visibilitychange', () => void (document.hidden ? ctx?.suspend() : ctx?.resume()));
  },

  alternar() {
    opcoes.som = !opcoes.som;
    salvarOpcoes();
    ajustarVolumes();
    return opcoes.som;
  },
  /** Muda o volume da música ou dos efeitos em passos, de 0 a 1. */
  volume(qual: 'volumeMusica' | 'volumeSons', passo: number) {
    opcoes[qual] = Math.min(1, Math.max(0, opcoes[qual] + passo));
    salvarOpcoes();
    ajustarVolumes();
  },
  /** O que está chegando ao alto-falante; usado nas verificações. */
  niveis: () => (ctx ? { musica: musicaGanho.gain.value, sons: efeitosGanho.gain.value } : null),

  musica(novo: Tema) {
    if (novo !== tema || !tocandoMusica) {
      passo = 0;
      proximo = 0; // começa o tema novo na hora
    }
    tema = novo;
    tocandoMusica = true;
  },
  pararMusica() {
    tocandoMusica = false;
  },
  /** Rufo e acorde forte quando o chefão muda de etapa. */
  virada: () =>
    efeito('virada', 1, (a) => {
      for (let i = 0; i < 8; i++) chiado(a + i * 0.06, 0.07, 0.1 + i * 0.04, 1800, 'bandpass', efeitosGanho);
      tom(150, a + 0.5, 0.5, 0.6, 'sine', efeitosGanho, 35);
      chiado(a + 0.5, 1.2, 0.3, 4000, 'highpass', efeitosGanho);
      for (const n of [50, 57, 62, 65]) metal(nota(n), a + 0.5, 0.8, 0.09, efeitosGanho);
    }),
  /** Na pausa a música continua, mais baixa. */
  abaixar(baixo: boolean) {
    musicaBaixa = baixo;
    ajustarVolumes();
  },

  tiro: () => efeito('tiro', 0.15, (a) => tom(700 + Math.random() * 80, a, 0.06, 0.05, 'square', efeitosGanho, 350)),
  acerto: () => efeito('acerto', 0.1, (a) => chiado(a, 0.05, 0.14, 1800, 'bandpass', efeitosGanho)),
  explosao: () =>
    efeito('explosao', 0.08, (a) => {
      chiado(a, 0.35, 0.5, 900, 'lowpass', efeitosGanho);
      tom(160, a, 0.25, 0.3, 'sine', efeitosGanho, 40);
    }),
  dano: () => efeito('dano', 0.2, (a) => tom(320, a, 0.35, 0.4, 'sawtooth', efeitosGanho, 70)),
  carta: () => efeito('carta', 0.05, (a) => [84, 88, 91].forEach((n, i) => tom(nota(n), a + i * 0.06, 0.12, 0.2, 'triangle', efeitosGanho))),
  especial: () =>
    efeito('especial', 0.3, (a) => {
      tom(200, a, 0.6, 0.3, 'square', efeitosGanho, 1400);
      chiado(a, 0.6, 0.35, 2500, 'bandpass', efeitosGanho);
    }),
  aviso: () => efeito('aviso', 0.3, (a) => [0, 0.14].forEach((d) => tom(880, a + d, 0.09, 0.2, 'square', efeitosGanho))),
  raio: () =>
    efeito('raio', 0.2, (a) => {
      chiado(a, 0.5, 0.6, 1200, 'lowpass', efeitosGanho);
      tom(90, a, 0.4, 0.35, 'sawtooth', efeitosGanho, 35);
    }),
  clique: () => efeito('clique', 0.05, (a) => tom(520, a, 0.07, 0.2, 'triangle', efeitosGanho, 780)),
  vitoria: () => efeito('vitoria', 1, (a) => [72, 76, 79, 76, 84].forEach((n, i) => tom(nota(n), a + i * 0.14, i === 4 ? 0.6 : 0.16, 0.25, 'square', efeitosGanho))),
  derrota: () => efeito('derrota', 1, (a) => [67, 66, 65, 60].forEach((n, i) => tom(nota(n), a + i * 0.22, i === 3 ? 0.7 : 0.22, 0.25, 'sawtooth', efeitosGanho))),
};
