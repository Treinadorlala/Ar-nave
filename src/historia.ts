/** Quadrinhos curtos da campanha "Cartas roubadas". */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CORES } from './config';
import { escrever, botao } from './ui';
import { aviaoGrande } from './arte';
import { AVIOES } from './jogador';
import { meuAviao, minhaEquipe } from './equipe';
import { texturaDaRoupa } from './roupas';

type Figura = [textura: string, x: number, y: number, escala: number, giro?: number];
export type Pagina = { titulo: string; texto: string; figuras: Figura[] };

export const ABERTURA: Pagina[] = [
  {
    titulo: 'O carteiro das ilhas',
    texto: 'Todo santo dia, Pipoca leva as cartas de ilha em ilha, faça sol ou faça vento.',
    figuras: [['ilha0', -70, 40, 0.8], ['ilha1', 90, -40, 0.55], ['pipoca', 40, 30, 1.1, -0.2], ['carta', -30, -50, 1, 0.3]],
  },
  {
    titulo: 'Cartas roubadas!',
    texto: 'O Maestro Trovoada, ranzinza porque ninguém nunca escreve para ele, soprou uma tempestade e levou tudo!',
    figuras: [['maestro-bravo', 0, -10, 0.85], ['carta', -110, -60, 1.1, -0.5], ['carta', 115, -40, 1, 0.6], ['carta', -95, 60, 0.9, 0.4], ['carta', 100, 70, 1.2, -0.3]],
  },
  {
    titulo: 'A missão',
    texto: 'Cada ilha tem um chefão guardando um maço das cartas. Recupere todos e entregue o correio!',
    figuras: [['pipoca-grande', 0, 6, 0.75], ['carta', -115, -55, 1.3, -0.3], ['carta', 115, -55, 1.3, 0.3]],
  },
];

export const PRIMEIRO_MACO: Pagina[] = [
  {
    titulo: 'Primeiro maço!',
    texto: 'Pipoca recuperou as cartas da Ilha do Correio. Mas o Maestro fugiu com o resto para as próximas ilhas...',
    figuras: [['pipoca-grande', -20, 10, 0.7], ['carta', 100, -40, 1.6, 0.2], ['carta', 115, -10, 1.6, -0.2], ['carta', 95, 20, 1.6, 0.1]],
  },
];

export const SEGUNDO_MACO: Pagina[] = [
  {
    titulo: 'Segundo maço!',
    texto: 'O Barão Ventoinha parou de girar e devolveu as cartas. Falta só a Ilha da Caixa Postal...',
    figuras: [['pipoca-grande', -20, 10, 0.7], ['carta', 100, -40, 1.6, 0.2], ['carta', 115, -10, 1.6, -0.2], ['carta', 95, 20, 1.6, 0.1]],
  },
];

export const TERCEIRO_MACO: Pagina[] = [
  {
    titulo: 'Terceiro maço!',
    texto: 'Junto das cartas havia um envelope em branco: o Maestro nunca teve para quem escrever.',
    figuras: [['gaveta', -50, 6, 0.7], ['carta', 90, -40, 1.5, 0.2], ['carta', 105, 10, 1.5, -0.2]],
  },
  {
    titulo: 'A primeira carta',
    texto: 'Pipoca escreveu para ele. O Maestro respondeu convidando todo mundo para a festa... e os convites sumiram!',
    figuras: [['maestro-0', 60, -14, 0.6], ['pipoca-grande', -80, 30, 0.5], ['carta', -10, 30, 1.4, -0.3]],
  },
];

export const QUARTO_MACO: Pagina[] = [
  {
    titulo: 'A festa salva!',
    texto: 'Mestre Rojão devolveu os convites que sobraram. Os outros ele não queimou: alguém os levou embora.',
    figuras: [['rojao', -40, 0, 0.6], ['carta', 80, -40, 1.5, 0.3], ['carta', 100, 30, 1.3, -0.4]],
  },
  {
    titulo: 'O Extravio',
    texto: 'Toda carta que nunca chegou vai parar na mesma ilha. Quem manda lá é o Conde Extravio.',
    figuras: [['extravio', 0, 4, 0.66]],
  },
];

export const ULTIMA_ENTREGA: Pagina[] = [
  {
    titulo: 'Tudo encontrado',
    texto: 'O Conde guardava as cartas porque nenhuma delas era para ele. Agora ele trabalha no correio.',
    figuras: [['extravio', -30, 4, 0.6], ['carta', 90, -40, 1.5, 0.2], ['carta', 100, 30, 1.4, -0.2]],
  },
  {
    titulo: 'Correio entregue',
    texto: 'Pipoca entregou a última carta perdida. Na festa das ilhas, o Maestro regeu fogos em vez de raios.',
    figuras: [['maestro-0', 66, -14, 0.55], ['pipoca-grande', -80, 30, 0.5], ['carta', -10, 30, 1.4, -0.3]],
  },
];

/** Abre o capítulo 2. */
export const CARTA_SEM_ENDERECO: Pagina[] = [
  {
    titulo: 'Uma carta sem endereço',
    texto: 'No último maço, um envelope diz só: "para quem mora depois das nuvens". Hora de subir!',
    figuras: [['pipoca-grande', -40, 30, 0.6], ['carta', 80, -45, 1.8, 0.25]],
  },
];

/** Abre o capítulo 3. */
export const CARTAS_AO_VENTO: Pagina[] = [
  {
    titulo: 'Cartas ao vento',
    texto: 'Depois da festa, um vento forte levou as respostas embora. A primeira foi vista na beira do mar. Lá vai o Pipoca!',
    figuras: [['pipoca-grande', -50, 30, 0.6], ['carta', 60, -40, 1.6, 0.3], ['carta', 115, 20, 1.1, -0.5]],
  },
];

