/** Os botões de especial, piloto e equipamento, usados no hangar e na sala. */
import { ondeVencer } from './fases';
import type * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO } from './config';
import { botao, escrever } from './ui';
import { AVIOES } from './jogador';
import { som } from './som';
import {
  PILOTOS, ITENS, ESPECIAIS, PODERES, MAXIMO_DE_PODERES, especialDe, minhaEquipe, meuAviao, guardarEquipe, guardarPiloto, guardarItem, guardarEspecial, guardarRoupa, guardarPoderes,
  pilotoLiberado, itemLiberado, especialLiberado, roupaLiberada, poderLiberado, aviaoLiberado, comoLiberarAviao, proximo,
} from './equipe';
import { ROUPAS, texturaDaRoupa } from './roupas';

type Linha = { nome: string; texto: string; icone?: string; escala?: number; marcado?: boolean; travado?: boolean; sinal?: string; aoTocar?: () => void };

/** Lista com mais de uma página: as setas no pé vão e voltam. */
type Paginas = { atual: number; total: number; ir: (pagina: number) => void };

/** Um botão redondo com um sinal dentro. */
function redondo(cena: Phaser.Scene, x: number, y: number, raio: number, sinal: string, aoTocar: () => void) {
  const circulo = cena.add.circle(x, y, raio, 0x2f7f79).setStrokeStyle(3, 0x2b1d17).setDepth(23).setInteractive({ useHandCursor: true });
  circulo.on('pointerup', () => {
    som.clique();
    aoTocar();
  });
  return [circulo, escrever(cena, x, y - 1, sinal, raio + 6, 'Rye', '#FFF6E0').setDepth(24)];
}

/** Uma lista por cima da tela. O X, tocar fora ou tocar numa linha liberada fecha. */
function abrirLista(cena: Phaser.Scene, titulo: string, linhas: Linha[], nota = '', aoFechar?: () => void, paginas?: Paginas) {
  const altura = cena.scale.height / RESOLUCAO;
  const meio = LARGURA / 2;
  const cabeca = nota ? 84 : 60;
  // as setas ocupam uma linha a mais
  const fileiras = linhas.length + (paginas ? 1 : 0);
  const passo = Math.min(62, (altura - cabeca - 40) / fileiras);
  const alto = (altura - passo * fileiras - cabeca) / 2;
  const pecas: Phaser.GameObjects.GameObject[] = [];
  const fechar = () => pecas.forEach((p) => p.destroy());
  const sair = () => {
    fechar();
    aoFechar?.();
  };
  // o véu segura os toques para não acionarem o que está atrás
  const veu = cena.add.rectangle(meio, altura / 2, LARGURA, altura, 0x2b1d17, 0.65).setDepth(20).setInteractive();
  veu.on('pointerup', sair);
  pecas.push(
    veu,
    cena.add.rectangle(meio, altura / 2, 356, passo * fileiras + cabeca + 6, 0xfff6e0).setStrokeStyle(6, 0x2b1d17).setDepth(20).setInteractive(),
    escrever(cena, meio, alto + 22, titulo, 19, 'Rye').setDepth(21),
    ...redondo(cena, meio + 168, alto + 4, 17, '×', sair),
  );
  if (nota) pecas.push(escrever(cena, meio, alto + 52, nota, 11).setDepth(21));
  if (paginas) {
    const y = alto + cabeca - 10 + passo * (linhas.length + 0.5);
    const ir = (passos: number) => () => {
      fechar();
      paginas.ir((paginas.atual + passos + paginas.total) % paginas.total);
    };
    pecas.push(
      ...redondo(cena, meio - 116, y, 20, '‹', ir(-1)),
      escrever(cena, meio, y, `Página ${paginas.atual + 1} de ${paginas.total}`, 13, 'Rye').setDepth(22),
      ...redondo(cena, meio + 116, y, 20, '›', ir(1)),
    );
  }
  linhas.forEach((linha, i) => {
    const y = alto + cabeca - 10 + passo * (i + 0.5);
    const cor = linha.marcado ? 0xffd85c : linha.travado ? 0xcfc6b4 : 0xe9dcc0;
    const fundo = cena.add.rectangle(meio, y, 332, passo - 6, cor).setStrokeStyle(linha.marcado ? 4 : 2, 0x2b1d17).setDepth(21);
    pecas.push(fundo);
    if (linha.icone) {
      const icone = cena.add.image(meio - 140, y, linha.icone).setScale((linha.escala ?? 0.9) / RESOLUCAO).setDepth(22);
      if (linha.travado) icone.setTint(0x6b6f80);
      pecas.push(icone);
    } else
      pecas.push(
        cena.add.circle(meio - 140, y, 16, linha.travado ? 0x8a8478 : 0x2f7f79).setStrokeStyle(2, 0x2b1d17).setDepth(22),
        escrever(cena, meio - 140, y, linha.sinal ?? '✔', 15, 'Rye', '#FFF6E0').setDepth(23),
      );
    pecas.push(
      // em lista comprida as linhas ficam baixas: o nome e o texto se aproximam
      escrever(cena, meio + 24, y - Math.min(12, passo * 0.2), linha.nome, 14, 'Rye').setDepth(22),
      escrever(cena, meio + 24, y + Math.min(9, passo * 0.17), linha.texto, 11).setWordWrapWidth(270).setDepth(22),
    );
    const acao = linha.aoTocar;
    if (acao)
      fundo.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        som.clique();
        fechar();
        acao();
      });
  });
}

