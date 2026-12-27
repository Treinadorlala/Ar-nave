/** Ajudas comuns das verificações. Rodam pelo testes/rodar.mjs, que sobe o jogo antes. */
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');

const URL_DO_JOGO = process.env.TESTE_URL || 'http://localhost:5299/';
const SAIDA = path.join(__dirname, 'saida');
const REFERENCIA = path.join(__dirname, 'referencia');
fs.mkdirSync(SAIDA, { recursive: true });

let falhas = 0;
const erros = [];
function conferir(nome, ok, extra = '') {
  if (!ok) falhas++;
  console.log(`${ok ? 'PASSOU' : 'FALHOU'}  ${nome}${extra ? '  ' + extra : ''}`);
}

const vigiar = (p) => {
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
};
const noMenu = (p) => p.waitForFunction(() => window.jogo?.scene.isActive('menu'), null, { timeout: 90000, polling: 200 });

/** Página nova, com save próprio. `teste` abre com #teste (tudo liberado). */
async function pagina(b, { teste = false, save = null, largura = 400, altura = 800 } = {}) {
  const ctx = await b.newContext({ viewport: { width: largura, height: altura } });
  const p = await ctx.newPage();
  vigiar(p);
  if (save) await p.addInitScript((s) => { if (!localStorage.getItem('pipoca.progresso')) localStorage.setItem('pipoca.progresso', s); }, save);
  await p.goto(`${URL_DO_JOGO}?x=${Math.random()}${teste ? '#teste' : ''}`);
  await noMenu(p);
  await p.waitForTimeout(200);
  return p;
}

/** Troca de tela como o jogo faz: a própria cena pede a próxima. */
async function ir(p, cena, dados = {}) {
  await p.evaluate(([cena, dados]) => {
    const g = window.jogo;
    const [atual] = g.scene.getScenes(true);
    atual ? atual.scene.start(cena, dados) : g.scene.start(cena, dados);
  }, [cena, dados]);
  await p.waitForTimeout(400);
  await p.waitForFunction((c) => window.jogo.scene.isActive(c), cena, { polling: 200 });
  await p.waitForTimeout(500);
}

const indiceDaFase = (p, id) => p.evaluate(async (id) => (await import('/src/fases.ts')).FASES.findIndex((f) => f.id === id), id);
const listaDeFases = (p) => p.evaluate(async () => (await import('/src/fases.ts')).FASES.map((f, i) => ({ i, id: f.id, ilha: f.ilha, chefe: f.chefe, elite: !!f.elite })));
const lerReferencia = (nome) => fs.readFileSync(path.join(REFERENCIA, nome), 'utf8');

function fim() {
  conferir('sem erros no navegador', !erros.length, erros.length ? JSON.stringify(erros.slice(0, 5)) : '');
  console.log(falhas ? `${falhas} falha(s)` : 'tudo passou');
  process.exitCode = falhas ? 1 : 0;
}

module.exports = { chromium, URL_DO_JOGO, SAIDA, REFERENCIA, conferir, vigiar, noMenu, pagina, ir, indiceDaFase, listaDeFases, lerReferencia, erros, fim };
