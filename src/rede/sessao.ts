/** A partida a dois: quem é quem, o canal aberto e os aviões escolhidos. Dura entre as telas. */
import { abrirSala, entrarNaSala, type Canal, type Mensagem } from './canal';
import { alturaNatural } from '../tela';

export const TOTAL_DE_AVIOES = 3;
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

type Papel = 'anfitriao' | 'convidado';

export const sessao = {
  papel: null as Papel | null,
  codigo: '',
  canal: null as Canal | null,
  /** [avião de quem criou a sala, avião do amigo] */
  avioes: [0, 1] as [number, number],
  alturaAmigo: 800,
  /** a tela atual recebe as mensagens e os avisos de ligação */
  ouvir: (() => {}) as (m: Mensagem) => void,
  mudou: (() => {}) as (falha?: string) => void,
  desligar: (() => {}) as () => void,

  get conectado() {
    return !!this.canal;
  },

  enviar(m: Mensagem) {
    this.canal?.enviar(m);
  },

  criar() {
    this.sair();
    this.papel = 'anfitriao';
    this.codigo = Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => LETRAS[b % LETRAS.length]).join('');
    this.desligar = abrirSala(
      this.codigo,
      (canal) => {
        this.canal?.fechar(); // o mesmo amigo voltando
        this.adotar(canal);
      },
      () => {},
    );
  },

  entrar(codigo: string) {
    this.sair();
    this.papel = 'convidado';
    this.codigo = codigo;
    this.ligar();
  },

  ligar() {
    this.desligar = entrarNaSala(
      this.codigo,
      () => ({ t: 'ola', aviao: this.avioes[1], altura: alturaNatural() }),
      (canal) => this.adotar(canal),
      () => this.mudou('Não achei essa sala. Confira o código e se a tela dele está aberta.'),
    );
  },

  adotar(canal: Canal) {
    this.canal = canal;
    canal.ouvir = (m) => this.receber(m);
    canal.caiu = () => {
      if (this.canal !== canal) return;
      this.canal = null;
      this.mudou();
      if (this.papel === 'convidado') this.ligar(); // tenta voltar sozinho
    };
    this.mudou();
  },

  receber(m: Mensagem) {
    const aviao = Number.isInteger(m.aviao) && m.aviao >= 0 && m.aviao < TOTAL_DE_AVIOES ? (m.aviao as number) : null;
    if (this.papel === 'anfitriao' && (m.t === 'ola' || m.t === 'aviao')) {
      if (m.t === 'ola') this.alturaAmigo = Math.min(1000, Math.max(600, Number(m.altura) || 800));
      if (aviao !== null) this.avioes[1] = aviao === this.avioes[0] ? (aviao + 1) % TOTAL_DE_AVIOES : aviao;
      this.enviar({ t: 'sala', avioes: this.avioes });
      this.mudou();
    }
    if (this.papel === 'convidado' && m.t === 'sala') {
      this.avioes = [m.avioes[0], m.avioes[1]];
      this.mudou();
    }
    this.ouvir(m);
  },

  escolherAviao(aviao: number) {
    if (this.papel === 'convidado') {
      if (aviao === this.avioes[0]) return;
      this.avioes[1] = aviao;
      this.enviar({ t: 'aviao', aviao });
    } else {
      this.avioes[0] = aviao;
      if (this.avioes[1] === aviao) this.avioes[1] = (aviao + 1) % TOTAL_DE_AVIOES;
      this.enviar({ t: 'sala', avioes: this.avioes });
    }
    this.mudou();
  },

  sair() {
    this.canal?.enviar({ t: 'tchau' });
    this.canal?.fechar();
    this.canal = null;
    this.desligar();
    this.desligar = () => {};
    this.papel = null;
    this.avioes = [0, 1];
  },
};

addEventListener('pagehide', () => sessao.canal?.enviar({ t: 'tchau' }));
