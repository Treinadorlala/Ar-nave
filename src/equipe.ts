/** Aviões, pilotos e equipamentos: o que cada um faz e como se libera. */
import { ondeVencer } from './fases';
import { ATALHO_DO_CHEFE } from './config';
import { concluida, totalDeEstrelas, equipeSalva, salvarEquipe } from './progresso';
import { HABILIDADES, type Id } from './habilidades';
import { ROUPAS, texturaDaRoupa } from './roupas';
import { AVIOES } from './jogador';

export const PILOTOS = [
  { id: 'nenhum', nome: 'Sem piloto', texto: 'Só o avião.', estrelas: 0 },
  { id: 'pardal', nome: 'Tico, o pardal', texto: 'Já começa com o ímã de cartas.', estrelas: 5 },
  { id: 'gansa', nome: 'Dona Gansa', texto: '+1 coração em toda fase.', estrelas: 12 },
  { id: 'rato', nome: 'Rato Faísca', texto: 'O especial carrega 25% mais rápido.', estrelas: 20 },
  { id: 'coruja', nome: 'Professora Coruja', texto: 'O grupo ganha 15% mais experiência.', estrelas: 28 },
  { id: 'calma', nome: 'Dona Calma, a capivara', texto: 'Mais meio segundo protegido após um golpe.', estrelas: 90 },
  { id: 'lupita', nome: 'Lupita, a arara', texto: 'As cartas caem 15% mais cedo.', estrelas: 105 },
  { id: 'tatu', nome: 'Tatu Tampinha', texto: 'Os tiros precisam chegar 10% mais perto.', estrelas: 120 },
  { id: 'neco', nome: 'Neco, o morcego', texto: 'Começa a fase com 15% do especial.', estrelas: 140 },
  { id: 'jabuti', nome: 'Seu Jabuti', texto: 'O perigo do cenário pesa a metade.', estrelas: 180 },
] as const;

export const ITENS = [
  { id: 'nenhum', nome: 'Sem equipamento', texto: 'Nada preso ao avião.', fase: '' },
  { id: 'helice', nome: 'Hélice de cobre', texto: 'Atira 10% mais rápido.', fase: '1-2' },
  { id: 'tinta', nome: 'Tinta forte', texto: 'Tiros 10% mais fortes.', fase: '2-1' },
  { id: 'colete', nome: 'Colete de lona', texto: 'Segura o primeiro golpe da fase.', fase: '2-3' },
  { id: 'lata', nome: 'Lata de reserva', texto: 'Começa com meio especial.', fase: '3-2' },
  { id: 'lanterna', nome: 'Lanterna de bordo', texto: 'A neblina fica pela metade.', fase: 'c2-1-2' },
  { id: 'lastro', nome: 'Lastro', texto: 'Vento e gravidade empurram pela metade.', fase: 'c2-2-4' },
  { id: 'apito', nome: 'Apito de alerta', texto: 'Os avisos dos chefes piscam e apitam.', fase: 'c2-3-6' },
  { id: 'reserva', nome: 'Paraquedas reserva', texto: 'Com 1 coração, cai um reforço (1 vez por fase).', fase: 'c2-5-6' },
  { id: 'parachoque', nome: 'Para-choque de cortiça', texto: 'Trombada em inimigo não fere (volta em 12 s).', fase: 'c3-2-2' },
  { id: 'galochas', nome: 'Galochas de borracha', texto: 'Raio e lava do cenário não ferem (volta em 20 s).', fase: 'c3-5-2' },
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
  { id: 'quindao', nome: 'Quindão gigante', texto: 'Rola pela tela esmagando tiros e inimigos.', fase: '4-3', ritmo: 1 },
  { id: 'fogos', nome: 'Fogos de artifício', texto: 'Limpa os tiros e estoura dez rojões.', fase: '4-5', ritmo: 0.9 },
  { id: 'redemoinho', nome: 'Redemoinho postal', texto: 'Engole os tiros por 4 s e fere todos.', fase: '5-4', ritmo: 0.85 },
  { id: 'torpedo', nome: 'Torpedo gigante', texto: 'Três torpedos que explodem no alvo.', fase: 'c2-1-3', ritmo: 1 },
  { id: 'eletrica', nome: 'Rajada elétrica', texto: 'Raios em todos, apaga os tiros e para os inimigos.', fase: 'c2-2-3', ritmo: 0.85 },
  { id: 'esfera', nome: 'Esfera de energia', texto: 'Bola enorme que sobe engolindo os tiros.', fase: 'c2-3-3', ritmo: 1 },
  { id: 'buraconegro', nome: 'Buraco negro', texto: 'Puxa tiros e inimigos e depois implode.', fase: 'c2-4-3', ritmo: 0.85 },
  { id: 'meteoros', nome: 'Chuva de meteoros', texto: 'Cinco meteoros que quicam nas bordas.', fase: 'c2-5-3', ritmo: 1 },
  { id: 'onda', nome: 'Grande onda', texto: 'Uma onda limpa os tiros, fere e empurra todos.', fase: 'c3-1-4', ritmo: 0.9 },
  { id: 'muralha', nome: 'Muralha de gelo', texto: 'Um muro segura os tiros por 5 s e, ao quebrar, fere todos.', fase: 'c3-3-5', ritmo: 0.85 },
] as const;

