/**
 * Liga dois celulares pelo código da sala: primeiro direto (PeerJS/WebRTC) e, se não abrir,
 * por uma ponte MQTT pública (mesmo caminho do App-bingo). Só passam dados da partida.
 */
import Peer, { type DataConnection, type PeerOptions } from 'peerjs';
import type { MqttClient } from 'mqtt';
import { buscarServidores, temRetransmissao } from './retransmissao';

export type Mensagem = { t: string; [chave: string]: any };

export type Canal = {
  /** ligação direta; pela ponte os quadros são mandados mais devagar */
  direto: boolean;
  /** a ligação direta está passando pelo servidor de retransmissão */
  retransmitido?: boolean;
  /** ida e volta até o outro celular, em ms (0 enquanto não mediu) */
  atraso: number;
  /** pela ponte, no celular de quem entrou: por que o caminho direto ainda não abriu */
  motivo?: () => string;
  /** pela ponte, no celular de quem entrou: tenta o caminho direto de novo, do zero */
  religar?: () => void;
  /** ainda há coisa na fila: melhor pular o próximo quadro que atrasar tudo */
  cheio(): boolean;
  enviar(m: Mensagem): void;
  ouvir: (m: Mensagem) => void;
  caiu: () => void;
  fechar(): void;
};

declare global {
  interface Window {
    /** para testes: outro servidor de encontro e outras pontes */
    OPCOES_PEER?: PeerOptions;
    PONTE_URLS?: string[];
    SEM_DIRETO?: boolean;
  }
}

const PONTES = () => window.PONTE_URLS ?? ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const idDaSala = (codigo: string) => `pipocanave-${codigo}`;
const topico = (codigo: string, resto: string) => `pipocanave/v1/${codigo}/${resto}`;
/** Pela ponte, o que não se repete sozinho vai com confirmação de entrega. */
const qos = (m: Mensagem) => ({ qos: ['q', 'e', 'oi', 'eco'].includes(m.t) ? (0 as const) : (1 as const) });
/** senha do servidor de retransmissão, quando há um (vale um dia) */
let servidores: RTCIceServer[] | null = null;

/** Busca a senha antes de começar; sem servidor configurado, começa na hora. */
function comServidores(comecar: () => void) {
  if (!temRetransmissao()) return comecar();
  void buscarServidores().then((lista) => {
    servidores = lista ?? servidores;
    comecar();
  });
}

function novoPeer(id?: string) {
  const opcoes: PeerOptions = { ...window.OPCOES_PEER };
  if (servidores) opcoes.config = { iceServers: servidores, iceTransportPolicy: window.SO_RETRANSMISSAO ? 'relay' : 'all' };
  return id ? new Peer(id, opcoes) : new Peer(opcoes);
}

/** O caminho escolhido passa pelo servidor de retransmissão? */
async function passaPeloServidor(pc: RTCPeerConnection) {
  const dados: any = await pc.getStats();
  let par: any;
  dados.forEach((d: any) => d.type === 'transport' && d.selectedCandidatePairId && (par = dados.get(d.selectedCandidatePairId)));
  if (!par) dados.forEach((d: any) => d.type === 'candidate-pair' && d.nominated && d.state === 'succeeded' && (par = d));
  return !!par && [par.localCandidateId, par.remoteCandidateId].some((id) => dados.get(id)?.candidateType === 'relay');
}

/** Manda um "oi" e desiste de quem ficou mudo (celular que some não avisa). */
function criarCanal(direto: boolean, mandar: (m: Mensagem) => void, desligar: () => void) {
  let ouvidoEm = Date.now();
  let vivo = true;
  const canal: Canal = {
    direto,
    atraso: 0,
    cheio: () => false,
    enviar: (m) => vivo && mandar(m),
    ouvir: () => {},
    caiu: () => {},
    fechar() {
      if (!vivo) return;
      vivo = false;
      clearInterval(pulso);
      desligar();
    },
  };
  const pulso = setInterval(() => {
    if (Date.now() - ouvidoEm > 12000) return morrer();
    canal.enviar({ t: 'oi', em: Math.round(performance.now()) });
  }, 2000);
  const morrer = () => {
    if (!vivo) return;
    canal.fechar();
    canal.caiu();
  };
  const chegou = (dado: unknown) => {
    if (!vivo || typeof dado !== 'object' || !dado || typeof (dado as Mensagem).t !== 'string') return;
    ouvidoEm = Date.now();
    if ((dado as Mensagem).t === 'tchau') return morrer();
    const m = dado as Mensagem;
    if (m.t === 'oi') {
      if (typeof m.em === 'number') canal.enviar({ t: 'eco', em: m.em });
    } else if (m.t === 'eco') canal.atraso = Math.max(1, Math.round(performance.now() - Number(m.em)));
    else canal.ouvir(m);
  };
  return { canal, chegou, morrer };
}

