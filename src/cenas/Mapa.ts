/** Mapa das ilhas: fases em sequência, estrelas e o cartaz de cada fase. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CORES, MODOS, perfilDe, ATALHO_DO_CHEFE, type Modo } from '../config';
import { criarTexturas, folgaDe } from '../arte';
import { criarCenario } from '../cenario';
import { enquadrar, escrever, botao, margens, fita } from '../ui';
import { textura } from '../arte';
import { animarAviao } from '../animacoes';
import { som } from '../som';
import { transicao, calmo } from '../tela';
import { FASES, CAPITULOS, areaDe, areasDoCapitulo, capituloDe, infoDaIlha, primeiraIlha, temFases, fimDaIlha, fimDe, rotulo } from '../fases';
import { criarCapitulo3 } from '../capitulo3/arte';
import { criarCapitulo2 } from '../capitulo2/arte';
import { MAPA, PONTOS } from '../mapa-arte';
import { mostrarHistoria, PRIMEIRO_MACO, SEGUNDO_MACO, TERCEIRO_MACO, QUARTO_MACO, ULTIMA_ENTREGA, CARTA_SEM_ENDERECO, CARTAS_AO_VENTO, FIM_DO_CEU, FESTA_DAS_ESTACOES } from '../historia';
import { sessao } from '../rede/sessao';
import { objetivos, concluida, noCaminho, areaAberta, capituloAberto, contarEstrelas, escolherModo, faseAtual, jaViu, liberada, marcarVista, modoEscolhido, resultado } from '../progresso';
import { meuAviao, minhaEquipe, premiosDaFase } from '../equipe';
import { texturaDaRoupa } from '../roupas';
import { mostrarAvioes } from '../seletor';

const CORES_DAS_AREAS = [
  [0x5f8a4a, 0xc08a2e, 0x55689a, 0x8a4a86, 0x3f4a6a],
  [0x4a8fb8, 0x6a6ab0, 0x3f8a84, 0xa05a7a, 0x56507a], // capítulo 2
  [0x2f8fa4, 0x5e9c4a, 0x6fa8d0, 0xc9a46a, 0x5a4a7a, 0xc9672f], // capítulo 3
];

/** Estrelas dos marcos e o aviãozinho de papel. */
function pecasDoMapa(cena: Phaser.Scene) {
  if (cena.textures.exists('marco-estrela')) return;
  for (const [nome, cor] of [['marco-estrela', '#FFD85C'], ['marco-estrela-vazia', '#4A3A34']] as const)
    textura(cena, nome, 18, 18, (g) => {
      g.lineWidth = 2.5;
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 3.6 : 7.6;
        g.lineTo(9 + Math.cos(a) * r, 9.5 + Math.sin(a) * r);
      }
      g.closePath();
      g.stroke();
      g.fillStyle = cor;
      g.fill();
    });
  textura(cena, 'marco-papel', 30, 20, (g) => {
    g.lineWidth = 2;
    for (const [cor, p] of [['#FFF6E0', [2, 4, 28, 8, 9, 11]], ['#D9C7A6', [9, 11, 28, 8, 11, 18]]] as const) {
      g.beginPath();
      g.moveTo(p[0], p[1]);
      g.lineTo(p[2], p[3]);
      g.lineTo(p[4], p[5]);
      g.closePath();
      g.fillStyle = cor;
      g.fill();
      g.stroke();
    }
  });
}