export type Especial = (typeof ESPECIAIS)[number]['id'];
export const especialDe = (id: Especial) => ESPECIAIS.find((e) => e.id === id)!;

export const especialLiberado = (id: Especial) => {
  const { fase } = especialDe(id);
  return ATALHO_DO_CHEFE || !fase || concluida(fase);
};

/** Poderes passivos: cada fase vencida abre um ou dois, e qualquer avião usa qualquer um. */
export const PODERES = [
  { id: 'tanque', nome: 'Tanque cheio', texto: 'Começa com um quarto do especial.', fase: '1-1' },
  { id: 'pontaria', nome: 'Pontaria', texto: 'Tiros 8% mais fortes.', fase: '1-2' },
  { id: 'ferradura', nome: 'Ferradura', texto: 'Puxa as cartas de perto.', fase: '1-2' },
  { id: 'casco', nome: 'Casco duro', texto: 'Mais tempo protegido após um golpe.', fase: '1-3' },
  { id: 'couro', nome: 'Couro grosso', texto: '+1 coração.', fase: '1-4' },
  { id: 'helice', nome: 'Hélice afinada', texto: 'Atira 8% mais rápido.', fase: '2-1' },
  { id: 'capa', nome: 'Capa de chuva', texto: 'Começa com um escudo.', fase: '2-2' },
  { id: 'gorjeta', nome: 'Gorjeta gorda', texto: 'Cartas valem 50% mais pontos.', fase: '2-2' },
  { id: 'lancheira', nome: 'Lancheira', texto: 'A cada 12 cartas, cura 1 coração.', fase: '2-3' },
  { id: 'professora', nome: 'Professora', texto: 'O grupo ganha 10% mais experiência.', fase: '2-4' },
  { id: 'as', nome: 'Ás do correio', texto: 'O especial carrega 20% mais rápido.', fase: '3-1' },
  { id: 'segunda', nome: 'Segunda chance', texto: 'Uma vez por fase, não cai.', fase: '3-2' },
  { id: 'arrancada', nome: 'Arrancada', texto: 'Levar um golpe enche 30% do especial.', fase: '3-2' },
  { id: 'pombo', nome: 'Amigo pombo', texto: 'Já começa com o pombo ajudante.', fase: '3-3' },
  { id: 'esguio', nome: 'Jeitinho', texto: 'Os tiros inimigos acertam menos.', fase: '3-4' },
  { id: 'premiado', nome: 'Selo premiado', texto: 'Os reforços do céu caem mais vezes.', fase: '4-2' },
  { id: 'cacador', nome: 'Caça-chefe', texto: 'Tiros 12% mais fortes nos chefes.', fase: '4-4' },
  { id: 'troco', nome: 'Troco do correio', texto: 'Usar o especial protege por 2 s.', fase: '5-1' },
  { id: 'pressa', nome: 'Pressa de entrega', texto: 'Com 1 coração, atira 20% mais rápido.', fase: '5-3' },
  { id: 'isca', nome: 'Isca de carta', texto: 'As cartas caem mais vezes.', fase: '5-5' },
  { id: 'olhada', nome: 'Segunda olhada', texto: 'Uma vez por fase, troca as 3 cartas.', fase: 'c2-1-4' },
  { id: 'respiro', nome: 'Respiro', texto: 'Ao levar um golpe, apaga os tiros em volta.', fase: 'c2-2-2' },
  { id: 'guiado', nome: 'Paraquedas guiado', texto: 'O reforço do céu cai perto do avião.', fase: 'c2-3-2' },
  { id: 'teimoso', nome: 'Escudo teimoso', texto: 'O Guarda-correio volta 25% mais rápido.', fase: 'c2-4-2' },
  { id: 'ombro', nome: 'Ombro amigo', texto: 'No grupo, a carta Reviver aparece mais.', fase: 'c2-5-2' },
  { id: 'ultima', nome: 'Última carta', texto: 'Com 1 coração, ganha um escudo (1 vez por fase).', fase: 'c2-5-7' },
] as const;

