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
  totalCartas: 10,
  intervaloCartas: 7,
  pontosInimigo: 100,
  pontosCarta: 250,
  pontosCoracao: 500,
  maximoInimigos: 5,
} as const;

export const CHEFE = {
  intervaloLeque: 2.4,
  velocidadeNota: 160,
  larguraRaio: 56,
  duracaoRaio: 0.45,
} as const;

export const ESPECIAL = {
  dano: 25,
  /** quanto a barra enche a cada tiro que acerta (40 acertos = cheia) */
  cargaPorAcerto: 0.025,
} as const;

/** "Testar chefão" (não grava recorde) só aparece para quem abrir o endereço com #teste. */
export const ATALHO_DO_CHEFE = location.hash === '#teste';

export const MODOS = {
  facil: { nome: 'Fácil', coracoes: 5, vidaChefe: 220, fatorTiro: 0.75, aviso: 1 },
  normal: { nome: 'Normal', coracoes: 3, vidaChefe: 320, fatorTiro: 1, aviso: 0.8 },
  dificil: { nome: 'Difícil', coracoes: 2, vidaChefe: 420, fatorTiro: 1.2, aviso: 0.6 },
} as const;

export type Modo = keyof typeof MODOS;

export type TipoInimigo = 'nuvenzinha' | 'corvo' | 'guardachuva';

export const INIMIGOS: Record<TipoInimigo, { vida: number; raio: number; recarga: number }> = {
  nuvenzinha: { vida: 6, raio: 30, recarga: 2.8 },
  corvo: { vida: 4, raio: 24, recarga: 2.2 },
  guardachuva: { vida: 10, raio: 34, recarga: 3.2 },
};

const n: TipoInimigo = 'nuvenzinha', c: TipoInimigo = 'corvo', gc: TipoInimigo = 'guardachuva';

export const ONDAS: { intervalo: number; fila: TipoInimigo[] }[] = [
  { intervalo: 2.2, fila: [n, n, n, n, n, n, n, n, n, n] },
  { intervalo: 2, fila: [c, c, c, c, c, c, c, c, c, c, c, c] },
  { intervalo: 2.2, fila: [gc, n, c, gc, n, c, gc, n, c, gc, n, c, gc, n, c, gc] },
];

export const PIPOCA = {
  /** distância (em unidades do jogo) que o avião fica acima do dedo */
  acimaDoDedo: 80,
  velocidadeTeclado: 340,
  tirosPorSegundo: 6,
  velocidadeTiro: 620,
} as const;
