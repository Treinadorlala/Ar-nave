/** Largura lógica fixa; a altura acompanha a proporção de cada aparelho. */
export const LARGURA = 400;
/** O jogo é desenhado com o dobro de pixels para não ficar borrado no celular. */
export const RESOLUCAO = 2;

export const CORES = {
  tinta: '#2B1D17',
  creme: '#F2E3C2',
  nuvem: '#FFF6E0',
  tijolo: '#B8432F',
  agua: '#4E8F87',
  tiro: '#FFD85C',
  perigo: '#E8447A',
  chuva: '#8C9A96',
} as const;

export const REGRAS = {
  invencivel: 1.6,
  velocidadeBala: 170,
  intervaloCartas: 6,
  /** multiplica os inimigos de cada onda, em todos os modos: é o que faz a onda durar mais */
  tamanhoDaOnda: 1.5,
  pontosInimigo: 100,
  pontosCarta: 250,
  pontosCoracao: 500,
} as const;

export const CHEFE = {
  intervaloLeque: 2.4,
  velocidadeNota: 160,
  larguraRaio: 56,
  duracaoRaio: 0.45,
} as const;

export const ESPECIAL = {
  dano: 30,
  /** quanto a barra enche por ponto de dano causado (100 de dano = cheia) */
  cargaPorAcerto: 0.01,
  /** quanto cada reforço apanhado já no nível máximo acelera a barra */
  porSobra: 0.05,
} as const;

/** "Testar chefão" (não grava recorde) só aparece para quem abrir o endereço com #teste. */
export const ATALHO_DO_CHEFE = location.hash === '#teste';

/** Cada modo muda a vida, a quantidade e também o comportamento dos inimigos. */
export const MODOS = {
  facil: {
    nome: 'Fácil', resumo: 'para aprender os ataques', coracoes: 4, aviso: 0.85, fatorTiro: 0.95,
    cadencia: 0.85, vidaInimigo: 1, quantidade: 1, maximo: 5, intervalo: 1, persegue: 0, mergulho: 370,
    tirosGuarda: 3, antecipa: 0, raiva: false, furiaPasso: 0, furiaTeto: 0, couracaPasso: 0.08, couracaTeto: 1.5,
    vidaChefe: 989, tirosLeque: 5, bracos: 2, colunas: 2, reforco: 10, nuvensReforco: 2, ritmoChefe: 1, cadenciaNuvem: 1,
  },
  normal: {
    nome: 'Normal', resumo: 'inimigos perseguem e se irritam', coracoes: 4, aviso: 0.7, fatorTiro: 1.15,
    cadencia: 0.59, vidaInimigo: 1.25, quantidade: 1.25, maximo: 6, intervalo: 0.82, persegue: 26, mergulho: 430,
    tirosGuarda: 3, antecipa: 0, raiva: true, furiaPasso: 0.02, furiaTeto: 0.3, couracaPasso: 0.1, couracaTeto: 1.8,
    vidaChefe: 1406, tirosLeque: 7, bracos: 2, colunas: 2, reforco: 8, nuvensReforco: 2, ritmoChefe: 0.72, cadenciaNuvem: 0.75,
  },
  dificil: {
    nome: 'Difícil', resumo: 'rápidos, em bando e miram à frente', coracoes: 4, aviso: 0.5, fatorTiro: 1.45,
    cadencia: 0.56, vidaInimigo: 1.9, quantidade: 1.5, maximo: 8, intervalo: 0.62, persegue: 48, mergulho: 500,
    tirosGuarda: 5, antecipa: 0.45, raiva: true, furiaPasso: 0.02, furiaTeto: 0.4, couracaPasso: 0.07, couracaTeto: 1.4,
    vidaChefe: 1933, tirosLeque: 9, bracos: 3, colunas: 3, reforco: 6, nuvensReforco: 3, ritmoChefe: 0.65, cadenciaNuvem: 1,
  },
} as const;

export type Modo = keyof typeof MODOS;

