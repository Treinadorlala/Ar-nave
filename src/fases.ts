/** Fases da campanha "Cartas roubadas". */
import type { TipoInimigo } from './config';
import type { Mundo } from './chao';

const n: TipoInimigo = 'nuvenzinha', c: TipoInimigo = 'corvo', g: TipoInimigo = 'guardachuva';
const a: TipoInimigo = 'abelha', v: TipoInimigo = 'catavento';
const s: TipoInimigo = 'selo', k: TipoInimigo = 'carimbao';
const l: TipoInimigo = 'lanterna', t: TipoInimigo = 'traca';

export const ILHAS = [
  { nome: 'Ilha do Correio', capitulo: 'Área 1 · Cartas roubadas' },
  { nome: 'Ilha do Moinho', capitulo: 'Área 2 · O moinho do Barão' },
  { nome: 'Ilha da Caixa Postal', capitulo: 'Área 3 · O balcão da Dona Gaveta' },
  { nome: 'Ilha do Festival', capitulo: 'Área 4 · A festa das respostas' },
  { nome: 'Ilha do Extravio', capitulo: 'Área 5 · Devolvido ao remetente' },
];

/** Capítulo 2: as áreas de 5 em diante. */
export const ILHAS_2 = [
  { nome: 'Mar de Nuvens', capitulo: 'Área 1 · A carta sem endereço' },
  { nome: 'Estrada da Aurora', capitulo: 'Área 2 · As cores do caminho' },
  { nome: 'Feira dos Cometas', capitulo: 'Área 3 · O picadeiro do céu' },
  { nome: 'Cidade da Lua', capitulo: 'Área 4 · A prefeitura da noite' },
  { nome: 'O Fim do Céu', capitulo: 'Área 5 · Sem endereço' },
];

/** Capítulo 3: as áreas de 10 em diante. As que ainda não têm fases aparecem como "em breve". */
export const ILHAS_3 = [
  { nome: 'Costa dos Ventos', capitulo: 'Área 1 · Cartas ao mar' },
  { nome: 'Mata dos Recados', capitulo: 'Área 2 · Recados na mata' },
  { nome: 'Picos do Carimbo', capitulo: 'Área 3 · Frio de rachar' },
  { nome: 'Areias Esquecidas', capitulo: 'Área 4 · Miragens' },
  { nome: 'Mar de Trovões', capitulo: 'Área 5 · O olho do vento' },
  { nome: 'Boca do Vulcão', capitulo: 'Área 6 · A grande festa' },
];

const DOS_CAPITULOS = [ILHAS, ILHAS_2, ILHAS_3];
export const CAPITULOS = DOS_CAPITULOS.length;
export const areasDoCapitulo = (capitulo: number) => DOS_CAPITULOS[capitulo - 1].length;
/** A primeira ilha de um capítulo (0, 5 e 10). */
export const primeiraIlha = (capitulo: number) => DOS_CAPITULOS.slice(0, capitulo - 1).reduce((soma, areas) => soma + areas.length, 0);
export const capituloDe = (ilha: number) => (ilha < primeiraIlha(2) ? 1 : ilha < primeiraIlha(3) ? 2 : 3);
/** A posição da área dentro do capítulo dela (começa em 0). */
export const areaDe = (ilha: number) => ilha - primeiraIlha(capituloDe(ilha));
export const infoDaIlha = (ilha: number) => DOS_CAPITULOS[capituloDe(ilha) - 1][areaDe(ilha)];

/** Os chefes do capítulo 3, área por área. */
export type ChefeDaCosta = 'concha' | 'siri' | 'baiacu' | 'mare';
export type ChefeDaMata = 'samambaia' | 'tucano' | 'cogumelos' | 'jequitiba';
export type ChefeDaSerra = 'chaleira' | 'patinho' | 'boneco' | 'treno' | 'peludao';
export type ChefeDoDeserto = 'camaleao' | 'cacto' | 'miragem' | 'duna';
export type ChefeDaTempestade = 'avesso' | 'ventania' | 'gotas' | 'coral' | 'catatempo';
export type ChefeDoVulcao = 'carvao' | 'pimenta' | 'pomes' | 'fumaca' | 'caldeira';

/** Os chefes das áreas 2 a 5 do capítulo 2. */
export type ChefeDoCeu =
  | 'prisma' | 'bussola' | 'foca' | 'piao' | 'baronesa'
  | 'realejo' | 'algodao' | 'cartolao' | 'trapezista' | 'roda' | 'domador'
  | 'coelha' | 'gancho' | 'telescopio' | 'cratera' | 'luacheia'
  | 'ampulheta' | 'apontador' | 'catadoras' | 'poeira' | 'envelope' | 'amanha' | 'borracha';

export type Fase = {
  id: string;
  ilha: number;
  nome: string;
  chamada: string;
  /** textura que aparece no cartaz da fase */
  retrato: string;
  ondas: { intervalo: number; fila: TipoInimigo[] }[];
  chefe: 'balao' | 'rainha' | 'baleia' | 'maestro' | 'barao' | 'gaveta' | 'zumbidela' | 'rabiola' | 'espinho' | 'ponteiro' | 'nevasca' | 'brasa' | 'espantalho' | 'tinteiro' | 'tesoura'
    | 'lamparina' | 'bambu' | 'carpa' | 'zabumba' | 'rojao' | 'chaveiro' | 'sapo' | 'mariposa' | 'cadeado' | 'engrenagem' | 'sombra' | 'extravio'
    | 'neblina' | 'cachecol' | 'granizo' | 'zepelim' | ChefeDoCeu | ChefeDaCosta | ChefeDaMata | ChefeDaSerra | ChefeDoDeserto | ChefeDaTempestade | ChefeDoVulcao | null;
  /** chefe de elite: fecha um caminho, com menos vida que o chefão da ilha */
  elite?: boolean;
  /** o que passa lá embaixo; sem isto, é o céu com as ilhas */
  mundo?: Mundo;
  /** quanto os inimigos já chegam mais resistentes */
  forca: number;
};

