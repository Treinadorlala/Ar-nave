/** Instalar o jogo na tela inicial: o banner da primeira visita e o botão dos Ajustes. */
type Pedido = Event & { prompt(): Promise<unknown> };

const CHAVE = 'pipoca.instalar';
// o Menu apaga o ?sala do endereço, então guarda como o link chegou
const chegada = new URL(location.href);

let pedido: Pedido | null = null;
let aoReceberPedido: (() => void) | null = null;
let banner: HTMLElement | null = null;

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  pedido = e as Pedido;
  aoReceberPedido?.();
});
addEventListener('appinstalled', () => {
  pedido = null;
  fechar();
});

export const instalado = () =>
  matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const ua = () => navigator.userAgent;
// o iPad novo se apresenta como Mac, mas tem tela de toque
const noIPhone = () => /iphone|ipad|ipod/i.test(ua()) || (/macintosh/i.test(ua()) && navigator.maxTouchPoints > 1);
const noCelular = () => noIPhone() || /android|mobile/i.test(ua());

/** Navegador de dentro de outro app (Instagram, Facebook…): não instala nada. */
const dentroDeApp = () =>
  /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|BytedanceWebview|Snapchat|LinkedInApp|MicroMessenger|GSA\/|; wv\)/i.test(ua()) ||
  (/iphone|ipad|ipod/i.test(ua()) && !/Safari\//.test(ua()));

/** O que fazer à mão quando o navegador não abre o pedido sozinho. */
function passos(): string {
  if (dentroDeApp()) return `Este app não instala jogos.\nAbra o link no ${noIPhone() ? 'Safari' : 'Chrome'}.`;
  if (noIPhone()) return 'Toque em Compartilhar (ou antes em ⋯)\ne em "Adicionar à Tela de Início".';
  return 'No menu do navegador (⋮ ou ≡), toque em\n"Instalar app" ou "Adicionar à tela inicial".';
}

function pedir() {
  void pedido!.prompt();
  pedido = null;
}

/** Devolve o que dizer à pessoa quando o navegador não abre o pedido sozinho. */
export function instalar(): string {
  if (instalado()) return 'O jogo já está instalado.';
  if (pedido) {
    pedir();
    return '';
  }
  return passos();
}

function jaConvidou() {
  try {
    return !!localStorage.getItem(CHAVE);
  } catch {
    return false;
  }
}

function fechar() {
  banner?.remove();
  banner = null;
  aoReceberPedido = null;
}

async function copiarLink(recado: HTMLElement) {
  const link = chegada.origin + chegada.pathname;
  try {
    await navigator.clipboard.writeText(link);
    recado.textContent = `Link copiado.\nCole no ${noIPhone() ? 'Safari' : 'Chrome'}.`;
  } catch {
    recado.textContent = link;
  }
}

function abrirBanner() {
  if (banner || jaConvidou()) return;
  try {
    localStorage.setItem(CHAVE, 'visto');
  } catch {
    /* sem armazenamento: o banner volta na próxima visita */
  }

  const criar = <T extends keyof HTMLElementTagNameMap>(tag: T, texto = '', classe = '') => {
    const peca = document.createElement(tag);
    peca.textContent = texto;
    peca.className = classe;
    return peca;
  };
  const botao = (texto: string, classe: string, aoTocar: () => void) => {
    const b = criar('button', texto, classe);
    b.type = 'button';
    b.onclick = aoTocar;
    return b;
  };

  banner = criar('div');
  banner.id = 'convite';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-label', 'Instalar o jogo');
  // o Phaser também escuta a janela: sem isto, o toque no banner apertaria o botão do menu atrás dele
  for (const tipo of ['mousedown', 'mouseup', 'mousemove', 'touchstart', 'touchmove', 'touchend', 'touchcancel'])
    banner.addEventListener(tipo, (e) => e.stopPropagation());

  const quadro = criar('div', '', 'quadro');
  const icone = criar('img');
  icone.src = './icone-192.png';
  icone.alt = '';
  const recado = criar('p', 'Fica na tela inicial, abre em tela cheia e funciona sem internet.');
  quadro.append(icone, criar('h2', 'Instale o ArCrafit'), recado);

  const depois = botao('Agora não', 'depois', fechar);
  if (dentroDeApp()) {
    recado.textContent = passos();
    if (!noIPhone())
      quadro.append(
        botao('Abrir no Chrome', 'principal', () => {
          location.href = `intent://${chegada.host}${chegada.pathname}#Intent;scheme=https;package=com.android.chrome;end`;
        }),
      );
    quadro.append(botao('Copiar o link', noIPhone() ? 'principal' : 'segundo', () => void copiarLink(recado)));
  } else if (noIPhone()) {
    // o iPhone não deixa a página instalar sozinha: mostra o caminho
    recado.textContent = passos();
    depois.textContent = 'Entendi';
  } else {
    const principal = botao('Instalar o jogo', 'principal', () => {
      if (pedido) {
        pedir();
        return fechar();
      }
      recado.textContent = passos();
      principal.hidden = true;
      depois.textContent = 'Entendi';
    });
    // o pedido pode chegar depois do banner: o botão volta a instalar com um toque
    aoReceberPedido = () => {
      principal.hidden = false;
      recado.textContent = 'Pronto: toque para instalar.';
      depois.textContent = 'Agora não';
    };
    quadro.append(principal);
  }
  quadro.append(depois);
  banner.append(quadro);
  document.body.append(banner);
}

/** Na primeira visita pelo link, convida a instalar. Quem chega por convite de sala vê da próxima vez. */
export function convidarParaInstalar(noMenu: () => boolean) {
  if (instalado() || window.self !== window.top || chegada.searchParams.has('sala') || jaConvidou()) return;
  if (noCelular()) return abrirBanner();
  // no computador, só quando o navegador sabe instalar, e sem cobrir uma partida
  const oferecer = () => {
    if (noMenu()) abrirBanner();
  };
  if (pedido) oferecer();
  else aoReceberPedido = oferecer;
}
