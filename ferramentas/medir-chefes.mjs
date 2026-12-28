// Mede cada chefe dentro do jogo: tempo para matar e tiros por segundo, nos três modos.
// Uso: com o `npm run dev` aberto, `node ferramentas/medir-chefes.mjs [endereco] [filtro] > medidas.json`
// (o filtro escolhe as fases pelo número, ex.: "^c2" mede só o capítulo 2; um quarto
// argumento "sem-kit" mede só sem reforços, que basta para os tiros por segundo)
// (precisa do Playwright). O avião é o Pipoca, fica sempre embaixo do chefe e não leva dano,
// então o tempo é o mais curto possível: quem desvia demora mais.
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
  // os capítulos 2 e 3 repetem os números das fases, por isso levam "c2" ou "c3" na frente
  return FASES.map((f, i) => ({ i, rotulo: (f.id.match(/^c\d/) ? `${f.id.slice(0, 2)} ` : '') + rotulo(f.id), chefe: f.chefe }));
});
await primeira.close();

const filtro = new RegExp(process.argv[3] ?? '');
const fila = [];
for (const f of fases.filter((f) => f.chefe && filtro.test(f.rotulo))) for (const modo of ['facil', 'normal', 'dificil']) for (const kit of process.argv[4] === 'sem-kit' ? [false] : [false, true]) fila.push({ ...f, modo, kit });
const saida = [];

async function medir() {
  const p = await nova();
  for (let t; (t = fila.shift()); ) {
    await abrir(p);
    await p.evaluate(({ i, modo }) => {
      const g = window.jogo;
      for (const s of g.scene.getScenes(true)) s.scene.stop();
      g.scene.start('fase', { modo, fase: i, noChefe: true });
    }, t);
    await p.waitForTimeout(250);
    const r = await p.evaluate(({ kit }) => {
      const s = window.jogo.scene.getScene('fase');
      const j = s.jogadores[0];
      if (kit) j.poderes = { carimbo: 1, manivela: 1, selo: 1 };
      let tiros = 0, maximo = 0, passos = 0, vida = 0, nome = '';
      const solta = s.soltarBala.bind(s);
      s.soltarBala = (...a) => { tiros++; solta(...a); };
      for (let agora = 0; passos < 30000 && s.estado !== 'fim' && !s.queda; passos++) {
        s.estado = 'jogando'; s.pendentes = 0; s.pausado = false; s.primeiroReforco = 0;
        s.esperaBrinde = 999; s.esperaCarta = 999;
        j.graca = 999; j.solto = false;
        if (s.chefe) {
          vida = s.chefe.vidaTotal; nome = s.chefe.nome;
          j.destino.set(s.chefe.img.x, s.altura - 130);
          if (kit && j.carga >= 1) s.especial(j);
        }
        s.update((agora += 50), 50);
        if (passos % 5 === 0) maximo = Math.max(maximo, s.balas.filter((b) => b.img.visible).length);
      }
      const segundos = passos * 0.05;
      return { nome, vida, segundos: Math.round(segundos), tirosPorSegundo: +(tiros / segundos).toFixed(1), maximo, venceu: passos < 30000 };
    }, t);
    saida.push({ rotulo: t.rotulo, chefe: t.chefe, modo: t.modo, kit: t.kit, ...r });
    process.stderr.write(`${saida.length} ${t.rotulo} ${t.modo}${t.kit ? ' kit' : ''} ${r.segundos}s\n`);
  }
  await p.close();
}

await Promise.all([medir(), medir(), medir(), medir()]);
await navegador.close();
console.log(JSON.stringify(saida));