export const FASES: Fase[] = [
  {
    id: '1-1', ilha: 0, nome: 'Primeira entrega', chamada: 'O Balão Bartolomeu não quer deixar o carteiro sair.', retrato: 'balao-bravo',
    chefe: 'balao', elite: true, forca: 0,
    ondas: [
      { intervalo: 2.1, fila: [n, n, n, n, n, n, n, n] },
      { intervalo: 1.9, fila: [n, n, c, n, n, c, n, n, c, n] },
    ],
  },
  {
    id: '1-2', mundo: 'floresta', ilha: 0, nome: 'Ninho dos corvos', chamada: 'A Rainha Corvo está levando as cartas no bico.', retrato: 'rainha',
    chefe: 'rainha', elite: true, forca: 1,
    ondas: [
      { intervalo: 1.8, fila: [c, c, c, c, c, c, c, c, c, c] },
      { intervalo: 1.9, fila: [c, c, n, c, c, n, c, c, n, c, c, n] },
    ],
  },
  {
    id: '1-3', mundo: 'mar', ilha: 0, nome: 'Dia de chuva', chamada: 'O Capitão Jorro fechou o caminho pelo mar.', retrato: 'baleia-brava',
    chefe: 'baleia', elite: true, forca: 1,
    ondas: [
      { intervalo: 2.1, fila: [g, n, c, g, n, c, g, n, c] },
      { intervalo: 2, fila: [g, c, g, n, c, g, c, g, n, c, g, c] },
      { intervalo: 1.9, fila: [g, g, n, c, c, g, n, g, c, c] },
    ],
  },
  {
    id: '1-4', mundo: 'montanhas', ilha: 0, nome: 'O concerto do Maestro', chamada: 'O Maestro Trovoada está com o primeiro maço.', retrato: 'maestro-bravo',
    chefe: 'maestro', forca: 1,
    ondas: [
      { intervalo: 2, fila: [n, c, n, c, g, n, c, n, c, g] },
      { intervalo: 1.9, fila: [c, g, c, n, g, c, n, c, g, c] },
      { intervalo: 1.9, fila: [g, n, c, g, n, c, g, n, c, g, n, c] },
      { intervalo: 1.8, fila: [c, g, n, c, g, c, n, g, c, g] },
      { intervalo: 1.8, fila: [g, g, c, n, c, g, g, n, c, c, g, c] },
    ],
  },
  {
    id: '2-1', mundo: 'trigal', ilha: 1, nome: 'Trigal zumbindo', chamada: 'Dona Zumbidela, a elite do trigal, fechou a passagem.', retrato: 'elite-zumbidela',
    chefe: 'zumbidela', elite: true, forca: 2,
    ondas: [
      { intervalo: 1.3, fila: [a, a, a, n, a, a, a, n, a, a] },
      { intervalo: 1.3, fila: [a, a, c, a, a, a, c, a, a, n, a, a] },
      { intervalo: 1.3, fila: [a, c, a, a, n, a, c, a, a, a, n, a] },
    ],
  },
  {
    id: '2-2', mundo: 'penhascos', ilha: 1, nome: 'Cata-ventos soltos', chamada: 'O Capitão Rabiola quer as cartas como tesouro.', retrato: 'elite-rabiola',
    chefe: 'rabiola', elite: true, forca: 2,
    ondas: [
      { intervalo: 2.2, fila: [v, a, a, v, n, a, v, a, a] },
      { intervalo: 2, fila: [v, c, a, a, v, c, v, a, a, v] },
    ],
  },
  {
    id: '2-3', mundo: 'deserto', ilha: 1, nome: 'Colheita em fuga', chamada: 'O Xerife Espinho diz que ninguém passa pelo deserto.', retrato: 'elite-espinho',
    chefe: 'espinho', elite: true, forca: 3,
    ondas: [
      { intervalo: 1.8, fila: [g, a, a, c, v, a, a, g, c] },
      { intervalo: 1.7, fila: [v, a, a, g, c, a, v, a, c, g, a, a] },
      { intervalo: 1.6, fila: [a, a, a, a, v, g, v, c, c] },
    ],
  },
  {
    id: '2-m', mundo: 'aboboral', ilha: 1, nome: 'Aboboral assombrado', chamada: 'O Major Espantalho não deixa nada voar na horta dele.', retrato: 'elite-espantalho',
    chefe: 'espantalho', elite: true, forca: 3,
    ondas: [
      { intervalo: 1.7, fila: [c, c, a, c, v, a, c, c, g] },
      { intervalo: 1.6, fila: [c, g, a, a, c, v, c, a, g, c] },
      { intervalo: 1.5, fila: [v, c, c, a, a, g, c, v, c, c] },
      { intervalo: 1.5, fila: [g, c, a, v, c, c, a, g, v, c, c] },
    ],
  },
  {
    id: '2-4', mundo: 'outono', ilha: 1, nome: 'A moagem do Barão', chamada: 'O Barão Ventoinha está moendo o segundo maço!', retrato: 'barao-bravo',
    chefe: 'barao', forca: 3,
    ondas: [
      { intervalo: 1.8, fila: [a, a, c, a, a, g, a, a, c, n] },
      { intervalo: 1.7, fila: [v, c, a, a, v, g, c, a, a, c] },
      { intervalo: 1.6, fila: [v, a, a, g, a, a, c, v, a, a] },
      { intervalo: 1.6, fila: [a, a, v, c, g, a, a, v, n, a] },
      { intervalo: 1.5, fila: [v, g, a, a, c, v, a, a, g, c, a] },
    ],
  },
  {
    id: '3-1', mundo: 'cidade', ilha: 2, nome: 'Rua dos selos', chamada: 'Seu Ponteiro parou a rua inteira na hora da entrega.', retrato: 'elite-ponteiro',
    chefe: 'ponteiro', elite: true, forca: 3,
    ondas: [
      { intervalo: 1.7, fila: [s, s, n, s, s, c, s, s, n] },
      { intervalo: 1.6, fila: [s, c, s, a, a, s, c, s, a, a, s] },
      { intervalo: 1.6, fila: [s, a, a, s, c, s, s, n, a, a, s] },
    ],
  },
  {
    id: '3-2', mundo: 'neve', ilha: 2, nome: 'Carimbos em fila', chamada: 'O Coronel Nevasca declarou guerra ao carteiro.', retrato: 'elite-nevasca',
    chefe: 'nevasca', elite: true, forca: 3,
    ondas: [
      { intervalo: 2, fila: [k, s, k, n, s, k, s, k] },
      { intervalo: 1.8, fila: [k, a, a, s, k, c, k, s, a, a, k] },
      { intervalo: 1.7, fila: [k, k, s, a, a, k, s, c, k, s] },
    ],
  },
  {
    id: '3-3', mundo: 'vulcao', ilha: 2, nome: 'Expediente lotado', chamada: 'Tio Brasa acordou de mau humor e vai cuspir fogo.', retrato: 'elite-brasa',
    chefe: 'brasa', elite: true, forca: 4,
    ondas: [
      { intervalo: 1.7, fila: [s, a, a, g, s, k, a, a, c] },
      { intervalo: 1.6, fila: [k, v, s, s, a, a, k, g, c, s] },
      { intervalo: 1.5, fila: [v, k, s, a, a, k, g, s, c, v, k] },
      { intervalo: 1.5, fila: [k, s, v, a, a, g, s, k, c, s, a, a] },
    ],
  },
  {
    id: '3-m', mundo: 'porto', ilha: 2, nome: 'Cais dos pacotes', chamada: 'Seu Tinteiro derramou tinta no porto inteiro.', retrato: 'elite-tinteiro',
    chefe: 'tinteiro', elite: true, forca: 4,
    ondas: [
      { intervalo: 1.7, fila: [s, s, g, s, k, a, s, s, g] },
      { intervalo: 1.6, fila: [k, s, a, a, s, g, k, s, a, s] },
      { intervalo: 1.5, fila: [s, k, v, s, a, a, k, g, s, s, k] },
    ],
  },
  {
    id: '3-n', mundo: 'retalhos', ilha: 2, nome: 'Sala das remessas', chamada: 'Dona Tesoura quer picotar as cartas que sobraram.', retrato: 'elite-tesoura',
    chefe: 'tesoura', elite: true, forca: 4,
    ondas: [
      { intervalo: 1.6, fila: [k, s, s, c, c, k, a, a, s] },
      { intervalo: 1.5, fila: [v, s, k, g, s, a, a, k, c, s] },
      { intervalo: 1.4, fila: [k, k, s, a, a, v, g, s, c, k, s] },
      { intervalo: 1.4, fila: [s, k, a, a, v, k, g, s, s, c, k] },
    ],
  },
  {
    id: '3-4', mundo: 'telhados', ilha: 2, nome: 'O balcão da Dona Gaveta', chamada: 'Dona Gaveta trancou o último maço e não quer devolver!', retrato: 'gaveta-brava',
    chefe: 'gaveta', forca: 4,
    ondas: [
      { intervalo: 1.7, fila: [s, s, c, s, a, a, s, k, s, c] },
      { intervalo: 1.6, fila: [k, g, s, s, a, a, k, v, s, c] },
      { intervalo: 1.5, fila: [k, s, s, g, a, a, k, v, s, s] },
      { intervalo: 1.5, fila: [k, v, s, a, a, k, g, s, c, k, s] },
      { intervalo: 1.4, fila: [v, k, s, s, a, a, k, g, c, s, k, s] },
    ],
  },
  {
    id: '4-1', mundo: 'festival', ilha: 3, nome: 'Rua das lanternas', chamada: 'Dona Lamparina acendeu a rua e não deixa ninguém passar.', retrato: 'elite-lamparina',
    chefe: 'lamparina', elite: true, forca: 4,
    ondas: [
      { intervalo: 1.7, fila: [l, n, s, l, c, n, l, s, n] },
      { intervalo: 1.6, fila: [l, s, c, l, a, a, l, s, c, l] },
      { intervalo: 1.5, fila: [s, l, k, l, a, a, c, l, s, l, k] },
    ],
  },
  {
    id: '4-2', mundo: 'bambuzal', ilha: 3, nome: 'Bambuzal ligeiro', chamada: 'Mestre Bambu só deixa passar quem for mais rápido.', retrato: 'elite-bambu',
    chefe: 'bambu', elite: true, forca: 4,
    ondas: [
      { intervalo: 1.6, fila: [c, a, a, l, c, a, a, l, c] },
      { intervalo: 1.5, fila: [a, a, v, l, c, a, a, v, l, c] },
      { intervalo: 1.5, fila: [l, c, c, a, a, g, l, c, a, a, l] },
      { intervalo: 1.4, fila: [a, a, l, v, c, c, a, a, l, v, c] },
    ],
  },
  {
    id: '4-3', mundo: 'carpas', ilha: 3, nome: 'Lago das carpas', chamada: 'Dona Carpa engoliu um convite e quer guardar de recordação.', retrato: 'elite-carpa',
    chefe: 'carpa', elite: true, forca: 4,
    ondas: [
      { intervalo: 1.6, fila: [g, l, s, g, l, s, n, g, l] },
      { intervalo: 1.5, fila: [l, g, a, a, s, l, g, s, c, l] },
      { intervalo: 1.4, fila: [g, l, k, s, a, a, g, l, v, s, k] },
    ],
  },
  {
    id: '4-4', mundo: 'arraial', ilha: 3, nome: 'Tambores do arraial', chamada: 'Zé Zabumba bate tão forte que sacode o céu.', retrato: 'elite-zabumba',
    chefe: 'zabumba', elite: true, forca: 5,
    ondas: [
      { intervalo: 1.6, fila: [l, k, l, c, s, l, k, c, l] },
      { intervalo: 1.5, fila: [v, l, a, a, k, l, s, c, v, l] },
      { intervalo: 1.4, fila: [l, k, g, a, a, l, k, s, c, l, k] },
      { intervalo: 1.4, fila: [l, l, k, a, a, v, l, k, s, c, l, l] },
    ],
  },
  {
    id: '4-5', mundo: 'fogueiras', ilha: 3, nome: 'A noite dos rojões', chamada: 'Mestre Rojão está usando as respostas como pavio!', retrato: 'rojao-bravo',
    chefe: 'rojao', forca: 5,
    ondas: [
      { intervalo: 1.6, fila: [l, s, c, l, n, s, l, c, s, l] },
      { intervalo: 1.5, fila: [k, l, a, a, s, l, k, c, l, s] },
      { intervalo: 1.4, fila: [v, l, s, a, a, l, g, c, l, k, s] },
      { intervalo: 1.4, fila: [l, k, s, a, a, l, v, c, l, k, s, l] },
      { intervalo: 1.3, fila: [l, v, k, s, a, a, l, g, c, l, k, s, l] },
    ],
  },
  {
    id: '5-1', mundo: 'sotao', ilha: 4, nome: 'Achados e perdidos', chamada: 'O Guarda Chaveiro trancou tudo o que se perdeu no caminho.', retrato: 'elite-chaveiro',
    chefe: 'chaveiro', elite: true, forca: 5,
    ondas: [
      { intervalo: 1.6, fila: [t, t, s, t, t, k, t, s, t] },
      { intervalo: 1.5, fila: [t, k, s, t, a, a, t, k, s, t] },
      { intervalo: 1.4, fila: [s, t, v, k, t, a, a, t, s, k, t] },
    ],
  },
  {
    id: '5-2', mundo: 'pantano', ilha: 4, nome: 'Pântano das cartas', chamada: 'O Sapo Selador lambe e cola tudo o que passa voando.', retrato: 'elite-sapo',
    chefe: 'sapo', elite: true, forca: 5,
    ondas: [
      { intervalo: 1.5, fila: [g, t, s, g, t, a, a, g, t] },
      { intervalo: 1.5, fila: [t, g, l, s, t, a, a, g, t, l, s] },
      { intervalo: 1.4, fila: [g, t, k, s, a, a, t, g, l, t, k] },
      { intervalo: 1.4, fila: [t, l, g, a, a, t, v, g, s, t, l, k] },
    ],
  },
  {
    id: '5-3', mundo: 'biblioteca', ilha: 4, nome: 'Cemitério de selos', chamada: 'Madame Traça está roendo as cartas que ninguém buscou.', retrato: 'elite-mariposa',
    chefe: 'mariposa', elite: true, forca: 5,
    ondas: [
      { intervalo: 1.5, fila: [t, t, t, s, t, t, t, s, t, t] },
      { intervalo: 1.4, fila: [t, s, a, a, t, t, s, c, t, t, a, a] },
      { intervalo: 1.3, fila: [t, t, k, s, t, t, v, a, a, t, t, s] },
    ],
  },
  {
    id: '5-4', mundo: 'cristais', ilha: 4, nome: 'Geleira dos esquecidos', chamada: 'Dom Cadeado congelou o caminho e engoliu a chave.', retrato: 'elite-cadeado',
    chefe: 'cadeado', elite: true, forca: 5,
    ondas: [
      { intervalo: 1.5, fila: [k, t, s, k, t, l, k, t, s] },
      { intervalo: 1.4, fila: [k, k, t, a, a, s, k, t, l, k, t] },
      { intervalo: 1.4, fila: [v, k, t, s, a, a, k, t, g, k, s, t] },
      { intervalo: 1.3, fila: [k, t, l, a, a, k, t, v, s, k, t, k] },
    ],
  },
  {
    id: '5-5', mundo: 'engrenagens', ilha: 4, nome: 'Engrenagens do desvio', chamada: 'Capitão Engrenagem desvia cada carta para o lugar errado.', retrato: 'elite-engrenagem',
    chefe: 'engrenagem', elite: true, forca: 6,
    ondas: [
      { intervalo: 1.5, fila: [v, t, v, s, k, t, v, a, a] },
      { intervalo: 1.4, fila: [v, k, t, a, a, v, l, t, s, k, v] },
      { intervalo: 1.3, fila: [t, v, g, k, a, a, t, v, s, l, k, t] },
      { intervalo: 1.3, fila: [v, v, t, k, a, a, s, l, t, v, k, t] },
    ],
  },
  {
    id: '5-6', mundo: 'abismo', ilha: 4, nome: 'Torre do remetente', chamada: 'Uma sombra veste o seu uniforme e guarda a torre.', retrato: 'elite-sombra',
    chefe: 'sombra', elite: true, forca: 6,
    ondas: [
      { intervalo: 1.4, fila: [c, t, s, c, t, a, a, c, t, s] },
      { intervalo: 1.3, fila: [t, k, c, s, a, a, t, v, l, c, t, k] },
      { intervalo: 1.3, fila: [s, t, c, k, a, a, t, l, g, c, s, t] },
      { intervalo: 1.2, fila: [t, c, k, v, a, a, t, l, s, k, c, t] },
    ],
  },
  {
    id: '5-7', mundo: 'vortice', ilha: 4, nome: 'O Conde Extravio', chamada: 'Ele guardou todas as cartas que nunca chegaram. Traga-as de volta!', retrato: 'extravio-bravo',
    chefe: 'extravio', forca: 6,
    ondas: [
      { intervalo: 1.4, fila: [t, s, l, t, k, s, t, c, l, t] },
      { intervalo: 1.4, fila: [k, t, a, a, v, s, t, k, l, t, s] },
      { intervalo: 1.3, fila: [l, t, c, k, a, a, s, t, g, v, t, k] },
      { intervalo: 1.3, fila: [t, k, l, s, a, a, t, v, k, c, t, l, s] },
      { intervalo: 1.2, fila: [v, t, k, l, a, a, t, s, g, k, t, c, l, s] },
    ],
  },
];

