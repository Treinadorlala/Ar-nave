/** Os dois botões que trocam piloto e equipamento, usados no hangar e na sala. */
import type * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO } from './config';
import { botao, escrever } from './ui';
import { PILOTOS, ITENS, minhaEquipe, guardarEquipe, pilotoLiberado, itemLiberado, proximo } from './equipe';

export function seletorDeEquipe(cena: Phaser.Scene, y: number, passo: number, aoMudar: () => void) {
  const e = minhaEquipe();
  const piloto = PILOTOS.find((p) => p.id === e.piloto)!;
  const item = ITENS.find((i) => i.id === e.item)!;
  const pecas: { destroy(): void }[] = [];
  [
    { nome: piloto.nome, texto: piloto.texto, icone: `piloto-${piloto.id}`, trocar: () => guardarEquipe({ piloto: proximo(PILOTOS, piloto.id, pilotoLiberado).id }) },
    { nome: item.nome, texto: item.texto, icone: `item-${item.id}`, trocar: () => guardarEquipe({ item: proximo(ITENS, item.id, itemLiberado).id }) },
  ].forEach((linha, i) => {
    const meio = y + i * passo;
    const b = botao(cena, LARGURA / 2, meio, '', () => {
      linha.trocar();
      aoMudar();
    }, false, 300);
    pecas.push(
      { destroy: b.destruir },
      cena.add.image(LARGURA / 2 - 122, meio, linha.icone).setScale(0.9 / RESOLUCAO).setDepth(11),
      escrever(cena, LARGURA / 2 + 4, meio - 10, linha.nome, 15, 'Rye').setDepth(11),
      escrever(cena, LARGURA / 2 + 4, meio + 12, linha.texto, 11).setDepth(11),
      escrever(cena, LARGURA / 2 + 136, meio, '›', 28, 'Rye', '#B8432F').setDepth(11),
    );
  });
  return pecas;
}
