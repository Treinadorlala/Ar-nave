/** Aviso grande do que a fase acabou de liberar. */
const { chromium, pagina, ir, conferir, SAIDA, fim } = require('./base.cjs');
const path = require('node:path');

const textos = (p) => p.evaluate(() => window.jogo.scene.getScenes(true)[0].children.list
  .filter((o) => o.visible && o.type === 'Text' && o.text).map((o) => ({ t: o.text, x: o.x, y: o.y })));
const tem = async (p, t) => (await textos(p)).some((o) => o.t.startsWith(t));
async function tocar(p, t) {
  const alvo = (await textos(p)).filter((o) => o.t.startsWith(t)).pop();
  if (!alvo) throw new Error(`não achei o botão ${t}`);
  // a posição do texto é a do jogo (400 de largura); o toque é a da tela
  const caixa = await p.locator('canvas').first().boundingBox();
  const fator = caixa.width / 400;
  await p.mouse.click(caixa.x + alvo.x * fator, caixa.y + alvo.y * fator);
  await p.waitForTimeout(500);
}
/** Vence a fase 1-1 na hora. */
const vencer = async (p) => {
  await ir(p, 'fase', { modo: 'normal', fase: 0 });
  await p.evaluate(() => window.jogo.scene.getScene('fase').terminar(true));
  // os botões (e o aviso) chegam um instante depois do quadro
  await p.waitForFunction(() => window.jogo.scene.getScene('fase').children.list.some((o) => o.type === 'Text' && o.text === 'Próxima fase'), null, { timeout: 30000, polling: 200 });
  await p.waitForTimeout(500);
};
/** Passa todas as páginas do aviso e devolve o que foi mostrado. */
async function ler(p, foto) {
  const visto = [];
  for (let n = 0; n < 8 && (await tem(p, 'Liberado!')); n++) {
    visto.push(...(await textos(p)).map((o) => o.t));
    if (foto) await p.screenshot({ path: path.join(SAIDA, `${foto}-${n + 1}.png`) });
    const faltando = await p.evaluate(() => window.jogo.scene.getScenes(true)[0].children.list.filter((o) => o.visible && o.texture?.key === '__MISSING').length);
    conferir(`aviso, página ${n + 1}: nenhum desenho faltando`, !faltando, `${faltando}`);
    await tocar(p, 'Continuar');
  }
  return visto;
}

(async () => {
  const b = await chromium.launch();
  for (const [largura, altura] of [[400, 800], [360, 640]]) {
    const p = await pagina(b, { largura, altura });
    await vencer(p);
    conferir(`${largura}x${altura}: vencer a 1-1 abre o aviso grande`, await tem(p, 'Liberado!'));
    await p.keyboard.press('Enter');
    await p.waitForTimeout(700);
    conferir(`${largura}x${altura}: o Enter não pula o aviso`, await tem(p, 'Liberado!'));
    const visto = await ler(p, `liberado-${altura}`);
    conferir(`${largura}x${altura}: mostra cada item pelo nome`, ['Aviador', 'Marinheira', 'Florzinha', 'Tanque cheio'].every((n) => visto.includes(n)), visto.join(' | ').replace(/\n/g, ' '));
    conferir(`${largura}x${altura}: depois do aviso o quadro de fim segue normal`, !(await tem(p, 'Liberado!')) && (await tem(p, 'Próxima fase')));
    await vencer(p);
    const de_novo = await ler(p);
    conferir(`${largura}x${altura}: repetir a fase não avisa o que já era seu`, !de_novo.includes('Aviador'), de_novo.join(' | ').replace(/\n/g, ' '));
    await p.context().close();
  }

  // o amigo, no Coop, também vê o que ganhou
  const q = await pagina(b);
  await ir(q, 'convidado', { fase: 0, altura: 800 });
  await q.evaluate(() => window.jogo.scene.getScene('convidado').fim({
    t: 'fim', ganhas: 1, modo: 'normal', id: '1-1', teste: false,
    quadro: { titulo: 'Entrega feita!', estrelas: 1, objetivos: '', resumo: '' },
  }));
  await q.waitForTimeout(700);
  conferir('coop: o convidado vê o aviso grande', (await tem(q, 'Liberado!')) && (await tem(q, 'Aviador')));
  await q.context().close();

  // todos os itens do jogo de uma vez: confere os desenhos de cada tipo e a passagem das páginas
  const r = await pagina(b, { teste: true });
  const total = await r.evaluate(async () => {
    const itens = (await import('/src/equipe.ts')).novidadesDesde([]);
    (await import('/src/janelas.ts')).avisarLiberados(window.jogo.scene.getScenes(true)[0], 800, itens, () => { window.acabou = true; });
    return itens.length;
  });
  const sem = [];
  const tipos = new Set();
  let paginas = 0;
  while ((await tem(r, 'Liberado!')) && paginas <= total / 5 + 1) {
    paginas++;
    for (const o of await textos(r)) if (/ nov[oa]/.test(o.t)) tipos.add(o.t.replace(/ de .*/, ''));
    sem.push(...(await r.evaluate(() => window.jogo.scene.getScenes(true)[0].children.list.filter((o) => o.visible && o.texture?.key === '__MISSING').map((o) => o.y))));
    if (paginas === 1) await r.screenshot({ path: path.join(SAIDA, 'liberado-tudo.png') });
    await tocar(r, 'Continuar');
  }
  conferir(`os ${total} itens passam em ${paginas} páginas e o aviso fecha`, paginas === Math.ceil(total / 5) && (await r.evaluate(() => window.acabou === true)));
  conferir('todos os tipos aparecem', tipos.size === 7, [...tipos].join(', '));
  conferir('nenhum item com desenho faltando', !sem.length, `${sem.length}`);
  await r.context().close();

  await b.close();
  fim();
})();