const POR_PAGINA = 5;

const ESPECIAIS_POR_PAGINA = 7;

function escolherEspecial(cena: Phaser.Scene, aviao: number, aoMudar: () => void, pagina?: number) {
  const atual = minhaEquipe().especiais[aviao];
  const paginas = Math.ceil(ESPECIAIS.length / ESPECIAIS_POR_PAGINA);
  // abre na página do que está em uso
  const p = pagina ?? Math.floor(ESPECIAIS.findIndex((x) => x.id === atual) / ESPECIAIS_POR_PAGINA);
  const linhas: Linha[] = ESPECIAIS.slice(p * ESPECIAIS_POR_PAGINA, (p + 1) * ESPECIAIS_POR_PAGINA).map((x) => {
      const livre = especialLiberado(x.id);
      return {
        nome: x.nome,
        texto: livre ? x.texto : `Vença a ${ondeVencer(x.fase)} para liberar.`,
        icone: `especial-${x.id}`,
        marcado: x.id === atual,
        travado: !livre,
        aoTocar: livre
          ? () => {
              guardarEspecial(aviao, x.id);
              aoMudar();
            }
          : undefined,
      };
  });
  abrirLista(cena, `Especial de ${AVIOES[aviao].nome}`, linhas, '', undefined, { atual: p, total: paginas, ir: (n) => escolherEspecial(cena, aviao, aoMudar, n) });
}

export function mostrarRoupas(cena: Phaser.Scene, aviao: number, aoMudar: () => void) {
  const atual = minhaEquipe().roupas[aviao];
  abrirLista(
    cena,
    `Roupinhas de ${AVIOES[aviao].nome}`,
    ROUPAS[aviao].map((roupa, n) => {
      const livre = roupaLiberada(aviao, n);
      return {
        nome: roupa.nome,
        texto: !livre ? `Vença a ${ondeVencer(roupa.fase)} para liberar.` : n === atual ? 'Vestindo agora.' : 'Toque para vestir.',
        icone: texturaDaRoupa(aviao, n),
        escala: 0.42,
        marcado: n === atual,
        travado: !livre,
        aoTocar: livre
          ? () => {
              guardarRoupa(aviao, n);
              aoMudar();
            }
          : undefined,
      };
    }),
  );
}