function direto(c: DataConnection) {
  // texto pronto: empacotar em JSON custa ao celular umas 20 vezes menos que o formato padrão do PeerJS
  const texto = c.serialization === 'raw';
  const k = criarCanal(true, (m) => void (c.open && c.send(texto ? JSON.stringify(m) : m)), () => {
    clearInterval(olheiro);
    setTimeout(() => c.close(), 300);
  });
  const olhar = () => c.peerConnection && void passaPeloServidor(c.peerConnection).then((sim) => (k.canal.retransmitido = sim), () => {});
  const olheiro = setInterval(olhar, 3000);
  olhar();
  k.canal.cheio = () => (c.dataChannel?.bufferedAmount ?? 0) > 24_000;
  c.on('data', (d) => k.chegou(typeof d === 'string' ? lerJSON(d) : d));
  c.on('close', k.morrer);
  return k.canal;
}

async function ligarServidores() {
  const { default: mqtt } = await import('mqtt');
  return PONTES().map((url) => mqtt.connect(url, { reconnectPeriod: 4000, connectTimeout: 8000 }));
}

const lerJSON = (m: { toString(): string; length: number }) => {
  try {
    return m.length < 120_000 ? JSON.parse(m.toString()) : null;
  } catch {
    return null;
  }
};

/**
 * O navegador esconde o endereço local atrás de um nome em código que um Android não decifra do
 * outro; para página com permissão de microfone ele mostra o endereço. Nada é gravado.
 */
export async function pedirMicrofone() {
  const fluxo = await navigator.mediaDevices.getUserMedia({ audio: true });
  return () => fluxo.getTracks().forEach((t) => t.stop());
}

/** Quem cria a sala. `chegou` é chamado a cada amigo (ou reconexão). */
export function abrirSala(codigo: string, chegou: (c: Canal) => void, problema: (texto: string) => void) {
  let fechada = false;
  let peer: Peer | null = null;
  let clientes: MqttClient[] = [];
  const pelaPonte = new Map<string, ReturnType<typeof criarCanal>>();

  const escutarDireto = () => {
    if (fechada || window.SEM_DIRETO) return;
    peer = novoPeer(idDaSala(codigo));
    peer.on('connection', (c) => c.on('open', () => chegou(direto(c))));
    peer.on('disconnected', () => setTimeout(() => !fechada && peer && !peer.destroyed && peer.reconnect(), 3000));
    peer.on('error', (e) => {
      // sem servidor de encontro, a ponte continua valendo
      if ((e as { type?: string }).type !== 'peer-unavailable' && peer && !peer.open) {
        peer.destroy();
        setTimeout(escutarDireto, 4000);
      }
    });
  };
  comServidores(escutarDireto);
  // ao sair para mandar o código, o celular corta o registro: refaz assim que a tela voltar
  const voltou = () => {
    if (!document.hidden && peer?.disconnected && !peer.destroyed) peer.reconnect();
  };
  document.addEventListener('visibilitychange', voltou);

  void ligarServidores().then((lista) => {
    if (fechada) return lista.forEach((x) => x.end(true));
    clientes = lista;
    for (const cliente of clientes) {
      cliente.on('connect', () => cliente.subscribe(topico(codigo, 'org'), { qos: 1 }));
      cliente.on('message', (_, bruto) => {
        const d = lerJSON(bruto);
        if (!d || !/^[a-z0-9]{8,20}$/.test(d.de)) return;
        let k = pelaPonte.get(d.de);
        if (!k) {
          if (d.m?.t !== 'ola') return;
          let via = cliente;
          k = criarCanal(
            false,
            (m) => void via.publish(topico(codigo, `j/${d.de}`), JSON.stringify(m), qos(m)),
            () => pelaPonte.delete(d.de),
          );
          pelaPonte.set(d.de, k);
          chegou(k.canal);
        }
        k.chegou(d.m);
      });
    }
  }, () => problema('Sem a ponte reserva; só a ligação direta.'));

  return () => {
    fechada = true;
    document.removeEventListener('visibilitychange', voltou);
    for (const k of pelaPonte.values()) k.canal.fechar();
    setTimeout(() => {
      peer?.destroy();
      clientes.forEach((x) => x.end());
    }, 500);
  };
}

