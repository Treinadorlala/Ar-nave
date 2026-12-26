/** Preferências do aparelho: som e efeitos de tela (grão e tremida). */
const CHAVE = 'pipoca.opcoes';

function ler(): { som: boolean; efeitos: boolean } {
  const padrao = { som: true, efeitos: !matchMedia('(prefers-reduced-motion: reduce)').matches };
  try {
    return { ...padrao, ...JSON.parse(localStorage.getItem(CHAVE) ?? '{}') };
  } catch {
    return padrao;
  }
}

export const opcoes = ler();

export function salvarOpcoes() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(opcoes));
  } catch {
    // sem armazenamento: vale só enquanto o jogo está aberto
  }
}
