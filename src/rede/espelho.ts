/**
 * O celular de quem criou a sala roda a partida e fotografa os desenhos do mundo;
 * o do amigo só redesenha a foto, deslizando entre uma e outra.
 */
import * as Phaser from 'phaser';
import { RESOLUCAO, CORES } from '../config';
import { garantirQuadro } from '../arte';

/** [id, textura, x, y, giro, escalaX, escalaY, opacidade, cor, camada] ou [id, '#', camada, comandos] */
export type Item = any[];

const n1 = (v: number) => Math.round(v * 10) / 10;
const n3 = (v: number) => Math.round(v * 1000) / 1000;
const ids = new WeakMap<object, number>();
let proximoId = 1;

export function idDe(o: object) {
  let id = ids.get(o);
  if (!id) ids.set(o, (id = proximoId++));
  return id;
}

/** Mundo = camadas acima do fundo e abaixo do placar. */
export function fotografar(cena: Phaser.Scene) {
  const itens: Item[] = [];
  for (const o of cena.children.list as any[]) {
    if (!o.visible || !o.active || o.depth <= -1 || o.depth >= 5) continue;
    if (o.type === 'Image' || o.type === 'Sprite')
      itens.push([idDe(o), o.texture.key, n1(o.x), n1(o.y), n3(o.rotation), n3(o.scaleX), n3(o.scaleY), n3(o.alpha), o.tintTopLeft, o.depth]);
    else if (o.type === 'Text') itens.push([idDe(o), `!${parseInt(o.style.fontSize)}`, n1(o.x), n1(o.y), 0, 1, 1, 1, 0xffffff, o.depth]);
    else if (o.type === 'Graphics' && o.commandBuffer.length) itens.push([idDe(o), '#', o.depth, o.commandBuffer.map(n1)]);
  }
  return itens;
}

type Peca = { obj: any; de: number[]; para: number[] };

export function criarReflexo(cena: Phaser.Scene) {
  const pecas = new Map<number, Peca>();
  let quando = 0;
  let intervalo = 50;

  const criar = (item: Item) => {
    const [, textura] = item;
    if (textura.includes('~')) garantirQuadro(cena, textura);
    if (textura === '#') return cena.add.graphics();
    if (textura[0] === '!')
      return cena.add
        .text(0, 0, '!', { fontFamily: 'Rye', fontSize: `${parseInt(textura.slice(1))}px`, color: CORES.perigo, stroke: CORES.tinta, strokeThickness: 4 })
        .setResolution(RESOLUCAO)
        .setOrigin(0.5);
    return cena.add.image(item[2], item[3], textura);
  };

  return {
    receber(itens: Item[]) {
      const agora = performance.now();
      if (quando) intervalo = Phaser.Math.Clamp(intervalo * 0.8 + (agora - quando) * 0.2, 30, 250);
      quando = agora;
      const vistos = new Set<number>();
      for (const item of itens) {
        const [id, textura] = item;
        vistos.add(id);
        let p = pecas.get(id);
        const novo = !p;
        if (!p) pecas.set(id, (p = { obj: criar(item), de: [0, 0], para: [0, 0] }));
        const o = p.obj;
        if (textura === '#') {
          o.setDepth(item[2]).commandBuffer = item[3];
          continue;
        }
        const [, , x, y, giro, ex, ey, alfa, cor, camada] = item;
        // peça reaproveitada em outro lugar: aparece direto, sem atravessar a tela
        const salto = novo || Math.hypot(x - o.x, y - o.y) > 90;
        p.de = salto ? [x, y] : [o.x, o.y];
        p.para = [x, y];
        if (salto) o.setPosition(x, y);
        if (textura[0] !== '!') {
          if (textura.includes('~')) garantirQuadro(cena, textura);
          o.setTexture(textura).setRotation(giro).setScale(ex, ey).setAlpha(alfa);
          if (cor === 0xffffff) o.clearTint();
          else o.setTint(cor);
        }
        o.setDepth(camada);
      }
      for (const [id, p] of pecas)
        if (!vistos.has(id)) {
          p.obj.destroy();
          pecas.delete(id);
        }
    },
    deslizar() {
      const f = Math.min(1.3, (performance.now() - quando) / intervalo);
      for (const p of pecas.values())
        if (p.obj.type !== 'Graphics') p.obj.setPosition(p.de[0] + (p.para[0] - p.de[0]) * f, p.de[1] + (p.para[1] - p.de[1]) * f);
    },
    peca: (id: number) => pecas.get(id)?.obj,
  };
}