/** Quem entra com o código. Resolve quando a sala responde; devolve também como desistir. */
export function entrarNaSala(codigo: string, ola: () => Mensagem, ligou: (c: Canal) => void, falhou: () => void) {
  let acabou = false;
  let cancelado = false;
  let pelaPonte: Canal | null = null;
  let ponteViva = false;
  let peer: Peer | null = null;
  let clientes: MqttClient[] = [];
  let insistir: ReturnType<typeof setInterval> | undefined;
  let largar: ReturnType<typeof setTimeout> | undefined;
  let motivo = 'o encontro não respondeu';
  const limpar = () => {
    acabou = true;
    clearTimeout(reserva);
    clearTimeout(prazo);
  };
  const desistir = () => {
    cancelado = true;
    clearInterval(insistir);
    clearTimeout(largar);
    limpar();
    peer?.destroy();
    clientes.forEach((x) => x.end(true));
  };
  const prazo = setTimeout(() => {
    desistir();
    falhou();
  }, 22000);

  const desistirDoDireto = () => {
    clearTimeout(largar);
    largar = setTimeout(() => {
      if (!pelaPonte || !ponteViva) return;
      clearInterval(insistir);
      peer?.destroy();
    }, 45_000);
  };
  const religar = () => {
    if (cancelado || !ponteViva) return;
    clearInterval(insistir);
    peer?.destroy();
    comServidores(tentarDireto);
    desistirDoDireto();
  };

  const tentarDireto = () => {
    if (window.SEM_DIRETO) return;
    peer = novoPeer();
    let tentativa: DataConnection | null = null;
    let ligado = false;
    const chamar = () => {
      if (ligado || cancelado || !peer?.open || peer.destroyed) return;
      tentativa?.close();
      const c = (tentativa = peer.connect(idDaSala(codigo), { reliable: true, serialization: 'raw' }));
      // a sala respondeu e os dois estão procurando um caminho entre si: se não abrir, é a rede
      c.on('iceStateChanged', (estado) => {
        if (estado === 'checking' || estado === 'failed') motivo = 'a rede está bloqueando';
      });
      c.on('open', () => {
        if (ligado || cancelado || (acabou && !ponteViva)) return void c.close();
        ligado = true;
        clearInterval(insistir);
        // chegou depois da ponte: larga a ponte e segue pelo direto
        if (pelaPonte) pelaPonte.fechar();
        else clientes.forEach((x) => x.end(true));
        limpar();
        const canal = direto(c);
        ligou(canal);
        canal.enviar(ola());
      });
    };
    peer.on('open', () => {
      motivo = 'a sala não respondeu';
      chamar();
      clearInterval(insistir);
      insistir = setInterval(chamar, 9000);
    });
    peer.on('error', (e) => {
      if ((e as { type?: string }).type === 'peer-unavailable') motivo = 'a sala não estava no encontro';
    });
  };

  const tentarPonte = async () => {
    const lista = await ligarServidores();
    if (acabou) return lista.forEach((x) => x.end(true));
    clientes = lista;
    const id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join('');
    let escolhido: MqttClient | null = null; // o primeiro servidor por onde a sala responder
    let k: ReturnType<typeof criarCanal> | null = null;
    const publicar = (m: Mensagem) => {
      for (const x of escolhido ? [escolhido] : clientes) if (x.connected) x.publish(topico(codigo, 'org'), JSON.stringify({ de: id, m }), qos(m));
    };
    for (const cliente of clientes) {
      cliente.on('connect', () => cliente.subscribe(topico(codigo, `j/${id}`), { qos: 1 }, () => !escolhido && publicar(ola())));
      cliente.on('message', (_, bruto) => {
        const d = lerJSON(bruto);
        if (!d) return;
        if (!escolhido) {
          if (acabou) return;
          limpar();
          // o direto ainda pode abrir: mais um tempo antes de desistir dele
          desistirDoDireto();
          escolhido = cliente;
          clientes.filter((x) => x !== cliente).forEach((x) => x.end(true));
          k = criarCanal(false, publicar, () => {
            ponteViva = false;
            setTimeout(() => cliente.end(), 300);
          });
          k.canal.motivo = () => motivo;
          k.canal.religar = religar;
          pelaPonte = k.canal;
          ponteViva = true;
          ligou(k.canal);
        }
        if (cliente === escolhido) k!.chegou(d);
      });
    }
  };

  comServidores(() => !cancelado && !acabou && tentarDireto());
  const reserva = setTimeout(() => void tentarPonte().catch(() => {}), window.SEM_DIRETO ? 0 : 6000);
  return desistir;
}