/**
 * Cada fase do capítulo 2 é "gêmea" da fase na mesma posição do capítulo 1: mesmas ondas e o mesmo
 * tipo de chefe, com os inimigos comuns 2 níveis de força acima.
 */
function gemea(de: string, nova: Pick<Fase, 'id' | 'nome' | 'chamada' | 'retrato' | 'chefe' | 'mundo'>): Fase {
  const f = FASES.find((x) => x.id === de)!;
  return { ...f, ilha: f.ilha + primeiraIlha(2), forca: f.forca + 2, ...nova };
}

FASES.push(
  gemea('1-1', { id: 'c2-1-1', mundo: 'marnuvens', nome: 'Acima das nuvens', chamada: 'Dona Neblina escondeu o caminho para cima.', retrato: 'elite-neblina', chefe: 'neblina' }),
  gemea('1-2', { id: 'c2-1-2', mundo: 'arcoiris', nome: 'Ponte do arco-íris', chamada: 'O Senhor Cachecol quer agasalhar a carta e não devolver.', retrato: 'elite-cachecol', chefe: 'cachecol' }),
  gemea('1-3', { id: 'c2-1-3', mundo: 'granizal', nome: 'Chuva de pedra', chamada: 'Os Irmãos Granizo jogam peteca com o correio.', retrato: 'elite-granizo', chefe: 'granizo' }),
  gemea('1-4', { id: 'c2-1-4', mundo: 'aerodromo', nome: 'Porto dos balões', chamada: 'Sem bilhete ninguém sobe, avisa o Comandante Zepelim.', retrato: 'zepelim', chefe: 'zepelim' }),
);

