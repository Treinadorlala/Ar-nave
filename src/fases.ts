/** Fases da campanha "Cartas roubadas". */
import type { TipoInimigo } from './config';

const n: TipoInimigo = 'nuvenzinha', c: TipoInimigo = 'corvo', g: TipoInimigo = 'guardachuva';
const a: TipoInimigo = 'abelha', v: TipoInimigo = 'catavento';

export const ILHAS = [
  { nome: 'Ilha do Correio', capitulo: 'Capítulo 1 · Cartas roubadas' },
  { nome: 'Ilha do Moinho', capitulo: 'Capítulo 2 · O moinho do Barão' },
  { nome: 'Ilha da Caixa Postal', capitulo: 'Capítulo 3 · em breve' },
];

export type Fase = {
  id: string;
  ilha: number;
  nome: string;
  chamada: string;
  /** textura que aparece no cartaz da fase */
  retrato: string;
  ondas: { intervalo: number; fila: TipoInimigo[] }[];
  chefe: 'maestro' | 'barao' | null;
  /** quanto os inimigos já chegam mais resistentes */
  forca: number;
  reforcosIniciais: number;
};

export const FASES: Fase[] = [
  {
    id: '1-1', ilha: 0, nome: 'Primeira entrega', chamada: 'As nuvens bravas acordaram de mau humor.', retrato: 'nuvenzinha',
    chefe: null, forca: 0, reforcosIniciais: 0,
    ondas: [
      { intervalo: 2.1, fila: [n, n, n, n, n, n, n, n] },
      { intervalo: 1.9, fila: [n, n, c, n, n, c, n, n, c, n] },
    ],
  },
  {
    id: '1-2', ilha: 0, nome: 'Ninho dos corvos', chamada: 'Os corvos estão levando as cartas no bico.', retrato: 'corvo',
    chefe: null, forca: 1, reforcosIniciais: 0,
    ondas: [
      { intervalo: 1.8, fila: [c, c, c, c, c, c, c, c, c, c] },
      { intervalo: 1.9, fila: [c, c, n, c, c, n, c, c, n, c, c, n] },
    ],
  },
  {
    id: '1-3', ilha: 0, nome: 'Dia de chuva', chamada: 'Guarda-chuvas rabugentos fecharam o caminho.', retrato: 'guardachuva',
    chefe: null, forca: 1, reforcosIniciais: 1,
    ondas: [
      { intervalo: 2.1, fila: [g, n, c, g, n, c, g, n, c] },
      { intervalo: 2, fila: [g, c, g, n, c, g, c, g, n, c, g, c] },
    ],
  },
  {
    id: '1-4', ilha: 0, nome: 'O concerto do Maestro', chamada: 'O Maestro Trovoada está com o primeiro maço.', retrato: 'maestro-bravo',
    chefe: 'maestro', forca: 1, reforcosIniciais: 3,
    ondas: [{ intervalo: 1.9, fila: [g, n, c, g, n, c, g, n, c, g, n, c] }],
  },
  {
    id: '2-1', ilha: 1, nome: 'Trigal zumbindo', chamada: 'As abelhas do Barão não deixam ninguém passar.', retrato: 'abelha',
    chefe: null, forca: 2, reforcosIniciais: 2,
    ondas: [
      { intervalo: 1.3, fila: [a, a, a, n, a, a, a, n, a, a] },
      { intervalo: 1.3, fila: [a, a, c, a, a, a, c, a, a, n, a, a] },
    ],
  },
  {
    id: '2-2', ilha: 1, nome: 'Cata-ventos soltos', chamada: 'Os cata-ventos giram e cospem grãos para todo lado.', retrato: 'catavento',
    chefe: null, forca: 2, reforcosIniciais: 2,
    ondas: [
      { intervalo: 2.2, fila: [v, a, a, v, n, a, v, a, a] },
      { intervalo: 2, fila: [v, c, a, a, v, c, v, a, a, v] },
    ],
  },
  {
    id: '2-3', ilha: 1, nome: 'Colheita em fuga', chamada: 'Todo mundo saiu do celeiro de uma vez.', retrato: 'corvo',
    chefe: null, forca: 3, reforcosIniciais: 2,
    ondas: [
      { intervalo: 1.8, fila: [g, a, a, c, v, a, a, g, c] },
      { intervalo: 1.7, fila: [v, a, a, g, c, a, v, a, c, g, a, a] },
      { intervalo: 1.6, fila: [a, a, a, a, v, g, v, c, c] },
    ],
  },
  {
    id: '2-4', ilha: 1, nome: 'A moagem do Barão', chamada: 'O Barão Ventoinha está moendo o segundo maço!', retrato: 'barao-bravo',
    chefe: 'barao', forca: 3, reforcosIniciais: 4,
    ondas: [{ intervalo: 1.6, fila: [v, a, a, g, a, a, c, v, a, a] }],
  },
];
