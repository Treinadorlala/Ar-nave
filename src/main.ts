import * as Phaser from 'phaser';
import '@fontsource/rye/latin-400.css';
import '@fontsource/quicksand/latin-700.css';
import { LARGURA, RESOLUCAO, CORES } from './config';
import { Fase } from './cenas/Fase';
import { Menu } from './cenas/Menu';
import { Mapa } from './cenas/Mapa';
import { prepararTela, vigiarDesempenho, alturaNatural, alturaDoJogo } from './tela';
import { Sala } from './cenas/Sala';
import { Convidado } from './cenas/Convidado';
import { Oficina } from './cenas/Oficina';
import { Arquivo } from './cenas/Arquivo';
import { convidarParaInstalar } from './instalar';

const caixa = document.getElementById('jogo')!;

// espera as letras carregarem para o placar não sair com outra fonte
await Promise.allSettled([document.fonts.load('20px Rye'), document.fonts.load('700 20px Quicksand')]);

document.getElementById('carregando')?.remove();
prepararTela();

const jogo = new Phaser.Game({
  type: Phaser.AUTO,
  parent: caixa,
  backgroundColor: CORES.creme,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: LARGURA * RESOLUCAO,
    height: alturaNatural() * RESOLUCAO,
  },
  scene: [Menu, Mapa, Fase, Sala, Convidado, Oficina, Arquivo],
});

if (import.meta.env.DEV) Object.assign(window, { jogo });
vigiarDesempenho(() => jogo.loop.actualFps);
convidarParaInstalar(() => jogo.scene.isActive('menu'));

// guarda o jogo no aparelho para abrir sem internet (onde o navegador não deixar, segue normal)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

addEventListener('resize', () => jogo.scale.setGameSize(LARGURA * RESOLUCAO, alturaDoJogo() * RESOLUCAO));
