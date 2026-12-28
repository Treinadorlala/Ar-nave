/** Reforços escolhidos dentro da partida e o sorteio que se adapta ao momento. */

export type Raridade = 'comum' | 'raro' | 'epico';

export const RARIDADES: Record<Raridade, { nome: string; fundo: number; borda: number; peso: number }> = {
  comum: { nome: 'Comum', fundo: 0xfff6e0, borda: 0x8a6a55, peso: 10 },
  raro: { nome: 'Raro', fundo: 0xdcefee, borda: 0x2f7f79, peso: 5 },
  epico: { nome: 'Épico', fundo: 0xf0dff6, borda: 0x7a3fa0, peso: 1.6 },
};

type Tipo = 'ataque' | 'area' | 'defesa' | 'apoio';

type Habilidade = {
  nome: string; raridade: Raridade; tipo: Tipo; max: number; texto: (nivel: number) => string; fase?: string;
  /** reforço de ambiente: só aparece nas fases desta ilha */
  ambiente?: number;
};

export const HABILIDADES = {
  carimbo: { nome: 'Carimbo pesado', raridade: 'comum', tipo: 'ataque', max: 3, texto: () => '+20% de dano em todos os tiros' },
  manivela: { nome: 'Manivela', raridade: 'comum', tipo: 'ataque', max: 3, texto: () => 'Atira 15% mais rápido' },
  selo: {
    nome: 'Selo duplo', raridade: 'raro', tipo: 'area', max: 3,
    texto: (n) => ['Dois tiros lado a lado', 'Mais dois tiros abertos para os lados', 'Quatro tiros em leque'][n - 1],
  },
  dobraduras: {
    nome: 'Dobraduras', raridade: 'raro', tipo: 'area', max: 3,
    texto: (n) => (n === 1 ? 'Solta um avião de papel que persegue' : `Solta ${n} aviões de papel`),
  },
  pombo: {
    nome: 'Pombo ajudante', raridade: 'raro', tipo: 'ataque', max: 2,
    texto: (n) => (n === 1 ? 'Um pombo voa junto e atira' : 'O pombo atira em dobro'),
  },
  raio: {
    nome: 'Raio na garrafa', raridade: 'epico', tipo: 'area', max: 2,
    texto: (n) => `Um raio acerta um inimigo a cada ${n === 1 ? 6 : 4} s`,
  },
  foguete: {
    nome: 'Foguete teleguiado', raridade: 'raro', tipo: 'ataque', max: 3, fase: '1-2',
    texto: (n) => (n === 1 ? 'Um foguete persegue o inimigo a cada 3 s' : `${n} foguetes a cada 3 s`),
  },
  laser: {
    nome: 'Laser do farol', raridade: 'epico', tipo: 'area', max: 2, fase: '2-1',
    texto: (n) => `Um facho reto para cima a cada ${n === 1 ? 7 : 5} s`,
  },
  tempestade: {
    nome: 'Chuva de tempestade', raridade: 'epico', tipo: 'area', max: 2, fase: '3-1',
    texto: (n) => `${n === 1 ? 6 : 10} raios caem do céu a cada 9 s`,
  },
  bumerangue: {
    nome: 'Selo bumerangue', raridade: 'raro', tipo: 'area', max: 2, fase: '1-4',
    texto: (n) => (n === 1 ? 'Um selo gigante vai, atravessa e volta' : 'Dois selos vão e voltam'),
  },
  orbita: {
    nome: 'Hélices em órbita', raridade: 'raro', tipo: 'defesa', max: 3, fase: '2-2',
    texto: (n) => `${n} ${n === 1 ? 'hélice gira' : 'hélices giram'} em volta, cortando e segurando tiros`,
  },
  bomba: {
    nome: 'Bomba de tinta', raridade: 'epico', tipo: 'area', max: 2, fase: '2-4',
    texto: (n) => `Uma mancha explode no alvo a cada ${n === 1 ? 9 : 7} s`,
  },
  geada: {
    nome: 'Geada postal', raridade: 'epico', tipo: 'apoio', max: 2, fase: '3-3',
    texto: (n) => `A cada 12 s, tudo fica lento por ${n === 1 ? 2 : 3} s`,
  },
  dragao: {
    nome: 'Dragão de papel', raridade: 'epico', tipo: 'area', max: 2, fase: '4-1',
    texto: (n) => `Um dragão cruza o céu a cada ${n === 1 ? 8 : 6} s, mordendo e comendo tiros`,
  },
  canhao: {
    nome: 'Canhão do correio', raridade: 'epico', tipo: 'area', max: 2, fase: '4-4',
    texto: (n) => `Uma bala que explode a cada ${n === 1 ? 4 : 3} s`,
  },
  cometa: {
    nome: 'Cometa de selos', raridade: 'raro', tipo: 'area', max: 2, fase: '5-2',
    texto: (n) => (n === 1 ? 'Um cometa risca o céu a cada 6 s' : 'Dois cometas riscam o céu a cada 6 s'),
  },
  espelho: {
    nome: 'Espelho mágico', raridade: 'epico', tipo: 'ataque', max: 2, fase: '5-6',
    texto: (n) => (n === 1 ? 'Um reflexo voa do outro lado e atira junto' : 'O reflexo atira em dobro'),
  },
  estilingue: {
    nome: 'Estilingue de bolso', raridade: 'raro', tipo: 'area', max: 3, fase: 'c2-1-1',
    texto: (n) => `${n === 1 ? 'Uma pedra' : `${n} pedras`} a cada 3 s, quicando nas bordas`,
  },
  bolha: {
    nome: 'Bolha de sabão', raridade: 'raro', tipo: 'defesa', max: 2, fase: 'c2-2-1',
    texto: (n) => `A cada ${n === 1 ? 8 : 6} s, apaga os tiros em volta`,
  },
  torpedeiro: {
    nome: 'Torpedo de bordo', raridade: 'raro', tipo: 'area', max: 3, fase: 'c2-3-1',
    texto: (n) => `${n === 1 ? 'Um torpedo' : `${n} torpedos`} a cada 4 s, explodindo no alvo`,
  },
  rede: {
    nome: 'Rede de borboletas', raridade: 'raro', tipo: 'defesa', max: 2, fase: 'c2-3-4',
    texto: (n) => `A cada ${n === 1 ? 10 : 7} s apanha os tiros perto e vira especial`,
  },
  soldado: {
    nome: 'Soldadinho de chumbo', raridade: 'raro', tipo: 'ataque', max: 2, fase: 'c2-4-1',
    texto: (n) => `A cada 8 s, um soldadinho atira por 4 s${n > 1 ? ', mais forte' : ''}`,
  },
  arco: {
    nome: 'Arco voltaico', raridade: 'epico', tipo: 'area', max: 2, fase: 'c2-4-4',
    texto: (n) => `A cada ${n === 1 ? 4 : 3} s, um choque salta entre ${n + 1} inimigos`,
  },
  plasma: {
    nome: 'Esfera de plasma', raridade: 'epico', tipo: 'area', max: 2, fase: 'c2-5-1',
    texto: (n) => `A cada ${n === 1 ? 8 : 6} s, uma esfera sobe queimando o que toca`,
  },
  miniburaco: {
    nome: 'Mini buraco negro', raridade: 'epico', tipo: 'area', max: 2, fase: 'c2-5-4',
    texto: (n) => `A cada ${n === 1 ? 10 : 8} s, engole tiros e fere o que estiver perto`,
  },
  escudo: {
    nome: 'Guarda-correio', raridade: 'raro', tipo: 'defesa', max: 3,
    texto: (n) => `Escudo que segura 1 golpe e volta em ${[22, 17, 12][n - 1]} s`,
  },
  remendo: { nome: 'Coração extra', raridade: 'epico', tipo: 'defesa', max: 2, texto: () => '+1 coração no máximo e cura 1' },
  curativo: { nome: 'Curativo', raridade: 'comum', tipo: 'defesa', max: 99, texto: () => 'Recupera 1 coração' },
  ima: { nome: 'Ímã de cartas', raridade: 'comum', tipo: 'apoio', max: 2, texto: () => 'Puxa as cartas de mais longe' },
  tinta: { nome: 'Tinta carregada', raridade: 'comum', tipo: 'apoio', max: 3, texto: () => 'O especial carrega 30% mais rápido' },
  gorjeta: { nome: 'Gorjeta', raridade: 'comum', tipo: 'apoio', max: 99, texto: () => '+500 pontos' },
  // capítulo 3, área 1: só nas fases da praia
  bola: {
    nome: 'Bola de praia', raridade: 'raro', tipo: 'area', max: 3, fase: 'c3-1-1', ambiente: 10,
    texto: (n) => `${n === 1 ? 'Uma bola' : `${n} bolas`} a cada 4 s: quica e estoura em quem tocar`,
  },
  sopro: {
    nome: 'Sopro de vento', raridade: 'raro', tipo: 'defesa', max: 2, fase: 'c3-1-2', ambiente: 10,
    texto: (n) => `A cada ${n === 1 ? 8 : 6} s, sopra os tiros para os lados`,
  },
  pipa: {
    nome: 'Pipa', raridade: 'raro', tipo: 'area', max: 2, fase: 'c3-1-3', ambiente: 10,
    texto: (n) => `Uma pipa fere o que tocar${n > 1 ? ' mais forte' : ''} e segura o vento`,
  },
  // capítulo 3, área 2: só nas fases da floresta
  trepadeira: {
    nome: 'Semente trepadeira', raridade: 'raro', tipo: 'area', max: 2, fase: 'c3-2-1', ambiente: 11,
    texto: (n) => `A cada ${n === 1 ? 6 : 5} s, um cipó prende os inimigos por ${n === 1 ? '1,5' : '2,5'} s`,
  },
  pinhas: {
    nome: 'Chuva de pinhas', raridade: 'raro', tipo: 'area', max: 2, fase: 'c3-2-2', ambiente: 11,
    texto: (n) => `A cada ${n === 1 ? 7 : 5} s, ${n === 1 ? 4 : 6} pinhas caem do céu`,
  },
  folhas: {
    nome: 'Guarda de folhas', raridade: 'raro', tipo: 'defesa', max: 3, fase: 'c3-2-3', ambiente: 11,
    texto: (n) => `${n === 1 ? 'Uma folha segura um tiro' : `${n} folhas seguram um tiro cada`} e corta cipó; volta em 8 s`,
  },
  // capítulo 3, área 3: só nas fases da neve
  fogo: {
    nome: 'Bola de fogo', raridade: 'raro', tipo: 'area', max: 2, fase: 'c3-3-1', ambiente: 12,
    texto: (n) => `A cada ${n === 1 ? 4 : 3} s, uma bola de fogo explode e derrete o gelo`,
  },
  brasas: {
    nome: 'Brasas', raridade: 'raro', tipo: 'area', max: 3, fase: 'c3-3-2', ambiente: 12,
    texto: (n) => `Brasas saem dos lados, queimam ${2 + n * 2} por segundo e derretem o gelo`,
  },
  fogareiro: {
    nome: 'Fogareiro', raridade: 'raro', tipo: 'defesa', max: 2, fase: 'c3-3-4', ambiente: 12,
    texto: (n) => `O calor em volta derrete 1 tiro a cada ${n === 1 ? '2' : '1,5'} s`,
  },
  // capítulo 3, área 4: só nas fases do deserto
  cantil: {
    nome: 'Cantil', raridade: 'raro', tipo: 'area', max: 2, fase: 'c3-4-1', ambiente: 13,
    texto: (n) => `A cada ${n === 1 ? 6 : 4} s, um jato d'água para cima que desfaz miragem`,
  },
  espinhos: {
    nome: 'Roda de espinhos', raridade: 'raro', tipo: 'area', max: 2, fase: 'c3-4-2', ambiente: 13,
    texto: (n) => `A cada ${n === 1 ? 6 : 5} s, solta ${n === 1 ? 8 : 12} espinhos em roda`,
  },
  feno: {
    nome: 'Bola de feno', raridade: 'raro', tipo: 'defesa', max: 2, fase: 'c3-4-3', ambiente: 13,
    texto: (n) => `A cada ${n === 1 ? 6 : 4} s, atravessa a tela apagando tiros`,
  },
  // capítulo 3, área 5: só nas fases da tempestade
  pararaios: {
    nome: 'Para-raios', raridade: 'raro', tipo: 'defesa', max: 2, fase: 'c3-5-1', ambiente: 14,
    texto: (n) => `A cada ${n === 1 ? 9 : 7} s, puxa raios e tiros de perto por 2 s`,
  },
  calmaria: {
    nome: 'Olho calmo', raridade: 'raro', tipo: 'defesa', max: 2, fase: 'c3-5-2', ambiente: 14,
    texto: (n) => `A cada 12 s, por ${n === 1 ? '1,5' : '2,5'} s: sem vento e tiros perto lentos`,
  },
  estimacao: {
    nome: 'Nuvem de estimação', raridade: 'raro', tipo: 'area', max: 2, fase: 'c3-5-4', ambiente: 14,
    texto: (n) => `Uma nuvenzinha chove no inimigo mais perto, ${n + 1} por segundo`,
  },
  // capítulo 3, área 6: só nas fases do vulcão
  sopgelo: {
    nome: 'Sopro gelado', raridade: 'raro', tipo: 'defesa', max: 2, fase: 'c3-6-1', ambiente: 15,
    texto: (n) => `A cada ${n === 1 ? 6 : 5} s, um cone de gelo deixa inimigos e tiros lentos`,
  },
  cristalgelo: {
    nome: 'Cristal congelante', raridade: 'raro', tipo: 'area', max: 2, fase: 'c3-6-2', ambiente: 15,
    texto: (n) => `A cada ${n === 1 ? 5 : 4} s, congela ${n === 1 ? 'um inimigo' : 'dois inimigos'} por 2 s`,
  },
  blocogelo: {
    nome: 'Bloco de gelo', raridade: 'raro', tipo: 'area', max: 2, fase: 'c3-6-3', ambiente: 15,
    texto: (n) => `A cada ${n === 1 ? 7 : 5} s, cai na coluna de lava e a apaga`,
  },
  reviver: { nome: 'Reviver', raridade: 'epico', tipo: 'apoio', max: 99, texto: () => 'Traz um amigo de volta com a vida cheia' },
} satisfies Record<string, Habilidade>;

