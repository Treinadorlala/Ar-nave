/** A partida em grupo (até 3): quem senta onde, os canais abertos e os aviões. Dura entre as telas. */
import { abrirSala, entrarNaSala, pedirMicrofone, type Canal, type Mensagem } from './canal';
import { alturaNatural } from '../tela';
import { AVIOES } from '../jogador';
import { grupo, minhaEquipe, meuAviao, validarEquipe, type Equipe } from '../equipe';

export const LUGARES = 3;
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
/** identifica este aparelho, para quem cair voltar ao mesmo lugar */
const EU = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => (b % 36).toString(36)).join('');

type Papel = 'anfitriao' | 'convidado';
const valido = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < AVIOES.length;

export const sessao = {
  papel: null as Papel | null,
  codigo: '',
  /** convidado: o canal até quem criou a sala */
  canal: null as Canal | null,
  /** anfitrião: os canais dos amigos, por lugar (o lugar 0 é o dele) */
  amigos: [null, null, null] as (Canal | null)[],
  donos: ['', '', ''],
  alturas: [800, 800, 800],
  equipes: [validarEquipe(null), validarEquipe(null), validarEquipe(null)] as Equipe[],
  /** o meu lugar */
  lugar: 0,
  /** lugares dos amigos ligados agora */
  presentes: [] as number[],
  avioes: [0, 1, 2],
  /** a tela atual recebe as mensagens e os avisos de ligação */
  ouvir: (() => {}) as (m: Mensagem, de: number) => void,
  mudou: (() => {}) as (falha?: string) => void,
  desligar: (() => {}) as () => void,

  get conectado() {
    return this.papel === 'convidado' ? !!this.canal : this.presentes.length > 0;
  },

  /** A ligação de todos é direta? (pela ponte os quadros vão mais devagar) */
  get direto() {
    return [this.canal, ...this.amigos].every((c) => !c || c.direto);
  },

  /** Alguém está passando pelo servidor de retransmissão? */
  get retransmitido() {
    return [this.canal, ...this.amigos].some((c) => c?.retransmitido);
  },

  /** O pior atraso entre os celulares ligados, em ms (0 enquanto não mediu). */
  get atraso() {
    return Math.max(0, ...[this.canal, ...this.amigos].map((c) => c?.atraso ?? 0));
  },

  /** Convidado na ponte: por que o caminho direto não abriu (vazio se está direto). */
  get motivo() {
    return this.canal?.motivo?.() ?? '';
  },

  /** desliga o microfone pedido para a ligação direta */
  soltarMicrofone: (() => {}) as () => void,

  /** Convidado na ponte: pede o microfone (o endereço local aparece) e tenta o direto de novo. */
  async ligarDireto() {
    const soltar = await pedirMicrofone();
    this.soltarMicrofone = soltar;
    setTimeout(soltar, 15_000);
    this.canal?.religar?.();
  },

  /** Convidado: manda ao anfitrião. Anfitrião: manda a um lugar ou a todos. */
  enviar(m: Mensagem, lugar?: number) {
    if (this.papel === 'convidado') this.canal?.enviar(m);
    else if (lugar !== undefined) this.amigos[lugar]?.enviar(m);
    else for (const c of this.amigos) c?.enviar(m);
  },

  criar() {
    this.sair();
    this.papel = 'anfitriao';
    grupo.naSala = true;
    this.avioes[0] = meuAviao();
    this.avioes = [this.avioes[0], ...[0, 1, 2].filter((a) => a !== this.avioes[0])].slice(0, LUGARES);
    this.codigo = Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => LETRAS[b % LETRAS.length]).join('');
    this.desligar = abrirSala(this.codigo, (canal) => this.chegou(canal), () => {});
  },

  /** Anfitrião: o amigo ganha um lugar quando diz quem é. */
  chegou(canal: Canal) {
    let lugar = 0;
    canal.ouvir = (m) => {
      if (!lugar) {
        if (m.t !== 'ola') return;
        const id = String(m.id);
        lugar = this.donos.indexOf(id);
        if (lugar < 1) lugar = [1, 2].find((l) => !this.amigos[l]) ?? 0;
        if (!lugar) {
          canal.enviar({ t: 'cheia' });
          setTimeout(() => canal.fechar(), 800);
          return;
        }
        this.donos[lugar] = id;
        this.amigos[lugar]?.fechar(); // o mesmo amigo voltando
        this.amigos[lugar] = canal;
        const meu = lugar;
        canal.caiu = () => {
          if (this.amigos[meu] !== canal) return;
          this.amigos[meu] = null;
          this.contar();
          this.mudou();
        };
      }
      this.receber(m, lugar);
    };
  },

  /** Anfitrião: avisa a todos quem está na sala e com qual avião. */
  contar() {
    this.presentes = [1, 2].filter((l) => this.amigos[l]);
    for (const l of this.presentes) this.enviar({ t: 'sala', avioes: this.avioes, lugar: l, presentes: this.presentes }, l);
  },

  entrar(codigo: string) {
    this.sair();
    this.papel = 'convidado';
    grupo.naSala = true;
    this.codigo = codigo;
    this.ligar();
  },

  ligar() {
    this.desligar = entrarNaSala(
      this.codigo,
      () => ({ t: 'ola', id: EU, aviao: this.lugar ? this.avioes[this.lugar] : meuAviao(), altura: alturaNatural(), equipe: minhaEquipe() }),
      (canal) => {
        this.canal = canal;
        if (canal.direto) this.soltarMicrofone();
        canal.ouvir = (m) => this.receber(m, 0);
        canal.caiu = () => {
          if (this.canal !== canal) return;
          this.canal = null;
          this.mudou();
          if (this.papel === 'convidado') this.ligar(); // tenta voltar sozinho
        };
        this.mudou();
      },
      () => this.mudou('Não achei essa sala. Confira o código e se a tela dele está aberta.'),
    );
  },

  /** Avião que ninguém mais está usando, de preferência o pedido. */
  livre(pedido: number, lugar: number) {
    const usados = [0, ...this.presentes, 1, 2].filter((l) => l !== lugar && (l === 0 || this.amigos[l])).map((l) => this.avioes[l]);
    return valido(pedido) && !usados.includes(pedido) ? pedido : [0, 1, 2].find((a) => !usados.includes(a))!;
  },

  receber(m: Mensagem, de: number) {
    if (this.papel === 'anfitriao' && (m.t === 'ola' || m.t === 'aviao')) {
      if (m.t === 'ola') this.alturas[de] = Math.min(1000, Math.max(600, Number(m.altura) || 800));
      this.equipes[de] = validarEquipe(m.equipe);
      this.avioes[de] = this.livre(valido(m.aviao) ? m.aviao : this.avioes[de], de);
      this.contar();
      this.mudou();
    }
    if (this.papel === 'convidado' && m.t === 'sala') {
      this.avioes = [...m.avioes];
      this.lugar = m.lugar;
      this.presentes = [...m.presentes];
      this.mudou();
    }
    if (this.papel === 'convidado' && m.t === 'cheia') {
      this.sair();
      this.mudou('Essa sala já está cheia.');
      return;
    }
    this.ouvir(m, de);
  },

  escolherAviao(aviao: number) {
    if (this.papel === 'convidado') {
      this.enviar({ t: 'aviao', aviao, equipe: minhaEquipe() });
    } else {
      this.avioes[0] = aviao;
      // quem estava com ele passa para outro
      for (const l of this.presentes) if (this.avioes[l] === aviao) this.avioes[l] = this.livre(-1, l);
      this.contar();
    }
    this.mudou();
  },

  /** Convidado: trocou de piloto ou equipamento na sala. */
  avisarEquipe() {
    if (this.papel === 'convidado') this.enviar({ t: 'aviao', aviao: this.avioes[this.lugar], equipe: minhaEquipe() });
  },

  sair() {
    for (const c of [this.canal, ...this.amigos]) {
      c?.enviar({ t: 'tchau' });
      c?.fechar();
    }
    this.canal = null;
    this.amigos = [null, null, null];
    this.donos = ['', '', ''];
    this.presentes = [];
    this.desligar();
    this.desligar = () => {};
    this.soltarMicrofone();
    this.papel = null;
    grupo.naSala = false;
    this.lugar = 0;
    this.avioes = [0, 1, 2];
  },
};

addEventListener('pagehide', () => sessao.enviar({ t: 'tchau' }));
