/** Mão que move o avião (botão do especial) e volumes separados de música e efeitos. */
const { chromium, URL_DO_JOGO, SAIDA, conferir, vigiar, noMenu, ir, fim } = require('./base.cjs');
const path = require('node:path');

async function abrir(b, resto = '') {
  const ctx = await b.newContext({ viewport: { width: 400, height: 800 } });
  const p = await ctx.newPage();
  vigiar(p);
  await p.goto(URL_DO_JOGO + resto);
  await p.waitForFunction(() => window.jogo, null, { timeout: 90000, polling: 200 });
  await p.waitForTimeout(1500);
  return p;
}
const textos = (p) => p.evaluate(() => window.jogo.scene.getScenes(true)[0].children.list
  .filter((o) => o.visible && o.type === 'Text' && o.text).map((o) => ({ t: o.text, x: o.x, y: o.y })));
const tem = async (p, t) => (await textos(p)).some((o) => o.t.startsWith(t));
async function tocar(p, t) {
  const alvo = (await textos(p)).filter((o) => o.t.startsWith(t)).pop();
  if (!alvo) throw new Error(`não achei o botão ${t}`);
  await p.mouse.click(alvo.x, alvo.y);
  await p.waitForTimeout(900);
}
const opcoesSalvas = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('pipoca.opcoes') ?? '{}'));

/** Toca no canto e diz se o especial foi gasto. */
async function gasta(p, x) {
  await p.evaluate(() => {
    const s = window.jogo.scene.getScene('fase');
    s.estado = 'jogando'; s.jogadores[0].carga = 1; s.jogadores[0].dedo = null;
  });
  await p.mouse.click(x, 738);
  await p.waitForTimeout(300);
  return p.evaluate(() => window.jogo.scene.getScene('fase').jogadores[0].carga < 1);
}

