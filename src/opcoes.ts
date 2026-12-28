/** Preferências do aparelho: som, efeitos de tela (grão e tremida) e a mão que move o avião. */
const CHAVE = 'pipoca.opcoes';

type Opcoes = {
  som: boolean;
  efeitos: boolean;
  /** de 0 a 1 */
  volumeMusica: number;
  volumeSons: number;
  /** sem valor enquanto a pessoa não respondeu */
  mao?: 'destro' | 'canhoto';
};

function ler(): Opcoes {
  const padrao: Opcoes = { volumeMusica: 1, volumeSons: 1, som: true, efeitos: !matchMedia('(prefers-reduced-motion: reduce)').matches };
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