export type Poder = (typeof PODERES)[number]['id'];
export const MAXIMO_DE_PODERES = 5;
export const poderLiberado = (id: Poder) => ATALHO_DO_CHEFE || (grupo.naSala && PRESENTE.poderes.includes(id)) || concluida(PODERES.find((p) => p.id === id)!.fase);
const escolhaDePoderes = (lista: unknown): Poder[] =>
  PODERES.map((p) => p.id).filter((id) => Array.isArray(lista) && lista.includes(id)).slice(0, MAXIMO_DE_PODERES);

/** Os reforços da partida que só entram no sorteio depois de vencer uma fase. */
const TRAVADOS = (Object.keys(HABILIDADES) as Id[]).filter((id) => 'fase' in HABILIDADES[id]);
const reforcoLiberado = (id: Id) => {
  const h = HABILIDADES[id];
  return ATALHO_DO_CHEFE || !('fase' in h) || (grupo.naSala && PRESENTE.reforcos.includes(id)) || concluida(h.fase);
};

export type Piloto = (typeof PILOTOS)[number]['id'];
export type Item = (typeof ITENS)[number]['id'];
/**
 * `pilotos`, `itens` e `especiais` têm um por avião: trocar de avião troca os três.
 * `poderes` é uma lista só, igual em todos os aviões. `novos`: reforços de partida já liberados.
 */
export type Equipe = { pilotos: Piloto[]; itens: Item[]; especiais: Especial[]; poderes: Poder[]; novos: Id[]; roupas: number[] };

/**
 * Presente de boas-vindas: quem está numa sala tem pelo menos isto, mesmo sem ter jogado.
 * Vale só lá dentro; não grava nada. O resto continua sendo o progresso do próprio aparelho.
 */
export const grupo = { naSala: false };
const PRESENTE = { roupa: 1, poderes: ['tanque', 'ferradura'] as string[], reforcos: ['foguete'] as string[] };

export const aviaoLiberado = (i: number) => !!AVIOES[i] && (ATALHO_DO_CHEFE || !AVIOES[i].fase || concluida(AVIOES[i].fase));
export const comoLiberarAviao = (i: number) => (AVIOES[i].fase ? `Vença a ${ondeVencer(AVIOES[i].fase!)}` : '');

export const pilotoLiberado = (id: Piloto) => ATALHO_DO_CHEFE || totalDeEstrelas() >= PILOTOS.find((p) => p.id === id)!.estrelas;
export const itemLiberado = (id: Item) => {
  const fase = ITENS.find((i) => i.id === id)!.fase;
  return ATALHO_DO_CHEFE || !fase || concluida(fase);
};