/** Fecha o capítulo 2, depois do último chefe. */
export const FIM_DO_CEU: Pagina[] = [
  {
    titulo: 'Endereço apagado',
    texto: 'Madame Borracha apagava os endereços porque o dela foi o primeiro a ser esquecido.',
    figuras: [['elite-borracha', 0, 0, 0.62], ['carta', -120, -55, 1.1, -0.4], ['carta', 120, 50, 1, 0.5]],
  },
  {
    titulo: 'Em mãos',
    texto: 'Pipoca entregou a carta sem endereço na mão dela. Era um convite para voltar, escrito por todos os chefes das ilhas.',
    figuras: [['elite-borracha', 70, -6, 0.45], ['pipoca-grande', -80, 30, 0.5], ['carta', -8, 16, 1.6, -0.2]],
  },
  {
    titulo: 'Correio de todo o céu',
    texto: 'Ela ganhou uma caixa postal, vizinhos e carta toda semana. E nunca mais apagou nada. Fim... por enquanto!',
    figuras: [['maestro-0', -100, 6, 0.36], ['extravio', 0, -30, 0.36], ['rojao', 100, 8, 0.36], ['pipoca', 0, 62, 0.8, -0.1]],
  },
];

/** Fecha o capítulo 3, depois do último chefe. */
export const FESTA_DAS_ESTACOES: Pagina[] = [
  {
    titulo: 'Vapor no ar',
    texto: 'O vento que levou as respostas era o vapor de Dona Caldeira. Ela fervia de raiva: nunca tinha sido convidada para nada.',
    figuras: [['elite-caldeira', 0, 4, 0.66], ['carta', -120, -55, 1.1, -0.4], ['carta', 122, -30, 0.9, 0.5]],
  },
  {
    titulo: 'O primeiro convite',
    texto: 'Todos tinham medo do calor dela. Pipoca chegou bem perto e entregou, em mãos, o primeiro convite da vida dela.',
    figuras: [['elite-caldeira', 70, 2, 0.52], ['pipoca-grande', -82, 30, 0.5], ['carta', -16, 22, 1.6, -0.2]],
  },
  {
    titulo: 'Festa das Estações',
    texto: 'A festa foi em volta da fogueira dela, com praia, mata, neve e deserto na mesma roda. E o tempo voltou ao lugar. Fim!',
    figuras: [['elite-caldeira', 0, -20, 0.44], ['pipoca', -104, 46, 0.8, -0.1], ['elite-carvao', 104, 50, 0.3], ['carta', -82, -62, 1, -0.4], ['carta', 86, -64, 1, 0.4]],
  },
];

export function mostrarHistoria(cena: Phaser.Scene, altura: number, paginas: Pagina[], aoFim: () => void) {
  const meio = altura / 2;
  let indice = 0;
  // a história segue com o avião escolhido (os textos são escritos com a Pipoca)
  const aviao = meuAviao();
  const roupa = minhaEquipe().roupas[aviao];
  const meu = (t: string) => (aviao ? t.replace('O carteiro', AVIOES[aviao].ela ? 'A carteira' : 'O carteiro').replace(/Pipoca(?!-)/g, AVIOES[aviao].nome) : t);
  const figura = (t: string) => (t === 'pipoca' ? texturaDaRoupa(aviao, roupa) : t === 'pipoca-grande' ? aviaoGrande(cena, aviao, roupa) : t);
  let pecas: { destroy(): void }[] = [];

  const limpar = () => {
    for (const p of pecas) p.destroy();
    pecas = [];
  };
  const terminar = () => {
    limpar();
    aoFim();
  };
  const desenhar = () => {
    limpar();
    const pagina = paginas[indice];
    const ultima = indice === paginas.length - 1;
    const fundo = cena.add.rectangle(LARGURA / 2, meio, LARGURA, altura, 0x140d18, 0.88).setDepth(30).setInteractive();
    const quadro = cena.add.rectangle(LARGURA / 2, meio - 20, 344, 470, 0xfff6e0).setStrokeStyle(6, 0x2b1d17).setDepth(31);
    const cena2 = cena.add.rectangle(LARGURA / 2, meio - 98, 316, 216, 0x77a8ae).setStrokeStyle(3, 0x2b1d17).setDepth(31);
    const figuras = pagina.figuras.map(([textura, x, y, escala, giro = 0]) =>
      cena.add.image(LARGURA / 2 + x, meio - 98 + y, figura(textura)).setScale(escala / RESOLUCAO).setRotation(giro).setDepth(32),
    );
    const titulo = escrever(cena, LARGURA / 2, meio + 42, meu(pagina.titulo), 23, 'Rye', '#B8432F').setDepth(33);
    // quatro linhas cabem entre o título e o botão
    const texto = escrever(cena, LARGURA / 2, meio + 104, meu(pagina.texto), 16, 'Quicksand', CORES.tinta).setWordWrapWidth(300).setDepth(33);
    const seguir = botao(cena, LARGURA / 2, meio + 180, ultima ? 'Vamos lá!' : 'Continuar', () => {
      if (ultima) return terminar();
      indice++;
      desenhar();
    }, true, 220, 33);
    pecas = [fundo, quadro, cena2, ...figuras, titulo, texto, { destroy: seguir.destruir }];
    if (!ultima) {
      const pular = escrever(cena, LARGURA / 2, meio + 246, 'Pular história', 15, 'Quicksand', CORES.creme)
        .setDepth(33)
        .setPadding(20, 10)
        .setInteractive({ useHandCursor: true });
      pular.on('pointerup', terminar);
      pecas.push(pular);
    }
  };
  desenhar();
}
