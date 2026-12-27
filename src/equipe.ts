/** Aviões, pilotos e equipamentos: o que cada um faz e como se libera. */
import { ATALHO_DO_CHEFE } from './config';
import { concluida, totalDeEstrelas, equipeSalva, salvarEquipe, pontosDeVoo } from './progresso';
import { HABILIDADES, type Id } from './habilidades';
import { ROUPAS } from './roupas';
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

/** Qualquer avião usa qualquer um dos liberados (`fase` vencida libera). `ritmo` é a velocidade com que carrega. */
export const ESPECIAIS = [
  { id: 'carimbaco', nome: 'Carimbaço', texto: 'Limpa os tiros e fere todos os inimigos.', fase: '', ritmo: 1 },
  { id: 'guarda', nome: 'Guarda-chuva', texto: 'O grupo fica protegido por 3,5 segundos.', fase: '', ritmo: 1 },
  { id: 'curativo', nome: 'Curativo', texto: '+1 coração no pior. Carrega devagar.', fase: '', ritmo: 0.7 },
  { id: 'trovao', nome: 'Trovão de bolso', texto: 'Golpe forte no chefe. Não limpa os tiros.', fase: '', ritmo: 1 },
  { id: 'rajada', nome: 'Rajada expressa', texto: 'Atira em dobro por 6 segundos.', fase: '', ritmo: 1 },
  { id: 'revoada', nome: 'Revoada de papel', texto: 'Solta 14 aviõezinhos que perseguem.', fase: '1-3', ritmo: 1 },
  { id: 'relogio', nome: 'Relógio parado', texto: 'Inimigos e tiros lentos por 4 segundos.', fase: '2-3', ritmo: 0.85 },
  { id: 'mala', nome: 'Mala postal', texto: 'Apanha as cartas da tela e traz mais 3.', fase: '3-2', ritmo: 1 },
] as const;

export type Especial = (typeof ESPECIAIS)[number]['id'];
export const especialDe = (id: Especial) => ESPECIAIS.find((e) => e.id === id)!;

export const especialLiberado = (id: Especial) => {
  const { fase } = especialDe(id);
  return ATALHO_DO_CHEFE || !fase || concluida(fase);
};

/** Cinco habilidades por avião, sempre ligadas depois de liberadas. Nesta ordem. */
export const HABILIDADES_DO_AVIAO = [
  [
    { nome: 'Tanque cheio', texto: 'Começa com um quarto do especial.' },
    { nome: 'Pontaria', texto: 'Tiros 8% mais fortes.' },
    { nome: 'Hélice afinada', texto: 'Atira 8% mais rápido.' },
    { nome: 'Couro grosso', texto: '+1 coração.' },
    { nome: 'Ás do correio', texto: 'O especial carrega 20% mais rápido.' },
  ],
  [
    { nome: 'Casco duro', texto: 'Pisca protegido por mais tempo após um golpe.' },
    { nome: 'Barriga cheia', texto: '+1 coração.' },
    { nome: 'Capa de chuva', texto: 'Começa com um escudo.' },
    { nome: 'Ferradura', texto: 'Puxa as cartas de perto.' },
    { nome: 'Segunda chance', texto: 'Uma vez por fase, não cai: fica com 1 coração.' },
  ],
  [
    { nome: 'Faro de carteiro', texto: 'Puxa as cartas de perto.' },
    { nome: 'Lancheira', texto: 'A cada 12 cartas que apanha, cura 1 coração.' },
    { nome: 'Coração mole', texto: '+1 coração.' },
    { nome: 'Professora', texto: 'O grupo ganha 10% mais experiência.' },
    { nome: 'Amigo pombo', texto: 'Já começa com o pombo ajudante.' },
  ],
] as const;

/** Pontos de voo que cada uma das cinco pede. */
export const DEGRAUS = [3, 9, 18, 30, 45];
export const nivelDoAviao = (i: number) => (ATALHO_DO_CHEFE ? DEGRAUS.length : DEGRAUS.filter((d) => pontosDeVoo(i) >= d).length);

/** Os reforços da partida que só entram no sorteio depois de vencer uma fase. */
const TRAVADOS = (Object.keys(HABILIDADES) as Id[]).filter((id) => 'fase' in HABILIDADES[id]);
const reforcoLiberado = (id: Id) => {
  const h = HABILIDADES[id];
  return ATALHO_DO_CHEFE || !('fase' in h) || concluida(h.fase);
};

export type Piloto = (typeof PILOTOS)[number]['id'];
export type Item = (typeof ITENS)[number]['id'];
/** `especiais` tem um por avião, então trocar de avião já troca o especial. */
/** `voo`: habilidades abertas em cada avião. `novos`: reforços de partida já liberados. */
export type Equipe = { piloto: Piloto; item: Item; especiais: Especial[]; voo: number[]; novos: Id[]; roupas: number[] };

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
    voo: AVIOES.map((_, i) => Math.min(DEGRAUS.length, Math.max(0, Math.floor(Number(e.voo?.[i]) || 0)))),
    novos: TRAVADOS.filter((id) => Array.isArray(e.novos) && e.novos.includes(id)),
    roupas: ROUPAS.map((lista, i) => (lista[Number(e.roupas?.[i])] ? Number(e.roupas![i]) : 0)),
  };
}

export function minhaEquipe(): Equipe {
  const e = validarEquipe(equipeSalva());
  return {
    piloto: pilotoLiberado(e.piloto) ? e.piloto : 'nenhum',
    item: itemLiberado(e.item) ? e.item : 'nenhum',
    especiais: e.especiais.map((id, i) => (especialLiberado(id) ? id : AVIOES[i].especial)),
    voo: AVIOES.map((_, i) => nivelDoAviao(i)),
    novos: TRAVADOS.filter(reforcoLiberado),
    roupas: e.roupas.map((n, i) => (roupaLiberada(i, n) ? n : 0)),
  };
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

export const roupaLiberada = (aviao: number, n: number) => {
  const fase = ROUPAS[aviao][n]?.fase;
  return fase !== undefined && (ATALHO_DO_CHEFE || !fase || concluida(fase));
};

export function guardarRoupa(aviao: number, n: number) {
  const roupas = minhaEquipe().roupas;
  roupas[aviao] = n;
  guardarEquipe({ roupas });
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

/** Nomes de tudo que já está liberado; comparar antes e depois de uma fase mostra o que é novo. */
export const liberacoes = (): string[] => [
  ...AVIOES.flatMap((a, i) => (aviaoLiberado(i) ? [`avião ${a.nome}`] : [])),
  ...ESPECIAIS.filter((x) => especialLiberado(x.id)).map((x) => `especial ${x.nome}`),
  ...TRAVADOS.filter(reforcoLiberado).map((id) => `reforço ${HABILIDADES[id].nome}`),
  ...AVIOES.flatMap((a, i) => ROUPAS[i].filter((x, n) => n && roupaLiberada(i, n)).map((x) => `roupa ${x.nome} (${a.nome})`)),
  ...PILOTOS.filter((x) => pilotoLiberado(x.id)).map((x) => x.nome),
  ...ITENS.filter((x) => itemLiberado(x.id)).map((x) => x.nome),
  ...AVIOES.flatMap((a, i) => HABILIDADES_DO_AVIAO[i].slice(0, nivelDoAviao(i)).map((h) => `${h.nome} (${a.nome})`)),
];

export function novidadeDesde(antes: string[]) {
  const novas = liberacoes().filter((n) => !antes.includes(n));
  if (!novas.length) return '';
  return `Liberado: ${novas[0]}${novas.length > 1 ? ` e mais ${novas.length - 1}` : ''}`;
}