/** Áreas 2 a 5: chefe, nome da fase e chamada, na ordem do caminho. O desenho do chefe é `elite-<chefe>`. */
const CEU: [ChefeDoCeu, string, string][][] = [
  [
    ['prisma', 'Estrada das cores', 'Dona Prisma separou o caminho em três.'],
    ['bussola', 'Norte perdido', 'O Professor Bússola jura que o caminho é o outro.'],
    ['foca', 'Gelo que canta', 'Dona Foca da Aurora quer brincar antes de deixar passar.'],
    ['piao', 'Guarda do rodopio', 'O Tenente Pião não sai do posto nem parado.'],
    ['baronesa', 'O arco da Baronesa', 'A Baronesa Arco-Íris cobra pedágio de cada cor.'],
  ],
  [
    ['realejo', 'Entrada da feira', 'O Seu Realejo só abre o portão no compasso dele.'],
    ['algodao', 'Barraca de açúcar', 'Dona Algodão-Doce grudou o caminho inteiro.'],
    ['cartolao', 'Tenda dos mistérios', 'O Mágico Cartolão fez a placa do caminho sumir.'],
    ['trapezista', 'Lá no alto da lona', 'A Trapezista Estrela ensaia bem no meio da rota.'],
    ['roda', 'Volta completa', 'Dona Roda-Gigante não para para ninguém descer.'],
    ['domador', 'O grande picadeiro', 'O Domador Cometa quer o carteiro no espetáculo.'],
  ],
  [
    ['coelha', 'Quintais de prata', 'Dona Coelha Lunar não quer poeira na horta.'],
    ['gancho', 'A central telefônica', 'O Seu Gancho diz que a linha está ocupada.'],
    ['telescopio', 'O observatório', 'O Doutor Telescópio viu você chegando de longe.'],
    ['cratera', 'Bairro das crateras', 'Dona Cratera acordou com o barulho do motor.'],
    ['luacheia', 'A prefeitura', 'O Prefeito Lua Cheia decretou céu fechado.'],
  ],
  [
    ['ampulheta', 'A última hora', 'A Senhorita Ampulheta diz que o prazo acabou.'],
    ['apontador', 'Lascas no ar', 'O Seu Apontador afia o que vai riscar o caminho.'],
    ['catadoras', 'Rede de estrelas', 'As Irmãs Cata-Estrela apanham tudo o que voa.'],
    ['poeira', 'Depósito do esquecido', 'O Capitão Poeira cobre o que ninguém procurou.'],
    ['envelope', 'A carta fechada', 'Dom Envelope Negro não deixa ninguém abrir.'],
    ['amanha', 'A entrega de amanhã', 'Alguém de uniforme chegou antes de você.'],
    ['borracha', 'Onde o céu acaba', 'Madame Borracha apaga os endereços. Entregue a carta.'],
  ],
];