type Alargar<T> = { [K in keyof T]: T[K] extends number ? number : T[K] extends string ? string : boolean };
/** `roda` é o tiro em volta da água-viva e do cogumelo voador quando a área tem número próprio. */
export type Perfil = Alargar<(typeof MODOS)['normal']> & {
  roda?: { leque?: number; tiros: number; espera: number; vel: number };
  /** multiplica a velocidade de todo tiro inimigo (ver `ALIVIO_DO_CAPITULO_3`) */
  velocidadeDosTiros?: number;
  /** multiplica o quanto o chefe atira (ver `ALIVIO_DO_CAPITULO_3`) */
  folgaDoChefe?: number;
  /** multiplica a calmaria entre os raios e os jatos de lava (ver `ALIVIO_DO_CAPITULO_3`) */
  folgaDoRaio?: number;
};

/**
 * Capítulo 3, por modo e por área (K209): as ondas têm que disparar o mesmo que as do capítulo 2,
 * com 2% a mais. Quem passava disso era o inimigo que atira em roda, então só ele muda:
 * `tiros` na roda, `espera` multiplica o intervalo entre uma e outra e `vel` é a velocidade.
 */
export const RODA_DO_CAPITULO_3: Partial<Record<Modo, NonNullable<Perfil['roda']>[]>> = {
  facil: [{ tiros: 3, espera: 1.3, vel: 130 }, { tiros: 6, espera: 1, vel: 105 }, { tiros: 2, espera: 1.09, vel: 150 }, { tiros: 6, espera: 1.09, vel: 108, leque: 2 }, { tiros: 3, espera: 0.87, vel: 160 }, { tiros: 6, espera: 1.1, vel: 100 }],
  normal: [{ tiros: 4, espera: 1.3, vel: 130 }, { tiros: 6, espera: 1.05, vel: 98 }, { tiros: 2, espera: 1.14, vel: 150 }, { tiros: 7, espera: 1.17, vel: 100, leque: 2 }, { tiros: 3, espera: 0.83, vel: 157 }, { tiros: 8, espera: 1.05, vel: 105 }],
  dificil: [{ tiros: 6, espera: 1.15, vel: 130 }, { tiros: 10, espera: 0.96, vel: 108 }, { tiros: 4, espera: 1.16, vel: 150 }, { tiros: 10, espera: 1.03, vel: 100, leque: 2 }, { tiros: 7, espera: 0.95, vel: 126 }, { tiros: 10, espera: 1, vel: 115 }],
};

/**
 * Capítulo 3, acertos por área e modo (K221). Áreas 3 a 5: o dono achou cada modo parecido com o de cima
 * ("o fácil parece o normal, o normal o difícil"). Depois do teste dele: o fácil da área 1 ganhou 5% de
 * agressividade e o da área 5 ficou um pouco mais leve. A vida dos chefes não muda.
 */
export type Alivio = {
  /** multiplica o intervalo entre um tiro e outro dos inimigos comuns */
  recarga: number;
  /** multiplica a vida dos inimigos comuns */
  vida: number;
  /** multiplica a velocidade de todo tiro inimigo */
  velocidade: number;
  /** segundos a mais de aviso antes dos golpes e dos perigos */
  aviso: number;
  /** inimigos a menos na tela ao mesmo tempo */
  vivos: number;
  /** multiplica o quanto o chefe atira */
  chefe: number;
  /** multiplica o quanto os inimigos perseguem o avião */
  persegue: number;
  /** multiplica a calmaria entre os raios (tempestade) e entre os jatos de lava (vulcão) */
  raio?: number;
};

