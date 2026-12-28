/** Hangar: um palco com o avião escolhido, a frota e o que cada um leva. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CORES, PIPOCA } from '../config';
import { criarTexturas, aviaoGrande } from '../arte';
import { enquadrar, escrever, botao, margens, fita } from '../ui';
import { som } from '../som';
import { transicao } from '../tela';
import { AVIOES } from '../jogador';
import { meuAviao, guardarEquipe, minhaEquipe, aviaoLiberado, comoLiberarAviao } from '../equipe';
import { seletorDeEquipe, mostrarPoderes, mostrarRoupas } from '../seletor';
import { texturaDaRoupa } from '../roupas';
import { animarAviao } from '../animacoes';

export class Oficina extends Phaser.Scene {
  /** o avião no palco; pode ser um ainda fechado, só para olhar */
  private vendo = 0;

  constructor() {
    super('oficina');
  }

  init(dados: { vendo?: number }) {
    this.vendo = dados.vendo ?? meuAviao();
  }

  create() {
    criarTexturas(this);
    const altura = enquadrar(this);
    const { topo, base } = margens(this);
    const meio = LARGURA / 2;
    const refazer = () => this.scene.restart({ vendo: this.vendo });
    this.scale.once('resize', refazer);
    this.events.once('shutdown', () => this.scale.off('resize', refazer));
    this.add.image(0, 0, 'hangar').setOrigin(0).setDisplaySize(LARGURA, altura);
    fita(this, 36 + topo, 'Hangar');

    // de baixo para cima; o que sobra é o palco
    const voltarY = altura - 40 - base;
    const botoesY = voltarY - 70;
    const fichaY = botoesY - 182;
    const frotaY = fichaY - 66;
    this.palco(72 + topo, frotaY - 96);
    this.frota(frotaY);

    const i = this.vendo;
    const meu = meuAviao();
    if (aviaoLiberado(i)) {
      seletorDeEquipe(this, meu, fichaY, 60, () => this.scene.restart());
      botao(this, meio - 80, botoesY, `Poderes ${minhaEquipe().poderes[meu].length}/5`, () => mostrarPoderes(this, meu, () => this.scene.restart()), false, 146);
      botao(this, meio + 80, botoesY, 'Roupas', () => mostrarRoupas(this, meu, () => this.scene.restart()), false, 146);
    } else {
      const centro = (fichaY + botoesY) / 2;
      this.add.rectangle(meio, centro, 330, 200, 0xfff6e0).setStrokeStyle(6, 0x2b1d17);
      this.add.rectangle(meio, centro, 314, 184).setStrokeStyle(2, 0xb8432f);
      this.add.image(meio, centro - 52, 'cadeado').setScale(1.4 / RESOLUCAO);
      escrever(this, meio, centro + 4, `${comoLiberarAviao(i)} para liberar`, 17, 'Rye', '#B8432F');
      escrever(this, meio, centro + 44, `${AVIOES[i].arma}\nTudo o que você libera vale para todos.`, 12);
    }
    botao(this, meio, voltarY, 'Voltar', () => transicao(() => this.scene.start('menu')), false, 220);
  }

  private ver(i: number) {
    const n = (i + AVIOES.length) % AVIOES.length;
    som.clique();
    if (aviaoLiberado(n)) guardarEquipe({ aviao: n });
    this.scene.restart({ vendo: n });
  }

  /** A vitrine: o avião se mexe do jeito dele e atira como atira na fase. */
  private palco(de: number, ate: number) {
    const meio = LARGURA / 2;
    const i = this.vendo;
    const livre = aviaoLiberado(i);
    const alto = ate - de;
    const cor = AVIOES[i].cor;
    const g = this.add.graphics();
    g.fillStyle(0x1d2740).fillRoundedRect(14, de, 372, alto, 18);
    // holofote na cor do avião
    g.fillStyle(cor, 0.35).fillTriangle(meio - 40, de + 4, meio - 150, ate - 36, meio + 150, ate - 36);
    g.fillStyle(0xfff0c0, 0.09).fillTriangle(meio, de + 4, meio - 105, ate - 40, meio + 105, ate - 40);
    // tablado de madeira
    g.fillStyle(0x140d18, 0.5).fillEllipse(meio, ate - 40, 280, 46);
    g.fillStyle(0x6b4438).fillEllipse(meio, ate - 50, 250, 40).lineStyle(4, 0x2b1d17).strokeEllipse(meio, ate - 50, 250, 40);
    g.fillStyle(0x8a5a44).fillEllipse(meio, ate - 56, 232, 32).lineStyle(2, 0x2b1d17).strokeEllipse(meio, ate - 56, 232, 32);
    g.lineStyle(6, 0x2b1d17).strokeRoundedRect(14, de, 372, alto, 18);
    g.lineStyle(2, 0xc9a46a).strokeRoundedRect(21, de + 7, 358, alto - 14, 13);
    // lâmpadas piscando em volta do letreiro
    for (let n = 0; n < 9; n++) {
      const lampada = this.add.circle(48 + n * 38, de + 13, 3.5, 0xffd85c).setStrokeStyle(1, 0x2b1d17).setDepth(10);
      this.tweens.add({ targets: lampada, alpha: 0.25, duration: 500, delay: (n % 3) * 180, yoyo: true, repeat: -1 });
    }

    escrever(this, meio, de + 38, AVIOES[i].nome, 28, 'Rye', CORES.nuvem).setStroke(CORES.tinta, 6);
    escrever(this, meio, ate - 17, AVIOES[i].arma, 12, 'Quicksand', CORES.creme).setStroke(CORES.tinta, 4);

    const tamanho = Math.min(0.72, Math.max(0.42, (alto - 110) / 300));
    const y = de + 58 + (alto - 134) / 2 + 10;
    const roupa = minhaEquipe().roupas[i];
    const img = this.add.image(meio, y, aviaoGrande(this, i, roupa)).setScale(tamanho / RESOLUCAO).setDepth(1);
    if (livre) {
      animarAviao(this, img, i, { efeitos: true, piscar: aviaoGrande(this, i, roupa, true) });
      this.disparos(img, de + 58, tamanho);
    } else {
      img.setTint(0x10131f).setAlpha(0.85);
      escrever(this, meio, y, '?', 56, 'Rye', CORES.creme).setStroke(CORES.tinta, 8);
    }

    // passar o dedo sobre o palco, ou tocar nas setas, troca de avião
    let partida = 0;
    this.add.zone(meio, de + alto / 2, 290, alto).setInteractive()
      .on('pointerdown', (p: Phaser.Input.Pointer) => (partida = p.x))
      .on('pointerup', (p: Phaser.Input.Pointer) => {
        const andou = (p.x - partida) / RESOLUCAO;
        if (Math.abs(andou) > 40) this.ver(i + (andou < 0 ? 1 : -1));
      });
    for (const lado of [-1, 1]) {
      const x = meio + lado * 158;
      const seta = this.add.circle(x, y, 20, 0xfff6e0).setStrokeStyle(4, 0x2b1d17).setDepth(10);
      escrever(this, x + lado, y - 2, lado < 0 ? '‹' : '›', 30, 'Rye', '#B8432F').setDepth(10.1);
      seta.setInteractive({ useHandCursor: true }).on('pointerup', () => this.ver(i + lado));
    }
  }

  /** Os tiros de mostruário, no desenho e no ritmo de cada avião. */
  private disparos(aviao: Phaser.GameObjects.Image, teto: number, tamanho: number) {
    const { tiro } = AVIOES[this.vendo];
    const tiros: { img: Phaser.GameObjects.Image; vx: number; vy: number }[] = [];
    const escala = (0.55 + tamanho * 0.7) / RESOLUCAO;
    let espera = 0.3;
    let salva = 0;
    // o laser é um feixe parado; o choque pisca de tempos em tempos
    const feixe = this.add.graphics().setDepth(0.8);
    let choque: number[] = [];
    let some = 0;
    let relogio = 0;
    const riscar = (dt: number) => {
      feixe.clear();
      if (tiro === 'laser') {
        relogio += dt;
        const x = aviao.x, y = aviao.y - 100 * tamanho;
        for (const [largura, cor, alfa] of [[12, 0x8fd83a, 0.4], [6, 0xfff0a0, 0.9], [2.5, 0xffffff, 1]])
          feixe.lineStyle(largura * (0.9 + 0.1 * Math.sin(relogio * 30)), cor, alfa).lineBetween(x, y, x, teto);
      }
      if ((some -= dt) > 0 && choque.length) {
        const pontos = Array.from({ length: choque.length / 2 }, (_, n) => new Phaser.Math.Vector2(choque[n * 2], choque[n * 2 + 1]));
        feixe.lineStyle(7, 0x2b1d17, 0.8).strokePoints(pontos).lineStyle(3.5, 0x9fd8ff).strokePoints(pontos);
      }
    };
    const solta = (dx: number, angulo: number, nome: string, e: number) => {
      const img = this.add.image(aviao.x + dx, aviao.y - 100 * tamanho, nome).setScale(escala * e).setRotation(angulo).setDepth(0.8);
      const v = PIPOCA.velocidadeTiro * 0.55;
      tiros.push({ img, vx: Math.sin(angulo) * v, vy: -Math.cos(angulo) * v });
    };
    const passo = (_: number, delta: number) => {
      const dt = Math.min(delta / 1000, 0.05);
      espera -= dt;
      riscar(dt);
      if (tiro !== 'laser' && espera <= 0) {
        const ritmo = PIPOCA.tirosPorSegundo;
        if (tiro === 'duplo') for (const lado of [-10, 10]) solta(lado, 0, 'tiro', 1);
        else if (tiro === 'foguete') solta(0, 0, 'foguete', 1.1);
        else if (tiro === 'metralha') solta((Math.random() - 0.5) * 18, 0, 'tiro', 0.7);
        else if (tiro === 'leque') for (const lado of [-1, 0, 1]) solta(lado * 9, lado * 0.12, 'gota-quindim', 1);
        else if (tiro === 'torpedo') solta(0, 0, 'torpedo-tiro', 1);
        else if (tiro === 'estilingue') solta(0, ++salva % 2 ? 0.2 : -0.2, 'pedra-tiro', 1);
        else if (tiro === 'bobina') {
          const [x, y] = [aviao.x, aviao.y - 100 * tamanho];
          const [fx, fy] = [x + (Math.random() - 0.5) * 220, teto + 20 + Math.random() * (y - teto) * 0.4];
          choque = [0, 0.25, 0.5, 0.75, 1].flatMap((f, n) => [x + (fx - x) * f + (n % 4 ? (n % 2 ? 12 : -12) : 0), y + (fy - y) * f]);
          some = 0.1;
        } else solta(0, 0, 'tiro', 1);
        espera += tiro === 'foguete' ? 3 / ritmo : tiro === 'metralha' ? 0.5 / ritmo : tiro === 'rajada' ? (++salva % 3 ? 0.07 : 3 / ritmo)
          : tiro === 'torpedo' ? 6 / ritmo : tiro === 'estilingue' ? 3 / ritmo : 1 / ritmo;
      }
      for (let n = tiros.length - 1; n >= 0; n--) {
        const t = tiros[n];
        t.img.x += t.vx * dt;
        t.img.y += t.vy * dt;
        t.img.setAlpha(Math.min(1, (t.img.y - teto) / 30));
        if (t.img.y <= teto) {
          t.img.destroy();
          tiros.splice(n, 1);
        }
      }
    };
    this.events.on('update', passo);
    this.events.once('shutdown', () => this.events.off('update', passo));
  }

  /** Os onze aviões em duas fileiras, cada um se mexendo do seu jeito. */
  private frota(baixo: number) {
    const meio = LARGURA / 2;
    const { roupas } = minhaEquipe();
    AVIOES.forEach((aviao, i) => {
      // seis em cima e cinco embaixo, cada fileira centrada
      const fileira = Math.floor(i / 6);
      const x = meio + ((i % 6) - (Math.min(6, AVIOES.length - fileira * 6) - 1) / 2) * 62;
      const y = baixo - 60 + fileira * 60;
      const livre = aviaoLiberado(i);
      const aqui = i === this.vendo;
      const selo = this.add.circle(x, y, aqui ? 24 : 21, aqui ? 0xffd85c : livre ? 0xfff6e0 : 0xb9ae9a).setStrokeStyle(aqui ? 5 : 3, 0x2b1d17);
      const img = this.add.image(x, y, texturaDaRoupa(i, roupas[i])).setScale(0.34 / RESOLUCAO).setDepth(1);
      if (livre) animarAviao(this, img, i, { atraso: i * 0.37, amplitude: 1.8 });
      else {
        img.setTint(0x555a72);
        this.add.image(x + 15, y + 13, 'cadeado').setScale(0.5 / RESOLUCAO).setDepth(2);
      }
      escrever(this, x, y + 30, aviao.nome, 9, 'Rye', CORES.creme).setStroke(CORES.tinta, 4).setDepth(2);
      selo.setInteractive({ useHandCursor: true }).on('pointerup', () => this.ver(i));
    });
  }
}
