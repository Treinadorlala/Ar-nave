/** Os botões de especial, piloto e equipamento, usados no hangar e na sala. */
import type * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO } from './config';
import { botao, escrever } from './ui';
import { AVIOES } from './jogador';
import { som } from './som';
import { PILOTOS, ITENS, ESPECIAIS, especialDe, minhaEquipe, guardarEquipe, guardarEspecial, pilotoLiberado, itemLiberado, proximo } from './equipe';

/** A lista dos especiais, por cima da tela, com o que cada um faz. */
function escolherEspecial(cena: Phaser.Scene, aviao: number, aoMudar: () => void) {
  const altura = cena.scale.height / RESOLUCAO;
  const meio = LARGURA / 2;
  const passo = Math.min(62, (altura - 130) / ESPECIAIS.length);
  const alto = (altura - passo * ESPECIAIS.length - 60) / 2;
  const atual = minhaEquipe().especiais[aviao];
  const pecas: Phaser.GameObjects.GameObject[] = [];
  const fechar = () => pecas.forEach((p) => p.destroy());
  // o véu segura os toques para não acionarem o que está atrás
  const veu = cena.add.rectangle(meio, altura / 2, LARGURA, altura, 0x2b1d17, 0.65).setDepth(20).setInteractive();
  veu.on('pointerup', fechar);
  pecas.push(
    veu,
    cena.add.rectangle(meio, altura / 2, 356, passo * ESPECIAIS.length + 66, 0xfff6e0).setStrokeStyle(6, 0x2b1d17).setDepth(20).setInteractive(),
    escrever(cena, meio, alto + 22, `Especial de ${AVIOES[aviao].nome}`, 19, 'Rye').setDepth(21),
  );
  ESPECIAIS.forEach((especial, i) => {
    const y = alto + 50 + passo * (i + 0.5);
    const fundo = cena.add.rectangle(meio, y, 332, passo - 6, especial.id === atual ? 0xffd85c : 0xe9dcc0).setStrokeStyle(especial.id === atual ? 4 : 2, 0x2b1d17).setDepth(21);
    fundo.setInteractive({ useHandCursor: true }).on('pointerup', () => {
      som.clique();
      guardarEspecial(aviao, especial.id);
      fechar();
      aoMudar();
    });
    pecas.push(
      fundo,
      cena.add.image(meio - 140, y, `especial-${especial.id}`).setScale(0.9 / RESOLUCAO).setDepth(22),
      escrever(cena, meio + 24, y - 12, especial.nome, 14, 'Rye').setDepth(22),
      escrever(cena, meio + 24, y + 9, especial.texto, 11).setWordWrapWidth(270).setDepth(22),
    );
  });
}


export function seletorDeEquipe(cena: Phaser.Scene, aviao: number, y: number, passo: number, aoMudar: () => void) {
  const e = minhaEquipe();
  const piloto = PILOTOS.find((p) => p.id === e.piloto)!;
  const item = ITENS.find((i) => i.id === e.item)!;
  const especial = especialDe(e.especiais[aviao]);
  const pecas: { destroy(): void }[] = [];
  [
    { nome: especial.nome, texto: especial.texto, icone: `especial-${especial.id}`, trocar: null },
    { nome: piloto.nome, texto: piloto.texto, icone: `piloto-${piloto.id}`, trocar: () => guardarEquipe({ piloto: proximo(PILOTOS, piloto.id, pilotoLiberado).id }) },
    { nome: item.nome, texto: item.texto, icone: `item-${item.id}`, trocar: () => guardarEquipe({ item: proximo(ITENS, item.id, itemLiberado).id }) },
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