/** A ilha aparece quando o maço da anterior foi recuperado. */
const ilhaAberta = (ilha: number) => ilha === 0 || (temFases(ilha) && areaAberta(ilha));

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
    pecasDoMapa(this);
    if (capituloDe(this.ilha) === 2) criarCapitulo2(this, areaDe(this.ilha));
    if (capituloDe(this.ilha) === 3) criarCapitulo3(this, areaDe(this.ilha));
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

    // desenho da ilha entre o seletor de áreas e a barra de baixo; ela flutua com tudo que tem em cima
    const cima = 158 + topo;
    const baixo = altura - 92 - base;
    const escala = Math.min(1, (baixo - cima) / (MAPA.altura - 30));
    const centroY = (cima + baixo) / 2;
    const onde = ([px, py]: [number, number]): [number, number] => [meio + (px - MAPA.largura / 2) * escala, centroY + (py - MAPA.altura / 2) * escala];
    if (!calmo()) this.avioesDePapel(altura);
    const camada = this.add.container(0, 0);
    const inicio = this.children.length;
    this.add.image(meio, centroY, `mapa-${this.ilha}`).setScale(escala / RESOLUCAO);
    this.vida(onde, escala);

    const primeira = FASES.findIndex((f) => f.ilha === this.ilha);
    const atual = faseAtual();
    const modo = modoEscolhido();
    let ordem = 0;
    FASES.forEach((fase, i) => {
      if (fase.ilha !== this.ilha) return;
      const [x, y] = onde(PONTOS[this.ilha][i - primeira]);
      const aberta = liberada(i);
      // no desenho do mapa só aparece o chefão do maço; os outros ficam no cartaz
      const chefao = fimDaIlha(i);
      if (chefao) {
        const chefe = this.add.image(x + (x > meio ? -4 : 4), y - 62, fase.retrato);
        // os do capítulo 2 têm tamanhos variados: a escala vem da largura do desenho
        const tamanho = [0.27, 0.3, 0.32, 0.3, 0.26, 0.28][this.ilha] ?? (74 * RESOLUCAO) / (chefe.width - 2 * folgaDe(fase.retrato) * RESOLUCAO);
        chefe.setScale(tamanho / RESOLUCAO).setTint(aberta ? 0xffffff : 0x555a72);
        this.tweens.add({ targets: chefe, y: chefe.y - 7, duration: 1100, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
      const marco = this.marco(x, y, rotulo(fase.id), {
        aberta,
        vencida: concluida(fase.id),
        chefao,
        estrelas: contarEstrelas(resultado(modo, fase.id).estrelas),
        aoTocar: () => {
          if (!aberta) return;
          som.clique();
          this.abrirCartaz(i);
        },
      });
      marco.setScale(0);
      this.tweens.add({ targets: marco, scale: 1, duration: 320, delay: 120 + 70 * ordem++, ease: 'back.out' });
      if (i === atual) {
        const halo = this.add.circle(x, y, 22).setStrokeStyle(4, 0xffd85c);
        this.tweens.add({ targets: halo, scale: 1.8, alpha: 0, duration: 1100, repeat: -1 });
        const aviao = meuAviao();
        const marcador = this.add.image(x, y - (chefao ? 24 : 44), texturaDaRoupa(aviao, minhaEquipe().roupas[aviao])).setScale(0.56 / RESOLUCAO);
        animarAviao(this, marcador, aviao, { amplitude: 1.7 });
      }
    });
    camada.add(this.children.list.slice(inicio));
    if (!calmo()) this.tweens.add({ targets: camada, y: -7, duration: 2400, yoyo: true, repeat: -1, ease: 'sine.inOut' });

    this.titulo(topo, claro);
    if (sessao.papel) claro(meio, altura - 102 - base, sessao.conectado ? `Voando em ${sessao.presentes.length + 1} · sala ${sessao.codigo}` : `Amigo fora do ar · sala ${sessao.codigo}`, 13);
    this.barra(FASES[atual].ilha === this.ilha ? atual : primeira, base);
    const daIlha = FASES[atual].ilha === this.ilha ? atual : primeira;
    const teclaEnter = () => (this.cartazAberto ? this.jogar(daIlha) : this.abrirCartaz(daIlha));
    this.input.keyboard!.on('keydown-ENTER', teclaEnter);
    this.events.once('shutdown', () => this.input.keyboard!.off('keydown-ENTER', teclaEnter));

    // o quadro da ilha recém-vencida (o mais adiante primeiro) e, depois dele, o mapa da seguinte
    const macos = [PRIMEIRO_MACO, SEGUNDO_MACO, TERCEIRO_MACO, QUARTO_MACO, ULTIMA_ENTREGA];
    for (let i = macos.length - 1; i >= 0; i--) {
      const vista = `maco${i + 1}`;
      if (!noCaminho(fimDe(i)) || jaViu(vista)) continue;
      mostrarHistoria(this, altura, macos[i], () => {
        marcarVista(vista);
        // depois da última entrega, o mapa sobe para o capítulo 2
        if (temFases(i + 1)) transicao(() => this.scene.restart({ ilha: i + 1 }));
      });
      break;
    }
    if (capituloDe(this.ilha) === 2 && !jaViu('capitulo2') && capituloAberto(2))
      mostrarHistoria(this, altura, CARTA_SEM_ENDERECO, () => marcarVista('capitulo2'));
    if (capituloDe(this.ilha) === 3 && !jaViu('capitulo3') && capituloAberto(3))
      mostrarHistoria(this, altura, CARTAS_AO_VENTO, () => marcarVista('capitulo3'));
    // o fim da aventura, depois do último chefe do capítulo 2
    const ultima = primeiraIlha(3) - 1;
    if (this.ilha === ultima && noCaminho(fimDe(ultima)) && !jaViu('fim-ceu'))
      mostrarHistoria(this, altura, FIM_DO_CEU, () => marcarVista('fim-ceu'));
    // e o fim do capítulo 3, na última área
    const vulcao = primeiraIlha(3) + 5;
    if (this.ilha === vulcao && noCaminho(fimDe(vulcao)) && !jaViu('fim-estacoes'))
      mostrarHistoria(this, altura, FESTA_DAS_ESTACOES, () => marcarVista('fim-estacoes'));
  }

  /** O marco de uma fase: medalha com o número e as estrelas em arco embaixo. */
  private marco(x: number, y: number, nome: string, d: { aberta: boolean; vencida: boolean; chefao: boolean; estrelas: number; aoTocar: () => void }) {
    const raio = d.chefao ? 23 : 20;
    const sombra = this.add.ellipse(3, 9, raio * 2.3, raio * 1.2, 0x2b1d17, 0.45);
    const disco = this.add.circle(0, 0, raio, d.aberta ? (d.vencida ? 0x2f7f79 : 0xb8432f) : 0x6e6a70).setStrokeStyle(4, 0x2b1d17);
    const pecas: Phaser.GameObjects.GameObject[] = [sombra];
    // o chefão do maço ganha um aro dourado
    if (d.chefao) pecas.push(this.add.circle(0, 0, raio + 5).setStrokeStyle(3, d.aberta ? 0xf2c230 : 0x8a8690));
    pecas.push(
      disco,
      this.add.circle(0, 0, raio - 5).setStrokeStyle(1.5, 0xf2e3c2, d.aberta ? 0.9 : 0.4),
      escrever(this, 0, 0, nome, d.chefao ? 16 : 14, 'Rye', CORES.creme).setStroke(CORES.tinta, 5),
    );
    if (d.aberta)
      [-1, 0, 1].forEach((n, i) =>
        pecas.push(this.add.image(n * 17, raio + (n ? 8 : 13), i < d.estrelas ? 'marco-estrela' : 'marco-estrela-vazia').setScale(1 / RESOLUCAO).setAngle(n * 14)),
      );
    else pecas.push(this.add.image(0, -raio - 4, 'cadeado').setScale(0.75 / RESOLUCAO));
    disco.setInteractive(new Phaser.Geom.Circle(raio, raio, 36), Phaser.Geom.Circle.Contains).on('pointerup', d.aoTocar);
    return this.add.container(x, y, pecas);
  }

  /** Aviõezinhos de papel atravessando o céu, atrás da ilha. */
  private avioesDePapel(altura: number) {
    [0.24, 0.62, 0.83].forEach((parte, i) => {
      const volta = i % 2;
      const a = this.add.image(volta ? LARGURA + 30 : -30, altura * parte, 'marco-papel').setScale((i === 1 ? 0.7 : 1) / RESOLUCAO).setFlipX(!!volta).setAlpha(0.85);
      this.tweens.add({ targets: a, x: volta ? -30 : LARGURA + 30, duration: 11000 + i * 2500, delay: i * 2600, repeat: -1, repeatDelay: 2500 });
      this.tweens.add({ targets: a, y: a.y - 26, angle: volta ? 8 : -8, duration: 1400, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    });
  }

  /** Faixa com o nome, a escolha do capítulo e os selos das áreas dele, ligados pela rota do correio. */
  private titulo(topo: number, claro: (x: number, y: number, texto: string, tamanho: number, fonte?: string) => Phaser.GameObjects.Text) {
    const meio = LARGURA / 2;
    fita(this, 32 + topo, infoDaIlha(this.ilha).nome);
    const capitulo = capituloDe(this.ilha);
    this.capitulos(70 + topo, capitulo);

    const y = 110 + topo;
    const rota = this.add.graphics().fillStyle(0xf2e3c2, 0.8);
    for (let x = meio - 140; x <= meio + 140; x += 11) rota.fillCircle(x, y, 2);
    const modo = modoEscolhido();
    const primeira = primeiraIlha(capitulo);
    const areas = areasDoCapitulo(capitulo);
    // com seis áreas os selos ficam mais juntos e um pouco menores
    const [passo, menor] = areas > 5 ? [56, 2] : [70, 0];
    for (let n = 0; n < areas; n++) {
      const i = primeira + n;
      const x = meio + (n - (areas - 1) / 2) * passo;
      const aberta = ilhaAberta(i);
      const aqui = i === this.ilha;
      const raio = (aqui ? 23 : 19) - menor;
      const selo = this.add.circle(0, 0, raio, aberta ? CORES_DAS_AREAS[capitulo - 1][n] : 0x6e6a70).setStrokeStyle(4, 0x2b1d17);
      const pecas: Phaser.GameObjects.GameObject[] = [selo, this.add.circle(0, 0, raio - 5).setStrokeStyle(1.5, 0xf2e3c2, 0.8)];
      if (aqui) pecas.unshift(this.add.circle(0, 0, raio + 5, 0xffd85c).setStrokeStyle(3, 0x2b1d17));
      pecas.push(
        aberta ? escrever(this, 0, 0, String(n + 1), aqui ? 21 : 17, 'Rye', CORES.nuvem).setStroke(CORES.tinta, 4) : this.add.image(0, 0, 'cadeado').setScale(0.65 / RESOLUCAO),
      );
      const bolha = this.add.container(x, y, pecas);
      if (aqui) this.tweens.add({ targets: bolha, y: y - 4, duration: 850, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      if (aberta) {
        const fases = FASES.filter((f) => f.ilha === i);
        const ganhas = fases.reduce((soma, f) => soma + contarEstrelas(resultado(modo, f.id).estrelas), 0);
        claro(x, y + 33, `★ ${ganhas}/${fases.length * 3}`, 11).setColor('#FFD85C');
      } else if (!temFases(i)) claro(x, y + 33, 'em breve', 10);
      selo.setInteractive(new Phaser.Geom.Circle(raio, raio, 30), Phaser.Geom.Circle.Contains).on('pointerup', () => {
        if (!aberta || aqui || this.cartazAberto) return;
        som.clique();
        transicao(() => this.scene.restart({ ilha: i }));
      });
    }
  }

  /** A escolha do capítulo. Cada um fica trancado até vencer o último chefe do anterior. */
  private capitulos(y: number, atual: number) {
    const meio = LARGURA / 2;
    Array.from({ length: CAPITULOS }, (_, n) => n + 1).forEach((c) => {
      const x = meio + (c - (CAPITULOS + 1) / 2) * 123;
      const aberto = capituloAberto(c);
      const aqui = c === atual;
      const fundo = this.add.rectangle(x, y, 117, 30, aqui ? 0xffd85c : aberto ? 0xfff6e0 : 0xb9ae9a).setStrokeStyle(aqui ? 4 : 3, 0x2b1d17);
      escrever(this, x + (aberto ? 0 : 8), y, `Capítulo ${c}`, 13, 'Rye');
      if (!aberto) this.add.image(x - 45, y, 'cadeado').setScale(0.5 / RESOLUCAO);
      fundo.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        if (aqui || this.cartazAberto) return;
        som.clique();
        if (!aberto) return this.avisar(c === 2 ? 'Vença o Conde Extravio para abrir o capítulo 2' : `Vença o último chefão do capítulo ${c - 1} para abrir o capítulo ${c}`);
        // volta para onde a aventura está; se ela estiver no outro capítulo, para o começo (ou o fim) deste
        const daVez = FASES[faseAtual()].ilha;
        const ilha = capituloDe(daVez) === c ? daVez : c > atual ? primeiraIlha(c) : primeiraIlha(c + 1) - 1;
        transicao(() => this.scene.restart({ ilha }));
      });
    });
  }

  /** Recado curto no meio do mapa, que some sozinho. */
  private avisar(texto: string) {
    const x = LARGURA / 2;
    const fundo = this.add.rectangle(x, this.altura / 2, 330, 62, 0xfff6e0).setStrokeStyle(5, 0x2b1d17).setDepth(15);
    const recado = escrever(this, x, this.altura / 2, texto, 15, 'Rye').setWordWrapWidth(310).setDepth(16);
    this.tweens.add({
      targets: [fundo, recado], alpha: 0, delay: 1500, duration: 300,
      onComplete: () => {
        fundo.destroy();
        recado.destroy();
      },
    });
  }

  /** Voltar, quem está voando e a próxima fase. */
  private barra(indice: number, base: number) {
    const y = this.altura - 44 - base;
    this.add.rectangle(LARGURA / 2, y + base / 2, LARGURA, 88 + base, 0x4a2c25).setStrokeStyle(3, 0x2b1d17);
    this.add.rectangle(LARGURA / 2, y - 39, LARGURA, 2, 0xc9a46a);
    const voltar = () => transicao(() => this.scene.start(sessao.papel ? 'sala' : 'menu', {}));
    // em grupo, a escolha do avião é na sala
    botao(this, sessao.papel ? 66 : 56, y, 'Voltar', voltar, false, sessao.papel ? 100 : 88);
    if (!sessao.papel) {
      const aviao = meuAviao();
      const retrato = this.add.circle(136, y - 6, 29, 0xfff6e0).setStrokeStyle(4, 0x2b1d17);
      const img = this.add.image(136, y - 6, texturaDaRoupa(aviao, minhaEquipe().roupas[aviao])).setScale(0.44 / RESOLUCAO).setDepth(1);
      animarAviao(this, img, aviao, { amplitude: 1.6 });
      escrever(this, 136, y + 31, 'trocar', 11, 'Quicksand', CORES.creme).setStroke(CORES.tinta, 4);
      retrato.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        if (this.cartazAberto) return;
        som.clique();
        mostrarAvioes(this, () => this.scene.restart({ ilha: this.ilha }));
      });
    }
    const x = sessao.papel ? 260 : 281;
    const fase = FASES[indice];
    const b = botao(this, x, y, `Fase ${rotulo(fase.id)}`, () => this.abrirCartaz(indice), true, sessao.papel ? 240 : 208);
    b.texto.setY(y - 9);
    escrever(this, x, y + 17, fase.nome, 11, 'Quicksand', '#FFF8E7').setDepth(10);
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
    if (this.ilha === 5) {
      // balões subindo e descendo e tufos de nuvem passando
      for (const [p, tamanho, atraso] of [[[356, 120], 0.55, 0], [[46, 230], 0.45, 600]] as const) {
        const b = imagem([...p], 'brinde', tamanho);
        this.tweens.add({ targets: b, y: b.y - 26 * escala, duration: 1900, delay: atraso, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
      for (let i = 0; i < 3; i++) {
        const tufo = imagem([-20, 210 + i * 130], 'nuvem', 0.7).setAlpha(0.85);
        this.tweens.add({ targets: tufo, x: onde([430, 0])[0], duration: 9000 + i * 2200, delay: i * 1700, repeat: -1 });
      }
      const gota = imagem([320, 300], 'nuvenzinha-c2', 0.42);
      this.tweens.add({ targets: gota, x: gota.x - 40 * escala, y: gota.y - 14 * escala, duration: 2100, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      return;
    }
    if (capituloDe(this.ilha) === 3) return this.vidaNaCosta(onde, escala);
    if (this.ilha > 5) return this.vidaNoCeu(onde, escala);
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

  /** O que se mexe nas áreas 2 a 5 do capítulo 2. */
  private vidaNoCeu(onde: (p: [number, number]) => [number, number], escala: number) {
    const imagem = (p: [number, number], textura: string, tamanho: number) =>
      this.add.image(...onde(p), textura).setScale((tamanho * escala) / RESOLUCAO);
    const area = areaDe(this.ilha);
    const sobe = (textura: string, tamanho: number, quantos: number, altura: number, tempo: number) => {
      for (let i = 0; i < quantos; i++) {
        const img = imagem([50 + (i * 290) / quantos + (i % 2) * 20, 320 + (i % 3) * 60], textura, tamanho);
        this.tweens.add({ targets: img, y: img.y - altura * escala, angle: i % 2 ? 16 : -16, alpha: { from: 1, to: 0 }, duration: tempo, delay: (i * tempo) / quantos, repeat: -1 });
      }
    };
    const piscar = (textura: string, tamanho: number, pontos: [number, number][]) =>
      pontos.forEach((p, i) => {
        const img = imagem(p, textura, tamanho).setAlpha(0);
        this.tweens.add({ targets: img, alpha: 1, scale: ((tamanho * 1.5) * escala) / RESOLUCAO, duration: 800, delay: i * 320, yoyo: true, repeat: -1 });
      });
    if (area === 1) {
      piscar('faisca', 1.2, [[52, 150], [330, 110], [96, 330], [352, 300], [210, 90], [300, 420]]);
      for (const [p, tamanho] of [[[206, 548], 0.5], [[356, 190], 0.42]] as const) {
        const c = imagem([...p], 'catavento-c2', tamanho);
        this.tweens.add({ targets: c, angle: 360, duration: 4200, repeat: -1 });
      }
    } else if (area === 2) {
      sobe('lanterna-c2', 0.4, 4, 150, 4200);
      piscar('estouro', 0.22, [[70, 140], [330, 190], [220, 80]]);
    } else if (area === 3) {
      piscar('faisca', 1, [[40, 100], [120, 60], [330, 90], [360, 220], [60, 300], [250, 130]]);
      const meteoro = imagem([430, 90], 'carimbao-c2', 0.4);
      this.tweens.add({ targets: meteoro, x: onde([-40, 0])[0], y: onde([0, 260])[1], angle: -360, duration: 4600, repeat: -1, repeatDelay: 2200 });
    } else {
      sobe('carta', 0.45, 5, 260, 4600);
      for (let i = 0; i < 2; i++) {
        const tufo = imagem([-20, 160 + i * 220], 'nuvem', 0.6).setAlpha(0.6);
        this.tweens.add({ targets: tufo, x: onde([430, 0])[0], duration: 11000 + i * 3000, delay: i * 2400, repeat: -1 });
      }
    }
  }

  /** Na praia: bolas de praia boiando, a luz do farol e uma gaivota passeando. */
  private vidaNaCosta(onde: (p: [number, number]) => [number, number], escala: number) {
    const imagem = (p: [number, number], textura: string, tamanho: number) =>
      this.add.image(...onde(p), textura).setScale((tamanho * escala) / RESOLUCAO);
    if (areaDe(this.ilha) === 5) {
      // no vulcão: a brasinha passeando, o vulcãozinho boiando e as fagulhas subindo
      const bicho = imagem([318, 530], 'abelha-c3f', 0.46);
      this.tweens.add({ targets: bicho, x: bicho.x - 70 * escala, duration: 3300, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.tweens.add({ targets: bicho, y: bicho.y - 14, duration: 800, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.time.addEvent({ delay: 110, loop: true, callback: () => bicho.setTexture(bicho.texture.key === 'abelha-c3f' ? 'abelha2-c3f' : 'abelha-c3f') });
      const cone = imagem([52, 204], 'lanterna-c3f', 0.42);
      this.tweens.add({ targets: cone, y: cone.y - 15, angle: 8, duration: 1500, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      for (let i = 0; i < 9; i++) {
        const fagulha = this.add.circle(...onde([70 + ((i * 97) % 262), 300 + ((i * 61) % 230)]), 2.2 * escala, 0xffb45c).setStrokeStyle(1, 0x7a2a14).setAlpha(0);
        this.tweens.add({ targets: fagulha, y: fagulha.y - 120 * escala, x: fagulha.x + (i % 2 ? 16 : -16), alpha: { from: 1, to: 0 }, duration: 2800, delay: i * 310, repeat: -1 });
      }
      return;
    }
    if (areaDe(this.ilha) === 4) {
      // na tempestade: a nuvem de raio passeando, o guarda-chuva virado boiando e a chuva caindo
      const bicho = imagem([312, 530], 'nuvenzinha-c3e', 0.46);
      this.tweens.add({ targets: bicho, x: bicho.x - 62 * escala, duration: 3800, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.tweens.add({ targets: bicho, y: bicho.y - 10, duration: 1100, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      const virado = imagem([54, 190], 'guardachuva-c3e', 0.42);
      this.tweens.add({ targets: virado, y: virado.y - 14, angle: 12, duration: 1600, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      for (let i = 0; i < 10; i++) {
        const [x, y] = onde([66 + ((i * 89) % 270), 90 + ((i * 137) % 380)]);
        const pingo = this.add.line(0, 0, x, y, x - 3 * escala, y + 12 * escala, 0xdce8ff).setOrigin(0).setLineWidth(1).setAlpha(0);
        this.tweens.add({ targets: pingo, y: 46 * escala, alpha: { from: 1, to: 0 }, duration: 900, delay: i * 170, repeat: -1 });
      }
      return;
    }
    if (areaDe(this.ilha) === 3) {
      // no deserto: o urubu rondando, o cacto boiando e a areia levada pelo vento
      const bicho = imagem([312, 540], 'corvo-c3d', 0.4);
      this.tweens.add({ targets: bicho, x: bicho.x - 66 * escala, duration: 3600, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.tweens.add({ targets: bicho, y: bicho.y - 12, duration: 900, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.time.addEvent({ delay: 160, loop: true, callback: () => bicho.setTexture(bicho.texture.key === 'corvo-c3d' ? 'corvo2-c3d' : 'corvo-c3d') });
      const cacto = imagem([52, 208], 'catavento-c3d', 0.42);
      this.tweens.add({ targets: cacto, y: cacto.y - 16, angle: 8, duration: 1500, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      for (let i = 0; i < 6; i++) {
        const grao = this.add.circle(...onde([60, 130 + i * 68]), 2.4 * escala, 0xd9b45e).setStrokeStyle(1, 0x7a5a30).setAlpha(0);
        this.tweens.add({ targets: grao, x: grao.x + 270 * escala, y: grao.y + (i % 2 ? 18 : -12), alpha: { from: 1, to: 0 }, duration: 3000, delay: i * 430, repeat: -1 });
      }
      return;
    }
    if (areaDe(this.ilha) === 2) {
      // na serra: pinguim passeando, floco girando e neve caindo
      const bicho = imagem([312, 526], 'corvo-c3c', 0.42);
      this.tweens.add({ targets: bicho, x: bicho.x - 64 * escala, duration: 3400, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.time.addEvent({ delay: 130, loop: true, callback: () => bicho.setTexture(bicho.texture.key === 'corvo-c3c' ? 'corvo2-c3c' : 'corvo-c3c') });
      const floco = imagem([52, 196], 'selo-c3c', 0.42);
      this.tweens.add({ targets: floco, angle: 360, duration: 7000, repeat: -1 });
      this.tweens.add({ targets: floco, y: floco.y + 22, duration: 1600, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      for (let i = 0; i < 7; i++) {
        const neve = this.add.circle(...onde([66 + i * 44, 86]), 2.6 * escala, 0xffffff).setStrokeStyle(1, 0x6a86a8).setAlpha(0);
        this.tweens.add({ targets: neve, y: neve.y + 230 * escala, x: neve.x + (i % 2 ? 24 : -24), alpha: { from: 1, to: 0 }, duration: 3600, delay: i * 520, repeat: -1 });
      }
      return;
    }
    if (areaDe(this.ilha) === 1) {
      // na mata: marimbondo passeando, cogumelo boiando e pinhas caindo
      const bicho = imagem([60, 180], 'abelha-c3b', 0.45);
      this.tweens.add({ targets: bicho, x: bicho.x + 100 * escala, duration: 3200, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.tweens.add({ targets: bicho, y: bicho.y - 18, duration: 700, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.time.addEvent({ delay: 90, loop: true, callback: () => bicho.setTexture(bicho.texture.key === 'abelha-c3b' ? 'abelha2-c3b' : 'abelha-c3b') });
      const cogumelo = imagem([346, 484], 'catavento-c3b', 0.42);
      this.tweens.add({ targets: cogumelo, y: cogumelo.y - 16, angle: 8, duration: 1400, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      for (let i = 0; i < 3; i++) {
        const pinha = imagem([70 + i * 130, 96], 'pinha-reforco', 0.8).setAlpha(0);
        this.tweens.add({ targets: pinha, y: pinha.y + 130 * escala, angle: 220, alpha: { from: 1, to: 0 }, duration: 2600, delay: i * 870, repeat: -1 });
      }
      return;
    }
    const luz = imagem([318, 110], 'faisca', 1.4);
    this.tweens.add({ targets: luz, alpha: 0.15, duration: 700, yoyo: true, repeat: -1 });
    for (const [p, atraso] of [[[222, 326], 0], [[244, 532], 900]] as const) {
      const bola = imagem([...p], 'bola-praia', 0.9);
      this.tweens.add({ targets: bola, y: bola.y - 9, angle: 25, duration: 1300, delay: atraso, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
    const gaivota = imagem([70, 190], 'corvo-c3', 0.42);
    this.tweens.add({ targets: gaivota, x: gaivota.x + 90 * escala, duration: 3600, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    this.tweens.add({ targets: gaivota, y: gaivota.y - 16, duration: 900, yoyo: true, repeat: -1, ease: 'sine.inOut' });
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
    const retrato = por(this.add.image(x, meio - 238, fase.retrato));
    let tamanho = fase.chefe === 'maestro' ? 0.42 : fase.chefe === 'granizo' || fase.chefe === 'zepelim' ? 0.4 : fase.chefe ? 0.5 : 1.05;
    if (fase.chefe && this.ilha > 5) tamanho = Math.min(tamanho, (110 * RESOLUCAO) / (retrato.width - 2 * folgaDe(fase.retrato) * RESOLUCAO));
    retrato.setScale(tamanho / RESOLUCAO);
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
    // com o atalho de teste, os dois botões dividem a linha para caber no quadro
    const testar = ATALHO_DO_CHEFE && !!fase.chefe;
    novo(testar ? x - 82 : x, meio + 270, 'Fechar', fechar, false, testar ? 136 : 160);
    if (testar) novo(x + 76, meio + 270, 'Testar chefão', () => this.jogar(indice, true), false, 164);
  }
}
