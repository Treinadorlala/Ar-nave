// Mede quanto duram as ondas de cada fase e em que nível o jogador chega ao chefe, nos três modos.
// Uso: com o `npm run dev` aberto, `node ferramentas/medir-ondas.mjs [endereco] > ondas.json`
// (precisa do Playwright). O avião é o Pipoca, sem reforços, não leva dano e voa embaixo do
// inimigo mais perto, apanhando o que passar por ele.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const base = process.argv[2] ?? 'http://localhost:5173/';
const navegador = await chromium.launch();
const nova = () => navegador.newPage({ viewport: { width: 400, height: 800 } });
const abrir = async (p) => {
  await p.goto(`${base}?x=${Math.random()}`);
  await p.waitForFunction(() => window.jogo?.scene.isActive('menu'), null, { timeout: 90000 });
  await p.waitForTimeout(200);
};

const primeira = await nova();
await abrir(primeira);
const fases = await primeira.evaluate(async () => {
  const { FASES, rotulo } = await import('/src/fases.ts');
  return FASES.map((f, i) => ({ i, rotulo: rotulo(f.id), ondas: f.ondas.length }));
});
await primeira.close();

const fila = fases.flatMap((f) => ['facil', 'normal', 'dificil'].map((modo) => ({ ...f, modo })));
const saida = [];

async function medir() {
  const p = await nova();
  for (let t; (t = fila.shift()); ) {
    await abrir(p);
    await p.evaluate(({ i, modo }) => {
      const g = window.jogo;
      for (const s of g.scene.getScenes(true)) s.scene.stop();
      g.scene.start('fase', { modo, fase: i });
    }, t);
    await p.waitForTimeout(250);
    const r = await p.evaluate(() => {
      const s = window.jogo.scene.getScene('fase');
      const j = s.jogadores[0];
      let passos = 0;
      for (let agora = 0; passos < 30000 && !s.chefe && s.estado !== 'fim'; passos++) {
        s.estado = 'jogando'; s.pendentes = 0; s.pausado = false; s.primeiroReforco = 0; s.esperaBrinde = 999;
        j.graca = 999; j.solto = false;
        const alvo = [...s.inimigos].sort((a, b) => b.img.y - a.img.y)[0];
        if (alvo) j.destino.set(alvo.img.x, s.altura - 130);
        s.update((agora += 50), 50);
      }
      return { segundos: Math.round(passos * 0.05), nivel: s.nivel, chegou: !!s.chefe };
    });
    saida.push({ rotulo: t.rotulo, ondas: t.ondas, modo: t.modo, ...r });
    process.stderr.write(`${saida.length} ${t.rotulo} ${t.modo} ${r.segundos}s nv ${r.nivel}\n`);
  }
  await p.close();
}

await Promise.all([medir(), medir(), medir(), medir()]);
await navegador.close();
console.log(JSON.stringify(saida));
