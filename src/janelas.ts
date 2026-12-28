/** Janelas por cima da tela: volumes do som e a pergunta da mão que move o avião. */
import type * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO } from './config';
import { botao, escrever } from './ui';
import { som } from './som';
import { calmo } from './tela';
import { opcoes, salvarOpcoes } from './opcoes';
import type { Conquista } from './equipe';

// acima dos menus, da pausa e das histórias
const CAMADA = 40;

function quadro(cena: Phaser.Scene, altura: number, titulo: string, alto: number) {
  const meio = altura / 2;
  const pecas: { destroy(): void }[] = [
    // o véu segura os toques para não acionarem o que está atrás
    cena.add.rectangle(LARGURA / 2, meio, LARGURA, altura, 0x140d18, 0.8).setDepth(CAMADA).setInteractive(),
    cena.add.rectangle(LARGURA / 2, meio, 340, alto, 0xfff6e0).setStrokeStyle(6, 0x2b1d17).setDepth(CAMADA).setInteractive(),
    escrever(cena, LARGURA / 2, meio - alto / 2 + 40, titulo, 24, 'Rye', '#B8432F').setDepth(CAMADA + 1),
  ];
  const tocavel = (x: number, y: number, rotulo: string, aoTocar: () => void, largura: number, principal = false) => {
    const b = botao(cena, x, y, rotulo, aoTocar, principal, largura, CAMADA + 1);
    pecas.push({ destroy: b.destruir });
    return b;
  };
  const texto = (y: number, t: string, tamanho: number, fonte?: string) => {
    const e = escrever(cena, LARGURA / 2, y, t, tamanho, fonte).setDepth(CAMADA + 1);
    pecas.push(e);
    return e;
  };
  const fechar = () => {
    for (const p of pecas.splice(0)) p.destroy();
  };
  const por = <T extends { destroy(): void }>(peca: T) => {
    pecas.push(peca);
    return peca;
  };
  return { meio, tocavel, texto, por, fechar };
}

const POR_PAGINA = 5;

/** Aviso grande do que a fase acabou de liberar; só sai com um toque no botão. */
export function avisarLiberados(cena: Phaser.Scene, altura: number, itens: Conquista[], depois: () => void, pagina = 0) {
  const paginas = Math.ceil(itens.length / POR_PAGINA);
  if (pagina >= paginas) return depois();
  const lista = itens.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);
  const alto = 214 + lista.length * 74;
  const { meio, tocavel, texto, por, fechar } = quadro(cena, altura, 'Liberado!', alto);
  const topo = meio - alto / 2;
  texto(topo + 74, paginas > 1 ? `Novidades ${pagina + 1} de ${paginas}` : 'Você ganhou:', 14);
  lista.forEach((c, i) => {
    const y = topo + 130 + i * 74;
    por(cena.add.rectangle(LARGURA / 2, y, 304, 66, 0xffd85c).setStrokeStyle(3, 0x2b1d17).setDepth(CAMADA));
    const desenho = c.textura
      ? por(cena.add.image(84, y, c.textura).setScale((c.escala ?? 0.9) / RESOLUCAO).setDepth(CAMADA + 1))
      : por(cena.add.star(84, y, 5, 11, 24, 0xb8432f).setStrokeStyle(3, 0x2b1d17).setDepth(CAMADA + 1));
    por(escrever(cena, 224, y - 13, c.tipo, 13).setDepth(CAMADA + 1));
    por(escrever(cena, 224, y + 11, c.nome, 18, 'Rye', '#B8432F').setDepth(CAMADA + 1));
    // o desenho "pula" para chamar o olho
    if (!calmo()) cena.tweens.add({ targets: desenho, scale: desenho.scale * 1.25, duration: 220, delay: i * 120, yoyo: true });
  });
  som.carta();
  tocavel(LARGURA / 2, meio + alto / 2 - 52, 'Continuar', () => {
    fechar();
    avisarLiberados(cena, altura, itens, depois, pagina + 1);
  }, 240, true);
}

/** Som geral, música e efeitos separados. Devolve como fechar. */
export function abrirSom(cena: Phaser.Scene, altura: number) {
  som.ligar(); // foi um toque: já dá para ouvir o volume escolhido
  const { meio, tocavel, texto, fechar } = quadro(cena, altura, 'Som', 430);
  const geral = () => (opcoes.som ? 'Som: sim' : 'Som: não');
  const b = tocavel(LARGURA / 2, meio - 108, geral(), () => {
    som.alternar();
    b.texto.setText(geral());
  }, 220);
  const linha = (y: number, nome: string, qual: 'volumeMusica' | 'volumeSons') => {
    const valor = () => `${nome}\n${opcoes[qual] ? `${opcoes[qual] * 100}%` : 'desligado'}`;
    const mostrado = texto(y, valor(), 17, 'Rye');
    const mudar = (passo: number) => () => {
      som.volume(qual, passo);
      mostrado.setText(valor());
      if (qual === 'volumeSons') som.carta(); // amostra no volume novo
    };
    tocavel(82, y, '-', mudar(-0.25), 60);
    tocavel(318, y, '+', mudar(0.25), 60);
  };
  linha(meio - 24, 'Música', 'volumeMusica');
  linha(meio + 60, 'Efeitos', 'volumeSons');
  tocavel(LARGURA / 2, meio + 162, 'Fechar', fechar, 200);
  return fechar;
}

/** Pergunta uma vez qual polegar move o avião; o botão do especial vai para o outro lado. */
export function perguntarMao(cena: Phaser.Scene, altura: number, depois: () => void) {
  const { meio, tocavel, texto, fechar } = quadro(cena, altura, 'Qual é a sua mão?', 430);
  texto(meio - 108, 'Um polegar move o avião.\nO outro solta o especial.', 15);
  const escolher = (mao: 'destro' | 'canhoto', y: number, rotulo: string, onde: string) => {
    tocavel(LARGURA / 2, y, rotulo, () => {
      opcoes.mao = mao;
      salvarOpcoes();
      fechar();
      depois();
    }, 260, true);
    texto(y + 46, onde, 13);
  };
  escolher('destro', meio - 40, 'Sou destro', 'especial no canto esquerdo');
  escolher('canhoto', meio + 74, 'Sou canhoto', 'especial no canto direito');
  texto(meio + 178, 'Dá para trocar em Ajustes.', 13);
}
