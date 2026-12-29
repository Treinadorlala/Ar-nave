/** Placar, botão do especial, barrinha do avião e quadro de fim: iguais nos dois celulares. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CORES } from './config';
import { AVIOES } from './jogador';
import { escrever, margens } from './ui';
import { opcoes } from './opcoes';

export type DadosDoPlacar = {
  pontos: number;
  cartas: number;
  /** quanto da barra de nível está cheia, de 0 a 1 */
  cheio: number;
  texto: string;
  jogadores: { aviao: number; vidas: number; max: number }[];
};

export function textoDeJogo(cena: Phaser.Scene, x: number, y: number, tamanho: number, fonte = 'Quicksand') {
  return cena.add
    .text(x, y, '', { fontFamily: fonte, fontSize: `${tamanho}px`, fontStyle: fonte === 'Rye' ? '' : 'bold', color: CORES.creme, stroke: CORES.tinta, strokeThickness: 5, align: 'center' })
    .setResolution(RESOLUCAO)
    .setOrigin(0.5)
    .setDepth(6);
}

export function criarPlacar(cena: Phaser.Scene) {
  const topo = 34 + margens(cena).topo;
  const pontos = textoDeJogo(cena, LARGURA / 2, topo, 22);
  const cartas = textoDeJogo(cena, LARGURA - 48, topo, 18);
  cena.add.image(LARGURA - 90, topo, 'carta').setScale(0.8 / RESOLUCAO).setDepth(5);
  const barra = cena.add.graphics().setDepth(5);
  const nivel = textoDeJogo(cena, LARGURA / 2, topo + 31, 12).setStroke(CORES.tinta, 3);
  const coracoes: Phaser.GameObjects.Image[][] = [[], [], []];

  return (d: DadosDoPlacar) => {
    pontos.setText(String(d.pontos));
    cartas.setText(String(d.cartas));
    nivel.setText(d.texto);
    // em grupo, os corações dos amigos ficam logo abaixo
    d.jogadores.forEach(({ aviao, vidas, max }, i) => {
      const lista = coracoes[i];
      while (lista.length < max) lista.push(cena.add.image(0, topo + i * 27, 'coracao').setDepth(5));
      // com muitos corações eles encolhem, para não passar por cima da barra de nível
      const passo = Math.min(27, 81 / Math.max(1, max - 1));
      lista.forEach((c, k) =>
        c.setPosition(20 + k * passo, topo + i * 27)
          .setScale(Math.min(0.8, passo / 30) / RESOLUCAO)
          .setTexture(k < vidas ? AVIOES[aviao].coracao : 'coracao-vazio'),
      );
    });
    barra.clear().fillStyle(0x2b1d17).fillRoundedRect(LARGURA / 2 - 90, topo + 23, 180, 17, 8);
    if (d.cheio > 0) barra.fillStyle(0x2f7f79).fillRoundedRect(LARGURA / 2 - 87, topo + 26, Math.max(8, 174 * d.cheio), 11, 5);
    barra.lineStyle(1.5, 0xf2e3c2).strokeRoundedRect(LARGURA / 2 - 90, topo + 23, 180, 17, 8);
  };
}

/** O especial fica embaixo, do lado oposto à mão que move o avião (cada celular com a sua). */
export const lugarDoBotao = (cena: Phaser.Scene, altura: number) => ({ x: opcoes.mao === 'canhoto' ? LARGURA - 52 : 52, y: altura - 62 - margens(cena).base, r: 34 });

export function desenharEspecial(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, cor: number, carga: number) {
  g.fillStyle(0xfff6e0).fillCircle(x, y, r);
  g.fillStyle(cor).slice(x, y, r - 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(carga, 0.9999)).fillPath();
  const estrela = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const raio = i % 2 ? 8 : 18;
    return new Phaser.Math.Vector2(x + Math.cos(a) * raio, y + Math.sin(a) * raio);
  });
  g.fillStyle(carga >= 1 ? 0xffd85c : 0xfff6e0).fillPoints(estrela, true);
  g.lineStyle(3, 0x2b1d17).strokePoints(estrela, true, true).strokeCircle(x, y, r);
}

export function desenharMedidor(g: Phaser.GameObjects.Graphics, ax: number, ay: number, carga: number, escudo: boolean, guarda = false) {
  if (escudo) g.fillStyle(0x9fe3dc, 0.16).fillCircle(ax, ay, 50).lineStyle(3, 0x9fe3dc, 0.9).strokeCircle(ax, ay, 50);
  // o escudo de quem soltou o dedo é outro: dourado e tracejado, some no toque
  if (guarda)
    for (const [grossura, cor] of [[7, 0x2b1d17], [4, 0xffd85c]])
      for (let i = 0; i < 10; i++) g.lineStyle(grossura, cor).beginPath().arc(ax, ay, 56, (i * Math.PI) / 5, (i * Math.PI) / 5 + 0.38).strokePath();
  const x = Phaser.Math.Clamp(ax - 82, 4, LARGURA - 48);
  const y = ay - 38;
  g.lineStyle(2, 0x2b1d17).lineBetween(x + 42, y + 5, ax - 14, ay - 8);
  g.fillStyle(0x2b1d17).fillRoundedRect(x, y, 44, 11, 5);
  if (carga > 0) g.fillStyle(carga >= 1 ? 0xffd85c : 0x6fb08a).fillRoundedRect(x + 3, y + 3, Math.max(4, 38 * carga), 5, 2);
  g.lineStyle(1.5, 0xfff6e0).strokeRoundedRect(x, y, 44, 11, 5);
}

export type Fim = { titulo: string; estrelas: number; objetivos: string; resumo: string };

/** Quadro de fim de fase; os botões são de quem chama. */
export function quadroDeFim(cena: Phaser.Scene, altura: number, fim: Fim) {
  const meio = altura / 2;
  cena.add.rectangle(LARGURA / 2 + 6, meio + 7, 334, 500, 0x2b1d17, 0.45).setDepth(7);
  cena.add.rectangle(LARGURA / 2, meio, 334, 500, 0xfff6e0).setStrokeStyle(5, 0x2b1d17).setDepth(7);
  cena.add.rectangle(LARGURA / 2, meio, 316, 482).setStrokeStyle(2, 0xb8432f).setDepth(7);
  escrever(cena, LARGURA / 2, meio - 208, fim.titulo, 30, 'Rye');
  escrever(cena, LARGURA / 2, meio - 160, '★'.repeat(fim.estrelas) + '☆'.repeat(3 - fim.estrelas), 44, 'Quicksand', '#C98A12');
  escrever(cena, LARGURA / 2, meio - 98, fim.objetivos, 13);
  escrever(cena, LARGURA / 2, meio - 28, fim.resumo, 14);
}