export const comoLiberarPiloto = (id: Piloto) => `Junte ${PILOTOS.find((p) => p.id === id)!.estrelas} estrelas`;
export const comoLiberarItem = (id: Item) => `Vença a ${ondeVencer(ITENS.find((i) => i.id === id)!.fase!)}`;

/** Save antigo guardava um piloto e um equipamento para a frota toda, e uma lista de poderes por avião. */
type Antiga = { piloto?: unknown; item?: unknown; aviao?: number };

/** A lista única de poderes; de um save antigo vale a do avião em uso (sem escolha nele, segue o automático). */
function poderesGuardados(v: unknown, aviao = 0): unknown {
  if (!Array.isArray(v) || v.every((x) => typeof x === 'string')) return v;
  return Array.isArray(v[aviao]) ? v[aviao] : undefined;
}

/** Aceita qualquer coisa (inclusive o que vem do outro celular) e devolve uma equipe válida. */
export function validarEquipe(v: unknown): Equipe {
  const e = (v ?? {}) as Partial<Equipe> & Antiga;
  return {
    pilotos: AVIOES.map((_, i) => PILOTOS.find((p) => p.id === (e.pilotos?.[i] ?? e.piloto))?.id ?? 'nenhum'),
    itens: AVIOES.map((_, i) => ITENS.find((x) => x.id === (e.itens?.[i] ?? e.item))?.id ?? 'nenhum'),
    especiais: AVIOES.map((a, i) => ESPECIAIS.find((x) => x.id === e.especiais?.[i])?.id ?? a.especial),
    poderes: escolhaDePoderes(poderesGuardados(e.poderes, e.aviao)),
    novos: TRAVADOS.filter((id) => Array.isArray(e.novos) && e.novos.includes(id)),
    roupas: ROUPAS.map((lista, i) => (lista[Number(e.roupas?.[i])] ? Number(e.roupas![i]) : 0)),
  };
}

export function minhaEquipe(): Equipe {
  const salva = equipeSalva();
  const e = validarEquipe(salva);
  // quem nunca escolheu leva os primeiros que abriu
  const escolheu = !!poderesGuardados(salva?.poderes, salva?.aviao);
  return {
    pilotos: e.pilotos.map((id) => (pilotoLiberado(id) ? id : 'nenhum')),
    itens: e.itens.map((id) => (itemLiberado(id) ? id : 'nenhum')),
    especiais: e.especiais.map((id, i) => (especialLiberado(id) ? id : AVIOES[i].especial)),
    poderes: escolheu ? e.poderes.filter(poderLiberado) : PODERES.map((p) => p.id).filter(poderLiberado).slice(0, MAXIMO_DE_PODERES),
    novos: TRAVADOS.filter(reforcoLiberado),
    roupas: e.roupas.map((n, i) => (roupaLiberada(i, n) ? n : 0)),
  };
}

export function meuAviao() {
  const i = equipeSalva()?.aviao ?? 0;
  return aviaoLiberado(i) ? i : 0;
}

export function guardarPiloto(aviao: number, id: Piloto) {
  const pilotos = minhaEquipe().pilotos;
  pilotos[aviao] = id;
  guardarEquipe({ pilotos });
}

export function guardarItem(aviao: number, id: Item) {
  const itens = minhaEquipe().itens;
  itens[aviao] = id;
  guardarEquipe({ itens });
}

export function guardarEspecial(aviao: number, id: Especial) {
  const especiais = minhaEquipe().especiais;
  especiais[aviao] = id;
  guardarEquipe({ especiais });
}

export const roupaLiberada = (aviao: number, n: number) => {
  const fase = ROUPAS[aviao][n]?.fase;
  return fase !== undefined && (ATALHO_DO_CHEFE || !fase || (grupo.naSala && n === PRESENTE.roupa) || concluida(fase));
};

export function guardarRoupa(aviao: number, n: number) {
  const roupas = minhaEquipe().roupas;
  roupas[aviao] = n;
  guardarEquipe({ roupas });
}

