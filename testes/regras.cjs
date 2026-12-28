/** Regras que o jogo não pode quebrar, conferidas dentro da partida. */
const { chromium, pagina, ir, conferir, indiceDaFase, lerReferencia, fim } = require('./base.cjs');

const textos = (p) => p.evaluate(() => window.jogo.scene.getScenes(true)[0].children.list.filter((o) => o.type === 'Text').map((o) => o.text));

(async () => {
  const b = await chromium.launch();
  const saves = JSON.parse(lerReferencia('saves.json'));

  // capítulo 2 trancado até vencer o capítulo 1; a arte dele só carrega quando é aberto
  const p = await pagina(b);
  const arte = () => p.evaluate(() => window.jogo.textures.exists('ceu-nuvens'));
  await ir(p, 'oficina'); await ir(p, 'arquivo'); await ir(p, 'mapa', { ilha: 0 });
  await p.mouse.click(272, 70);
  await p.waitForTimeout(900);
  conferir('save novo: a aba do capítulo 2 não abre e mostra o recado', (await textos(p)).some((t) => t.includes('abrir o capítulo 2')) && (await p.evaluate(() => window.jogo.scene.getScene('mapa').ilha)) === 0);
  await ir(p, 'fase', { modo: 'normal', fase: 0 });
  conferir('menu, hangar, arquivo, mapa e fase do capítulo 1 não carregam a arte do capítulo 2', !(await arte()));
  await p.context().close();

  const q = await pagina(b, { save: saves['capítulo 1 inteiro'].save });
  await q.evaluate(async () => { const pr = await import('/src/progresso.ts'); for (const v of ['maco1', 'maco2', 'maco3', 'maco4']) pr.marcarVista(v); });
  await ir(q, 'mapa', { ilha: 4 });
  for (let i = 0; i < 8; i++) { await q.mouse.click(200, 578); await q.waitForTimeout(900); }
  const historia = await q.evaluate(async () => { const pr = await import('/src/progresso.ts'); return { ilha: window.jogo.scene.getScene('mapa').ilha, maco5: pr.jaViu('maco5'), carta: pr.jaViu('capitulo2') }; });
  conferir('a última entrega leva o mapa ao capítulo 2 e mostra a carta', historia.ilha === 5 && historia.maco5 && historia.carta, JSON.stringify(historia));
  await ir(q, 'mapa', { ilha: 4 });
  await q.mouse.click(272, 70);
  await q.waitForTimeout(1500);
  conferir('com o capítulo 1 vencido, a aba leva ao capítulo 2', await q.evaluate(() => window.jogo.scene.getScene('mapa').ilha === 5));
  await q.context().close();

  // fase vencida no jogo de um amigo: dá para rejogar, mas não pula o caminho até ela
  const c = await pagina(b);
  const convidado = await c.evaluate(async () => {
    const pr = await import('/src/progresso.ts');
    const { FASES } = await import('/src/fases.ts');
    const n = (id) => FASES.findIndex((f) => f.id === id);
    const aberta = (id) => pr.liberada(n(id));
    pr.guardarComoConvidado('normal', '3-2', 1);
    const soAmigo = { jogavel: aberta('3-2'), antes: aberta('3-1'), depois: aberta('3-3'), inicio: aberta('1-2'), area: pr.areaAberta(2), outra: pr.areaAberta(1), proxima: FASES[pr.faseAtual()].id };
    // rejogar sozinho a fase do amigo não abre a seguinte
    pr.guardarResultado('normal', '3-2', 3, 10);
    const rejogou = aberta('3-3');
    // o chefão final vencido com um amigo não abre o capítulo 2
    pr.guardarComoConvidado('normal', '5-7', 1);
    const fim = { capitulo2: pr.capituloAberto(2), primeira: aberta('c2-1-1') };
    const texto = pr.exportarSave();
    pr.importarSave(texto);
    const carregado = aberta('3-3');
    // subindo sozinho até a fase do amigo, o caminho continua dali
    for (const f of FASES.slice(0, n('3-2'))) pr.guardarResultado('normal', f.id, 1, 0);
    return { soAmigo, rejogou, fim, carregado, subiu: aberta('3-3'), alem: aberta('3-4') };
  });
  const s = convidado.soAmigo;
  conferir('convidado: a fase vencida com o amigo fica jogável e a área aparece', s.jogavel && s.area && !s.outra, JSON.stringify(s));
  conferir('convidado: as fases de antes e de depois continuam trancadas', !s.antes && !s.depois && !s.inicio && s.proxima === '1-1' && !convidado.rejogou && !convidado.carregado, JSON.stringify(convidado));
  conferir('convidado: vencer o chefão final com um amigo não abre a primeira fase do capítulo 2', !convidado.fim.primeira && !convidado.fim.capitulo2, JSON.stringify(convidado.fim));
  conferir('convidado: subindo até a fase do amigo, o caminho passa dela', convidado.subiu && !convidado.alem, JSON.stringify(convidado));
  await c.context().close();

  const r = await pagina(b, { teste: true });

  // a neblina do capítulo 2 é só um véu: nunca cobre os tiros nem os aviões
  for (const modo of ['facil', 'normal', 'dificil']) {
    await ir(r, 'fase', { modo, fase: await indiceDaFase(r, 'c2-1-1') });
    const veu = await r.evaluate(() => window.jogo.scene.getScene('fase').children.list.filter((o) => o.texture?.key === 'nevoa').map((o) => ({ camada: o.depth, forca: o.alpha })));
    conferir(`neblina no ${modo}: abaixo dos aviões e dos tiros e meio transparente`, veu.length > 0 && veu.every((v) => v.camada < 2 && v.forca <= 0.5), JSON.stringify(veu));
  }

  for (const id of ['1-1', 'c2-1-1']) {
    const fase = await indiceDaFase(r, id);

    // o primeiro reforço só depois de 3 segundos de partida
    await ir(r, 'fase', { modo: 'normal', fase });
    const reforco = await r.evaluate(() => {
      const s = window.jogo.scene.getScene('fase');
      s.scene.restart({ modo: 'normal', fase: s.indice });
      return new Promise((fim) => setTimeout(() => {
        let t = 0, segundos = 0;
        while (s.estado === 'jogando' && segundos < 6) { s.pausado = false; s.jogadores[0].graca = 999; s.esperaBrinde = 999; s.update((t += 50), 50); segundos += 0.05; }
        fim({ segundos: +segundos.toFixed(2), estado: s.estado });
      }, 60));
    });
    conferir(`${id}: a escolha do primeiro reforço abre perto dos 3 segundos (não na largada)`, reforco.estado === 'escolhendo' && reforco.segundos > 2 && reforco.segundos < 4, JSON.stringify(reforco));

    // o jogo pausa quando o app sai da frente
    await ir(r, 'fase', { modo: 'normal', fase });
    conferir(`${id}: sair do app pausa a partida`, await r.evaluate(() => { const s = window.jogo.scene.getScene('fase'); s.estado = 'jogando'; s.pausado = false; window.jogo.events.emit('hidden'); return s.pausado; }));

    // sem vida, a partida acaba e não grava vitória
    await ir(r, 'fase', { modo: 'normal', fase });
    const morte = await r.evaluate(async () => {
      const s = window.jogo.scene.getScene('fase'); const j = s.jogadores[0];
      let t = 0;
      for (let n = 0; n < 40 && s.estado !== 'fim'; n++) {
        s.estado = 'jogando'; s.pausado = false; s.primeiroReforco = 0; s.pendentes = 0;
        Object.assign(j, { vidas: 1, reserva: false, escudoPronto: false, graca: 0, invencivel: 0, guarda: false, bolha: 0 });
        s.soltarBala(j.aviao.x, j.aviao.y, 0, 'bala', 0);
        s.update((t += 20), 20);
      }
      return { estado: s.estado, vivo: j.vivo };
    });
    conferir(`${id}: perder a última vida acaba a partida`, morte.estado === 'fim' && !morte.vivo, JSON.stringify(morte));

    // nenhum golpe encurta o aviso com o avião forte; no fácil não há fúria
    for (const modo of ['facil', 'normal', 'dificil']) {
      await ir(r, 'fase', { modo, fase, noChefe: true });
      const f = await r.evaluate(() => {
        const s = window.jogo.scene.getScene('fase'); let t = 0;
        s.estado = 'jogando'; s.update((t += 50), 50);
        const antes = { furia: s.furia, aviso: s.chefe.antecedencia };
        s.jogadores[0].poderes = { carimbo: 3, manivela: 3, selo: 3, dobradura: 3, ima: 2, tinta: 3 };
        s.estado = 'jogando'; s.update((t += 50), 50);
        return { antes, depois: { furia: s.furia, aviso: s.chefe.antecedencia }, perfil: s.perfil.aviso };
      });
      conferir(`${id} ${modo}: o aviso do chefe (${f.depois.aviso}s) não encurta com o avião forte`, f.antes.aviso === f.depois.aviso && f.depois.aviso >= f.perfil && (modo === 'facil' ? f.depois.furia === 1 : f.depois.furia > 1), `fúria ${f.depois.furia}`);
    }
  }
  // chefe invisível (1-2 num celular): desenho em branco é refeito quando o chefe entra e quando o app volta
  const t = await pagina(b, { teste: true });
  const fase12 = await indiceDaFase(t, '1-2');
  const tinta = () => t.evaluate(() => Object.keys(window.jogo.textures.list).filter((k) => /^rainha/.test(k)).sort().map((k) => {
    const c = window.jogo.textures.get(k).getSourceImage();
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i]) n++;
    return `${k}:${n}`;
  }).join(' '));
  const apagar = () => t.evaluate(() => {
    for (const k of Object.keys(window.jogo.textures.list).filter((k) => /^rainha/.test(k))) {
      const tela = window.jogo.textures.get(k);
      // o desenho deixa o pincel deslocado: volta à origem para apagar a tela toda
      tela.context.setTransform(1, 0, 0, 1, 0, 0);
      tela.context.clearRect(0, 0, 9999, 9999);
      tela.refresh();
    }
  });
  await ir(t, 'fase', { modo: 'normal', fase: fase12, noChefe: true });
  const inteiro = await tinta();
  await apagar();
  const vazio = await tinta();
  await ir(t, 'mapa', { ilha: 0 });
  await ir(t, 'fase', { modo: 'normal', fase: fase12, noChefe: true });
  const naEntrada = await tinta();
  conferir('chefe com o desenho em branco é refeito igual quando entra', inteiro.includes('rainha~a:') && !/:0( |$)/.test(inteiro) && !/:[1-9]/.test(vazio) && naEntrada === inteiro, naEntrada.slice(0, 90));
  await apagar();
  await t.evaluate(() => window.jogo.events.emit('visible'));
  const naVolta = await tinta();
  conferir('chefe com o desenho em branco é refeito quando o app volta para a frente', naVolta === inteiro, naVolta.slice(0, 90));
  await t.context().close();

  // cada fase do capítulo 2 tem o seu próprio fundo: compara as cores de duas em duas, sem olhar a posição
  const cap2 = await pagina(b, { teste: true });
  const parecidos = await cap2.evaluate(async () => {
    const { texturaDoChao } = await import('/src/chao.ts');
    const { FASES } = await import('/src/fases.ts');
    const cena = window.jogo.scene.getScenes(true)[0];
    return [6, 7, 8, 9].map((ilha) => {
      const fases = FASES.filter((f) => f.ilha === ilha).map((f) => {
        const tela = cena.textures.get(texturaDoChao(cena, f.mundo)).getSourceImage();
        const d = tela.getContext('2d').getImageData(0, 0, tela.width, tela.height).data;
        const cores = new Array(64).fill(0);
        for (let i = 0; i < d.length; i += 16) cores[(d[i] >> 6) * 16 + (d[i + 1] >> 6) * 4 + (d[i + 2] >> 6)] += 16 / d.length;
        return [f.mundo, cores];
      });
      let menor = [1, ''];
      fases.forEach(([a, x], i) => fases.slice(i + 1).forEach(([z, y]) => {
        const diferenca = x.reduce((soma, v, n) => soma + Math.abs(v - y[n]), 0) / 2;
        if (diferenca < menor[0]) menor = [+diferenca.toFixed(2), `${a}/${z}`];
      }));
      return menor;
    });
  });
  parecidos.forEach(([diferenca, par], i) => conferir(`capítulo 2, área ${i + 2}: nenhuma fase repete o fundo de outra`, diferenca > 0.25, `${par}: ${diferenca}`));
  await cap2.context().close();

  await b.close();
  fim();
})();
