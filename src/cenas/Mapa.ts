/** Mapa das ilhas: fases em sequência, estrelas e o cartaz de cada fase. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CORES, MODOS, perfilDe, ATALHO_DO_CHEFE, type Modo } from '../config';
import { criarTexturas } from '../arte';
import { criarCenario } from '../cenario';
import { enquadrar, escrever, botao, margens } from '../ui';
import { som } from '../som';
import { transicao } from '../tela';
import { FASES, ILHAS, fimDaIlha, fimDe, rotulo } from '../fases';
import { MAPA, PONTOS } from '../mapa-arte';
import { mostrarHistoria, PRIMEIRO_MACO, SEGUNDO_MACO, TERCEIRO_MACO, QUARTO_MACO, ULTIMA_ENTREGA } from '../historia';
import { sessao } from '../rede/sessao';
import { objetivos, concluida, contarEstrelas, escolherModo, faseAtual, jaViu, liberada, marcarVista, modoEscolhido, resultado } from '../progresso';
import { meuAviao, minhaEquipe, premiosDaFase } from '../equipe';
import { texturaDaRoupa } from '../roupas';
import { mostrarAvioes } from '../seletor';

/** A ilha aparece quando o maço da anterior foi recuperado. */
const ilhaAberta = (ilha: number) => ilha === 0 || (ilha < PONTOS.length && (ATALHO_DO_CHEFE || concluida(fimDe(ilha - 1))));

export class Mapa extends Phaser.Scene {
  private altura = 0;
  private ilha = 0;
  private cartazAberto = false;

  constructor() {
    super('mapa');
  }

  init(dados: { ilha?: number }) {
    this.ilha = dados.ilha ?? FASES[faseAtual()].ilha;
  }