export function guardarPoderes(lista: Poder[]) {
  guardarEquipe({ poderes: lista });
}

export function guardarEquipe(mudanca: Partial<Equipe & { aviao: number }>) {
  // só grava o que foi escolhido, para o automático continuar valendo no resto
  const salva = { ...equipeSalva() };
  // a lista antiga, por avião, vira uma só antes de qualquer mudança: senão trocar de avião trocaria os poderes
  if (salva.poderes) {
    const unica = poderesGuardados(salva.poderes, salva.aviao) as string[] | undefined;
    if (unica) salva.poderes = unica;
    else delete salva.poderes;
  }
  salvarEquipe({ ...salva, ...mudanca });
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

/** Uma coisa liberada: `chave` é o nome que serve para comparar; o resto é o que o aviso mostra. */
export type Conquista = { chave: string; tipo: string; nome: string; textura?: string; escala?: number };

function conquistadas(): Conquista[] {
  // o que é emprestado na sala não conta como conquistado
  const { naSala } = grupo;
  grupo.naSala = false;
  const lista = conquistas();
  grupo.naSala = naSala;
  return lista;
}

const conquistas = (): Conquista[] => [
  ...AVIOES.flatMap((a, i) => (aviaoLiberado(i) ? [{ chave: `avião ${a.nome}`, tipo: 'Avião novo', nome: a.nome, textura: a.textura, escala: 0.5 }] : [])),
  ...ESPECIAIS.filter((x) => especialLiberado(x.id)).map((x) => ({ chave: `especial ${x.nome}`, tipo: 'Especial novo', nome: x.nome, textura: `especial-${x.id}`, escala: 1.1 })),
  ...TRAVADOS.filter(reforcoLiberado).map((id) => ({ chave: `reforço ${HABILIDADES[id].nome}`, tipo: 'Reforço novo', nome: HABILIDADES[id].nome, textura: `hab-${id}` })),
  ...AVIOES.flatMap((a, i) =>
    ROUPAS[i].flatMap((x, n) =>
      n && aviaoLiberado(i) && roupaLiberada(i, n)
        ? [{ chave: `roupa ${x.nome} (${a.nome})`, tipo: `Roupa nova de ${a.nome}`, nome: x.nome, textura: texturaDaRoupa(i, n), escala: 0.5 }]
        : [],
    ),
  ),
  ...PILOTOS.filter((x) => pilotoLiberado(x.id)).map((x) => ({ chave: x.nome, tipo: 'Piloto novo', nome: x.nome, textura: `piloto-${x.id}`, escala: 1.1 })),
  ...ITENS.filter((x) => itemLiberado(x.id)).map((x) => ({ chave: x.nome, tipo: 'Equipamento novo', nome: x.nome, textura: `item-${x.id}`, escala: 1.1 })),
  // os poderes não têm desenho próprio
  ...PODERES.filter((p) => poderLiberado(p.id)).map((p) => ({ chave: `poder ${p.nome}`, tipo: 'Poder novo', nome: p.nome })),
];

/** Nomes de tudo que já está liberado; comparar antes e depois de uma fase mostra o que é novo. */
export const liberacoes = (): string[] => conquistadas().map((c) => c.chave);

export const novidadesDesde = (antes: string[]) =>
  conquistadas().filter((c) => !antes.includes(c.chave));

/** O que vencer esta fase abre, para o cartaz. */
export const premiosDaFase = (fase: string): string[] => [
  ...AVIOES.filter((a) => a.fase === fase).map((a) => `avião ${a.nome}`),
  ...(ROUPAS[0].some((r) => r.fase === fase) ? ['roupas novas'] : []),
  ...PODERES.filter((p) => p.fase === fase).map((p) => p.nome),
  ...TRAVADOS.filter((id) => (HABILIDADES[id] as { fase?: string }).fase === fase).map((id) => HABILIDADES[id].nome),
  ...ESPECIAIS.filter((x) => x.fase === fase).map((x) => x.nome),
  ...ITENS.filter((x) => x.fase === fase).map((x) => x.nome),
];
