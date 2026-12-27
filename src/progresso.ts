/** Estrelas, pontos e história vistos, guardados no próprio aparelho. */
import { MODOS, ATALHO_DO_CHEFE, type Modo } from './config';
import { FASES } from './fases';

const CHAVE = 'pipoca.progresso';

type Resultado = { estrelas: number; pontos: number };
type Progresso = { dupla?: boolean; modo?: Modo; vistas?: string[]; fases?: Partial<Record<Modo, Record<string, Resultado>>> };

/** Cada bit é uma estrela. */
export const objetivos = (dupla: boolean) =>
  ['Conclua a fase', dupla ? 'Levem no máximo 2 golpes' : 'Leve no máximo 1 golpe', 'Apanhe 7 de cada 10 cartas'];

function ler(): Progresso {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? '{}') ?? {};
  } catch {
    return {}; // navegador sem armazenamento ou dado estragado: o jogo segue
  }
}

let atual = ler();

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(atual));
  } catch {
    // sem armazenamento: vale só enquanto o jogo está aberto
  }
}

export const modoEscolhido = (): Modo => (atual.modo && atual.modo in MODOS ? atual.modo : 'normal');

export function escolherModo(modo: Modo) {
  atual.modo = modo;
  salvar();
}

export const emDupla = () => !!atual.dupla;

export function escolherDupla(dupla: boolean) {
  atual.dupla = dupla;
  salvar();
}

export const resultado = (modo: Modo, fase: string): Resultado => atual.fases?.[modo]?.[fase] ?? { estrelas: 0, pontos: 0 };

/** Só melhora: junta as estrelas já ganhas e fica com o maior placar. */
export function guardarResultado(modo: Modo, fase: string, estrelas: number, pontos: number) {
  const antes = resultado(modo, fase);
  atual.fases ??= {};
  atual.fases[modo] ??= {};
  atual.fases[modo]![fase] = { estrelas: antes.estrelas | estrelas, pontos: Math.max(antes.pontos, pontos) };
  salvar();
}

const todasAsEstrelas = (fase: string) =>
  (Object.keys(MODOS) as Modo[]).reduce((bits, modo) => bits | resultado(modo, fase).estrelas, 0);

export const concluida = (fase: string) => (todasAsEstrelas(fase) & 1) === 1;

export const liberada = (indice: number) => ATALHO_DO_CHEFE || indice === 0 || concluida(FASES[indice - 1].id);

/** A fase que o mapa destaca: a primeira liberada que ainda falta concluir. */
export function faseAtual() {
  const falta = FASES.findIndex((f, i) => liberada(i) && !concluida(f.id));
  return falta >= 0 ? falta : FASES.length - 1;
}

export const contarEstrelas = (bits: number) => [1, 2, 4].filter((b) => bits & b).length;

export const totalDeEstrelas = () => FASES.reduce((soma, f) => soma + contarEstrelas(todasAsEstrelas(f.id)), 0);

export const jaViu = (cena: string) => !!atual.vistas?.includes(cena);

export function marcarVista(cena: string) {
  if (jaViu(cena)) return;
  atual.vistas = [...(atual.vistas ?? []), cena];
  salvar();
}