export type Id = keyof typeof HABILIDADES;
export type Poderes = Partial<Record<Id, number>>;
export type Oferta = { id: Id; nivel: number; motivo?: string };

export type Momento = {
  poderes: Poderes; vidas: number; faltando: number; noChefe: boolean; inimigos: number; novos?: string[];
  /** no grupo: quantos estão sem vida e o nome de quem volta primeiro */
  caidos?: number; caido?: string;
  /** Ombro amigo: a carta Reviver aparece mais */
  ombro?: boolean;
  /** a ilha da fase, para os reforços de ambiente */
  ilha?: number;
};

/** Um reforço de ambiente fora da ilha dele. */
const deFora = (id: Id, ilha?: number) => {
  const h: Habilidade = HABILIDADES[id];
  return h.ambiente !== undefined && h.ambiente !== ilha;
};
const deAmbiente = (id: Id) => (HABILIDADES[id] as Habilidade).ambiente !== undefined;

/** Chance de uma das três cartas ser "Reviver", conforme quantos estão sem vida. */
export const chanceDeReviver = (caidos: number) => (caidos <= 0 ? 0 : caidos === 1 ? 0.3 : 0.4);

/** Sorteia 3 reforços diferentes, pesando o que ajuda agora, sem entregar tudo de bandeja. */
export function sortear(m: Momento, acaso: () => number = Math.random): Oferta[] {
  const poucaVida = m.vidas <= 1;
  const cheio = !m.noChefe && m.inimigos >= 4;
  const peso = (id: Id) => {
    const h = HABILIDADES[id];
    if (id === 'gorjeta' || id === 'reviver' || (m.poderes[id] ?? 0) >= h.max) return 0;
    if ('fase' in h && !m.novos?.includes(id)) return 0;
    if (deFora(id, m.ilha)) return 0;
    if (id === 'curativo' && m.faltando === 0) return 0;
    let p = RARIDADES[h.raridade].peso;
    if (h.tipo === 'defesa' && m.faltando > 0) p *= id === 'curativo' ? 2.5 : 1.5;
    if (m.noChefe && h.tipo === 'ataque') p *= 1.8;
    if (m.noChefe && id === 'ima') p *= 0.2;
    if (cheio && h.tipo === 'area') p *= 1.8;
    return p;
  };

  const restam = (Object.keys(HABILIDADES) as Id[]).filter((id) => peso(id) > 0);
  const escolhidas: Id[] = [];
  const pegar = (lista: Id[]) => {
    let sorte = acaso() * lista.reduce((soma, id) => soma + peso(id), 0);
    const id = lista.find((id) => (sorte -= peso(id)) <= 0) ?? lista[lista.length - 1];
    escolhidas.push(id);
    restam.splice(restam.indexOf(id), 1);
  };
  const doTipo = (...tipos: Tipo[]) => restam.filter((id) => tipos.includes(HABILIDADES[id].tipo));

  // garante uma saída defensiva quando está por um fio, e sempre uma opção de ataque
  if (poucaVida && doTipo('defesa').length) pegar(doTipo('defesa'));
  if (doTipo('ataque', 'area').length) pegar(doTipo('ataque', 'area'));
  // nas fases de uma área com ambiente próprio, uma das três cartas é dele
  if (!escolhidas.some(deAmbiente) && restam.some(deAmbiente)) pegar(restam.filter(deAmbiente));
  while (escolhidas.length < 3 && restam.length) pegar(restam);
  while (escolhidas.length < 3) escolhidas.push('gorjeta');

  let marcado = false;
  const ofertas: Oferta[] = escolhidas
    .sort(() => acaso() - 0.5)
    .map((id) => {
      const tipo = HABILIDADES[id].tipo;
      const motivo = marcado
        ? undefined
        : poucaVida && tipo === 'defesa'
          ? 'Pouca vida!'
          : m.noChefe && tipo === 'ataque'
            ? 'Contra o chefão'
            : cheio && tipo === 'area'
              ? 'Muitos inimigos'
              : undefined;
      marcado ||= !!motivo;
      return { id, nivel: (m.poderes[id] ?? 0) + 1, motivo };
    });
  // quem caiu só volta por esta carta
  if (acaso() < chanceDeReviver(m.caidos ?? 0) + (m.caidos && m.ombro ? 0.15 : 0))
    ofertas[Math.floor(acaso() * ofertas.length)] = { id: 'reviver', nivel: 1, motivo: `${m.caido} caiu` };
  return ofertas;
}

/**
 * Reforço que cai do céu: sorteio puro entre os já liberados, sem olhar vida, inimigos ou chefe.
 * A gorjeta fica de fora por não ser habilidade.
 */
export function sortearBrinde(novos: string[], acaso: () => number = Math.random, ilha?: number): Id {
  const lista = (Object.keys(HABILIDADES) as Id[]).filter((id) => id !== 'gorjeta' && id !== 'reviver' && !deFora(id, ilha) && (!('fase' in HABILIDADES[id]) || novos.includes(id)));
  return lista[Math.floor(acaso() * lista.length)];
}
