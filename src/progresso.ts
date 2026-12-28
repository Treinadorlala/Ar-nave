/** Estrelas, pontos e história vistos, guardados no próprio aparelho. */
import { MODOS, ATALHO_DO_CHEFE, type Modo } from './config';
import { FASES, fimDe, capituloDe, primeiraIlha } from './fases';

const CHAVE = 'pipoca.progresso';

type Resultado = { estrelas: number; pontos: number };
/** `piloto`, `item` e a lista de `poderes` por avião são do formato antigo, ainda lidos (ver `equipe.ts`). */
export type Salva = { aviao?: number; piloto?: string; item?: string; pilotos?: string[]; itens?: string[]; especiais?: string[]; roupas?: number[]; poderes?: string[] | (string[] | null)[] };
/** `amigo`: fases vencidas como convidado, antes de o dono do aparelho chegar nelas sozinho. */
type Progresso = { equipe?: Salva; modo?: Modo; vistas?: string[]; fases?: Partial<Record<Modo, Record<string, Resultado>>>; amigo?: string[] };

/** Cada bit é uma estrela. */
export const objetivos = (jogadores: number) =>
  ['Conclua a fase', jogadores > 1 ? `Levem no máximo ${jogadores} golpes` : 'Leve no máximo 1 golpe', 'Apanhe 7 de cada 10 cartas'];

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

export const equipeSalva = (): Salva | undefined => atual.equipe;

export function salvarEquipe(equipe: Salva) {
  atual.equipe = equipe;
  salvar();
}

export function escolherModo(modo: Modo) {
  atual.modo = modo;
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

/**
 * Vencida e já alcançada no próprio caminho: é o que abre a fase, a área, o capítulo e a história seguintes.
 * Uma fase vencida no jogo de um amigo só passa a valer quando a anterior também vale.
 */
export function noCaminho(fase: string): boolean {
  if (!concluida(fase)) return false;
  if (!atual.amigo?.includes(fase)) return true;
  const i = FASES.findIndex((f) => f.id === fase);
  return i === 0 || noCaminho(FASES[i - 1].id);
}

/** Vitória como convidado: a fase fica ganha e dá para rejogar, sem pular o caminho até ela. */
export function guardarComoConvidado(modo: Modo, fase: string, estrelas: number) {
  if (estrelas & 1 && !concluida(fase)) atual.amigo = [...(atual.amigo ?? []), fase];
  guardarResultado(modo, fase, estrelas, 0);
}

/** Um capítulo abre ao vencer o último chefe do anterior, ou para rejogar uma fase dele vencida com um amigo. */
export const capituloAberto = (capitulo: number) =>
  capitulo === 1 || ATALHO_DO_CHEFE || noCaminho(fimDe(primeiraIlha(capitulo) - 1)) || FASES.some((f) => capituloDe(f.ilha) === capitulo && concluida(f.id));

/** A área aparece no mapa quando a anterior foi vencida, ou quando há nela uma fase ganha com um amigo. */
export const areaAberta = (ilha: number) =>
  ilha === 0 || ATALHO_DO_CHEFE || noCaminho(fimDe(ilha - 1)) || FASES.some((f) => f.ilha === ilha && concluida(f.id));

export const liberada = (indice: number) => ATALHO_DO_CHEFE || indice === 0 || concluida(FASES[indice].id) || noCaminho(FASES[indice - 1].id);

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

/** O progresso inteiro em texto, para a pessoa guardar num arquivo. */
export const exportarSave = () => JSON.stringify({ jogo: 'pipoca', versao: 1, progresso: atual });

const objeto = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/**
 * Junta o arquivo com o que já está no aparelho: estrelas somam, fica o maior placar.
 * Nada é apagado; o avião e as escolhas passam a ser os do arquivo.
 * Devolve falso se o arquivo não for um save deste jogo.
 */
export function importarSave(texto: string): boolean {
  let arquivo: Record<string, unknown>;
  try {
    arquivo = objeto(JSON.parse(texto));
  } catch {
    return false;
  }
  if (arquivo.jogo !== 'pipoca') return false;
  const salvo = objeto(arquivo.progresso);
  // o que foi ganho com um amigo continua assim, a não ser que um dos dois lados tenha vencido sozinho
  const doArquivo = Array.isArray(salvo.amigo) ? FASES.map((f) => f.id).filter((id) => (salvo.amigo as unknown[]).includes(id)) : [];
  const ganhouNoArquivo = (id: string) => Object.values(objeto(salvo.fases)).some((m) => Number(objeto(objeto(m)[id]).estrelas) & 1);
  const sozinho = new Set(
    FASES.map((f) => f.id).filter((id) => (concluida(id) && !atual.amigo?.includes(id)) || (ganhouNoArquivo(id) && !doArquivo.includes(id))),
  );
  for (const modo of Object.keys(MODOS) as Modo[])
    for (const { id } of FASES) {
      const r = objeto(objeto(objeto(salvo.fases)[modo])[id]);
      const estrelas = Number(r.estrelas) & 7;
      const pontos = Number.isFinite(r.pontos) ? Math.max(0, r.pontos as number) : 0;
      if (estrelas || pontos) guardarResultado(modo, id, estrelas, pontos);
    }
  const amigo = [...new Set([...(atual.amigo ?? []), ...doArquivo])].filter((id) => !sozinho.has(id));
  if (amigo.length || atual.amigo) atual.amigo = amigo;
  if (Array.isArray(salvo.vistas)) for (const cena of salvo.vistas) if (typeof cena === 'string') marcarVista(cena);
  // a equipe é conferida de novo na leitura (validarEquipe)
  if (Object.keys(objeto(salvo.equipe)).length) atual.equipe = salvo.equipe as Salva;
  if (typeof salvo.modo === 'string' && salvo.modo in MODOS) atual.modo = salvo.modo as Modo;
  salvar();
  return true;
}