CEU.forEach((area, i) => {
  const deCima = FASES.filter((f) => f.ilha === i + 1);
  area.forEach(([chefe, nome, chamada], n) =>
    FASES.push(
      gemea(deCima[n].id, { id: `c2-${i + 2}-${n + 1}`, mundo: `${(['aurora', 'feira', 'lua', 'fim'] as const)[i]}${n + 1}` as Mundo, nome, chamada, retrato: `elite-${chefe}`, chefe }),
    ),
  );
});

/**
 * Cada fase do capítulo 3 copia as ondas de uma fase do capítulo 1, com os inimigos comuns 4 níveis de
 * força acima. Na praia, o guarda-chuva vira água-viva e uma em cada três nuvens vira caranguejo.
 */
function daPraia(de: string, nova: Pick<Fase, 'id' | 'nome' | 'chamada' | 'retrato' | 'chefe' | 'mundo'>): Fase {
  const f = FASES.find((x) => x.id === de)!;
  let nuvens = 0;
  const trocar = (tipo: TipoInimigo) => (tipo === g ? v : tipo === n && ++nuvens % 3 === 0 ? k : tipo);
  return { ...f, ilha: primeiraIlha(3), forca: f.forca + 4, ondas: f.ondas.map((o) => ({ intervalo: o.intervalo, fila: o.fila.map(trocar) })), ...nova };
}

