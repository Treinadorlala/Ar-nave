/** Joga todas as fases do começo ao fim no difícil, com um jogador que não morre: nenhuma pode ficar sem saída. */
const { chromium, pagina, ir, conferir, listaDeFases, fim } = require('./base.cjs');

(async () => {
  const b = await chromium.launch();
  const p = await pagina(b, { teste: true });
  const fases = await listaDeFases(p);
  await p.context().close();
  const fila = [...fases];
  const feitas = [];
  await Promise.all([0, 1, 2, 3].map(async () => {
    for (let f; (f = fila.shift()); ) {
      const q = await pagina(b, { teste: true });
      await ir(q, 'fase', { modo: 'dificil', fase: f.i });
      const r = await q.evaluate(() => {
        const s = window.jogo.scene.getScene('fase');
        const j = s.jogadores[0];
        j.poderes = { carimbo: 3, manivela: 3, selo: 2, foguete: 2 };
        let t = 0, n = 0;
        for (; n < 40000 && s.estado !== 'fim'; n++) {
          s.estado = 'jogando'; s.pendentes = 0; s.pausado = false; s.primeiroReforco = 0; s.esperaCarta = 999; s.esperaBrinde = 999; j.graca = 999;
          const alvo = s.chefe?.img ?? s.inimigos[0]?.img;
          j.destino.set(alvo ? alvo.x : 200, s.altura - 130);
          if (j.carga >= 1) s.especial(j);
          s.update((t += 50), 50);
        }
        return { acabou: s.estado === 'fim', segundos: Math.round(n * 0.05) };
      });
      const venceu = await q.evaluate(async (id) => (await import('/src/progresso.ts')).concluida(id), f.id);
      feitas.push({ id: f.id, ...r, venceu });
      await q.context().close();
    }
  }));
  const ruins = feitas.filter((f) => !f.acabou || !f.venceu);
  conferir(`as ${fases.length} fases jogadas do começo ao fim, com a vitória salva`, feitas.length === fases.length && !ruins.length, JSON.stringify(ruins));
  await b.close();
  fim();
})();