const FACIL: Alivio = { recarga: 1.4, vida: 0.8, velocidade: 0.88, aviso: 0.15, vivos: 1, chefe: 0.75, persegue: 1 };
const NORMAL: Alivio = { recarga: 1.45, vida: 0.8, velocidade: 0.87, aviso: 0.15, vivos: 1, chefe: 0.75, persegue: 0.6 };
const DIFICIL: Alivio = { recarga: 1.65, vida: 0.75, velocidade: 0.83, aviso: 0.2, vivos: 2, chefe: 0.65, persegue: 0.5 };
/** No fácil das áreas 4 e 5 o alívio da serra deixava quase sem perigo. */
const FACIL_ALTO: Alivio = { recarga: 1.2, vida: 0.88, velocidade: 0.93, aviso: 0.1, vivos: 1, chefe: 0.9, persegue: 1 };
/** O fácil da tempestade: o dono ainda achou parecido com o normal. */
const FACIL_TEMPESTADE: Alivio = { recarga: 1.32, vida: 0.84, velocidade: 0.9, aviso: 0.15, vivos: 1, chefe: 0.82, persegue: 1, raio: 1.3 };
/** O fácil da praia estava fácil demais: os inimigos comuns atiram 5% mais (nada mais muda). */
const FACIL_PRAIA: Alivio = { recarga: 1 / 1.05, vida: 1, velocidade: 1, aviso: 0, vivos: 0, chefe: 1, persegue: 1 };
/** O difícil das áreas 4 e 5 precisa de menos: com o alívio da serra ele ficava igual ao normal. */
const DIFICIL_ALTO: Alivio = { recarga: 1.3, vida: 0.82, velocidade: 0.91, aviso: 0.1, vivos: 1, chefe: 0.85, persegue: 0.7 };

/** O vulcão soma a lava aos inimigos e os chefes têm escudo: precisa do maior alívio de cada modo. */
const FACIL_VULCAO: Alivio = { recarga: 1.5, vida: 0.8, velocidade: 0.85, aviso: 0.2, vivos: 1, chefe: 0.65, persegue: 0.7, raio: 1.5 };
const NORMAL_VULCAO: Alivio = { recarga: 1.55, vida: 0.78, velocidade: 0.83, aviso: 0.2, vivos: 1, chefe: 0.57, persegue: 0.5, raio: 1.25 };
const DIFICIL_VULCAO: Alivio = { recarga: 1.6, vida: 0.76, velocidade: 0.84, aviso: 0.2, vivos: 2, chefe: 0.66, persegue: 0.4, raio: 1.2 };

/** Por modo e por área (índice 0 = área 1). */
export const ALIVIO_DO_CAPITULO_3: Record<Modo, (Alivio | undefined)[]> = {
  facil: [FACIL_PRAIA, undefined, FACIL, FACIL_ALTO, FACIL_TEMPESTADE, FACIL_VULCAO],
  normal: [undefined, undefined, NORMAL, NORMAL, NORMAL, NORMAL_VULCAO],
  dificil: [undefined, undefined, DIFICIL, DIFICIL_ALTO, DIFICIL_ALTO, DIFICIL_VULCAO],
};

export function aliviar(p: Perfil, a?: Alivio): Perfil {
  if (!a) return p;
  return {
    ...p,
    cadencia: p.cadencia * a.recarga,
    vidaInimigo: p.vidaInimigo * a.vida,
    aviso: p.aviso + a.aviso,
    maximo: p.maximo - a.vivos,
    persegue: p.persegue * a.persegue,
    velocidadeDosTiros: a.velocidade,
    folgaDoChefe: a.chefe,
    folgaDoRaio: a.raio,
  };
}

/**
 * Dois jogadores: os inimigos ficam com mais vida, mais numerosos e mais agressivos,
 * e a diferença cresce com a dificuldade. Cada número multiplica o do modo.
 * A vida dos chefes com três tem número próprio (`chefeTrio`): o chefe não fica mais fácil por avião do que sozinho.
 */
export const DUPLA: Record<Modo, { vida: number; chefe: number; chefeTrio: number; quantidade: number; ritmo: number; tiro: number; maximo: number; persegue: number }> = {
  facil: { vida: 1.3, chefe: 2, chefeTrio: 3, quantidade: 1.25, ritmo: 0.9, tiro: 1.05, maximo: 1, persegue: 12 },
  normal: { vida: 1.5, chefe: 2, chefeTrio: 3, quantidade: 1.35, ritmo: 0.82, tiro: 1.1, maximo: 2, persegue: 20 },
  dificil: { vida: 1.75, chefe: 2.2, chefeTrio: 3.2, quantidade: 1.45, ritmo: 0.75, tiro: 1.18, maximo: 3, persegue: 28 },
};

