/**
 * Servidor de retransmissão (TURN) para quando os celulares não conseguem se falar direto, como
 * dois Androids no mesmo Wi-Fi. O endereço é o do Worker na conta do dono (servidor/COMO-CRIAR.md),
 * que entrega uma senha temporária; o segredo fica na Cloudflare. Vazio = sem retransmissão.
 */
// fora do site publicado (desenvolvimento e testes) não usa o servidor, para não gastar a cota
export const ENDERECO = import.meta.env.DEV ? '' : 'https://arkraft-turn.arkraft-jogos.workers.dev';

declare global {
  interface Window {
    /** para testes: outro endereço de senha, e usar só o caminho pelo servidor */
    TURN_URL?: string;
    SO_RETRANSMISSAO?: boolean;
  }
}

export const temRetransmissao = () => !!(window.TURN_URL ?? ENDERECO);

/** Pede a senha; se o servidor não responder logo, segue sem ele. */
export async function buscarServidores(): Promise<RTCIceServer[] | null> {
  const desistir = new AbortController();
  const prazo = setTimeout(() => desistir.abort(), 3500);
  try {
    const r = await fetch(window.TURN_URL ?? ENDERECO, { signal: desistir.signal, cache: 'no-store' });
    const { iceServers } = await r.json();
    // a porta 53 é barrada pelos navegadores e só atrasa a ligação
    const lista = ([iceServers].flat() as RTCIceServer[])
      .map((s) => ({ ...s, urls: [s.urls].flat().filter((u) => !/:53(\?|$)/.test(u)) }))
      .filter((s) => s.urls.length);
    return lista.length ? lista : null;
  } catch {
    return null;
  } finally {
    clearTimeout(prazo);
  }
}
