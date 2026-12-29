import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CORES } from './config';
import { som } from './som';

/** Espaço ocupado pelo recorte da câmera e pela barra de gestos, em unidades do jogo. */
export function margens(cena: Phaser.Scene) {
  const estilo = getComputedStyle(document.documentElement);
  const fator = LARGURA / cena.scale.canvas.clientWidth || 1;
  const ler = (nome: string) => (parseFloat(estilo.getPropertyValue(nome)) || 0) * fator;
  return { topo: ler('--margem-topo'), base: ler('--margem-base') };
}

/** Ajusta a câmera e devolve a altura lógica da tela. */
export function enquadrar(cena: Phaser.Scene) {
  const altura = cena.scale.height / RESOLUCAO;
  cena.cameras.main.setSize(cena.scale.width, cena.scale.height).setZoom(RESOLUCAO).centerOn(LARGURA / 2, altura / 2);
  return altura;
}

export function escrever(cena: Phaser.Scene, x: number, y: number, texto: string, tamanho: number, fonte = 'Quicksand', cor: string = CORES.tinta) {
  return cena.add
    .text(x, y, texto, { fontFamily: fonte, fontSize: `${tamanho}px`, fontStyle: fonte === 'Rye' ? '' : 'bold', color: cor, align: 'center' })
    .setResolution(RESOLUCAO)
    .setOrigin(0.5)
    .setDepth(10);
}

/** Fita vermelha com pontas, para o título das telas. */
export function fita(cena: Phaser.Scene, y: number, titulo: string) {
  const meio = LARGURA / 2;
  const g = cena.add.graphics();
  for (const lado of [-1, 1]) {
    const p = [[118, -10], [176, -10], [158, 8], [176, 26], [118, 26]].map(([x, dy]) => ({ x: meio + lado * x, y: y + dy }));
    g.fillStyle(0x7e2c22).fillPoints(p as Phaser.Math.Vector2[], true).lineStyle(3, 0x2b1d17).strokePoints(p as Phaser.Math.Vector2[], true, true);
  }
  cena.add.rectangle(meio, y, 290, 50, 0xb8432f).setStrokeStyle(4, 0x2b1d17);
  cena.add.rectangle(meio, y, 278, 38).setStrokeStyle(1.5, 0xf2e3c2);
  escrever(cena, meio, y, titulo, 22, 'Rye', CORES.nuvem);
}

/** Botão grande. Só dispara se o toque começar E terminar em cima dele. */
export function botao(cena: Phaser.Scene, x: number, y: number, rotulo: string, aoTocar: () => void, principal = false, largura = 240, camada = 9) {
  const altura = principal ? 64 : 54;
  const sombra = cena.add.rectangle(x + 4, y + 6, largura, altura, 0x2b1d17, 0.45).setDepth(camada);
  const fundo = cena.add
    .rectangle(x, y, largura, altura, principal ? 0xb8432f : 0xfff6e0)
    .setStrokeStyle(4, 0x2b1d17)
    .setDepth(camada)
    .setInteractive({ useHandCursor: true });
  const filete = cena.add.rectangle(x, y, largura - 12, altura - 12).setStrokeStyle(1.5, principal ? 0xf2e3c2 : 0xb8432f).setDepth(camada);
  const texto = escrever(cena, x, y, rotulo, principal ? 24 : 20, 'Rye', principal ? '#FFF8E7' : CORES.tinta).setDepth(camada + 1);
  // rótulo comprido encolhe para caber dentro do filete
  const cabe = largura - 18;
  if (texto.width > cabe) texto.setScale(cabe / texto.width);
  let apertado = false;
  fundo.on('pointerdown', () => (apertado = true));
  fundo.on('pointerout', () => (apertado = false));
  fundo.on('pointerup', () => {
    if (apertado) {
      som.clique();
      aoTocar();
    }
    apertado = false;
  });
  return {
    fundo,
    texto,
    destruir() {
      for (const peca of [sombra, fundo, filete, texto]) peca.destroy();
    },
    mostrar(visivel: boolean) {
      apertado = false;
      sombra.setVisible(visivel);
      filete.setVisible(visivel);
      fundo.setVisible(visivel);
      texto.setVisible(visivel);
    },
  };
}
