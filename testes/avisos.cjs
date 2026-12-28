/** Em todo golpe de chefe, nenhum tiro sai e nada machuca antes de o aviso terminar. */
const { chromium, pagina, ir, conferir, listaDeFases, fim } = require('./base.cjs');

(async () => {
  const b = await chromium.launch();
  const p = await pagina(b, { teste: true });
  const fases = (await listaDeFases(p)).filter((f) => f.chefe);
  await p.context().close();
  const fora = [];
  for (const f of fases)
    for (const modo of ['facil', 'normal', 'dificil']) {
      const q = await pagina(b, { teste: true });
      await ir(q, 'fase', { modo, fase: f.i, noChefe: true });
      const r = await q.evaluate(() => {
        const s = window.jogo.scene.getScene('fase');
        const j = s.jogadores[0];
        const c = s.chefe;
        if (!c.agenda || !c.marcas || !c.interromper) return null; // chefe de outro feitio
        let t = 0, sim = 0, primeiro = null;
        const solta = s.soltarBala.bind(s);
        s.soltarBala = (...a) => { if (primeiro === null) primeiro = sim; solta(...a); };
        const passo = () => {
          s.estado = 'jogando'; s.pendentes = 0; s.pausado = false; s.primeiroReforco = 0; s.esperaBrinde = 999; s.esperaCarta = 999; j.graca = 999;
          s.inimigos.forEach((e) => (e.recarga = 99)); // os ajudantes não atiram, para só contar o chefe
          s.update((t += 20), 20);
        };
        for (let n = 0; n < 600; n++) passo();
        const golpes = [];
        // os chefões com mais etapas têm mais golpes: mede todos, na última etapa
        const quantos = c.golpes?.length ?? 3;
        for (let k = 0; k < quantos; k++)
          for (let vez = 0; vez < 4; vez++) {
            c.interromper(); c.etapa = c.etapas.length - 1; c.ciclo = k; c.espera = 0;
            j.destino.set(60 + Math.random() * 280, s.altura - 60 - Math.random() * 300);
            for (let n = 0; n < 40; n++) { c.espera = 99; passo(); }
            c.interromper(); c.espera = 0; primeiro = null; sim = 0;
            let perigo = null, vento = null;
            const aviso = c.antecedencia;
            passo();
            for (let n = 0; n < 300 && c.agenda.length + c.marcas.length; n++) {
              sim += 0.02; passo(); c.espera = 99;
              if (perigo === null && c.marcas.some((m) => m.t >= 0 && m.fere)) perigo = sim;
              if (vento === null && c.puxando > 0) vento = sim;
            }
            const inicios = [primeiro, perigo, vento].filter((x) => x !== null);
            golpes.push({ golpe: k + 1, inicio: inicios.length ? Math.min(...inicios) : null, aviso });
          }
        return golpes;
      });
      await q.context().close();
      if (!r) { if (modo === 'facil') fora.push(f.id); break; }
      const medidos = r.filter((g) => g.inicio !== null);
      const curtos = medidos.filter((g) => g.inicio < g.aviso - 0.05);
      conferir(`${f.id} ${modo}: ${medidos.length} golpes, o perigo começa depois do aviso de ${r[0].aviso}s`, medidos.length > 0 && !curtos.length,
        curtos.length ? JSON.stringify(curtos.slice(0, 3)) : `(folga mínima ${Math.min(...medidos.map((g) => g.inicio - g.aviso)).toFixed(2)}s)`);
    }
  if (fora.length) console.log(`não medidos aqui (olhar jogando): ${fora.join(', ')}`);
  await b.close();
  fim();
})();
