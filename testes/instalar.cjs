/** Banner de instalar na primeira visita pelo link. */
const { chromium, URL_DO_JOGO, SAIDA, conferir, vigiar, noMenu, fim } = require('./base.cjs');
const path = require('node:path');

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-A155M) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const INSTAGRAM = 'Mozilla/5.0 (Linux; Android 14; SM-A155M; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36 Instagram 350.0';

async function abrir(b, { ua, largura = 400, altura = 800, resto = '', antes } = {}) {
  const celular = !!ua;
  const ctx = await b.newContext({ viewport: { width: largura, height: altura }, userAgent: ua, hasTouch: celular, isMobile: celular });
  if (antes) await ctx.addInitScript(antes);
  const p = await ctx.newPage();
  vigiar(p);
  await p.goto(URL_DO_JOGO + resto);
  await p.waitForFunction(() => window.jogo, null, { timeout: 90000, polling: 200 });
  await p.waitForTimeout(1500);
  return p;
}
const banner = (p) => p.evaluate(() => document.getElementById('convite')?.innerText ?? null);
/** O que o navegador faz quando aceita instalar. */
const oferecerPedido = (p) => p.evaluate(() => {
  const e = new Event('beforeinstallprompt', { cancelable: true });
  e.prompt = () => { window.pediu = true; return Promise.resolve(); };
  dispatchEvent(e);
});

(async () => {
  const b = await chromium.launch();

  for (const [largura, altura] of [[400, 800], [360, 640]]) {
    const p = await abrir(b, { ua: ANDROID, largura, altura });
    await noMenu(p);
    conferir(`android ${largura}x${altura}: o banner aparece na primeira visita`, (await banner(p))?.includes('Instalar o jogo'));
    await p.screenshot({ path: path.join(SAIDA, `instalar-android-${largura}.png`) });
    const dentro = await p.locator('#convite .quadro').boundingBox();
    conferir(`android ${largura}x${altura}: o banner cabe na tela`, dentro.x >= 0 && dentro.y >= 0 && dentro.x + dentro.width <= largura && dentro.y + dentro.height <= altura);
    await p.locator('#convite button.depois').tap();
    await p.waitForTimeout(900);
    conferir(`android ${largura}x${altura}: "Agora não" fecha sem apertar o menu atrás`, (await banner(p)) === null && (await p.evaluate(() => window.jogo.scene.isActive('menu') && window.jogo.scene.getScenes(true).length === 1 && !document.getElementById('circulo').classList.contains('fechado'))));
    await p.reload();
    await noMenu(p);
    await p.waitForTimeout(800);
    conferir(`android ${largura}x${altura}: na segunda visita não aparece`, (await banner(p)) === null);
    await p.context().close();
  }

  let p = await abrir(b, { ua: ANDROID });
  await oferecerPedido(p);
  await p.locator('#convite button.principal').tap();
  conferir('android: um toque abre o pedido de instalar e fecha o banner', (await p.evaluate(() => window.pediu === true)) && (await banner(p)) === null);
  await p.context().close();

  p = await abrir(b, { ua: ANDROID });
  await p.locator('#convite button.principal').tap();
  conferir('android sem pedido do navegador: mostra o caminho pelo menu', (await banner(p))?.includes('Adicionar à tela inicial'));
  await oferecerPedido(p);
  conferir('android: se o pedido chega depois, o botão de instalar volta', await p.locator('#convite button.principal').isVisible());
  await p.context().close();

  p = await abrir(b, { ua: IPHONE });
  conferir('iphone: mostra o caminho pelo Compartilhar', (await banner(p))?.includes('Compartilhar'));
  await p.screenshot({ path: path.join(SAIDA, 'instalar-iphone.png') });
  await p.context().close();

  p = await abrir(b, { ua: INSTAGRAM });
  const texto = await banner(p);
  conferir('dentro do Instagram: manda abrir no Chrome e deixa copiar o link', texto?.includes('Abrir no Chrome') && texto.includes('Copiar o link'));
  await p.screenshot({ path: path.join(SAIDA, 'instalar-instagram.png') });
  await p.context().close();

  p = await abrir(b, { ua: ANDROID, antes: () => { const m = window.matchMedia.bind(window); window.matchMedia = (q) => (q.includes('standalone') ? { matches: true } : m(q)); } });
  conferir('jogo já instalado: sem banner', (await banner(p)) === null);
  await p.context().close();

  p = await abrir(b, { ua: ANDROID, resto: '?sala=ABCDE' });
  conferir('convite de sala: o banner não atrapalha a entrada', (await banner(p)) === null);
  await p.context().close();

  p = await abrir(b);
  await noMenu(p);
  conferir('computador sem pedido do navegador: sem banner', (await banner(p)) === null);
  await oferecerPedido(p);
  conferir('computador com pedido do navegador: banner no menu', (await banner(p))?.includes('Instalar o jogo'));
  await p.context().close();

  await b.close();
  fim();
})();
