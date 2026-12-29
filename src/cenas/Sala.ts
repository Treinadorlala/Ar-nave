/** Sala para jogar com um amigo, cada um no seu celular. */
import * as Phaser from 'phaser';
import { seletorDeEquipe, mostrarPoderes, mostrarRoupas } from '../seletor';
import { guardarEquipe, minhaEquipe, aviaoLiberado, comoLiberarAviao } from '../equipe';
import { texturaDaRoupa } from '../roupas';
import { LARGURA, RESOLUCAO, CORES } from '../config';
import { criarTexturas } from '../arte';
import { criarCenario } from '../cenario';
import { enquadrar, escrever, botao, margens } from '../ui';
import { som } from '../som';
import { transicao, fixarAltura } from '../tela';
import { AVIOES } from '../jogador';
import { sessao } from '../rede/sessao';

/** o que aconteceu com o botão "Ligar direto" */
type Tentativa = '' | 'tentando' | 'negado' | 'falhou';

export class Sala extends Phaser.Scene {
  private altura = 0;
  private pecas: { destroy(): void }[] = [];
  private campo: HTMLInputElement | null = null;
  /** o que já foi digitado, para não se perder se a tela for redesenhada */
  private digitado = '';
  private falha = '';
  private copiado = false;
  private direta: Tentativa = '';

  constructor() {
    super('sala');
  }

  init(dados: { codigo?: string }) {
    this.falha = '';
    this.copiado = false;
    this.direta = '';
    if (dados.codigo) sessao.entrar(dados.codigo);
  }

  create() {
    criarTexturas(this);
    fixarAltura(this.game, null);
    som.musica('passeio');
    som.abaixar(false);
    this.altura = enquadrar(this);
    this.pecas = [];
    this.campo = null;
    const cenario = criarCenario(this, () => this.altura, false);
    const mover = (_: number, delta: number) => cenario.mover(Math.min(delta / 1000, 0.05));
    // o teclado encolhe a tela: redesenhar nessa hora apagaria o campo e fecharia o teclado
    const refazer = () => {
      const digitando = this.campo && document.activeElement === this.campo;
      if (!digitando && Math.round(this.scale.height / RESOLUCAO) !== Math.round(this.altura)) return void this.scene.restart({});
      this.posicionarCampo();
    };
    this.events.on('update', mover);
    this.scale.on('resize', refazer);
    window.visualViewport?.addEventListener('resize', this.posicionarCampo);
    // as teclas do jogo não podem roubar as letras do código
    this.input.keyboard!.disableGlobalCapture();

    sessao.mudou = (falha) => {
      this.falha = falha ?? '';
      this.desenhar();
    };
    sessao.ouvir = (m) => {
      if (m.t === 'fase') this.scene.start('convidado', m);
    };
    this.events.once('shutdown', () => {
      this.events.off('update', mover);
      this.scale.off('resize', refazer);
      window.visualViewport?.removeEventListener('resize', this.posicionarCampo);
      this.input.keyboard!.enableGlobalCapture();
      this.campo?.remove();
      this.campo = null;
      this.soltarTela();
      sessao.mudou = () => {};
      sessao.ouvir = () => {};
    });
    this.desenhar();
  }