  create() {
    criarTexturas(this);
    som.musica('passeio');
    som.abaixar(false);
    this.cartazAberto = false;
    const altura = (this.altura = enquadrar(this));
    const meio = LARGURA / 2;
    const { topo, base } = margens(this);
    const refazer = () => this.scene.restart({ ilha: this.ilha });
    this.scale.once('resize', refazer);
    this.events.once('shutdown', () => this.scale.off('resize', refazer));

    const cenario = criarCenario(this, () => altura, false, this.ilha);
    const mover = (_: number, delta: number) => cenario.mover(Math.min(delta / 1000, 0.05));
    this.events.on('update', mover);
    this.events.once('shutdown', () => this.events.off('update', mover));

    const claro = (x: number, y: number, texto: string, tamanho: number, fonte?: string) =>
      escrever(this, x, y, texto, tamanho, fonte, CORES.creme).setStroke(CORES.tinta, 6);

    // desenho da ilha entre o título e os botões
    const cima = 126 + topo;
    const baixo = altura - 90 - base;
    const escala = Math.min(1, (baixo - cima) / (MAPA.altura - 30));
    const centroY = (cima + baixo) / 2;
    const onde = ([px, py]: [number, number]): [number, number] => [meio + (px - MAPA.largura / 2) * escala, centroY + (py - MAPA.altura / 2) * escala];
    this.add.image(meio, centroY, `mapa-${this.ilha}`).setScale(escala / RESOLUCAO);
    this.vida(onde, escala);
    this.titulo(topo, claro);

    if (sessao.papel) claro(meio, altura - 100 - base, sessao.conectado ? `Voando em ${sessao.presentes.length + 1} · sala ${sessao.codigo}` : `Amigo fora do ar · sala ${sessao.codigo}`, 13);

    const primeira = FASES.findIndex((f) => f.ilha === this.ilha);
    const atual = faseAtual();
    const modo = modoEscolhido();
    FASES.forEach((fase, i) => {
      if (fase.ilha !== this.ilha) return;
      const [x, y] = onde(PONTOS[this.ilha][i - primeira]);
      const aberta = liberada(i);
      // no desenho do mapa só aparece o chefão do maço; os outros ficam no cartaz
      const chefao = fimDaIlha(i);
      if (chefao) {
        const chefe = this.add.image(x + (x > meio ? -4 : 4), y - 62, fase.retrato).setScale([0.27, 0.3, 0.32, 0.3, 0.26][this.ilha] / RESOLUCAO).setTint(aberta ? 0xffffff : 0x555a72);
        this.tweens.add({ targets: chefe, y: chefe.y - 7, duration: 1100, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
      this.add.ellipse(x + 3, y + 8, 56, 26, 0x2b1d17, 0.45);
      const pino = this.add.ellipse(x, y, 52, 36, aberta ? (concluida(fase.id) ? 0x2f7f79 : 0xb8432f) : 0x6e6a70).setStrokeStyle(4, 0x2b1d17);
      this.add.ellipse(x, y, 42, 27).setStrokeStyle(2, 0xf2e3c2, aberta ? 0.9 : 0.4);
      claro(x, y, rotulo(fase.id), 15, 'Rye');
      if (!aberta) this.add.image(x, y - 24, 'cadeado').setScale(0.75 / RESOLUCAO);
      const estrelas = contarEstrelas(resultado(modo, fase.id).estrelas);
      if (aberta) {
        this.add.rectangle(x, y + 29, 62, 20, 0x2b1d17, 0.85).setStrokeStyle(2, 0xc9a46a);
        escrever(this, x, y + 28, '★'.repeat(estrelas) + '☆'.repeat(3 - estrelas), 16, 'Quicksand', '#FFD85C');
      }
      if (i === atual) {
        const halo = this.add.ellipse(x, y, 52, 36).setStrokeStyle(4, 0xffd85c);
        this.tweens.add({ targets: halo, scale: 1.6, alpha: 0, duration: 1100, repeat: -1 });
        const marcador = this.add.image(x, y - (chefao ? 20 : 42), texturaDaRoupa(meuAviao(), minhaEquipe().roupas[meuAviao()])).setScale(0.52 / RESOLUCAO);
        this.tweens.add({ targets: marcador, y: marcador.y - 9, duration: 800, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
      pino.setInteractive(new Phaser.Geom.Rectangle(-12, -24, 76, 76), Phaser.Geom.Rectangle.Contains).on('pointerup', () => {
        if (!aberta) return;
        som.clique();
        this.abrirCartaz(i);
      });
    });

    // trocar de avião sem sair da aventura (em grupo, a escolha é na sala)
    if (!sessao.papel) {
      const aviao = meuAviao();
      const retrato = this.add.circle(46, 108 + topo, 30, 0xfff6e0).setStrokeStyle(4, 0x2b1d17);
      this.add.image(46, 108 + topo, texturaDaRoupa(aviao, minhaEquipe().roupas[aviao])).setScale(0.42 / RESOLUCAO);
      claro(46, 146 + topo, 'trocar', 11);
      retrato.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        if (this.cartazAberto) return;
        som.clique();
        mostrarAvioes(this, () => this.scene.restart({ ilha: this.ilha }));
      });
    }

    const daIlha = FASES[atual].ilha === this.ilha ? atual : primeira;
    botao(this, 66, altura - 50 - base, 'Voltar', () => transicao(() => this.scene.start(sessao.papel ? 'sala' : 'menu', {})), false, 100);
    botao(this, 260, altura - 50 - base, `Fase ${rotulo(FASES[daIlha].id)}`, () => this.abrirCartaz(daIlha), true, 240);
    const teclaEnter = () => (this.cartazAberto ? this.jogar(daIlha) : this.abrirCartaz(daIlha));
    this.input.keyboard!.on('keydown-ENTER', teclaEnter);
    this.events.once('shutdown', () => this.input.keyboard!.off('keydown-ENTER', teclaEnter));

    // o quadro da ilha recém-vencida (o mais adiante primeiro) e, depois dele, o mapa da seguinte
    const macos = [PRIMEIRO_MACO, SEGUNDO_MACO, TERCEIRO_MACO, QUARTO_MACO, ULTIMA_ENTREGA];
    for (let i = macos.length - 1; i >= 0; i--) {
      const vista = `maco${i + 1}`;
      if (!concluida(fimDe(i)) || jaViu(vista)) continue;
      mostrarHistoria(this, altura, macos[i], () => {
        marcarVista(vista);
        if (i + 1 < ILHAS.length) transicao(() => this.scene.restart({ ilha: i + 1 }));
      });
      break;
    }
  }

  /** Faixa com o nome e, abaixo, os medalhões para trocar de ilha. */
  private titulo(topo: number, claro: (x: number, y: number, texto: string, tamanho: number, fonte?: string) => Phaser.GameObjects.Text) {
    const meio = LARGURA / 2;
    const g = this.add.graphics();
    // pontas da fita atrás da faixa
    for (const lado of [-1, 1]) {
      const p = [[118, 26], [176, 26], [158, 44], [176, 62], [118, 62]].map(([x, y]) => new Phaser.Math.Vector2(meio + lado * x, y + topo));
      g.fillStyle(0x7e2c22).fillPoints(p, true).lineStyle(3, 0x2b1d17).strokePoints(p, true, true);
    }
    this.add.rectangle(meio, 36 + topo, 290, 50, 0xb8432f).setStrokeStyle(4, 0x2b1d17);
    this.add.rectangle(meio, 36 + topo, 278, 38).setStrokeStyle(1.5, 0xf2e3c2);
    escrever(this, meio, 36 + topo, ILHAS[this.ilha].nome, 22, 'Rye', CORES.nuvem);
    claro(meio, 74 + topo, ILHAS[this.ilha].capitulo, 13);
    ILHAS.forEach((_, i) => {
      // um pouco para a direita, para não encostar no retrato do avião
      const x = meio + 12 + (i - (ILHAS.length - 1) / 2) * 53;
      const y = 110 + topo;
      const aberta = ilhaAberta(i);
      const aqui = i === this.ilha;
      const medalha = this.add.image(x, y, 'medalhao').setScale((aqui ? 0.72 : 0.56) / RESOLUCAO);
      if (!aberta) medalha.setTint(0x8a8690);
      if (aberta) escrever(this, x, y, String(i + 1), aqui ? 22 : 17, 'Rye', aqui ? '#B8432F' : CORES.tinta);
      else this.add.image(x, y, 'cadeado').setScale(0.65 / RESOLUCAO);
      medalha.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        if (!aberta || aqui || this.cartazAberto) return;
        som.clique();
        transicao(() => this.scene.restart({ ilha: i }));
      });
    });
  }

  /** O que se mexe em cada ilha. */
  private vida(onde: (p: [number, number]) => [number, number], escala: number) {
    const imagem = (p: [number, number], textura: string, tamanho: number) =>
      this.add.image(...onde(p), textura).setScale((tamanho * escala) / RESOLUCAO);
    if (this.ilha === 1) {
      for (const [p, tamanho] of [[[214, 100], 0.95], [[356, 250], 0.6]] as const) {
        const pas = imagem([...p], 'pas', tamanho);
        this.tweens.add({ targets: pas, angle: 360, duration: 5200, repeat: -1 });
      }
      for (const [p, atraso] of [[[96, 250], 0], [[318, 420], 700]] as const) {
        const abelha = imagem([...p], 'abelha', 0.45);
        this.tweens.add({ targets: abelha, x: abelha.x + 46 * escala, duration: 1700, delay: atraso, yoyo: true, repeat: -1, ease: 'sine.inOut' });
        this.tweens.add({ targets: abelha, y: abelha.y - 16, duration: 530, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
      return;
    }
    if (this.ilha === 2) {
      // cartas subindo da caixa postal gigante e um selo passeando
      for (let i = 0; i < 4; i++) {
        const carta = imagem([206, 150], 'carta', 0.5);
        this.tweens.add({ targets: carta, x: carta.x + (i % 2 ? 60 : -60) * escala, y: carta.y - 60 * escala, angle: i % 2 ? 40 : -40, alpha: { from: 1, to: 0 }, duration: 2400, delay: i * 600, repeat: -1 });
      }
      const selo = imagem([80, 330], 'selo', 0.5);
      this.tweens.add({ targets: selo, x: selo.x + 70 * escala, duration: 2600, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.time.addEvent({ delay: 190, loop: true, callback: () => selo.setTexture(selo.texture.key === 'selo' ? 'selo2' : 'selo') });
      return;
    }
    if (this.ilha === 3) {
      // lanternas subindo e fogos piscando
      for (let i = 0; i < 5; i++) {
        const l = imagem([70 + i * 66, 300 + (i % 3) * 60], 'lanterna', 0.42);
        this.tweens.add({ targets: l, y: l.y - 120 * escala, alpha: { from: 1, to: 0 }, duration: 3600, delay: i * 700, repeat: -1 });
      }
      for (let i = 0; i < 3; i++) {
        const fogo = imagem([[80, 190], [320, 150], [200, 110]][i] as [number, number], 'estouro', 0.2);
        this.tweens.add({ targets: fogo, scale: (0.9 * escala) / RESOLUCAO, alpha: { from: 1, to: 0 }, duration: 900, delay: i * 500, repeatDelay: 900, repeat: -1 });
      }
      return;
    }
    if (this.ilha === 4) {
      // traças rondando e cartas sendo puxadas para o alto
      for (const [p, atraso] of [[[70, 300], 0], [[330, 390], 800]] as const) {
        const t = imagem([...p], 'traca', 0.5);
        this.tweens.add({ targets: t, x: t.x + 50 * escala, y: t.y - 30 * escala, duration: 1500, delay: atraso, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
      for (let i = 0; i < 5; i++) {
        const carta = imagem([60 + i * 70, 450], 'carta', 0.45);
        this.tweens.add({ targets: carta, x: onde([170, 120])[0], y: onde([170, 120])[1], angle: 360, alpha: { from: 1, to: 0 }, duration: 3800, delay: i * 760, repeat: -1 });
      }
      return;
    }
    // fumaça da chaminé
    for (let i = 0; i < 3; i++) {
      const fumaca = imagem([217, 388], 'fumaca', 0.35);
      this.tweens.add({ targets: fumaca, x: fumaca.x + 22, y: fumaca.y - 44, scale: (0.7 * escala) / RESOLUCAO, alpha: { from: 0.95, to: 0 }, duration: 2100, delay: i * 700, repeat: -1 });
    }
    // chuva em cima do guarda-chuva
    for (let i = 0; i < 7; i++) {
      const [x, y] = onde([28 + i * 7, 212]);
      const gota = this.add.rectangle(x, y, 2, 9, 0xbfe3e8);
      this.tweens.add({ targets: gota, y: y + 52 * escala, alpha: { from: 1, to: 0.2 }, duration: 620, delay: (i * 190) % 620, repeat: -1 });
    }
    const corvo = imagem([330, 236], 'corvo', 0.5);
    this.tweens.add({ targets: corvo, x: corvo.x - 90 * escala, duration: 3400, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    this.time.addEvent({ delay: 170, loop: true, callback: () => corvo.setTexture(corvo.texture.key === 'corvo' ? 'corvo2' : 'corvo') });
  }

  private jogar(indice: number, noChefe = false) {
    som.ligar();
    transicao(() => this.scene.start('fase', { modo: modoEscolhido(), fase: indice, noChefe }));
  }

  private abrirCartaz(indice: number) {
    if (this.cartazAberto) return;
    this.cartazAberto = true;
    const fase = FASES[indice];
    const meio = this.altura / 2;
    const x = LARGURA / 2;
    const pecas: { destroy(): void }[] = [];
    const por = <T extends Phaser.GameObjects.GameObject & { setDepth(d: number): T }>(o: T, camada = 22) => {
      pecas.push(o.setDepth(camada));
      return o;
    };
    const fechar = () => {
      for (const p of pecas) p.destroy();
      this.cartazAberto = false;
      sessao.mudou = () => {};
    };

    por(this.add.rectangle(x, meio, LARGURA, this.altura, 0x140d18, 0.75), 20).setInteractive();
    por(this.add.rectangle(x, meio, 344, 640, 0xfff6e0).setStrokeStyle(6, 0x2b1d17), 21);
    por(this.add.rectangle(x, meio, 324, 620).setStrokeStyle(2, 0xb8432f), 21);
    por(this.add.circle(x, meio - 238, 62, fase.chefe ? 0x6e6a86 : 0x77a8ae).setStrokeStyle(5, 0x2b1d17));
    por(this.add.image(x, meio - 238, fase.retrato).setScale((fase.chefe === 'maestro' ? 0.42 : fase.chefe ? 0.5 : 1.05) / RESOLUCAO));
    if (fase.chefe) por(escrever(this, 88, meio - 284, 'Alerta!', 24, 'Rye', '#B8432F').setAngle(-14), 23);
    por(this.add.rectangle(x, meio - 156, 296, 38, 0xb8432f).setStrokeStyle(3, 0x2b1d17));
    por(escrever(this, x, meio - 156, `${rotulo(fase.id)} · ${fase.nome}`, 17, 'Rye', CORES.nuvem), 23);
    por(escrever(this, x, meio - 116, fase.chamada, 14).setWordWrapWidth(300), 23);

    type Botao = ReturnType<typeof botao>;
    const marcar = (b: Botao, ativo: boolean) => {
      b.fundo.setFillStyle(ativo ? 0xb8432f : 0xfff6e0);
      b.texto.setColor(ativo ? '#FFF8E7' : CORES.tinta);
    };
    const novo = (bx: number, y: number, rotulo: string, acao: () => void, principal: boolean, largura: number) => {
      const b = botao(this, bx, y, rotulo, acao, principal, largura, 22);
      pecas.push({ destroy: b.destruir });
      return b;
    };
    const lista = por(escrever(this, x, meio - 56, '', 14).setLineSpacing(6), 23);
    const recorde = por(escrever(this, x, meio + 6, '', 13).setWordWrapWidth(310), 23);
    const modos: Botao[] = [];
    const atualizar = () => {
      const modo = modoEscolhido();
      const jogadores = 1 + sessao.presentes.length;
      const r = resultado(modo, fase.id);
      lista.setText(objetivos(jogadores).map((o, i) => `${r.estrelas & (1 << i) ? '★' : '☆'} ${o}`).join('\n'));
      recorde.setText(
        jogadores > 1
          ? `Em ${jogadores}: inimigos mais bravos,\ncom +${Math.round((perfilDe(modo, jogadores).vidaInimigo / MODOS[modo].vidaInimigo - 1) * 100)}% de vida (chefão +${Math.round((perfilDe(modo, jogadores).vidaChefe / MODOS[modo].vidaChefe - 1) * 100)}%)`
          : `${MODOS[modo].resumo}\nrecorde: ${r.pontos}`,
      );
      (Object.keys(MODOS) as Modo[]).forEach((m, i) => marcar(modos[i], m === modo));
    };
    (Object.keys(MODOS) as Modo[]).forEach((modo, i) =>
      modos.push(
        novo(x + (i - 1) * 104, meio + 128, MODOS[modo].nome, () => {
          escolherModo(modo);
          atualizar();
        }, false, 96),
      ),
    );
    atualizar();
    // o que vencer esta fase abre
    const premios = premiosDaFase(fase.id);
    if (premios.length) {
      const texto = `${concluida(fase.id) ? '✔ Já ganhou' : 'Prêmio'}: ${premios.join(', ')}`;
      por(escrever(this, x, meio + 60, texto, 12, 'Quicksand', '#2F7F79').setWordWrapWidth(310), 23);
    }
    // o amigo pode entrar ou cair com o cartaz aberto
    sessao.mudou = () => this.cartazAberto && atualizar();
    this.events.once('shutdown', () => (sessao.mudou = () => {}));

    novo(x, meio + 204, 'Iniciar', () => this.jogar(indice), true, 250);
    novo(x, meio + 270, 'Fechar', fechar, false, 160);
    if (ATALHO_DO_CHEFE && fase.chefe) novo(x, meio + 344, 'Testar chefão', () => this.jogar(indice, true), false, 220);
  }
}
