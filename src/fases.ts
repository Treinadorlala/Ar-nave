/** Fases da campanha "Cartas roubadas". */
import type { TipoInimigo } from './config';

const n: TipoInimigo = 'nuvenzinha', c: TipoInimigo = 'corvo', g: TipoInimigo = 'guardachuva';

export type Fase = {
  id: string;
  nome: string;
  chamada: string;
  /** textura que aparece no cartaz da fase */
  retrato: string;
  ondas: { intervalo: number; fila: TipoInimigo[] }[];
  chefe: boolean;
  /** quanto os inimigos já chegam mais resistentes */
  forca: number;
  reforcosIniciais: number;
};

export const FASES: Fase[] = [
  {
    id: '1-1', nome: 'Primeira entrega', chamada: 'As nuvens bravas acordaram de mau humor.', retrato: 'nuvenzinha',
    chefe: false, forca: 0, reforcosIniciais: 0,
    ondas: [
      { intervalo: 2.1, fila: [n, n, n, n, n, n, n, n] },
      { intervalo: 1.9, fila: [n, n, c, n, n, c, n, n, c, n] },
    ],
  },
  {
    id: '1-2', nome: 'Ninho dos corvos', chamada: 'Os corvos estão levando as cartas no bico.', retrato: 'corvo',
    chefe: false, forca: 1, reforcosIniciais: 0,
    ondas: [
      { intervalo: 1.8, fila: [c, c, c, c, c, c, c, c, c, c] },
      { intervalo: 1.9, fila: [c, c, n, c, c, n, c, c, n, c, c, n] },
    ],
  },
  {
    id: '1-3', nome: 'Dia de chuva', chamada: 'Guarda-chuvas rabugentos fecharam o caminho.', retrato: 'guardachuva',
    chefe: false, forca: 1, reforcosIniciais: 1,
    ondas: [
      { intervalo: 2.1, fila: [g, n, c, g, n, c, g, n, c] },
      { intervalo: 2, fila: [g, c, g, n, c, g, c, g, n, c, g, c] },
    ],
  },
  {
    id: '1-4', nome: 'O concerto do Maestro', chamada: 'O Maestro Trovoada está com o primeiro maço.', retrato: 'maestro-bravo',
    chefe: true, forca: 1, reforcosIniciais: 3,
    ondas: [{ intervalo: 1.9, fila: [g, n, c, g, n, c, g, n, c, g, n, c] }],
  },
];