/** Quem vai voar. A aventura é a mesma para todos. */
export function mostrarAvioes(cena: Phaser.Scene, aoEscolher: () => void) {
  const { roupas } = minhaEquipe();
  const atual = meuAviao();
  abrirLista(
    cena,
    'Quem vai voar?',
    AVIOES.map((a, i) => {
      const livre = aviaoLiberado(i);
      return {
        nome: a.nome,
        texto: livre ? a.arma : `${comoLiberarAviao(i)} para liberar.`,
        icone: texturaDaRoupa(i, roupas[i]),
        escala: 0.42,
        marcado: i === atual,
        travado: !livre,
        aoTocar: livre
          ? () => {
              guardarEquipe({ aviao: i });
              aoEscolher();
            }
          : undefined,
      };
    }),
    'A aventura continua de onde parou.',
  );
}

/** Liga e desliga até cinco poderes. A lista é uma só e vale para todos os aviões. */
export function mostrarPoderes(cena: Phaser.Scene, aoFechar: () => void, pagina = 0, aviso = '') {
  const ligados = minhaEquipe().poderes;
  const paginas = Math.ceil(PODERES.length / POR_PAGINA);
  const linhas: Linha[] = PODERES.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA).map((p) => {
    const livre = poderLiberado(p.id);
    const ligado = ligados.includes(p.id);
    return {
      nome: p.nome,
      texto: livre ? p.texto : `Vença a ${ondeVencer(p.fase)} para liberar.`,
      marcado: ligado,
      travado: !livre,
      sinal: ligado ? '✔' : livre ? '+' : '×',
      aoTocar: livre
        ? () => {
            const cheio = !ligado && ligados.length >= MAXIMO_DE_PODERES;
            if (!cheio) guardarPoderes(ligado ? ligados.filter((id) => id !== p.id) : [...ligados, p.id]);
            mostrarPoderes(cena, aoFechar, pagina, cheio ? 'Já são cinco. Desligue um antes.' : '');
          }
        : undefined,
    };
  });
  const nota = aviso || `${ligados.length} de ${MAXIMO_DE_PODERES} ligados. Valem para todos os aviões.`;
  abrirLista(cena, 'Poderes', linhas, nota, aoFechar, { atual: pagina, total: paginas, ir: (n) => mostrarPoderes(cena, aoFechar, n) });
}

export function seletorDeEquipe(cena: Phaser.Scene, aviao: number, y: number, passo: number, aoMudar: () => void) {
  const e = minhaEquipe();
  const piloto = PILOTOS.find((p) => p.id === e.pilotos[aviao])!;
  const item = ITENS.find((i) => i.id === e.itens[aviao])!;
  const especial = especialDe(e.especiais[aviao]);
  const pecas: { destroy(): void }[] = [];
  [
    { nome: especial.nome, texto: especial.texto, icone: `especial-${especial.id}`, trocar: null },
    { nome: piloto.nome, texto: piloto.texto, icone: `piloto-${piloto.id}`, trocar: () => guardarPiloto(aviao, proximo(PILOTOS, piloto.id, pilotoLiberado).id) },
    { nome: item.nome, texto: item.texto, icone: `item-${item.id}`, trocar: () => guardarItem(aviao, proximo(ITENS, item.id, itemLiberado).id) },
  ].forEach((linha, i) => {
    const meio = y + i * passo;
    const b = botao(cena, LARGURA / 2, meio, '', () => {
      if (!linha.trocar) return escolherEspecial(cena, aviao, aoMudar);
      linha.trocar();
      aoMudar();
    }, false, 300);
    pecas.push(
      { destroy: b.destruir },
      cena.add.image(LARGURA / 2 - 122, meio, linha.icone).setScale(0.9 / RESOLUCAO).setDepth(11),
      escrever(cena, LARGURA / 2 + 10, meio - 10, linha.nome, 15, 'Rye').setDepth(11),
      escrever(cena, LARGURA / 2 + 12, meio + 11, linha.texto, 10).setWordWrapWidth(208).setLineSpacing(-3).setDepth(11),
      escrever(cena, LARGURA / 2 + 136, meio, '›', 28, 'Rye', '#B8432F').setDepth(11),
    );
  });
  return pecas;
}
