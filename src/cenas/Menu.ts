/** Galpão dos correios: a tela inicial, com as abas Cartas, Aventura e Ajustes. */
import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, CORES } from '../config';
import { criarTexturas } from '../arte';
import { enquadrar, escrever, botao, margens } from '../ui';
import { som } from '../som';
import { opcoes, salvarOpcoes } from '../opcoes';
import { transicao, atualizarGrao } from '../tela';
import { mostrarHistoria, ABERTURA, PRIMEIRO_MACO, SEGUNDO_MACO, TERCEIRO_MACO, QUARTO_MACO, ULTIMA_ENTREGA } from '../historia';
import { aviaoGrande } from '../arte';
import { animarAviao } from '../animacoes';
import { AVIOES } from '../jogador';
import { meuAviao, minhaEquipe } from '../equipe';
import { mostrarAvioes } from '../seletor';
import { concluida, jaViu, marcarVista, totalDeEstrelas, capituloAberto } from '../progresso';
import { FASES, ILHAS, fimDe, capituloDe } from '../fases';
import { sessao } from '../rede/sessao';
import { baixarSave, carregarSave } from '../save';
import { instalar } from '../instalar';
import { abrirSom, perguntarMao } from '../janelas';
import { fixarAltura } from '../tela';

export class Menu extends Phaser.Scene {
  private altura = 0;
  /** aviso para mostrar nos Ajustes depois de recarregar o menu */
  private recado = '';
  /** sala do link de convite, guardada até a pessoa responder qual é a mão */
  private convite = '';

  constructor() {
    super('menu');
  }

  create() {
    criarTexturas(this);
    fixarAltura(this.game, null);
    // convite pelo link: vai direto para a sala
    const convite = new URLSearchParams(location.search).get('sala')?.toUpperCase();
    if (convite && /^[A-Z]{5}$/.test(convite)) {
      history.replaceState(null, '', location.pathname + location.hash);
      this.convite = convite;
    }
    if (this.convite && opcoes.mao) return this.irAoConvite();
    som.musica('passeio');
    som.abaixar(false);
    const altura = (this.altura = enquadrar(this));
    const meio = LARGURA / 2;
    const base = margens(this).base;
    const topo = margens(this).topo;
    const refazer = () => this.scene.restart();
    this.scale.once('resize', refazer);
    this.events.once('shutdown', () => this.scale.off('resize', refazer));

    this.add.image(0, 0, 'hangar').setOrigin(0).setDisplaySize(LARGURA, altura);
    const claro = (x: number, y: number, texto: string, tamanho: number, fonte?: string) =>
      escrever(this, x, y, texto, tamanho, fonte, CORES.creme).setStroke(CORES.tinta, tamanho > 30 ? 10 : 5);

    // placa do alto
    this.add.rectangle(meio, 34 + topo, 370, 44, 0x2b1d17, 0.8).setStrokeStyle(2, 0xc9a46a);
    const voando = meuAviao();
    escrever(this, 108, 34 + topo, `${AVIOES[voando].ela ? 'Carteira' : 'Carteiro'} ${AVIOES[voando].nome}`, 16, 'Rye', CORES.creme);
    escrever(this, 318, 34 + topo, `★ ${totalDeEstrelas()}/${FASES.filter((f) => capituloAberto(capituloDe(f.ilha))).length * 3}`, 18, 'Quicksand', '#FFD85C');

    claro(meio, altura * 0.155, 'ArCrafit', 62, 'Rye').setShadow(4, 6, 'rgba(20,10,18,.6)');
    const recuperados = ILHAS.filter((_, i) => concluida(fimDe(i))).length;
    this.add.rectangle(meio, altura * 0.155 + 76, 270, 52, 0xfff6e0).setStrokeStyle(4, 0x2b1d17);
    escrever(this, meio, altura * 0.155 + 64, 'Cartas roubadas', 17, 'Rye', '#B8432F');
    escrever(this, meio, altura * 0.155 + 88, `maços recuperados: ${recuperados} de ${ILHAS.length}`, 13);

    this.add.ellipse(meio, altura * 0.5 + 100, 210, 40, 0x140d18, 0.45);
    const roupa = minhaEquipe().roupas[voando];
    const aviao = this.add.image(meio, altura * 0.5, aviaoGrande(this, voando, roupa)).setScale(1 / RESOLUCAO);
    animarAviao(this, aviao, voando, { efeitos: true, piscar: aviaoGrande(this, voando, roupa, true) });

    const paraOMapa = () => transicao(() => this.scene.start('mapa'));
    const iniciar = () => {
      som.ligar(); // o navegador só libera o som depois de um toque
      if (jaViu('abertura')) return paraOMapa();
      // na primeira vez, escolhe quem vai viver a história
      mostrarAvioes(this, () =>
        mostrarHistoria(this, altura, ABERTURA, () => {
          marcarVista('abertura');
          paraOMapa();
        }),
      );
    };
    // na primeira vez, pergunta a mão antes de qualquer partida
    const comMao = (depois: () => void) => {
      som.ligar();
      if (opcoes.mao) depois();
      else perguntarMao(this, altura, depois);
    };
    botao(this, meio, altura - 188 - base, 'Iniciar', () => {
      sessao.sair();
      comMao(iniciar);
    }, true, 250);
    botao(this, meio, altura - 121 - base, 'Jogar com um amigo', () => {
      comMao(() => transicao(() => this.scene.start('sala', {})));
    }, false, 250);
    this.input.keyboard!.once('keydown-ENTER', () => comMao(iniciar));

    this.barra(base);
    if (this.recado) this.painelAjustes(this.recado);
    this.recado = '';
    if (this.convite) perguntarMao(this, altura, () => this.irAoConvite());
  }

