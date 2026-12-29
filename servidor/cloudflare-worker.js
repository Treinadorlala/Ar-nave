// ArKraft: entrega ao jogo uma senha temporária do servidor de retransmissão (TURN) da Cloudflare.
// Os segredos TURN_KEY_ID e TURN_KEY_API_TOKEN ficam no painel do Worker, nunca no jogo.
const JOGO = 'https://treinadorlala.github.io';

export default {
  async fetch(pedido, env) {
    const resposta = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ttl: 86400 }),
    });
    const origem = pedido.headers.get('Origin');

    // abrindo o endereço no navegador: só diz se está funcionando, sem mostrar a senha
    if (!origem) {
      return new Response(resposta.ok ? 'ArKraft: servidor funcionando' : `ArKraft: confira os dois segredos (erro ${resposta.status})`, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    // só o jogo recebe a senha
    const cabecalhos = { 'Access-Control-Allow-Origin': JOGO, 'Cache-Control': 'no-store', 'Content-Type': 'application/json' };
    if (origem !== JOGO || !resposta.ok) return new Response('{}', { status: origem !== JOGO ? 403 : 502, headers: cabecalhos });
    return new Response(await resposta.text(), { headers: cabecalhos });
  },
};