  private desenhar() {
    for (const p of this.pecas) p.destroy();
    this.pecas = [];
    const meio = LARGURA / 2;
    const { topo, base } = margens(this);
    const por = <T extends { destroy(): void }>(o: T) => {
      this.pecas.push(o);
      return o;
    };
    const texto = (y: number, t: string, tamanho: number, fonte = 'Quicksand', cor: string = CORES.tinta) =>
      por(escrever(this, meio, y, t, tamanho, fonte, cor)).setWordWrapWidth(310);
    const novo = (y: number, rotulo: string, acao: () => void, principal = false, x = meio, largura = 260) => {
      const b = botao(this, x, y, rotulo, () => {
        som.ligar();
        acao();
      }, principal, largura);
      this.pecas.push({ destroy: b.destruir });
    };

    por(this.add.rectangle(meio, 40 + topo, 290, 50, 0xb8432f)).setStrokeStyle(4, 0x2b1d17);
    texto(40 + topo, 'Voar em grupo', 24, 'Rye', CORES.nuvem);
    por(this.add.rectangle(meio, this.altura / 2 + 4, 344, 548, 0xfff6e0)).setStrokeStyle(6, 0x2b1d17);
    const alto = this.altura / 2 - 250;

    if (!sessao.papel) {
      texto(alto + 40, 'Até 3, cada um no seu celular, no mesmo céu.', 15);
      novo(alto + 115, 'Criar sala', () => {
        sessao.criar();
        this.desenhar();
      }, true);
      texto(alto + 200, 'ou entre com o código do amigo', 15);
      this.pedirCodigo();
      novo(alto + 320, 'Entrar', () => this.entrar());
      texto(alto + 390, this.falha, 14, 'Quicksand', '#B8432F');
    } else {
      this.tirarCampo();
      const dono = sessao.papel === 'anfitriao';
      texto(alto - 2, dono ? 'Código da sala' : 'Sala', 15);
      texto(alto + 36, sessao.codigo, 46, 'Rye', '#B8432F');
      const ligacao = () =>
        `${!sessao.direto ? 'pela ponte' : sessao.retransmitido ? 'pelo servidor' : 'ligação direta'}${sessao.atraso ? `, ${sessao.atraso} ms` : ''}`;
      const situacao = () =>
        this.falha ||
          (sessao.conectado
            ? dono
              ? `${sessao.presentes.length + 1} de 3 na sala (${ligacao()})`
              : `Na sala, ${sessao.presentes.length + 1} de 3 (${ligacao()})`
            : dono
              ? 'Esperando os amigos entrarem...'
              : 'Procurando a sala...');
      const aviso = texto(alto + 78, situacao(), 14, 'Quicksand', sessao.conectado ? '#2F7F79' : '#B8432F');
      // na ponte, quem entrou pode tentar de novo com o botão "Ligar direto"
      const naPonte = !dono && sessao.conectado && !sessao.direto;
      const porque = () => {
        if (!sessao.motivo) return '';
        if (this.direta === 'tentando') return 'Tentando ligar direto...';
        if (this.direta === 'negado') return 'Sem a permissão do microfone não dá para tentar.';
        if (this.direta === 'falhou') return 'Não abriu desta vez. A ponte continua valendo.';
        return sessao.motivo === 'a rede está bloqueando' ? 'Ligar direto pede o microfone. Nada é gravado.' : `Direta fechada: ${sessao.motivo}`;
      };
      const detalhe = texto(alto + 94, porque(), 11, 'Quicksand', '#B8432F');
      // o atraso é medido a cada 2 s
      this.time.addEvent({
        delay: 1000,
        loop: true,
        callback: () => {
          if (!aviso.active) return;
          aviso.setText(situacao());
          detalhe.setText(porque());
        },
      });
      texto(alto + 110, 'Escolha o seu avião', 17, 'Rye');
      this.avioes(alto + 178, por);
      for (const p of seletorDeEquipe(this, sessao.avioes[dono ? 0 : sessao.lugar], alto + 262, 54, () => {
        sessao.avisarEquipe();
        this.desenhar();
      }))
        por(p);
      const meuModelo = sessao.avioes[dono ? 0 : sessao.lugar];
      const trocou = () => {
        sessao.avisarEquipe();
        this.desenhar();
      };
      novo(alto + 424, `Poderes ${minhaEquipe().poderes.length}/5`, () => mostrarPoderes(this, trocou), false, meio - 80, 146);
      novo(alto + 424, 'Roupas', () => mostrarRoupas(this, meuModelo, trocou), false, meio + 80, 146);
      if (dono && sessao.conectado) {
        const cheia = sessao.presentes.length === 2;
        // os dois botões dividem a largura do cartão, sem encostar na borda de baixo
        novo(alto + 486, 'Escolher fase', () => transicao(() => this.scene.start('mapa')), true, cheia ? meio : meio - 64, cheia ? 260 : 192);
        if (!cheia) novo(alto + 486, this.copiado ? 'Copiado!' : 'Convidar', () => this.copiar(), false, meio + 100, 120);
      } else if (dono) novo(alto + 486, this.copiado ? 'Link copiado!' : 'Copiar convite', () => this.copiar());
      else if (naPonte) novo(alto + 484, this.direta === 'tentando' ? 'Tentando...' : 'Ligar direto', () => void this.ligarDireto());
      else if (sessao.conectado) texto(alto + 486, 'Esperando o amigo escolher a fase.', 16);
      else if (this.falha) novo(alto + 486, 'Tentar de novo', () => {
        this.falha = '';
        sessao.ligar();
        this.desenhar();
      });
    }

    // em tela baixa o botão desce um pouco para não raspar no cartão
    novo(Math.min(this.altura - 30, Math.max(this.altura - 52 - base, this.altura / 2 + 312)), sessao.papel ? 'Sair da sala' : 'Voltar', () => {
      sessao.sair();
      this.tirarCampo();
      transicao(() => this.scene.start('menu'));
    });
  }