/** A vida dos chefes cresce a cada área; o elite usa a base da área dele. */
export const VIDA_DA_AREA = [1, 1.15, 1.3, 1.45, 1.8];
/** O chefão que fecha a área tem isto a mais que os elites dela. */
export const CHEFAO_DA_AREA = 1.3;
/** Chefe do capítulo 2 tem isto a mais de vida que o "gêmeo" dele no capítulo 1. */
export const VIDA_DO_CAPITULO_2 = 1.35;
/** Capítulo 3: chefes sobre a base do capítulo 1 (K201) e a tabela própria das 6 áreas (K207). */
export const VIDA_DO_CAPITULO_3 = 1.6;
export const VIDA_DA_AREA_DO_CAPITULO_3 = [1, 1.12, 1.26, 1.42, 1.6, 1.8];

export function perfilDe(modo: Modo, jogadores: number): Perfil {
  const base: Perfil = MODOS[modo];
  if (jogadores < 2) return base;
  // com três, cada diferença da dupla cresce mais um pouco
  const k = jogadores > 2 ? 1.6 : 1;
  const p = DUPLA[modo];
  const d = {
    vida: 1 + (p.vida - 1) * k, chefe: jogadores > 2 ? p.chefeTrio : p.chefe, quantidade: 1 + (p.quantidade - 1) * k,
    ritmo: 1 - (1 - p.ritmo) * k, tiro: 1 + (p.tiro - 1) * k, maximo: Math.round(p.maximo * k), persegue: p.persegue * k,
  };
  return {
    ...base,
    vidaInimigo: base.vidaInimigo * d.vida,
    vidaChefe: Math.round(base.vidaChefe * d.chefe),
    quantidade: base.quantidade * d.quantidade,
    maximo: base.maximo + d.maximo,
    intervalo: base.intervalo * d.ritmo,
    cadencia: base.cadencia * d.ritmo,
    ritmoChefe: base.ritmoChefe * d.ritmo,
    fatorTiro: base.fatorTiro * d.tiro,
    persegue: base.persegue + d.persegue,
    reforco: base.reforco * d.ritmo,
    nuvensReforco: base.nuvensReforco + 1,
    raiva: true,
  };
}

export type TipoInimigo = 'nuvenzinha' | 'corvo' | 'guardachuva' | 'abelha' | 'catavento' | 'selo' | 'carimbao' | 'lanterna' | 'traca';

export const INIMIGOS: Record<TipoInimigo, { vida: number; raio: number; recarga: number }> = {
  nuvenzinha: { vida: 6, raio: 30, recarga: 2.8 },
  corvo: { vida: 4, raio: 24, recarga: 2.2 },
  guardachuva: { vida: 10, raio: 34, recarga: 3.2 },
  abelha: { vida: 3, raio: 20, recarga: 2.4 },
  catavento: { vida: 12, raio: 30, recarga: 3 },
  selo: { vida: 5, raio: 24, recarga: 2.4 },
  carimbao: { vida: 9, raio: 28, recarga: 2.6 },
  lanterna: { vida: 11, raio: 26, recarga: 3.4 },
  traca: { vida: 4, raio: 22, recarga: 2 },
};

export const PIPOCA = {
  /** distância (em unidades do jogo) que o avião fica acima do dedo */
  acimaDoDedo: 80,
  velocidadeTeclado: 340,
  tirosPorSegundo: 6,
  velocidadeTiro: 620,
} as const;

/** Experiência: derrotar inimigos e pegar cartas enche a barra de nível. */
export const NIVEL = {
  xp: { nuvenzinha: 2, corvo: 2, guardachuva: 4, abelha: 1, catavento: 4, selo: 2, carimbao: 4, lanterna: 4, traca: 2 },
  xpCarta: 3,
  /** quanto falta para sair do nível informado */
  precisa: (nivel: number) => 8 + (nivel - 1) * 7,
} as const;
