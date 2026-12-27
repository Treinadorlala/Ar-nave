/** Aviões, pilotos e equipamentos: o que cada um faz e como se libera. */
import { ATALHO_DO_CHEFE } from './config';
import { concluida, totalDeEstrelas, equipeSalva, salvarEquipe } from './progresso';
import { AVIOES } from './jogador';

export const PILOTOS = [
  { id: 'nenhum', nome: 'Sem piloto', texto: 'Só o avião.', estrelas: 0 },
  { id: 'pardal', nome: 'Tico, o pardal', texto: 'Já começa com o ímã de cartas.', estrelas: 5 },
  { id: 'gansa', nome: 'Dona Gansa', texto: '+1 coração em toda fase.', estrelas: 12 },
  { id: 'rato', nome: 'Rato Faísca', texto: 'O especial carrega 25% mais rápido.', estrelas: 20 },
  { id: 'coruja', nome: 'Professora Coruja', texto: 'O grupo ganha 15% mais experiência.', estrelas: 28 },
] as const;

export const ITENS = [
  { id: 'nenhum', nome: 'Sem equipamento', texto: 'Nada preso ao avião.', fase: '' },
  { id: 'helice', nome: 'Hélice de cobre', texto: 'Atira 10% mais rápido.', fase: '1-2' },
  { id: 'tinta', nome: 'Tinta forte', texto: 'Tiros 10% mais fortes.', fase: '2-1' },
  { id: 'colete', nome: 'Colete de lona', texto: 'Segura o primeiro golpe da fase.', fase: '2-3' },
  { id: 'lata', nome: 'Lata de reserva', texto: 'Começa com meio especial.', fase: '3-2' },
] as const;

/** Todos liberados: qualquer avião usa qualquer um. `ritmo` é a velocidade com que carrega. */
export const ESPECIAIS = [
  { id: 'carimbaco', nome: 'Carimbaço', texto: 'Limpa os tiros e fere todos os inimigos.', ritmo: 1 },
  { id: 'guarda', nome: 'Guarda-chuva', texto: 'O grupo fica protegido por 3,5 segundos.', ritmo: 1 },
  { id: 'curativo', nome: 'Curativo', texto: '+1 coração no pior. Carrega devagar.', ritmo: 0.7 },
  { id: 'trovao', nome: 'Trovão de bolso', texto: 'Golpe forte no chefe. Não limpa os tiros.', ritmo: 1 },
  { id: 'rajada', nome: 'Rajada expressa', texto: 'Atira em dobro por 6 segundos.', ritmo: 1 },
  { id: 'revoada', nome: 'Revoada de papel', texto: 'Solta 14 aviõezinhos que perseguem.', ritmo: 1 },
  { id: 'relogio', nome: 'Relógio parado', texto: 'Inimigos e tiros lentos por 4 segundos.', ritmo: 0.85 },
  { id: 'mala', nome: 'Mala postal', texto: 'Apanha as cartas da tela e traz mais 3.', ritmo: 1 },
] as const;

export type Especial = (typeof ESPECIAIS)[number]['id'];
export const especialDe = (id: Especial) => ESPECIAIS.find((e) => e.id === id)!;

export type Piloto = (typeof PILOTOS)[number]['id'];
export type Item = (typeof ITENS)[number]['id'];
/** `especiais` tem um por avião, então trocar de avião já troca o especial. */
export type Equipe = { piloto: Piloto; item: Item; especiais: Especial[] };

/** Avião sozinho: os outros dois chegam com os maços recuperados. Em grupo, os três valem. */
const FASE_DO_AVIAO = ['', '1-4', '2-4'];

export const aviaoLiberado = (i: number) => ATALHO_DO_CHEFE || !FASE_DO_AVIAO[i] || concluida(FASE_DO_AVIAO[i]);
export const pilotoLiberado = (id: Piloto) => ATALHO_DO_CHEFE || totalDeEstrelas() >= PILOTOS.find((p) => p.id === id)!.estrelas;
export const itemLiberado = (id: Item) => {
  const fase = ITENS.find((i) => i.id === id)!.fase;
  return ATALHO_DO_CHEFE || !fase || concluida(fase);
};

export const comoLiberarAviao = (i: number) => `Vença a ${FASE_DO_AVIAO[i]}`;
export const comoLiberarPiloto = (id: Piloto) => `Junte ${PILOTOS.find((p) => p.id === id)!.estrelas} estrelas`;
export const comoLiberarItem = (id: Item) => `Vença a ${ITENS.find((i) => i.id === id)!.fase}`;

/** Aceita qualquer coisa (inclusive o que vem do outro celular) e devolve uma equipe válida. */
export function validarEquipe(v: unknown): Equipe {
  const e = (v ?? {}) as Partial<Equipe>;
  return {
    piloto: PILOTOS.some((p) => p.id === e.piloto) ? e.piloto! : 'nenhum',
    item: ITENS.some((i) => i.id === e.item) ? e.item! : 'nenhum',
    especiais: AVIOES.map((a, i) => ESPECIAIS.find((x) => x.id === e.especiais?.[i])?.id ?? a.especial),
  };
}

export function minhaEquipe(): Equipe {
  const e = validarEquipe(equipeSalva());
  return { ...e, piloto: pilotoLiberado(e.piloto) ? e.piloto : 'nenhum', item: itemLiberado(e.item) ? e.item : 'nenhum' };
}

export function meuAviao() {
  const i = equipeSalva()?.aviao ?? 0;
  return AVIOES[i] && aviaoLiberado(i) ? i : 0;
}

export function guardarEspecial(aviao: number, id: Especial) {
  const especiais = minhaEquipe().especiais;
  especiais[aviao] = id;
  guardarEquipe({ especiais });
}

export function guardarEquipe(mudanca: Partial<Equipe & { aviao: number }>) {
  salvarEquipe({ aviao: meuAviao(), ...minhaEquipe(), ...mudanca });
}

/** O próximo liberado da lista, dando a volta. */
export function proximo<T extends { id: string }>(lista: readonly T[], atual: string, liberado: (id: T['id']) => boolean): T {
  const de = lista.findIndex((x) => x.id === atual);
  for (let i = 1; i <= lista.length; i++) {
    const x = lista[(de + i) % lista.length];
    if (liberado(x.id)) return x;
  }
  return lista[0];
}