FASES.push(
  daPraia('1-1', { id: 'c3-1-1', mundo: 'praia1', nome: 'Areia quente', chamada: 'Dona Concha juntou as cartas da praia dentro da casca.', retrato: 'elite-concha', chefe: 'concha' }),
  daPraia('1-2', { id: 'c3-1-2', mundo: 'praia2', nome: 'Posto de salva-vidas', chamada: 'O Sargento Siri apitou: ninguém passa sem ordem.', retrato: 'elite-siri', chefe: 'siri' }),
  daPraia('1-3', { id: 'c3-1-3', mundo: 'praia3', nome: 'Recife', chamada: 'O Capitão Baiacu se encheu de razão e de espinhos.', retrato: 'elite-baiacu', chefe: 'baiacu' }),
  daPraia('1-4', { id: 'c3-1-4', mundo: 'praia4', nome: 'Farol da maré', chamada: 'Dona Maré Cheia quer levar o maço para o fundo.', retrato: 'elite-mare', chefe: 'mare' }),
);

/**
 * Fase da mata (área 2 do capítulo 3): o mesmo tamanho e o mesmo ritmo da gêmea do capítulo 1, com os
 * inimigos da floresta. Guarda-chuva vira pinha brava; nuvenzinha e corvo viram marimbondo (um corvo
 * sim, outro não, também vira pinha); o resto fica como está.
 */
function daMata(de: string, nova: Pick<Fase, 'id' | 'nome' | 'chamada' | 'retrato' | 'chefe' | 'mundo'>): Fase {
  const f = FASES.find((x) => x.id === de)!;
  let corvos = 0;
  const trocar = (tipo: TipoInimigo) => (tipo === g ? k : tipo === n ? a : tipo === c ? (++corvos % 2 ? a : k) : tipo);
  return { ...f, ilha: primeiraIlha(3) + 1, forca: f.forca + 4, ondas: f.ondas.map((o) => ({ intervalo: o.intervalo, fila: o.fila.map(trocar) })), ...nova };
}

FASES.push(
  daMata('2-1', { id: 'c3-2-1', mundo: 'mata1', nome: 'Trilha das samambaias', chamada: 'Dona Samambaia abriu as folhas e fechou a trilha.', retrato: 'elite-samambaia', chefe: 'samambaia' }),
  daMata('2-2', { id: 'c3-2-2', mundo: 'mata2', nome: 'Rio das vitórias-régias', chamada: 'O Capitão Tucano cobra pedágio em cartas.', retrato: 'elite-tucano', chefe: 'tucano' }),
  daMata('2-3', { id: 'c3-2-3', mundo: 'mata3', nome: 'Roda de cogumelos', chamada: 'Os Irmãos Cogumelo não sabem entregar, só brincar.', retrato: 'elite-cogumelos', chefe: 'cogumelos' }),
  daMata('2-4', { id: 'c3-2-4', mundo: 'mata4', nome: 'A árvore mais velha', chamada: 'Vovô Jequitibá guardou os recados nas raízes.', retrato: 'elite-jequitiba', chefe: 'jequitiba' }),
);

