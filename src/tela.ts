/** Efeitos por cima do jogo: transição em círculo e grão de filme antigo. */
import type * as Phaser from 'phaser';
import { opcoes } from './opcoes';
import { LARGURA, RESOLUCAO } from './config';

export const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const circulo = document.createElement('div');
const grao = document.createElement('div');
let ocupado = false;
let aparelhoFraco = false;

let alturaFixa: number | null = null;

export function alturaNatural() {
  const caixa = document.getElementById('jogo')!;
  return Math.round((LARGURA * caixa.clientHeight) / caixa.clientWidth);
}

/** A dois, os celulares usam a mesma altura de céu (a do menor); o que sobrar vira moldura. */
export function fixarAltura(jogo: Phaser.Game, altura: number | null) {
  alturaFixa = altura;
  jogo.scale.setGameSize(LARGURA * RESOLUCAO, (alturaFixa ?? alturaNatural()) * RESOLUCAO);
}

export const alturaDoJogo = () => alturaFixa ?? alturaNatural();

export function prepararTela() {
  circulo.id = 'circulo';
  grao.id = 'grao';
  const tela = document.createElement('canvas');
  tela.width = tela.height = 128;
  const g = tela.getContext('2d')!;
  for (let i = 0; i < 700; i++) {
    g.fillStyle = Math.random() < 0.6 ? '#2B1D17' : '#FFF6E0';
    g.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5);
  }
  grao.style.backgroundImage = `url(${tela.toDataURL()})`;
  document.body.append(grao, circulo);
  atualizarGrao();
}

export function atualizarGrao() {
  grao.hidden = !opcoes.efeitos || aparelhoFraco;
}

/**
 * Qualidade adaptativa: duas medições seguidas abaixo de 45 quadros por segundo desligam o grão
 * (o efeito mais pesado) até o app ser reaberto. Com #fps no endereço, mostra a medição.
 */
export function vigiarDesempenho(quadros: () => number) {
  const visor = location.hash === '#fps' ? document.body.appendChild(document.createElement('div')) : null;
  if (visor) visor.id = 'fps';
  let lentas = 0;
  setInterval(() => {
    if (document.hidden) return;
    const fps = Math.round(quadros());
    if (visor) visor.textContent = `${fps} fps${aparelhoFraco ? ' · grão desligado' : ''}`;
    lentas = fps < 45 ? lentas + 1 : 0;
    if (lentas >= 2 && !aparelhoFraco) {
      aparelhoFraco = true;
      atualizarGrao();
    }
  }, 2000);
}

/** Fecha o círculo, troca de tela e abre de novo, como nos desenhos antigos. */
export function transicao(trocar: () => void) {
  if (ocupado) return; // dois toques seguidos não trocam de tela duas vezes
  if (calmo()) return trocar();
  ocupado = true;
  circulo.classList.add('fechado');
  setTimeout(() => {
    trocar();
    circulo.classList.remove('fechado');
    setTimeout(() => (ocupado = false), 350);
  }, 380);
}