(async () => {
  const b = await chromium.launch();

  for (const [mao, botao, certo, errado] of [['canhoto', 'Sou canhoto', 348, 52], ['destro', 'Sou destro', 52, 348]]) {
    const p = await abrir(b);
    await noMenu(p);
    await tocar(p, 'Iniciar');
    conferir(`${mao}: ao iniciar pela primeira vez pergunta a mão`, await tem(p, 'Qual é a sua mão?'));
    await p.screenshot({ path: path.join(SAIDA, `mao-${mao}.png`) });
    await tocar(p, botao);
    conferir(`${mao}: a resposta fica salva e a pergunta some`, (await opcoesSalvas(p)).mao === mao && !(await tem(p, 'Qual é a sua mão?')));
    await ir(p, 'fase', { modo: 'normal', fase: 0 });
    conferir(`${mao}: o botão do especial fica do lado certo`, !(await gasta(p, errado)) && (await gasta(p, certo)));
    await p.screenshot({ path: path.join(SAIDA, `especial-${mao}.png`) });
    await p.reload();
    await noMenu(p);
    await p.waitForTimeout(500);
    await tocar(p, 'Iniciar');
    conferir(`${mao}: não pergunta de novo`, !(await tem(p, 'Qual é a sua mão?')));
    await p.context().close();
  }

  let p = await abrir(b);
  await noMenu(p);
  await p.mouse.click(358, 756); // aba Ajustes
  await p.waitForTimeout(900);
  await tocar(p, 'Mão: destro');
  conferir('ajustes: dá para trocar a mão', (await tem(p, 'Mão: canhoto')) && (await opcoesSalvas(p)).mao === 'canhoto');
  await p.screenshot({ path: path.join(SAIDA, 'ajustes.png') });
  await tocar(p, 'Som');
  const niveis = () => p.evaluate(async () => (await import('/src/som.ts')).som.niveis());
  const antes = await niveis();
  // as duas linhas têm - e +: a de cima é a música
  const toque = async (x, y, vezes) => { for (let i = 0; i < vezes; i++) { await p.mouse.click(x, y); await p.waitForTimeout(150); } };
  await toque(82, 376, 4);
  let agora = await niveis();
  conferir('som: a música desliga sem mexer nos efeitos', antes.musica > 0 && agora.musica === 0 && agora.sons === antes.sons, JSON.stringify({ antes, agora }));
  await toque(318, 376, 6);
  await toque(82, 460, 2);
  agora = await niveis();
  conferir('som: os efeitos abaixam sem mexer na música', Math.abs(agora.musica - antes.musica) < 0.001 && Math.abs(agora.sons - antes.sons / 2) < 0.001, JSON.stringify({ antes, agora }));
  await p.screenshot({ path: path.join(SAIDA, 'som.png') });
  await p.reload();
  await noMenu(p);
  const salvas = await opcoesSalvas(p);
  conferir('som: os volumes continuam depois de fechar e abrir', salvas.volumeMusica === 1 && salvas.volumeSons === 0.5, JSON.stringify(salvas));
  await p.context().close();

  p = await abrir(b);
  await noMenu(p);
  await ir(p, 'fase', { modo: 'normal', fase: 0 });
  await p.mouse.click(200, 600);
  await p.waitForTimeout(400);
  await p.evaluate(() => window.jogo.scene.getScene('fase').pausar());
  await tocar(p, 'Som');
  await p.screenshot({ path: path.join(SAIDA, 'som-na-pausa.png') });
  await p.mouse.click(82, 376); // abaixa a música
  await p.waitForTimeout(300);
  conferir('pausa: mexer no som não volta o jogo', (await p.evaluate(() => window.jogo.scene.getScene('fase').pausado)) && (await opcoesSalvas(p)).volumeMusica === 0.75);
  await tocar(p, 'Fechar');
  conferir('pausa: fechar o som continua na pausa', (await p.evaluate(() => window.jogo.scene.getScene('fase').pausado)) && !(await tem(p, 'Fechar')));
  await p.context().close();

  p = await abrir(b, '?sala=ABCDE');
  await noMenu(p);
  conferir('convite de sala: pergunta a mão antes de entrar', await tem(p, 'Qual é a sua mão?'));
  await tocar(p, 'Sou destro');
  await p.waitForTimeout(800);
  conferir('convite de sala: depois entra na sala', await p.evaluate(() => window.jogo.scene.isActive('sala')));
  await p.context().close();

  // o teclado do celular encolhe a tela: o campo do código não pode ser apagado
  for (const [largura, altura, comTeclado] of [[360, 780, 470], [360, 640, 340]]) {
    const ctx = await b.newContext({ viewport: { width: largura, height: altura }, hasTouch: true, isMobile: true });
    p = await ctx.newPage();
    vigiar(p);
    await p.goto(URL_DO_JOGO);
    await noMenu(p);
    await ir(p, 'sala');
    const campo = p.locator('input[aria-label="Código da sala"]');
    await campo.tap();
    await p.evaluate(() => { window.campoTocado = document.activeElement; });
    await p.setViewportSize({ width: largura, height: comTeclado });
    await p.waitForTimeout(1500);
    const aberto = await p.evaluate(() => window.campoTocado.isConnected && document.activeElement === window.campoTocado);
    conferir(`sala ${largura}x${altura}: o campo continua aberto quando o teclado encolhe a tela`, aberto);
    if (aberto) {
      await p.keyboard.type('abc');
      const caixa = await campo.boundingBox();
      conferir(`sala ${largura}x${altura}: o campo fica acima do teclado`, caixa.y >= 0 && caixa.y + caixa.height <= comTeclado, JSON.stringify(caixa));
      await p.screenshot({ path: path.join(SAIDA, `sala-teclado-${altura}.png`) });
      await p.evaluate(() => window.campoTocado.blur());
      await p.setViewportSize({ width: largura, height: altura });
      await p.waitForTimeout(1500);
      conferir(`sala ${largura}x${altura}: o que foi digitado continua depois de fechar o teclado`, (await campo.inputValue()).toUpperCase() === 'ABC');
      await campo.tap();
      await p.keyboard.press('End'); // o toque pode deixar o cursor no meio das letras
      await p.keyboard.type('de');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(800);
      conferir(`sala ${largura}x${altura}: o Enter do teclado entra na sala`, (await campo.count()) === 0 && (await tem(p, 'ABCDE')), JSON.stringify((await textos(p)).map((o) => o.t).slice(0, 6)));
    }
    await ctx.close();
  }

  await b.close();
  fim();
})();