/**
 * Fase da serra (área 3 do capítulo 3): as ondas da gêmea do capítulo 1 com os inimigos da neve.
 * Nuvenzinha vira floco; abelha vira pinguim e floco, um de cada vez; carimbo corredor e cata-vento
 * viram bola de neve (um carimbo sim, outro não, vira pinguim).
 */
function daSerra(de: string, nova: Pick<Fase, 'id' | 'nome' | 'chamada' | 'retrato' | 'chefe' | 'mundo'>): Fase {
  const f = FASES.find((x) => x.id === de)!;
  let abelhas = 0, carimbos = 0;
  const floco: TipoInimigo = 'selo';
  const trocar = (tipo: TipoInimigo) =>
    tipo === n ? floco : tipo === a ? (++abelhas % 2 ? floco : c) : tipo === k ? (++carimbos % 2 ? g : c) : tipo === 'catavento' ? g : tipo;
  return { ...f, ilha: primeiraIlha(3) + 2, forca: f.forca + 4, ondas: f.ondas.map((o) => ({ intervalo: o.intervalo, fila: o.fila.map(trocar) })), ...nova };
}

FASES.push(
  daSerra('3-1', { id: 'c3-3-1', mundo: 'serra1', nome: 'Vila do chocolate', chamada: 'Dona Chaleira ferveu e cobriu os telhados de vapor.', retrato: 'elite-chaleira', chefe: 'chaleira' }),
  daSerra('3-2', { id: 'c3-3-2', mundo: 'serra2', nome: 'Lago de patinar', chamada: 'Seu Patinho Patinador não quer ninguém riscando o gelo dele.', retrato: 'elite-patinho', chefe: 'patinho' }),
  daSerra('3-3', { id: 'c3-3-3', mundo: 'serra3', nome: 'Bosque branco', chamada: 'O Cabo Boneco de Neve declarou o bosque fechado.', retrato: 'elite-boneco', chefe: 'boneco' }),
  daSerra('3-m', { id: 'c3-3-4', mundo: 'serra4', nome: 'Descida de trenó', chamada: 'Os Gêmeos Trenó apostaram quem leva a sua carta primeiro.', retrato: 'elite-treno', chefe: 'treno' }),
  daSerra('3-4', { id: 'c3-3-5', mundo: 'serra5', nome: 'O topo', chamada: 'Tio Peludão guarda os convites no alto da serra.', retrato: 'elite-peludao', chefe: 'peludao' }),
);

/**
 * Fase do deserto (área 4 do capítulo 3): as ondas da gêmea do capítulo 1 com os inimigos da areia.
 * Nuvenzinha, abelha e selo viram escorpião; corvo e carimbo viram urubu; guarda-chuva e cata-vento
 * viram cacto balão (uma lanterna sim, outra não; a outra vira escorpião).
 */
function doDeserto(de: string, nova: Pick<Fase, 'id' | 'nome' | 'chamada' | 'retrato' | 'chefe' | 'mundo'>): Fase {
  const f = FASES.find((x) => x.id === de)!;
  let lanternas = 0;
  const trocar = (tipo: TipoInimigo) =>
    tipo === n || tipo === s ? a : tipo === k ? c : tipo === g ? v : tipo === l ? (++lanternas % 2 ? v : a) : tipo;
  return { ...f, ilha: primeiraIlha(3) + 3, forca: f.forca + 4, ondas: f.ondas.map((o) => ({ intervalo: o.intervalo, fila: o.fila.map(trocar) })), ...nova };
}

FASES.push(
  doDeserto('4-1', { id: 'c3-4-1', mundo: 'areia1', nome: 'Mar de dunas', chamada: 'Seu Camaleão sumiu na areia com o mapa da caravana.', retrato: 'elite-camaleao', chefe: 'camaleao' }),
  doDeserto('4-2', { id: 'c3-4-2', mundo: 'areia2', nome: 'O oásis', chamada: 'Dona Cacto não divide a água nem a correspondência.', retrato: 'elite-cacto', chefe: 'cacto' }),
  doDeserto('4-3', { id: 'c3-4-3', mundo: 'areia3', nome: 'Ruínas na areia', chamada: 'As Irmãs Miragem juram que os convites nunca passaram por aqui.', retrato: 'elite-miragem', chefe: 'miragem' }),
  doDeserto('4-5', { id: 'c3-4-4', mundo: 'areia4', nome: 'O grande cânion', chamada: 'Dona Duna enterrou o caminho e ficou sentada em cima.', retrato: 'elite-duna', chefe: 'duna' }),
);
/**
 * Fase da tempestade (área 5 do capítulo 3): as ondas da gêmea do capítulo 1 com os inimigos da chuva.
 * As gêmeas vêm de áreas diferentes (2-4, 3-5, 4-4, 5-1 e 5-2), então a conta usa o nome de cada uma.
 */
function daTempestade(de: string, nova: Pick<Fase, 'id' | 'nome' | 'chamada' | 'retrato' | 'chefe' | 'mundo'>): Fase {
  const f = FASES.find((x) => x.id === de)!;
  let lanternas = 0;
  const trocar = (tipo: TipoInimigo) =>
    tipo === n || tipo === s ? n : tipo === a || tipo === c || tipo === t ? t : tipo === l ? (++lanternas % 2 ? g : n) : g;
  const ondas = f.ondas.map((o) => ({ intervalo: o.intervalo, fila: o.fila.map(trocar) }));
  // a fase do chefão fecha a área: tem sempre cinco ondas, e o chefe não é de elite
  const chefao = nova.chefe === 'catatempo';
  if (chefao) ondas.push({ intervalo: ondas[ondas.length - 1].intervalo - 0.1, fila: [...ondas[ondas.length - 1].fila] });
  return { ...f, elite: !chefao, ilha: primeiraIlha(3) + 4, forca: f.forca + 4, ondas, ...nova };
}