  private avioes(y: number, por: <T extends { destroy(): void }>(o: T) => T) {
    const dono = sessao.papel === 'anfitriao';
    const meu = dono ? 0 : sessao.lugar;
    const outros = (dono || sessao.conectado ? [0, ...sessao.presentes] : []).filter((l) => l !== meu).map((l) => sessao.avioes[l]);
    AVIOES.forEach((aviao, i) => {
      // seis em cima e cinco embaixo, cada fileira centrada
      const fileira = Math.floor(i / 6);
      const x = LARGURA / 2 + ((i % 6) - (Math.min(6, AVIOES.length - fileira * 6) - 1) / 2) * 56;
      const alto = y - 30 + fileira * 56;
      const escolhido = (dono || meu > 0) && sessao.avioes[meu] === i;
      const usado = outros.includes(i);
      const livre = aviaoLiberado(i);
      const fundo = por(this.add.rectangle(x, alto, 53, 52, escolhido ? 0xffd85c : 0xe9dcc0)).setStrokeStyle(escolhido ? 5 : 3, 0x2b1d17);
      const img = por(this.add.image(x, alto - 8, texturaDaRoupa(i, usado || !livre ? 0 : minhaEquipe().roupas[i]))).setScale(0.28 / RESOLUCAO).setAlpha(usado ? 0.35 : 1);
      if (!livre && !usado) img.setTint(0x555a72);
      por(escrever(this, x, alto + 17, usado ? 'amigo' : livre ? aviao.nome : comoLiberarAviao(i), usado || livre ? 8 : 6.5, 'Rye')).setWordWrapWidth(55).setLineSpacing(-3);
      fundo.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        if ((usado && !dono) || !livre) return;
        som.clique();
        guardarEquipe({ aviao: i });
        sessao.escolherAviao(i);
      });
    });
  }

  private async ligarDireto() {
    if (this.direta === 'tentando') return;
    this.direta = 'tentando';
    this.desenhar();
    const redesenhar = (como: Tentativa) => {
      this.direta = como;
      if (this.scene.isActive()) this.desenhar();
    };
    try {
      await sessao.ligarDireto();
    } catch {
      return redesenhar('negado');
    }
    this.time.delayedCall(15_000, () => this.direta === 'tentando' && redesenhar('falhou'));
  }

  private entrar() {
    const codigo = (this.campo?.value ?? '').toUpperCase().replace(/[^A-Z]/g, '');
    if (codigo.length !== 5) {
      this.falha = 'O código tem 5 letras.';
      return this.desenhar();
    }
    this.tirarCampo();
    sessao.entrar(codigo);
    this.desenhar();
  }

  /** Campo de texto de verdade por cima do jogo, para o celular abrir o teclado. */
  private pedirCodigo() {
    if (this.campo) return;
    const campo = (this.campo = document.createElement('input'));
    campo.maxLength = 5;
    campo.autocomplete = 'off';
    campo.autocapitalize = 'characters';
    campo.enterKeyHint = 'go';
    campo.setAttribute('aria-label', 'Código da sala');
    campo.placeholder = 'ABCDE';
    campo.value = this.digitado;
    campo.oninput = () => (this.digitado = campo.value);
    campo.onkeydown = (e) => {
      if (e.key === 'Enter') this.entrar();
    };
    // prende o tamanho do jogo antes de o teclado abrir
    campo.onfocus = () => {
      const caixa = document.getElementById('jogo')!;
      if (caixa.style.height) return;
      caixa.style.width = `${caixa.clientWidth}px`;
      caixa.style.height = `${caixa.clientHeight}px`;
    };
    // espera o teclado terminar de fechar antes de soltar
    campo.onblur = () =>
      setTimeout(() => {
        if (document.activeElement !== this.campo) this.soltarTela();
      }, 600);
    document.body.append(campo);
    this.posicionarCampo();
  }

  /** Põe o campo no lugar dele no quadro; se o teclado cobrir, sobe o campo. */
  private posicionarCampo = () => {
    const campo = this.campo;
    if (!campo) return;
    const caixa = this.game.canvas.getBoundingClientRect();
    const fator = caixa.width / LARGURA;
    const altura = 46 * fator;
    const visivel = window.visualViewport;
    const limite = (visivel ? visivel.offsetTop + visivel.height : innerHeight) - altura - 12;
    const top = Math.min(caixa.top + (this.altura / 2 - 250 + 232) * fator, limite);
    campo.style.cssText =
      `position:fixed;left:${caixa.left + 80 * fator}px;top:${top}px;` +
      `width:${240 * fator}px;height:${altura}px;box-sizing:border-box;text-align:center;text-transform:uppercase;` +
      `font:700 ${26 * fator}px Quicksand,sans-serif;letter-spacing:${6 * fator}px;border:${3 * fator}px solid #2B1D17;border-radius:8px;background:#fff;color:#2B1D17`;
  };

  private soltarTela() {
    const caixa = document.getElementById('jogo')!;
    if (!caixa.style.height) return;
    caixa.style.width = caixa.style.height = '';
    dispatchEvent(new Event('resize'));
  }

  private tirarCampo() {
    this.campo?.remove();
    this.campo = null;
    this.digitado = '';
    this.soltarTela();
  }

  private copiar() {
    const link = `${location.origin}${location.pathname}?sala=${sessao.codigo}`;
    const pronto = () => {
      this.copiado = true;
      this.desenhar();
    };
    if (navigator.share) void navigator.share({ title: 'Voa comigo no ArKraft', url: link }).catch(() => {});
    else void navigator.clipboard?.writeText(link).then(pronto, () => {});
  }
}
