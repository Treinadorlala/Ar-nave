/** Instalar o jogo na tela inicial do celular. */
type Pedido = Event & { prompt(): Promise<unknown> };

let pedido: Pedido | null = null;

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  pedido = e as Pedido;
});
addEventListener('appinstalled', () => (pedido = null));

export const instalado = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;

/** Devolve o que dizer à pessoa quando o navegador não abre o pedido sozinho. */
export function instalar(): string {
  if (instalado()) return 'O jogo já está instalado.';
  if (pedido) {
    void pedido.prompt();
    pedido = null;
    return '';
  }
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
    ? 'No iPhone: botão Compartilhar\ne depois "Adicionar à Tela de Início".'
    : 'No menu do navegador, toque em\n"Instalar app" ou "Adicionar à tela inicial".';
}