FASES.push(
  daTempestade('2-m', { id: 'c3-5-1', mundo: 'chuva1', nome: 'Primeira garoa', chamada: 'Seu Guarda-Chuva virou do avesso e levou a correspondência junto.', retrato: 'elite-avesso', chefe: 'avesso' }),
  daTempestade('3-n', { id: 'c3-5-2', mundo: 'chuva2', nome: 'Varal ao vento', chamada: 'Dona Ventania pendurou as cartas no varal e soprou tudo.', retrato: 'elite-ventania', chefe: 'ventania' }),
  daTempestade('4-4', { id: 'c3-5-3', mundo: 'chuva3', nome: 'Chuva grossa', chamada: 'As Irmãs Gota não deixam um envelope seco.', retrato: 'elite-gotas', chefe: 'gotas' }),
  daTempestade('5-1', { id: 'c3-5-4', mundo: 'chuva4', nome: 'Coral dos trovões', chamada: 'O Coral ensaia tão alto que ninguém ouve a campainha.', retrato: 'elite-coral', chefe: 'coral' }),
  daTempestade('5-2', { id: 'c3-5-5', mundo: 'chuva5', nome: 'O olho', chamada: 'Mestre Cata-Tempo gira no meio de todas as estações.', retrato: 'elite-catatempo', chefe: 'catatempo' }),
);

/**
 * Fase do vulcão (área 6 do capítulo 3): as ondas da gêmea do capítulo 1 com os inimigos do fogo.
 * Corvo, abelha, selo e traça viram Brasinha; carimbo e guarda-chuva viram Pedra quente;
 * cata-vento e nuvenzinha viram Vulcãozinho; a lanterna sim, outra não (a outra vira Brasinha).
 */
function doVulcao(de: string, nova: Pick<Fase, 'id' | 'nome' | 'chamada' | 'retrato' | 'chefe' | 'mundo'>): Fase {
  const f = FASES.find((x) => x.id === de)!;
  let lanternas = 0;
  const trocar = (tipo: TipoInimigo) =>
    tipo === k || tipo === g ? k : tipo === v || tipo === n ? l : tipo === l ? (++lanternas % 2 ? l : a) : a;
  const ondas = f.ondas.map((o) => ({ intervalo: o.intervalo, fila: o.fila.map(trocar) }));
  // o super chefão fecha o capítulo: não é de elite
  return { ...f, elite: nova.chefe !== 'caldeira', ilha: primeiraIlha(3) + 5, forca: f.forca + 4, ondas, ...nova };
}

FASES.push(
  doVulcao('5-3', { id: 'c3-6-1', mundo: 'vulcao1', nome: 'Terra rachada', chamada: 'Seu Carvão anda soltando brasa em cima dos convites.', retrato: 'elite-carvao', chefe: 'carvao' }),
  doVulcao('5-4', { id: 'c3-6-2', mundo: 'vulcao2', nome: 'Campo de pimentas', chamada: 'Dona Pimenta espirrou e o campo inteiro pegou ardência.', retrato: 'elite-pimenta', chefe: 'pimenta' }),
  doVulcao('5-5', { id: 'c3-6-3', mundo: 'vulcao3', nome: 'Rio de fogo', chamada: 'Os Irmãos Pedra-Pomes jogam peteca bem no meio do caminho.', retrato: 'elite-pomes', chefe: 'pomes' }),
  doVulcao('5-6', { id: 'c3-6-4', mundo: 'vulcao4', nome: 'A velha fornalha', chamada: 'Capitão Fumaça ligou todos os canos para ninguém passar.', retrato: 'elite-fumaca', chefe: 'fumaca' }),
  doVulcao('5-7', { id: 'c3-6-5', mundo: 'vulcao5', nome: 'A boca do vulcão', chamada: 'Dona Caldeira ferveu as estações todas. O último convite é dela.', retrato: 'elite-caldeira', chefe: 'caldeira' }),
);

/** A última fase da ilha, onde está o maço: vencê-la abre a ilha seguinte. */
export const fimDe = (ilha: number) => FASES.filter((f) => f.ilha === ilha).pop()?.id ?? '';

/**
 * Número mostrado na tela: a posição no caminho da ilha.
 * O `id` é a chave do progresso salvo e não muda quando entra um caminho novo.
 */
export const rotulo = (id: string) => {
  const fase = FASES.find((f) => f.id === id)!;
  return `${areaDe(fase.ilha) + 1}-${FASES.filter((f) => f.ilha === fase.ilha).indexOf(fase) + 1}`;
};

/** Para as dicas de desbloqueio, onde o número sozinho confundiria os dois capítulos. */
export const ondeVencer = (id: string) => {
  const capitulo = capituloDe(FASES.find((f) => f.id === id)!.ilha);
  return `${rotulo(id)}${capitulo > 1 ? ` do capítulo ${capitulo}` : ''}`;
};

export const temFases = (ilha: number) => FASES.some((f) => f.ilha === ilha);

/** Última fase da ilha: é onde fica o maço de cartas. */
export const fimDaIlha = (indice: number) => FASES[indice + 1]?.ilha !== FASES[indice].ilha;