  private irAoConvite() {
    const codigo = this.convite;
    this.convite = '';
    this.scene.start('sala', { codigo });
  }

  private barra(base: number) {
    const y = this.altura - 44 - base;
    this.add.rectangle(LARGURA / 2, y + base / 2, LARGURA, 88 + base, 0x4a2c25).setStrokeStyle(3, 0x2b1d17);
    const aba = (x: number, nome: string, icone: string, ativa: boolean, abrir: () => void) => {
      const fundo = this.add
        .rectangle(x, ativa ? y - 8 : y, 76, ativa ? 92 : 76, ativa ? 0xb8432f : 0x6b4438)
        .setStrokeStyle(3, ativa ? 0xf2e3c2 : 0x2b1d17);
      this.add.image(x, y - (ativa ? 20 : 12), icone).setScale(0.95 / RESOLUCAO);
      escrever(this, x, y + 20, nome, 13, 'Rye', CORES.creme);
      fundo.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        som.clique();
        abrir();
      });
    };
    const abrir = (cena: string) => () => transicao(() => this.scene.start(cena, {}));
    aba(42, 'Cartas', 'carta', false, () => this.painelCartas());
    aba(121, 'Hangar', 'aba-hangar', false, abrir('oficina'));
    aba(200, 'Aventura', 'hab-dobraduras', true, () => {});
    aba(279, 'Arquivo', 'aba-arquivo', false, abrir('arquivo'));
    aba(358, 'Ajustes', 'engrenagem', false, () => this.painelAjustes());
  }

  /** Quadro por cima do menu; devolve como fechá-lo. */
  private painel(titulo: string, altura: number) {
    const meio = this.altura / 2;
    const pecas: { destroy(): void }[] = [
      this.add.rectangle(LARGURA / 2, meio, LARGURA, this.altura, 0x140d18, 0.75).setDepth(20).setInteractive(),
      this.add.rectangle(LARGURA / 2, meio, 340, altura, 0xfff6e0).setStrokeStyle(6, 0x2b1d17).setDepth(21),
      escrever(this, LARGURA / 2, meio - altura / 2 + 38, titulo, 26, 'Rye', '#B8432F').setDepth(22),
    ];
    const fechar = () => {
      for (const p of pecas) p.destroy();
    };
    const voltar = botao(this, LARGURA / 2, meio + altura / 2 - 46, 'Fechar', fechar, false, 200, 22);
    pecas.push({ destroy: voltar.destruir });
    return { meio, pecas, fechar };
  }

  private painelAjustes(aviso = '') {
    const { meio, pecas } = this.painel('Ajustes', 610);
    const rotuloMao = () => (opcoes.mao === 'canhoto' ? 'Mão: canhoto' : 'Mão: destro');
    const rotuloFilme = () => (opcoes.efeitos ? 'Filme: sim' : 'Filme: não');
    const item = (dy: number, rotulo: string, aoTocar: () => void) => {
      const b = botao(this, LARGURA / 2, meio + dy, rotulo, aoTocar, false, 220, 22);
      pecas.push({ destroy: b.destruir });
      return b;
    };
    item(-186, 'Som', () => abrirSom(this, this.altura));
    const botaoMao = item(-124, rotuloMao(), () => {
      opcoes.mao = opcoes.mao === 'canhoto' ? 'destro' : 'canhoto';
      salvarOpcoes();
      botaoMao.texto.setText(rotuloMao());
    });
    const botaoFilme = item(-62, rotuloFilme(), () => {
      opcoes.efeitos = !opcoes.efeitos;
      salvarOpcoes();
      atualizarGrao();
      botaoFilme.texto.setText(rotuloFilme());
    });
    const recado = escrever(this, LARGURA / 2, meio + 188, aviso || 'Guarde o save para não perder o progresso.', 13)
      .setWordWrapWidth(310)
      .setDepth(23);
    pecas.push(recado);
    const avisar = (texto: string) => recado.active && recado.setText(texto);
    item(0, 'Instalar o jogo', () => avisar(instalar()));
    item(66, 'Baixar save', () => baixarSave(avisar));
    item(128, 'Carregar save', () =>
      carregarSave((deu) => {
        if (!this.scene.isActive()) return;
        if (!deu) return void avisar('Esse arquivo não é um save do jogo.');
        this.recado = 'Save carregado.';
        this.scene.restart();
      }),
    );
  }

  private painelCartas() {
    const { meio, pecas, fechar } = this.painel('Cartas roubadas', 564);
    ILHAS.forEach(({ nome }, i) => {
      const y = meio - 182 + i * 66;
      const achado = concluida(fimDe(i));
      pecas.push(
        this.add.rectangle(LARGURA / 2, y, 296, 58, achado ? 0xdcefee : 0xe9dcc0).setStrokeStyle(3, 0x2b1d17).setDepth(22),
        this.add.image(80, y, achado ? 'carta' : 'cadeado').setScale(1 / RESOLUCAO).setDepth(23),
        escrever(this, LARGURA / 2 + 20, y - 10, nome, 16, 'Rye').setDepth(23),
        escrever(this, LARGURA / 2 + 20, y + 13, achado ? 'maço recuperado' : ['com o Maestro', 'com o Barão', 'com a Dona Gaveta', 'com o Mestre Rojão', 'com o Conde'][i], 13).setDepth(23),
      );
    });
    const rever = botao(this, LARGURA / 2, meio + 162, 'Rever a história', () => {
      fechar();
      const partes = [PRIMEIRO_MACO, SEGUNDO_MACO, TERCEIRO_MACO, QUARTO_MACO, ULTIMA_ENTREGA];
      const vistas = [...ABERTURA, ...partes.flatMap((p, i) => (concluida(fimDe(i)) ? p : []))];
      mostrarHistoria(this, this.altura, vistas, () => {});
    }, false, 250, 22);
    pecas.push({ destroy: rever.destruir });
  }
}
