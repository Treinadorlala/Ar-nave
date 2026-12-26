import type { Modo } from './config';

const CHAVE = 'pipoca.recordes';

function ler(): Partial<Record<Modo, number>> {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? '{}') ?? {};
  } catch {
    return {}; // navegador sem armazenamento ou dado estragado: o jogo segue
  }
}

export const recordeDe = (modo: Modo) => Number(ler()[modo]) || 0;

/** Guarda só se for maior que o anterior. */
export function guardarRecorde(modo: Modo, pontos: number) {
  if (pontos <= recordeDe(modo)) return;
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ ...ler(), [modo]: pontos }));
  } catch {
    // sem armazenamento: o recorde vale só enquanto o jogo está aberto
  }
}
