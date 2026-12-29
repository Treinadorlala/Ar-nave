/** Regras que o jogo não pode quebrar, conferidas dentro da partida. */
const { chromium, pagina, ir, conferir, indiceDaFase, lerReferencia, fim } = require('./base.cjs');

const textos = (p) => p.evaluate(() => window.jogo.scene.getScenes(true)[0].children.list.filter((o) => o.type === 'Text').map((o) => o.text));

/** Capítulo 3: quando abre, o que só existe na praia, o vento e o especial novo. */
/** A área 2 do capítulo 3 (mata): reforços próprios, cipós, inimigos, o avião novo e as roupas. */
async function mata(b) {
  const p = await pagina(b);
  const regras = await p.evaluate(async () => {
    const { sortear, sortearBrinde, HABILIDADES } = await import('/src/habilidades.ts');
    const { AVIOES } = await import('/src/jogador.ts');
    const { ROUPAS } = await import('/src/roupas.ts');
    const equipe = await import('/src/equipe.ts');
    const pr = await import('/src/progresso.ts');
    const daMata = ['trepadeira', 'pinhas', 'folhas'];
    const novos = Object.keys(HABILIDADES);
    const momento = { poderes: {}, vidas: 3, faltando: 2, noChefe: false, inimigos: 2, novos };
    let fora = 0, semNada = 0;
    for (let i = 0; i < 400; i++) {
      for (const ilha of [0, 4, 5, 9, 10]) {
        if (sortear({ ...momento, ilha }).some((o) => daMata.includes(o.id))) fora++;
        if (daMata.includes(sortearBrinde(novos, Math.random, ilha))) fora++;
      }
      if (!sortear({ ...momento, ilha: 11 }).some((o) => daMata.includes(o.id))) semNada++;
    }
    const antes = equipe.aviaoLiberado(10);
    pr.guardarResultado('normal', 'c3-2-4', 1, 0);
    return {
      fora, semNada, antes, depois: equipe.aviaoLiberado(10), nome: AVIOES[10].nome,
      // uma roupa da mata para cada avião
      semRoupa: AVIOES.filter((_, i) => !ROUPAS[i].some((r) => r.fase === 'c3-2-4')).map((a) => a.nome),
    };
  });
  conferir('reforços da mata: só na área 2 do capítulo 3, e lá vem um nas três cartas', !regras.fora && !regras.semNada, JSON.stringify(regras));
  conferir('a Tapioca só abre vencendo o chefão da mata, e há uma roupa da mata para cada avião', !regras.antes && regras.depois && regras.nome === 'Tapioca' && !regras.semRoupa.length, JSON.stringify(regras));
  await p.context().close();

  const t = await pagina(b, { teste: true });
  await ir(t, 'fase', { modo: 'normal', fase: await indiceDaFase(t, 'c3-2-1') });
  const mata = await t.evaluate(() => {
    const s = window.jogo.scene.getScene('fase');
    const j = s.jogadores[0];
    s.scene.pause();
    s.estado = 'jogando';
    s.pausado = false;
    const cipos = s.mecanica;
    // o cipó: primeiro o aviso, sem prender, e só depois ele atravessa
    const preso = () => {
      for (let x = 0; x <= 400; x += 6) for (let y = 0; y <= s.altura; y += 6) if (cipos.prende(x, y)) return { x, y, dura: cipos.prende(x, y) };
      return null;
    };
    let aviso = 0, passos = 0, onde = null;
    while (!(onde = preso()) && passos++ < 1500) {
      cipos.mover(0.02);
      const desenho = s.children.list.find((o) => o.type === 'Graphics' && o.depth === -0.5);
      if (desenho?.commandBuffer.length && !preso()) aviso += 0.02;
    }
    // preso, o avião anda devagar
    j.solto = false;
    const andar = () => {
      j.aviao.x = 200;
      j.aviao.y = j.destino.y = s.altura - 40;
      j.destino.x = 340;
      s.moverAviao(j, 0.1, 0);
      return j.aviao.x - 200;
    };
    j.lento = 0;
    s.mecanica = null;
    const solto = andar();
    s.mecanica = { mover() {}, tiro() {}, puxao: () => [0, 0], prende: () => 1.5 };
    const lento = andar();
    j.lento = 0;
    // a folha segura um tiro e corta o cipó
    s.mecanica = cipos;
    const cortou = cipos.cortar(onde.x, onde.y, 18) && !preso();
    j.poderes = { folhas: 1 };
    s.usarReforcos(j, 0.01);
    const folha = j.folhas[0].img;
    s.soltarBala(folha.x, folha.y, Math.PI / 2, 'bala', 0);
    const bala = s.balas.find((b) => b.img.visible && Math.abs(b.img.y - folha.y) < 1);
    s.usarReforcos(j, 0.01);
    // o tiro some e a folha fica fora até crescer de novo
    const segurou = !bala.img.visible && j.folhas[0].volta > 0;

    // a trepadeira prende o inimigo comum, que não anda nem atira; as pinhas caem do céu
    s.inimigos.length = 0;
    s.mundo().chamar('abelha', 1);
    const inimigo = s.inimigos[0];
    inimigo.img.y = 300;
    j.poderes = { trepadeira: 1, pinhas: 2 };
    j.esperaTrepadeira = j.esperaPinhas = 0;
    s.usarReforcos(j, 0.01);
    const de = inimigo.img.y;
    inimigo.atualizar(0.5, s.mundo());
    const segurado = inimigo.preso > 0 && inimigo.img.y === de;
    const pinhas = s.tirosVivos().filter((x) => x.texture.key === 'pinha-reforco').length;

    // os marimbondos chegam em dupla
    s.inimigos.forEach((e) => e.destruir());
    s.inimigos = [];
    s.onda = 0;
    s.proximoDaFila = 0;
    s.esperaInimigo = 0;
    s.conduzirOnda(0.01);
    const dupla = s.inimigos.map((e) => e.tipo + e.img.texture.key.slice(-4));

    // a pinha brava quica uma vez
    s.inimigos.forEach((e) => e.destruir());
    s.inimigos = [];
    s.mundo().chamar('carimbao', 1);
    const pinha = s.inimigos[0];
    pinha.mergulho = pinha.img.getCenter().set(0, 400);
    pinha.mergulho.rotate = () => {};
    pinha.img.y = s.altura - 200;
    let viradas = 0, sentido = 1;
    for (let i = 0; i < 300 && pinha.mergulho; i++) {
      pinha.atualizar(0.02, s.mundo());
      if (pinha.mergulho && Math.sign(pinha.mergulho.y) !== sentido) (viradas++, (sentido = Math.sign(pinha.mergulho.y)));
    }
    return { aviso, dura: onde?.dura, solto, lento, cortou, segurou, segurado, pinhas, dupla, viradas };
  });
  conferir('cipó: avisa antes de atravessar e prende o avião por 1,5 s', mata.aviso > 0.8 && mata.dura === 1.5 && mata.lento < mata.solto / 3, JSON.stringify(mata));
  conferir('mata: a folha segura um tiro e corta o cipó, a trepadeira prende e as pinhas caem', mata.cortou && mata.segurou && mata.segurado && mata.pinhas === 6, JSON.stringify(mata));
  conferir('mata: os marimbondos chegam em dupla e a pinha brava quica uma vez', mata.dupla.length === 2 && mata.dupla.every((d) => d === 'abelha-c3b') && mata.viradas === 1, JSON.stringify(mata));

  // nenhum desenho de chefe sai cortado, em nenhuma pose (a copa do Jequitibá saía reta no mapa)
  const cortados = await t.evaluate(async () => {
    const cena = window.jogo.scene.getScene('fase');
    const { garantirQuadro } = await import('/src/arte.ts');
    for (const [pasta, fn, areas] of [['capitulo2/arte', 'criarCapitulo2', 5], ['capitulo3/arte', 'criarCapitulo3', 5]]) {
      const m = await import(`/src/${pasta}.ts`);
      for (let a = 0; a < areas; a++) m[fn](cena, a);
    }
    const chefes = window.jogo.textures.getTextureKeys().filter((k) => /^(maestro|barao|gaveta|balao|rainha|baleia|rojao|extravio|zepelim|elite-)/.test(k) && !k.includes('~'));
    const ruins = [];
    for (const base of chefes)
      for (const q of ['', 'p', 'a', '1', '2']) {
        const chave = q ? `${base}~${q}` : base;
        garantirQuadro(cena, chave);
        if (!window.jogo.textures.exists(chave)) continue;
        const c = window.jogo.textures.get(chave).getSourceImage();
        const g = c.getContext('2d');
        const beiras = [[0, 0, c.width, 1], [0, c.height - 1, c.width, 1], [0, 0, 1, c.height], [c.width - 1, 0, 1, c.height]];
        if (beiras.some((r) => g.getImageData(...r).data.some((v, i) => i % 4 === 3 && v > 40))) ruins.push(chave);
      }
    return { quantos: chefes.length, ruins };
  });
  conferir('nenhum desenho de chefe encosta na borda', cortados.quantos > 60 && !cortados.ruins.length, `${cortados.quantos}: ${cortados.ruins.join(', ')}`);

  // a água-viva e o cogumelo do capítulo 3 atiram a roda calibrada do modo e da área; os outros capítulos, não
  const rodas = {};
  for (const [id, modo] of [['c3-1-1', 'facil'], ['c3-1-1', 'normal'], ['c3-1-1', 'dificil'], ['c3-2-1', 'normal'], ['c2-1-1', 'normal']]) {
    await ir(t, 'fase', { modo, fase: await indiceDaFase(t, id) });
    rodas[`${id} ${modo}`] = await t.evaluate(() => {
      const s = window.jogo.scene.getScene('fase');
      s.scene.pause();
      if (s.capitulo === 2) return s.perfil.roda?.tiros ?? null;
      s.inimigos.length = 0;
      s.mundo().chamar('catavento', 1);
      const bicho = s.inimigos[0];
      bicho.img.y = 200;
      bicho.paradaY = 200;
      bicho.recarga = 0;
      let tiros = 0;
      const mundo = { ...s.mundo(), atirar: () => tiros++ };
      // praia: a bolha sobe antes de abrir a roda
      for (let i = 0; i < 100 && !tiros; i++) bicho.atualizar(0.02, mundo);
      bicho.destruir();
      s.inimigos.length = 0;
      return tiros;
    });
  }
  const pedido = { 'c3-1-1 facil': 3, 'c3-1-1 normal': 4, 'c3-1-1 dificil': 6, 'c3-2-1 normal': 6, 'c2-1-1 normal': null };
  conferir('capítulo 3: a roda de tiros dos inimigos é a calibrada contra o capítulo 2', JSON.stringify(rodas) === JSON.stringify(pedido), JSON.stringify(rodas));

  // os dois irmãos levam tiro
  await ir(t, 'fase', { modo: 'normal', fase: await indiceDaFase(t, 'c3-2-3'), noChefe: true });
  await t.evaluate(() => { const s = window.jogo.scene.getScene('fase'); s.abrirEscolha = () => {}; for (const j of s.jogadores) j.graca = 1e9; });
  await t.mouse.move(200, 700);
  await t.mouse.down();
  await t.waitForFunction(() => window.jogo.scene.getScene('fase').chefe?.img.y >= 178, null, { timeout: 60000, polling: 100 });
  const irmaos = await t.evaluate(() => {
    const c = window.jogo.scene.getScene('fase').chefe;
    return { um: c.atinge(c.img.x, c.img.y), outro: c.atinge(c.outro.x, c.outro.y), longe: Math.abs(c.outro.x - c.img.x) };
  });
  await t.mouse.up();
  conferir('Irmãos Cogumelo: dois corpos separados, e os dois levam tiro', irmaos.um && irmaos.outro && irmaos.longe > 100, JSON.stringify(irmaos));
  await t.context().close();
}

/** A área 3 do capítulo 3 (serra): reforços de fogo, gelo, inimigos, os gêmeos e o especial. */
async function serra(b) {
  const p = await pagina(b);
  const regras = await p.evaluate(async () => {
    const { sortear, sortearBrinde, HABILIDADES } = await import('/src/habilidades.ts');
    const equipe = await import('/src/equipe.ts');
    const pr = await import('/src/progresso.ts');
    const daSerra = ['fogo', 'brasas', 'fogareiro'];
    const novos = Object.keys(HABILIDADES);
    const momento = { poderes: {}, vidas: 3, faltando: 2, noChefe: false, inimigos: 2, novos };
    let fora = 0, semNada = 0;
    for (let i = 0; i < 400; i++) {
      for (const ilha of [0, 5, 9, 10, 11]) {
        if (sortear({ ...momento, ilha }).some((o) => daSerra.includes(o.id))) fora++;
        if (daSerra.includes(sortearBrinde(novos, Math.random, ilha))) fora++;
      }
      if (!sortear({ ...momento, ilha: 12 }).some((o) => daSerra.includes(o.id))) semNada++;
    }
    const antes = equipe.especialLiberado('muralha');
    pr.guardarResultado('normal', 'c3-3-5', 1, 0);
    return { fora, semNada, antes, depois: equipe.especialLiberado('muralha') };
  });
  conferir('reforços da serra: só na área 3 do capítulo 3, e lá vem um nas três cartas', !regras.fora && !regras.semNada, JSON.stringify(regras));
  conferir('a Muralha de gelo só abre vencendo o chefão da serra', !regras.antes && regras.depois, JSON.stringify(regras));
  await p.context().close();

  const t = await pagina(b, { teste: true });
  // o gelo: avisa antes, escorrega sem tirar coração, dura metade no fácil e o fogo derrete
  const gelo = {};
  for (const modo of ['facil', 'normal']) {
    await ir(t, 'fase', { modo, fase: await indiceDaFase(t, 'c3-3-1') });
    gelo[modo] = await t.evaluate(() => {
      const s = window.jogo.scene.getScene('fase');
      const j = s.jogadores[0];
      s.scene.pause();
      s.estado = 'jogando';
      s.pausado = false;
      const placas = s.mecanica;
      const sobre = () => {
        for (let x = 0; x <= 400; x += 5) for (let y = 0; y <= s.altura; y += 5) if (placas.desliza(x, y)) return { x, y, dura: placas.desliza(x, y) };
        return null;
      };
      let aviso = 0, passos = 0, onde = null;
      while (!(onde = sobre()) && passos++ < 1500) {
        placas.mover(0.02);
        const desenho = s.children.list.find((o) => o.type === 'Graphics' && o.depth === -0.5);
        if (desenho?.commandBuffer.length && !sobre()) aviso += 0.02;
      }
      // o pé da tela fica sempre livre
      let baixo = 0;
      for (let x = 0; x <= 400; x += 5) for (let y = s.altura * 0.78; y <= s.altura; y += 5) if (placas.desliza(x, y)) baixo++;
      // quanto o avião anda no primeiro instante depois que o dedo manda ir
      const andar = () => {
        j.solto = false;
        j.aviao.x = 100;
        j.aviao.y = j.destino.y = s.altura - 60;
        j.destino.x = 300;
        j.impulsoX = j.impulsoY = 0;
        s.moverAviao(j, 0.05, 0);
        return j.aviao.x - 100;
      };
      j.deslize = 0;
      s.mecanica = null;
      const solto = andar();
      s.mecanica = { mover() {}, tiro() {}, puxao: () => [0, 0], desliza: () => onde.dura };
      const vidas = j.vidas;
      const noGelo = andar();
      // o dedo para onde o avião está: no gelo ele ainda passa do ponto
      j.destino.x = j.aviao.x;
      const de = j.aviao.x;
      s.moverAviao(j, 0.05, 0);
      const passou = j.aviao.x - de;
      j.deslize = 0;
      s.mecanica = placas;
      const derreteu = placas.cortar(onde.x, onde.y, 8) && !placas.desliza(onde.x, onde.y);
      return { aviso, dura: onde.dura, baixo, solto, noGelo, passou, semDano: j.vidas === vidas, derreteu };
    });
  }
  const g = gelo.normal;
  conferir('gelo: avisa antes, faz escorregar 1 s sem tirar coração (meio no fácil) e não cobre o pé da tela',
    g.aviso > 1 && g.dura === 1 && gelo.facil.dura === 0.5 && g.noGelo < g.solto / 3 && g.passou > 0 && g.semDano && !g.baixo && g.derreteu, JSON.stringify(gelo));

  await ir(t, 'fase', { modo: 'normal', fase: await indiceDaFase(t, 'c3-3-1') });
  const fogo = await t.evaluate(() => {
    const s = window.jogo.scene.getScene('fase');
    const j = s.jogadores[0];
    s.scene.pause();
    s.estado = 'jogando';
    s.pausado = false;
    s.mecanica = null;
    j.aviao.setPosition(200, s.altura - 100);
    const bicho = (x, y) => {
      s.mundo().chamar('abelha', 1);
      const e = s.inimigos[s.inimigos.length - 1];
      e.img.setPosition(x, y);
      return e;
    };
    const limpar = () => {
      s.inimigos.forEach((e) => e.destruir());
      s.inimigos = [];
    };
    limpar();
    // o fogareiro derrete um tiro por vez
    j.poderes = { fogareiro: 1 };
    j.esperaFogareiro = 0;
    for (const dx of [-30, 30]) s.soltarBala(j.aviao.x + dx, j.aviao.y - 40, Math.PI / 2, 'bala', 0);
    const vivas = () => s.balas.filter((x) => x.img.visible).length;
    const antes = vivas();
    s.usarReforcos(j, 0.01);
    s.usarReforcos(j, 0.01);
    const derreteu = antes - vivas();
    // as brasas queimam quem encosta
    j.poderes = { brasas: 1 };
    j.esperaBrasas = 0;
    const alvo = bicho(j.aviao.x + 30, j.aviao.y + 8);
    const vida = alvo.vida;
    s.usarReforcos(j, 0.01);
    s.brasas.forEach((x) => (x.vx = 0));
    s.moverBrasas(0.3);
    const queimou = vida - alvo.vida;
    // a Tapioca com recheio de fogo: 70% na hora e o resto queimando
    limpar();
    const comum = bicho(200, 300);
    comum.vida = 100;
    const tiro = s.add.image(200, 300, 'recheio-3').setData('dano', 10).setData('recheio', 3).setData('dono', j);
    s.tiros.add(tiro);
    s.acertou(tiro, (d) => comum.ferir(d), comum);
    const naHora = 100 - comum.vida;
    for (let i = 0; i < 60; i++) comum.atualizar(0.02, s.mundo());
    const depois = 100 - comum.vida;
    // a muralha segura os tiros e, ao quebrar, fere todos
    limpar();
    s.brasas.forEach((x) => x.img.destroy());
    s.brasas = [];
    j.poderes = {};
    j.x = j.aviao.x;
    j.y = j.aviao.y;
    const longe = bicho(60, 120);
    longe.vida = 100;
    s.muralhas.push({ img: s.add.image(j.aviao.x, j.aviao.y - 86, 'muralha'), j, t: 5 });
    s.soltarBala(j.aviao.x + 40, j.aviao.y - 86, Math.PI / 2, 'bala', 0);
    const total = vivas();
    s.moverMuralhas(0.02);
    const segurou = total - vivas();
    s.moverMuralhas(5);
    return { derreteu, queimou, naHora, depois, segurou, quebrou: 100 - longe.vida, sobrou: s.muralhas.length };
  });
  conferir('serra: o fogareiro derrete um tiro por vez e as brasas queimam', fogo.derreteu === 1 && fogo.queimou > 0, JSON.stringify(fogo));
  conferir('serra: o recheio de fogo dá 70% na hora e queima o resto', Math.abs(fogo.naHora - 7) < 0.01 && Math.abs(fogo.depois - 10) < 0.01, JSON.stringify(fogo));
  conferir('Muralha de gelo: segura o tiro e, ao quebrar, fere todos', fogo.segurou >= 1 && fogo.quebrou === 20 && !fogo.sobrou, JSON.stringify(fogo));

  // o floco da serra solta os pingos do modo, e a bola de neve abre o leque em dois tempos
  const ondas = {};
  for (const modo of ['facil', 'normal', 'dificil']) {
    await ir(t, 'fase', { modo, fase: await indiceDaFase(t, 'c3-3-1') });
    ondas[modo] = await t.evaluate(() => {
      const s = window.jogo.scene.getScene('fase');
      s.scene.pause();
      const atirar = (tipo) => {
        s.inimigos.forEach((e) => e.destruir());
        s.inimigos = [];
        s.mundo().chamar(tipo, 1);
        const bicho = s.inimigos[0];
        bicho.img.y = bicho.paradaY = 200;
        bicho.recarga = 0;
        const vezes = [];
        let agora = 0;
        const mundo = { ...s.mundo(), atirar: (x, y, a, textura) => vezes.push([+agora.toFixed(2), textura]) };
        for (let i = 0; i < 40; i++, agora += 0.02) bicho.atualizar(0.02, mundo);
        return vezes;
      };
      const floco = atirar('selo');
      const bola = atirar('guardachuva');
      return { pingos: floco.filter(([, x]) => x === 'pingo-c3').length, bola: bola.filter(([, x]) => x === 'neve-c3').length, tempos: new Set(bola.map(([q]) => q)).size };
    });
  }
  conferir('serra: o floco solta os pingos calibrados e a bola de neve abre em dois tempos',
    ondas.facil.pingos === 2 && ondas.normal.pingos === 2 && ondas.dificil.pingos === 4 && ondas.facil.bola === 3 && ondas.normal.bola === 3 && ondas.dificil.bola === 5 && ondas.normal.tempos === 2, JSON.stringify(ondas));

  // os dois trenós levam tiro
  await ir(t, 'fase', { modo: 'normal', fase: await indiceDaFase(t, 'c3-3-4'), noChefe: true });
  await t.evaluate(() => { const s = window.jogo.scene.getScene('fase'); s.abrirEscolha = () => {}; for (const j of s.jogadores) j.graca = 1e9; });
  await t.mouse.move(200, 700);
  await t.mouse.down();
  await t.waitForFunction(() => window.jogo.scene.getScene('fase').chefe?.img.y >= 178, null, { timeout: 60000, polling: 100 });
  const irmaos = await t.evaluate(() => {
    const c = window.jogo.scene.getScene('fase').chefe;
    return { um: c.atinge(c.img.x, c.img.y), outro: c.atinge(c.outro.x, c.outro.y), longe: Math.abs(c.outro.x - c.img.x) };
  });
  await t.mouse.up();
  conferir('Os Gêmeos Trenó: dois corpos separados, e os dois levam tiro', irmaos.um && irmaos.outro && irmaos.longe > 100, JSON.stringify(irmaos));
  await t.context().close();
}

async function capitulo3(b) {
  const p = await pagina(b);
  await p.mouse.click(1, 1);
  await ir(p, 'mapa', { ilha: 0 });
  await p.mouse.click(323, 70);
  await p.waitForTimeout(900);
  conferir('save novo: a aba do capítulo 3 não abre e mostra o recado', (await textos(p)).some((t) => t.includes('abrir o capítulo 3')) && (await p.evaluate(() => window.jogo.scene.getScene('mapa').ilha)) === 0);

  const comAmigo = await p.evaluate(async () => {
    const pr = await import('/src/progresso.ts');
    pr.guardarComoConvidado('normal', 'c2-5-7', 1);
    return pr.capituloAberto(3);
  });
  const q = await pagina(b);
  const abre = await q.evaluate(async () => {
    const pr = await import('/src/progresso.ts');
    const { FASES } = await import('/src/fases.ts');
    for (const f of FASES.filter((f) => !f.id.startsWith('c3') && f.id !== 'c2-5-7')) pr.guardarResultado('normal', f.id, 1, 0);
    const semOUltimo = pr.capituloAberto(3);
    pr.guardarResultado('normal', 'c2-5-7', 1, 0);
    return { semOUltimo, depois: pr.capituloAberto(3), primeira: pr.liberada(FASES.findIndex((f) => f.id === 'c3-1-1')) };
  });
  await q.context().close();
  conferir('capítulo 3 só abre vencendo sozinho o último chefão do capítulo 2', !comAmigo && !abre.semOUltimo && abre.depois && abre.primeira, JSON.stringify({ comAmigo, ...abre }));

  // reforços de ambiente: nunca fora da área deles, e sempre um nas três cartas dentro dela
  const cartas = await p.evaluate(async () => {
    const { sortear, sortearBrinde, HABILIDADES } = await import('/src/habilidades.ts');
    const praia = ['bola', 'sopro', 'pipa'];
    const novos = Object.keys(HABILIDADES);
    const momento = { poderes: {}, vidas: 3, faltando: 2, noChefe: false, inimigos: 2, novos };
    let fora = 0, semNada = 0;
    for (let i = 0; i < 400; i++) {
      for (const ilha of [0, 4, 5, 9, 11]) {
        if (sortear({ ...momento, ilha }).some((o) => praia.includes(o.id))) fora++;
        if (praia.includes(sortearBrinde(novos, Math.random, ilha))) fora++;
      }
      if (!sortear({ ...momento, ilha: 10 }).some((o) => praia.includes(o.id))) semNada++;
    }
    return { fora, semNada };
  });
  conferir('reforços da praia: nunca aparecem nos capítulos 1 e 2, e na praia vem um nas três cartas', !cartas.fora && !cartas.semNada, JSON.stringify(cartas));
  await p.context().close();

  const t = await pagina(b, { teste: true });
  await ir(t, 'fase', { modo: 'normal', fase: await indiceDaFase(t, 'c3-1-1') });
  const praia = await t.evaluate(() => {
    const s = window.jogo.scene.getScene('fase');
    const j = s.jogadores[0];
    s.scene.pause();
    s.estado = 'jogando';
    s.pausado = false;
    const vento = s.mecanica;
    // a rajada: primeiro o aviso, sem empurrar, e só depois o vento
    let aviso = 0, sopro = 0, passos = 0;
    while (!vento.vento() && passos++ < 2000) {
      vento.mover(0.02);
      const desenho = s.children.list.find((o) => o.type === 'Graphics' && o.depth === -0.5);
      if (!vento.vento() && desenho?.commandBuffer.length) aviso += 0.02;
    }
    const forca = vento.vento();
    while (vento.vento()) {
      vento.mover(0.02);
      sopro += 0.02;
    }
    // no vento o avião é levado; com a Pipa, não
    s.mecanica = { mover() {}, tiro() {}, puxao: () => [0, 0], vento: () => 90 };
    const levado = (pipa) => {
      j.poderes = pipa ? { pipa: 1 } : {};
      j.aviao.x = j.destino.x = 200;
      s.arrastar(j, 30, 0);
      return j.destino.x - 200;
    };
    const semPipa = levado(false), comPipa = levado(true);

    // os três reforços fazem o que prometem
    s.mecanica = null;
    j.poderes = { bola: 3, sopro: 1, pipa: 2 };
    j.esperaBola = j.esperaSopro = j.esperaPipa = 0;
    s.soltarBala(j.aviao.x + 30, j.aviao.y - 20, Math.PI / 2, 'bala', 0);
    const bala = s.balas.find((b) => b.img.visible);
    s.usarReforcos(j, 0.01);
    const efeitos = { bolas: s.bolas.length, soprado: bala.vx, pipa: !!j.pipa?.visible };
    for (let i = 0; i < 400; i++) s.moverBolas(0.03);
    efeitos.sobraram = s.bolas.length;

    // a Grande onda limpa os tiros e fere todos
    s.soltarBala(100, 300, Math.PI / 2, 'bala', 0);
    s.inimigos.length = 0;
    s.chefe = null;
    s.mundo().chamar('nuvenzinha', 1);
    const inimigo = s.inimigos[0];
    inimigo.vida = 500;
    inimigo.img.y = 300;
    j.equipe = { ...j.equipe, especiais: j.equipe.especiais.map(() => 'onda') };
    j.carga = 1;
    s.especial(j);
    return { aviso, sopro, forca, semPipa, comPipa, efeitos, onda: { tiros: s.balas.filter((b) => b.img.visible).length, dano: 500 - inimigo.vida, subiu: 300 - inimigo.img.y } };
  });
  conferir('vento da praia: avisa antes e sopra por 2 segundos', praia.aviso >= 0.6 && Math.abs(praia.sopro - 2) < 0.1 && praia.forca !== 0, JSON.stringify(praia));
  conferir('vento da praia: leva o avião, menos quem tem a Pipa', praia.semPipa === 30 && praia.comPipa === 0, JSON.stringify(praia));
  conferir('reforços da praia: bolas saem e estouram, o sopro desvia o tiro e a pipa aparece', praia.efeitos.bolas === 3 && !praia.efeitos.sobraram && praia.efeitos.soprado !== 0 && praia.efeitos.pipa, JSON.stringify(praia.efeitos));
  conferir('Grande onda: limpa os tiros, fere e empurra os inimigos', !praia.onda.tiros && praia.onda.dano >= 50 && praia.onda.subiu > 0, JSON.stringify(praia.onda));
  await t.context().close();
}

/** A área 4 do capítulo 3 (deserto): reforços, miragens, recheio de água, inimigos e as Irmãs Miragem. */
async function deserto(b) {
  const p = await pagina(b);
  const regras = await p.evaluate(async () => {
    const { sortear, sortearBrinde, HABILIDADES } = await import('/src/habilidades.ts');
    const doDeserto = ['cantil', 'espinhos', 'feno'];
    const novos = Object.keys(HABILIDADES);
    const momento = { poderes: {}, vidas: 3, faltando: 2, noChefe: false, inimigos: 2, novos };
    let fora = 0, semNada = 0;
    for (let i = 0; i < 400; i++) {
      for (const ilha of [0, 5, 9, 10, 11, 12]) {
        if (sortear({ ...momento, ilha }).some((o) => doDeserto.includes(o.id))) fora++;
        if (doDeserto.includes(sortearBrinde(novos, Math.random, ilha))) fora++;
      }
      if (!sortear({ ...momento, ilha: 13 }).some((o) => doDeserto.includes(o.id))) semNada++;
    }
    return { fora, semNada };
  });
  conferir('reforços do deserto: só na área 4 do capítulo 3, e lá vem um nas três cartas', !regras.fora && !regras.semNada, JSON.stringify(regras));
  await p.context().close();

  const t = await pagina(b, { teste: true });
  // a miragem: avisa antes, é transparente, não tira coração, metade no fácil e a água desfaz
  const miragem = {};
  for (const modo of ['facil', 'normal']) {
    await ir(t, 'fase', { modo, fase: await indiceDaFase(t, 'c3-4-1') });
    miragem[modo] = await t.evaluate(() => {
      const s = window.jogo.scene.getScene('fase');
      const j = s.jogadores[0];
      s.scene.pause();
      s.estado = 'jogando';
      s.pausado = false;
      s.inimigos.forEach((e) => e.destruir());
      s.inimigos = [];
      const areia = s.mecanica;
      const copias = () => s.children.list.filter((o) => o.type === 'Image' && o.visible && o.texture.key.endsWith('-c3d'));
      let aviso = 0, passos = 0;
      while (!copias().length && passos++ < 1500) {
        areia.mover(0.02);
        const desenho = s.children.list.find((o) => o.type === 'Graphics' && o.depth === -0.5);
        if (desenho?.commandBuffer.length && !copias().length) aviso += 0.02;
      }
      // quanto tempo ficam no ar, o quanto são transparentes e até onde descem
      areia.mover(0.5);
      const quantas = copias().length;
      const alfa = Math.max(...copias().map((c) => c.alpha));
      const baixo = Math.max(...copias().map((c) => c.y)) / s.altura;
      // o avião no meio delas não perde coração, e o tiro passa direto
      const vidas = j.vidas;
      const [primeira, segunda] = copias();
      j.graca = 0;
      j.aviao.setPosition(primeira.x, primeira.y);
      s.moverInimigos(0.01);
      const tiro = s.add.image(segunda.x, segunda.y, 'tiro').setData('dano', 10).setData('recheio', 0);
      s.tiros.add(tiro);
      s.moverInimigos(0.01);
      const passou = tiro.active;
      tiro.setActive(false).setVisible(false);
      const semDano = j.vidas === vidas;
      // a bolinha com recheio de água desfaz a cópia por onde passa
      const agua = s.add.image(segunda.x, segunda.y + 1, 'recheio-4').setData('dano', 1).setData('recheio', 4).setData('velocidade', 1).setData('quica', 0);
      s.tiros.add(agua);
      s.atirar(0.001);
      const comAgua = quantas - copias().length;
      // e o jato do cantil também
      const alvo = copias()[0];
      let comJato = 0;
      if (alvo) {
        j.poderes = { cantil: 1 };
        j.esperaCantil = 0;
        j.aviao.setPosition(alvo.x, alvo.y + 120);
        const antes = copias().length;
        s.usarReforcos(j, 0.01);
        comJato = antes - copias().length;
      }
      let dura = 0.5;
      while (copias().length && dura < 4) { areia.mover(0.02); dura += 0.02; }
      return { aviso, quantas, alfa, baixo, semDano, passou, comAgua, comJato, dura };
    });
  }
  const m = miragem.normal;
  conferir('miragem: avisa antes, fica 2 s transparente, metade no fácil e não desce até o pé da tela',
    m.aviso > 1 && m.quantas === 4 && miragem.facil.quantas === 2 && m.alfa < 0.6 && m.baixo < 0.7 && m.dura > 1.6 && m.dura < 2.3, JSON.stringify(miragem));
  conferir('miragem: não tira coração, o tiro atravessa e a água desfaz (recheio e cantil)', m.semDano && m.passou && m.comAgua === 1 && m.comJato >= 1, JSON.stringify(miragem));

  // os três reforços fazem o que o texto diz
  await ir(t, 'fase', { modo: 'normal', fase: await indiceDaFase(t, 'c3-4-1') });
  const reforcos = await t.evaluate(() => {
    const s = window.jogo.scene.getScene('fase');
    const j = s.jogadores[0];
    s.scene.pause();
    s.estado = 'jogando';
    s.pausado = false;
    s.mecanica = null;
    s.inimigos.forEach((e) => e.destruir());
    s.inimigos = [];
    j.aviao.setPosition(200, s.altura - 100);
    const bicho = (x, y) => {
      s.mundo().chamar('corvo', 1);
      const e = s.inimigos[s.inimigos.length - 1];
      e.img.setPosition(x, y);
      e.vida = 100;
      return e;
    };
    // o jato do cantil: 10 por segundo, por 1 s
    const naFrente = bicho(200, s.altura - 240);
    const deLado = (s.mundo().chamar('corvo', 2), s.inimigos[1]);
    deLado.img.setPosition(80, s.altura - 240);
    deLado.vida = 100;
    j.poderes = { cantil: 1 };
    j.esperaCantil = 0;
    for (let i = 0; i < 100; i++) s.usarReforcos(j, 0.02);
    const jato = 100 - naFrente.vida;
    const fora = 100 - deLado.vida;
    // a roda de espinhos
    s.tiros.getChildren().forEach((x) => s.tiros.killAndHide(x));
    j.poderes = { espinhos: 1 };
    j.esperaEspinhos = 0;
    s.usarReforcos(j, 0.01);
    const espinhos = s.tiros.getChildren().filter((x) => x.active && x.texture.key === 'espinho-reforco');
    const oito = { quantos: espinhos.length, dano: espinhos[0]?.getData('dano') };
    // a bola de feno apaga o tiro e acerta cada um uma vez
    s.inimigos.forEach((e) => e.destruir());
    s.inimigos = [];
    j.poderes = { feno: 1 };
    j.esperaFeno = 0;
    s.usarReforcos(j, 0.01);
    const y = s.fenos[0].img.y;
    const alvo = bicho(200, y);
    s.soltarBala(120, y, 0, 'bala', 0);
    const antes = s.balas.filter((x) => x.img.visible).length;
    for (let i = 0; i < 120; i++) s.moverFenos(0.02);
    return { jato, fora, oito, apagou: antes - s.balas.filter((x) => x.img.visible).length, feno: 100 - alvo.vida, sobrou: s.fenos.length };
  });
  conferir('cantil: o jato dá 10 de dano por segundo, só em quem está na frente', Math.abs(reforcos.jato - 10) < 0.5 && !reforcos.fora, JSON.stringify(reforcos));
  conferir('roda de espinhos e bola de feno: 8 espinhos de 3; o feno apaga o tiro e dá 8 uma vez', reforcos.oito.quantos === 8 && reforcos.oito.dano === 3 && reforcos.apagou === 1 && reforcos.feno === 8 && !reforcos.sobrou, JSON.stringify(reforcos));

  // os três inimigos do deserto
  await ir(t, 'fase', { modo: 'normal', fase: await indiceDaFase(t, 'c3-4-1') });
  const bichos = await t.evaluate(() => {
    const s = window.jogo.scene.getScene('fase');
    s.scene.pause();
    const um = (tipo) => {
      s.inimigos.forEach((e) => e.destruir());
      s.inimigos = [];
      s.mundo().chamar(tipo, 1);
      const bicho = s.inimigos[0];
      bicho.img.y = bicho.paradaY = 200;
      return bicho;
    };
    let agora = 0;
    const vezes = [];
    const mundo = { ...s.mundo(), atirar: (x, y, a, textura) => vezes.push([+agora.toFixed(2), textura]) };
    const andar = (bicho, quanto, cada) => {
      for (let t0 = agora; agora - t0 < quanto; agora += 0.02) {
        bicho.atualizar(0.02, mundo);
        cada?.(bicho);
      }
    };
    // o escorpião recua antes do tiro
    const e = um('abelha');
    e.recarga = s.perfil.aviso;
    let alto = 999;
    andar(e, s.perfil.aviso + 0.05, (bicho) => (alto = Math.min(alto, bicho.img.y)));
    const escorpiao = { recuo: 200 - alto, ferroes: vezes.filter(([, x]) => x === 'agulha-c3').length, pedido: s.perfil.roda.leque };
    // o cacto solta a roda em duas metades
    vezes.length = 0;
    const c = um('catavento');
    c.recarga = 0;
    andar(c, 1);
    const cacto = { espinhos: vezes.filter(([, x]) => x === 'farpa-c3').length, pedido: s.perfil.roda.tiros, tempos: new Set(vezes.map(([q]) => q)).size };
    // o urubu dá a volta antes de mergulhar
    const u = um('corvo');
    u.recarga = 0;
    u.atualizar(0.02, mundo);
    const logo = !!u.mergulho;
    let subiu = 999;
    andar(u, 0.5, (bicho) => (subiu = Math.min(subiu, bicho.img.y)));
    const meio = !!u.mergulho;
    andar(u, 0.4);
    return { escorpiao, cacto, urubu: { logo, meio, subiu: 200 - subiu, depois: !!u.mergulho } };
  });
  conferir('escorpião: recua antes de atirar e solta o leque de ferrões', bichos.escorpiao.recuo > 14 && bichos.escorpiao.ferroes === bichos.escorpiao.pedido, JSON.stringify(bichos.escorpiao));
  conferir('cacto balão: a roda sai em duas metades', bichos.cacto.espinhos === bichos.cacto.pedido && bichos.cacto.tempos === 2, JSON.stringify(bichos.cacto));
  conferir('urubu: dá uma volta antes de mergulhar', !bichos.urubu.logo && !bichos.urubu.meio && bichos.urubu.subiu > 40 && bichos.urubu.depois, JSON.stringify(bichos.urubu));

  // nas Irmãs Miragem só a de verdade leva tiro
  await ir(t, 'fase', { modo: 'normal', fase: await indiceDaFase(t, 'c3-4-3'), noChefe: true });
  await t.evaluate(() => { const s = window.jogo.scene.getScene('fase'); s.abrirEscolha = () => {}; for (const j of s.jogadores) j.graca = 1e9; });
  await t.mouse.move(200, 700);
  await t.mouse.down();
  await t.waitForFunction(() => {
    const c = window.jogo.scene.getScene('fase').chefe;
    return c?.img.y >= 178 && c.reflexos.every((r) => r.alpha > 0.6 && Math.abs(r.x - c.img.x) > 100);
  }, null, { timeout: 90000, polling: 100 });
  const irmas = await t.evaluate(() => {
    const c = window.jogo.scene.getScene('fase').chefe;
    return { ela: c.atinge(c.img.x, c.img.y), reflexos: c.reflexos.map((r) => c.atinge(r.x, r.y)) };
  });
  await t.mouse.up();
  conferir('Irmãs Miragem: três no céu, e só a de verdade leva tiro', irmas.ela && irmas.reflexos.length === 2 && !irmas.reflexos.some(Boolean), JSON.stringify(irmas));
  await t.context().close();
}

/** A área 5 do capítulo 3 (tempestade): raios, perigos que se revezam, inimigos, reforços, recheio e a fase do chefão. */
async function tempestade(b) {
  const p = await pagina(b);
  const regras = await p.evaluate(async () => {
    const { sortear, sortearBrinde, HABILIDADES } = await import('/src/habilidades.ts');
    const { FASES } = await import('/src/fases.ts');
    const daqui = ['pararaios', 'calmaria', 'estimacao'];
    const novos = Object.keys(HABILIDADES);
    const momento = { poderes: {}, vidas: 3, faltando: 2, noChefe: false, inimigos: 2, novos };
    let fora = 0, semNada = 0;
    for (let i = 0; i < 400; i++) {
      for (const ilha of [0, 5, 9, 10, 11, 12, 13]) {
        if (sortear({ ...momento, ilha }).some((o) => daqui.includes(o.id))) fora++;
        if (daqui.includes(sortearBrinde(novos, Math.random, ilha))) fora++;
      }
      if (!sortear({ ...momento, ilha: 14 }).some((o) => daqui.includes(o.id))) semNada++;
    }
    const fases = FASES.filter((f) => f.ilha === 14).map((f) => [f.id, f.ondas.length, !!f.elite]);
    return { fora, semNada, fases };
  });
  conferir('reforços da tempestade: só na área 5 do capítulo 3, e lá vem um nas três cartas', !regras.fora && !regras.semNada, JSON.stringify(regras));
  const ultima = regras.fases[regras.fases.length - 1];
  conferir('tempestade: cinco fases, e só a do chefão tem cinco ondas e não é de elite',
    regras.fases.length === 5 && ultima[1] === 5 && !ultima[2] && regras.fases.slice(0, 4).every((f) => f[2]), JSON.stringify(regras.fases));
  await p.context().close();

  const t = await pagina(b, { teste: true });
  // os raios: avisam antes, tiram um coração de quem fica, metade no fácil e o para-raios puxa
  const raios = {};
  for (const modo of ['facil', 'normal']) {
    await ir(t, 'fase', { modo, fase: await indiceDaFase(t, 'c3-5-1') });
    raios[modo] = await t.evaluate(() => {
      const s = window.jogo.scene.getScene('fase');
      const j = s.jogadores[0];
      s.scene.pause();
      s.estado = 'jogando';
      s.pausado = false;
      const limpar = () => {
        s.inimigos.forEach((e) => e.destruir());
        s.inimigos = [];
        s.balas.forEach((x) => x.img.setVisible(false));
        j.graca = j.invencivel = 0;
        j.escudoPronto = false;
      };
      const ceu = s.mecanica;
      const desenho = () => s.children.list.find((o) => o.type === 'Graphics' && o.depth === 2.8).commandBuffer.length;
      /** Anda até o aviso aparecer. */
      const ateAvisar = () => {
        ceu.parar();
        j.aviao.setPosition(200, 600);
        let n = 0;
        while (!desenho() && n++ < 2000) ceu.mover(0.02);
      };
      limpar();
      ateAvisar();
      let aviso = 0;
      while (!ceu.fere(200, 600) && aviso < 4) { ceu.mover(0.02); aviso += 0.02; }
      const vidas = j.vidas;
      s.conferirAviao(j, 0.001);
      const perdeu = vidas - j.vidas;
      // quem sai do lugar marcado não perde
      limpar();
      ateAvisar();
      j.aviao.setPosition(200, 300);
      const quantos = ceu.aterrar(200, 400, 2000);
      ateAvisar();
      j.aviao.setPosition(200, 380);
      while (!ceu.fere(200, 600) && desenho()) ceu.mover(0.02);
      const antes = j.vidas;
      s.conferirAviao(j, 0.001);
      const fugiu = antes - j.vidas;
      // o para-raios perto do alvo: o raio cai nele e não fere
      limpar();
      ateAvisar();
      j.aviao.setPosition(200, 660);
      j.poderes = { pararaios: 1 };
      j.esperaPararaios = 0;
      s.usarReforcos(j, 0.01);
      let puxado = true;
      for (let i = 0; i < 200; i++) { ceu.mover(0.02); if (ceu.fere(200, 600)) puxado = false; }
      // e o tiro que passa perto some nele
      limpar();
      j.esperaPararaios = 0;
      j.pararaiosResta = 0;
      s.usarReforcos(j, 0.01);
      const vara = j.pararaios;
      s.soltarBala(vara.x + 60, vara.y, Math.PI / 2, 'bala', 60);
      for (let i = 0; i < 60; i++) { s.usarReforcos(j, 0.01); s.moverBalas(0.01); }
      const engoliu = !s.balas.some((x) => x.img.visible);
      j.poderes = {};
      return { aviso: +aviso.toFixed(2), perdeu, quantos, fugiu, puxado, engoliu };
    });
  }
  const r = raios.normal;
  conferir('raios: avisam antes, tiram um coração de quem fica e não de quem sai', r.aviso > 0.8 && r.perdeu === 1 && r.fugiu === 0 && raios.facil.aviso > r.aviso, JSON.stringify(raios));
  conferir('raios: metade no fácil, e o para-raios puxa o raio e o tiro', raios.facil.quantos === 1 && r.quantos === 2 && r.puxado && r.engoliu, JSON.stringify(raios));

  // a cada onda volta um perigo antigo, um de cada vez; com o chefe, só os raios
  await ir(t, 'fase', { modo: 'normal', fase: await indiceDaFase(t, 'c3-5-1') });
  const vez = await t.evaluate(() => {
    const s = window.jogo.scene.getScene('fase');
    s.scene.pause();
    const ceu = s.mecanica;
    const miragens = () => s.children.list.filter((o) => o.type === 'Image' && o.visible && /-c3e$/.test(o.texture.key) && o.depth === 1 && o.alpha < 0.7).length;
    const olhar = () => {
      const viu = { vento: false, cipo: false, gelo: false, miragem: false };
      for (let n = 0; n < 700; n++) {
        ceu.mover(0.02);
        if (ceu.vento()) viu.vento = true;
        if (miragens()) viu.miragem = true;
        for (let x = 10; x < 400; x += 12)
          for (let y = 150; y < s.altura - 60; y += 8) {
            if (!viu.cipo && ceu.prende(x, y)) viu.cipo = true;
            if (!viu.gelo && ceu.desliza(x, y)) viu.gelo = true;
          }
      }
      return Object.keys(viu).filter((k) => viu[k]).join('+');
    };
    const ondas = [0, 1, 2, 3, 4].map((n) => { s.onda = n; return olhar(); });
    s.chefe = { presente: false };
    const noChefe = olhar();
    s.chefe = null;
    return { ondas, noChefe };
  });
  conferir('tempestade: cada onda traz um perigo antigo, um de cada vez, e com o chefe só os raios',
    vez.ondas.join() === 'vento,cipo,gelo,miragem,vento' && vez.noChefe === '', JSON.stringify(vez));

  // os três inimigos, a calmaria, a nuvem de estimação e o recheio que troca
  await ir(t, 'fase', { modo: 'normal', fase: await indiceDaFase(t, 'c3-5-1') });
  const bichos = await t.evaluate(async () => {
    const { Inimigo } = await import('/src/inimigos.ts');
    const { AVIOES } = await import('/src/jogador.ts');
    const s = window.jogo.scene.getScene('fase');
    const j = s.jogadores[0];
    s.scene.pause();
    s.estado = 'jogando';
    s.pausado = false;
    s.inimigos.forEach((e) => e.destruir());
    s.inimigos = [];
    const tiros = [];
    const mundo = { altura: s.altura, furia: 1, alvo: () => ({ x: 200, y: 700, vx: 0 }), alvos: () => [], atirar: (x, y, a, tx, v) => tiros.push({ a, tx, v }) };
    const novo = (tipo) => {
      const e = new Inimigo(s, tipo, s.perfil, 0, 1, '-c3e');
      e.img.setPosition(200, e.paradaY);
      e.baseX = 200;
      return e;
    };
    const nuvem = novo('nuvenzinha');
    nuvem.recarga = 0.3;
    nuvem.atualizar(0.02, mundo);
    const avisou = nuvem.exclamacao.visible && !tiros.length;
    for (let i = 0; i < 30; i++) nuvem.atualizar(0.02, mundo);
    const faisca = tiros[0];
    tiros.length = 0;
    const guarda = novo('guardachuva');
    guarda.recarga = 0.01;
    guarda.atualizar(0.02, mundo);
    const lados = [tiros.some((x) => Math.cos(x.a) < -0.4), tiros.some((x) => Math.cos(x.a) > 0.4)];
    tiros.length = 0;
    // o Gotão vira dois pingos, que não atiram e saem sem valer ponto
    const gotao = novo('traca');
    s.inimigos = [gotao];
    gotao.ferir(999);
    s.recolherInimigos();
    const pingos = s.inimigos.length;
    const pontos = s.pontos;
    for (let i = 0; i < 700; i++) {
      for (const e of s.inimigos) e.atualizar(0.02, mundo);
      s.recolherInimigos();
    }
    const pingo = { quantos: pingos, resto: s.inimigos.length, tiros: tiros.length, pontos: s.pontos - pontos };
    [nuvem, guarda].forEach((e) => e.destruir());

    // Olho calmo: sem vento, e o tiro perto anda pela metade
    j.aviao.setPosition(200, 600);
    j.poderes = { calmaria: 1 };
    j.esperaCalma = 0;
    s.usarReforcos(j, 0.01);
    s.balas.forEach((x) => x.img.setVisible(false));
    s.soltarBala(200, 540, Math.PI / 2, 'bala', 100);
    s.soltarBala(40, 100, Math.PI / 2, 'bala', 100);
    const [perto, longe] = s.balas.filter((x) => x.img.visible);
    s.moverBalas(0.1);
    const xAntes = j.aviao.x;
    s.mundo().ventar(200, 0.1);
    const calmo = { perto: perto.img.y - 540, longe: longe.img.y - 100, vento: j.aviao.x - xAntes };
    j.calmaResta = 0;

    // a nuvem de estimação: chove 2 por segundo em quem está perto
    const alvo = novo('nuvenzinha');
    alvo.vida = 500;
    s.inimigos = [alvo];
    j.poderes = { estimacao: 1 };
    // primeiro a nuvem tem que chegar (atravessa a tela); só então a conta começa
    for (let i = 0; i < 200; i++) s.usarReforcos(j, 0.02);
    const antes = alvo.vida;
    for (let i = 0; i < 100; i++) s.usarReforcos(j, 0.02);
    const chuva = +(antes - alvo.vida).toFixed(2);
    j.poderes = {};
    s.inimigos = [];
    alvo.destruir();

    // o recheio da Tapioca troca a cada onda
    j.modelo = AVIOES.findIndex((a) => a.tiro === 'recheio');
    const recheios = [0, 1, 2, 3, 4].map((n) => {
      s.onda = n;
      j.esperaTiro = 0;
      j.solto = false;
      s.atirar(0.001);
      return s.tiros.getChildren().filter((x) => x.active).pop().texture.key;
    });
    return { avisou, faisca, lados, pingo, calmo, chuva, recheios };
  });
  conferir('nuvem de raio: avisa antes e o tiro é mais rápido', bichos.avisou && bichos.faisca?.tx === 'faisca-c3' && bichos.faisca.v > 200, JSON.stringify({ a: bichos.avisou, f: bichos.faisca }));
  conferir('guarda-chuva virado: o leque sai para os dois lados', bichos.lados[0] && bichos.lados[1], JSON.stringify(bichos.lados));
  conferir('Gotão: vira dois pingos que não atiram e somem sem valer ponto', bichos.pingo.quantos === 2 && !bichos.pingo.resto && !bichos.pingo.tiros && !bichos.pingo.pontos, JSON.stringify(bichos.pingo));
  conferir('Olho calmo: o tiro perto anda pela metade e o vento não empurra', Math.abs(bichos.calmo.perto / bichos.calmo.longe - 0.5) < 0.01 && !bichos.calmo.vento, JSON.stringify(bichos.calmo));
  conferir('nuvem de estimação: chove 2 de dano por segundo', Math.abs(bichos.chuva - 4) < 0.3, String(bichos.chuva));
  conferir('tempestade: o recheio da Tapioca troca a cada onda', bichos.recheios.join() === 'recheio-1,recheio-2,recheio-3,recheio-4,recheio-1', bichos.recheios.join());
  await t.context().close();
}

/** A área 6 do capítulo 3 (vulcão), a última: a lava, os três inimigos, os reforços de gelo e os chefes. */
async function vulcao(b) {
  const p = await pagina(b);
  const regras = await p.evaluate(async () => {
    const { sortear, sortearBrinde, HABILIDADES } = await import('/src/habilidades.ts');
    const { FASES } = await import('/src/fases.ts');
    const daqui = ['sopgelo', 'cristalgelo', 'blocogelo'];
    const novos = Object.keys(HABILIDADES);
    const momento = { poderes: {}, vidas: 3, faltando: 2, noChefe: false, inimigos: 2, novos };
    let fora = 0, semNada = 0;
    for (let i = 0; i < 400; i++) {
      for (const ilha of [0, 5, 9, 10, 11, 12, 13, 14]) {
        if (sortear({ ...momento, ilha }).some((o) => daqui.includes(o.id))) fora++;
        if (daqui.includes(sortearBrinde(novos, Math.random, ilha))) fora++;
      }
      if (!sortear({ ...momento, ilha: 15 }).some((o) => daqui.includes(o.id))) semNada++;
    }
    const fases = FASES.filter((f) => f.ilha === 15).map((f) => [f.id, f.ondas.length, !!f.elite]);
    return { fora, semNada, fases };
  });
  conferir('reforços de gelo: só na área 6 do capítulo 3, e lá vem um nas três cartas', !regras.fora && !regras.semNada, JSON.stringify(regras));
  const ultima = regras.fases[regras.fases.length - 1];
  conferir('vulcão: cinco fases, e só a do chefão tem cinco ondas e não é de elite',
    regras.fases.length === 5 && ultima[1] === 5 && !ultima[2] && regras.fases.slice(0, 4).every((f) => f[2]), JSON.stringify(regras.fases));
  await p.context().close();

  const t = await pagina(b, { teste: true });
  // a lava: avisa antes, tira um coração de quem fica, não chega ao pé da tela e o gelo apaga
  const lava = {};
  for (const modo of ['facil', 'normal']) {
    await ir(t, 'fase', { modo, fase: await indiceDaFase(t, 'c3-6-1') });
    lava[modo] = await t.evaluate(() => {
      const s = window.jogo.scene.getScene('fase');
      const j = s.jogadores[0];
      s.scene.pause();
      s.estado = 'jogando';
      s.pausado = false;
      const m = s.mecanica;
      const ateMarcar = () => {
        m.parar();
        j.aviao.setPosition(200, 500);
        let n = 0;
        while (!m.colunas().length && n++ < 3000) m.mover(0.02);
      };
      ateMarcar();
      const quantas = m.colunas().length;
      let aviso = 0;
      while (!m.fere(200, 500) && aviso < 4) { m.mover(0.02); aviso += 0.02; }
      j.graca = j.invencivel = 0;
      j.escudoPronto = false;
      const vidas = j.vidas;
      s.conferirAviao(j, 0.001);
      const perdeu = vidas - j.vidas;
      let noPe = false;
      for (let x = 10; x < 400; x += 6) if (m.fere(x, s.altura - 60)) noPe = true;
      // o gelo apaga a coluna onde o avião está
      ateMarcar();
      const apagou = m.apagar(200, 500, 10);
      let feriu = false;
      for (let i = 0; i < 150; i++) { m.mover(0.02); if (m.fere(200, 500)) feriu = true; }
      return { quantas, aviso: +aviso.toFixed(2), perdeu, noPe, apagou, feriu };
    });
  }
  const l = lava.normal;
  conferir('lava: avisa antes, tira um coração e nunca cobre o pé da tela', l.aviso > 1 && l.perdeu === 1 && !l.noPe && lava.facil.aviso > l.aviso, JSON.stringify(lava));
  conferir('lava: uma coluna no fácil, duas nos outros, e o gelo apaga', lava.facil.quantas === 1 && l.quantas === 2 && l.apagou === 1 && !l.feriu, JSON.stringify(lava));

  // os três inimigos, os três reforços, a bolinha gelada e o escudo do chefe
  await ir(t, 'fase', { modo: 'normal', fase: await indiceDaFase(t, 'c3-6-1') });
  const bichos = await t.evaluate(async () => {
    const { Inimigo } = await import('/src/inimigos.ts');
    const s = window.jogo.scene.getScene('fase');
    const j = s.jogadores[0];
    s.scene.pause();
    s.estado = 'jogando';
    s.pausado = false;
    s.mecanica.parar();
    j.aviao.setPosition(200, 600);
    const visiveis = (nome) => s.balas.filter((x) => x.img.visible && x.img.texture.key === nome);
    const limpar = () => {
      s.inimigos.forEach((e) => e.destruir());
      s.inimigos = [];
      s.balas.forEach((x) => x.img.setVisible(false));
    };
    const novo = (tipo, x = 200, y = 300) => {
      const e = new Inimigo(s, tipo, s.perfil, 0, 1, '-c3f');
      e.img.setPosition(x, y);
      s.inimigos.push(e);
      return e;
    };
    // a Brasinha deixa um rastro que some
    limpar();
    const brasinha = novo('abelha');
    for (let i = 0; i < 60; i++) brasinha.atualizar(0.05, s.mundo());
    const rastro = visiveis('rastro-c3f').length;
    s.inimigos.forEach((e) => e.destruir());
    s.inimigos = [];
    for (let i = 0; i < 40; i++) s.moverBalas(0.05);
    const sumiu = visiveis('rastro-c3f').length;
    // a Pedra quente solta duas lascas na queda
    limpar();
    const pedra = novo('carimbao', 200, 300);
    for (let i = 0; i < 400 && !visiveis('lasca-c3f').length; i++) pedra.atualizar(0.05, s.mundo());
    const lascas = visiveis('lasca-c3f').length;
    // o Vulcãozinho solta a roda em duas metades, a de baixo primeiro
    limpar();
    const cone = novo('lanterna');
    cone.img.y = cone.paradaY;
    cone.recarga = 0.01;
    for (let i = 0; i < 400 && !visiveis('magma-c3f').length; i++) cone.atualizar(0.02, s.mundo());
    const primeira = visiveis('magma-c3f').map((b) => b.vy >= -0.01);
    for (let i = 0; i < 30; i++) cone.atualizar(0.02, s.mundo());
    const roda = visiveis('magma-c3f').length;
    // o Sopro gelado deixa lentos o inimigo e o tiro à frente
    limpar();
    const alvo = novo('nuvenzinha', 200, 480);
    s.soltarBala(200, 500, Math.PI / 2, 'bala', 100);
    j.poderes = { sopgelo: 1 };
    j.esperaSopGelo = 0;
    s.usarReforcos(j, 0.01);
    const b = s.balas.find((x) => x.img.visible);
    const y0 = b.img.y;
    s.moverBalas(0.1);
    const gelado = +((b.img.y - y0) / (b.vy * 0.1)).toFixed(2);
    const sopro = { gelado, inimigo: alvo.gelado > 0 };
    // o Cristal congela o mais perto e tira vida
    limpar();
    const preso = novo('lanterna', 200, 480);
    const antes = preso.vida;
    j.poderes = { cristalgelo: 1 };
    j.esperaCristal = 0;
    s.usarReforcos(j, 0.01);
    const cristal = { preso: preso.preso, dano: +(antes - preso.vida).toFixed(1) };
    // o Bloco de gelo cai na coluna marcada e apaga
    limpar();
    s.mecanica.parar();
    let n = 0;
    while (!s.mecanica.colunas().length && n++ < 3000) s.mecanica.mover(0.02);
    const tinha = s.mecanica.colunas().length;
    j.poderes = { blocogelo: 1 };
    j.esperaBloco = 0;
    for (let i = 0; i < 120; i++) s.usarReforcos(j, 0.01);
    const ficou = s.mecanica.colunas().length;
    j.poderes = {};
    // a bolinha da Tapioca gela
    limpar();
    const comum = novo('nuvenzinha', 200, 300);
    const tiro = s.add.image(200, 300, 'recheio-6');
    tiro.setData('recheio', 6);
    tiro.setData('dano', 0.5);
    tiro.setData('dono', j);
    s.acertou(tiro, (d) => comum.ferir(d), comum);
    return { rastro, sumiu, lascas, primeira: primeira.length > 0 && primeira.every(Boolean), metade: primeira.length, roda, sopro, cristal, bloco: [tinha, ficou], recheio: comum.gelado > 0 };
  });
  conferir('vulcão: a Brasinha deixa rastro que some, a Pedra quente solta duas lascas e o Vulcãozinho atira de baixo para cima',
    bichos.rastro > 0 && bichos.sumiu === 0 && bichos.lascas === 2 && bichos.primeira && bichos.roda > bichos.metade, JSON.stringify(bichos));
  conferir('gelo: o sopro atrasa inimigo e tiro, o cristal congela e o bloco apaga a lava',
    bichos.sopro.gelado === 0.5 && bichos.sopro.inimigo && bichos.cristal.preso === 2 && bichos.cristal.dano >= 6 && bichos.bloco[0] === 2 && bichos.bloco[1] === 1, JSON.stringify(bichos));
  conferir('vulcão: a bolinha da Tapioca gela o inimigo', bichos.recheio, JSON.stringify(bichos));

  // os cinco chefes chegam com escudo, e nenhum golpe fere antes do aviso
  const chefes = [];
  for (let n = 1; n <= 5; n++) {
    await ir(t, 'fase', { modo: 'normal', fase: await indiceDaFase(t, `c3-6-${n}`), noChefe: true });
    chefes.push(await t.evaluate(() => {
      const s = window.jogo.scene.getScene('fase');
      s.scene.pause();
      const j = s.jogadores[0];
      let agora = 0;
      for (let i = 0; i < 900 && !(s.chefe && s.chefe.img.y >= 178); i++) {
        s.estado = 'jogando'; s.pausado = false; s.pendentes = 0; j.graca = 999; j.esperaTiro = 999;
        s.update((agora += 50), 50);
      }
      const c = s.chefe;
      let cedo = 0;
      for (const golpe of c.golpes) {
        c.interromper();
        golpe(s.mundo());
        for (const m of c.marcas) if (m.fere && m.t >= -0.4) cedo++;
      }
      return { nome: c.nome, golpes: c.golpes.length, cedo, escudo: c.escudo > 0 };
    }));
  }
  conferir('chefes do vulcão: escudo, três golpes (cinco na última) e aviso antes de cada um',
    chefes.map((c) => c.golpes).join() === '3,3,3,3,5' && chefes.every((c) => c.escudo && !c.cedo), JSON.stringify(chefes));
  await t.context().close();
}

/** O hangar: poderes iguais para a frota, piloto e equipamento por avião, o X e as setas das listas. */
async function hangar(b) {
  const p = await pagina(b, { teste: true });
  await ir(p, 'oficina');
  const guardado = await p.evaluate(async () => {
    const eq = await import('/src/equipe.ts');
    const { salvarEquipe } = await import('/src/progresso.ts');
    // um save antigo: um piloto e um equipamento para todos, e poderes por avião
    salvarEquipe({ aviao: 1, piloto: 'gansa', item: 'helice', poderes: [['pontaria'], ['casco', 'couro'], null] });
    const antigo = eq.minhaEquipe();
    eq.guardarEquipe({ aviao: 0 });
    const trocado = eq.minhaEquipe().poderes;
    eq.guardarPiloto(0, 'pardal');
    eq.guardarItem(0, 'tinta');
    eq.guardarPoderes(['tanque']);
    const novo = eq.minhaEquipe();
    return { trocado, antigo: [antigo.pilotos.slice(0, 3), antigo.itens.slice(0, 3), antigo.poderes], novo: [novo.pilotos.slice(0, 3), novo.itens.slice(0, 3), novo.poderes] };
  });
  conferir('hangar: o save antigo continua valendo (piloto e equipamento em todos; os poderes do avião em uso)',
    JSON.stringify(guardado.antigo) === JSON.stringify([['gansa', 'gansa', 'gansa'], ['helice', 'helice', 'helice'], ['casco', 'couro']]), JSON.stringify(guardado.antigo));
  conferir('hangar: trocar de avião depois de um save antigo não troca os poderes', JSON.stringify(guardado.trocado) === JSON.stringify(['casco', 'couro']), JSON.stringify(guardado.trocado));
  conferir('hangar: piloto e equipamento são de cada avião, e os poderes são os mesmos em todos',
    JSON.stringify(guardado.novo) === JSON.stringify([['pardal', 'gansa', 'gansa'], ['tinta', 'helice', 'helice'], ['tanque']]), JSON.stringify(guardado.novo));

  // as listas: o X fecha, as setas passam as páginas e não há mais a linha "Ver mais"
  const tocar = async (x, y) => { await p.mouse.click(x, y); await p.waitForTimeout(250); };
  const abrir = async (qual) => {
    await ir(p, 'oficina');
    await p.evaluate(async (qual) => {
      const s = window.jogo.scene.getScene('oficina');
      const sel = await import('/src/seletor.ts');
      if (qual === 'poderes') sel.mostrarPoderes(s, () => {});
      else sel.mostrarRoupas(s, 0, () => {});
    }, qual);
    await p.waitForTimeout(250);
  };
  /** onde está o texto pedido, em pixels da tela */
  const onde = (texto) => p.evaluate((texto) => {
    const s = window.jogo.scene.getScene('oficina');
    const t = s.children.list.find((o) => o.type === 'Text' && o.active && o.text === texto && o.depth >= 20);
    if (!t) return null;
    const tela = window.jogo.canvas.getBoundingClientRect();
    const k = tela.width / 400;
    return [tela.left + t.x * k, tela.top + t.y * k];
  }, texto);
  const listas = {};
  for (const qual of ['poderes', 'roupas']) {
    await abrir(qual);
    const titulo = qual === 'poderes' ? 'Poderes' : 'Roupinhas de Pipoca';
    const r = { verMais: !!(await onde('Ver mais ›')) };
    if (qual === 'poderes') {
      await tocar(...(await onde('›')));
      r.avancou = !!(await onde('Página 2 de 6'));
      await tocar(...(await onde('‹')));
      await tocar(...(await onde('‹')));
      r.voltou = !!(await onde('Página 6 de 6'));
    }
    r.aberta = !!(await onde(titulo));
    // o X é o último sinal de vezes desenhado no alto
    const xis = await p.evaluate(() => {
      const s = window.jogo.scene.getScene('oficina');
      const t = s.children.list.filter((o) => o.type === 'Text' && o.active && o.text === '×' && o.depth === 24).sort((a, b) => a.y - b.y)[0];
      const tela = window.jogo.canvas.getBoundingClientRect();
      const k = tela.width / 400;
      return t ? [tela.left + t.x * k, tela.top + t.y * k] : null;
    });
    if (xis) await tocar(...xis);
    r.fechou = !(await onde(titulo));
    listas[qual] = r;
  }
  conferir('hangar, poderes: as setas vão e voltam as páginas, sem a linha "Ver mais", e o X fecha',
    !listas.poderes.verMais && listas.poderes.avancou && listas.poderes.voltou && listas.poderes.aberta && listas.poderes.fechou, JSON.stringify(listas.poderes));
  conferir('hangar, roupas: o X fecha sem escolher', listas.roupas.aberta && listas.roupas.fechou, JSON.stringify(listas.roupas));

  // os dois equipamentos do capítulo 3
  const trombar = (item, fase) => ir(p, 'fase', { modo: 'normal', fase }).then(() => p.evaluate((item) => {
    const s = window.jogo.scene.getScene('fase');
    s.scene.pause();
    s.estado = 'jogando';
    s.pausado = false;
    const j = s.jogadores[0];
    j.equipe = { ...j.equipe, itens: j.equipe.itens.map(() => item), poderes: [] };
    j.aviao.setPosition(200, 500);
    j.escudoPronto = false;
    if (item === 'parachoque') {
      s.soltarBala(200, 900, 0, 'bala', 0);
      s.balas.forEach((x) => x.img.setVisible(false));
      s.inimigos = [{ img: { x: 200, y: 500 }, raio: 20 }];
    } else s.mecanica = { ...s.mecanica, fere: () => true };
    const levar = () => {
      j.graca = j.invencivel = 0;
      const vidas = j.vidas;
      s.conferirAviao(j, 0.01);
      return vidas - j.vidas;
    };
    const primeira = levar();
    const segunda = levar();
    j.esperaItem = 0;
    const voltou = levar();
    s.inimigos = [];
    return [primeira, segunda, voltou];
  }, item));
  const parachoque = await trombar('parachoque', 0);
  const galochas = await trombar('galochas', await indiceDaFase(p, 'c3-6-1'));
  conferir('para-choque e galochas: seguram um golpe, precisam de tempo para voltar e voltam',
    JSON.stringify(parachoque) === '[0,1,0]' && JSON.stringify(galochas) === '[0,1,0]', JSON.stringify({ parachoque, galochas }));
  await p.context().close();

  const n = await pagina(b);
  const travas = await n.evaluate(async () => {
    const eq = await import('/src/equipe.ts');
    return { parachoque: eq.itemLiberado('parachoque'), galochas: eq.itemLiberado('galochas'), premios: [...eq.premiosDaFase('c3-2-2'), ...eq.premiosDaFase('c3-5-2')] };
  });
  conferir('equipamentos do capítulo 3: começam trancados e saem como prêmio das fases dele',
    !travas.parachoque && !travas.galochas && travas.premios.includes('Para-choque de cortiça') && travas.premios.includes('Galochas de borracha'), JSON.stringify(travas));
  await n.context().close();
}

/** O último piloto (180 estrelas) e a cena que fecha o capítulo 3. */
async function fimDoCapitulo3(b) {
  const p = await pagina(b);
  const trava = await p.evaluate(async () => {
    const eq = await import('/src/equipe.ts');
    const pr = await import('/src/progresso.ts');
    const { FASES } = await import('/src/fases.ts');
    const antes = eq.pilotoLiberado('jabuti');
    // 60 fases com as três estrelas: 180
    for (const f of FASES.slice(0, 59)) pr.guardarResultado('dificil', f.id, 7, 1);
    const com177 = eq.pilotoLiberado('jabuti');
    pr.guardarResultado('dificil', FASES[59].id, 7, 1);
    return { antes, com177, com180: eq.pilotoLiberado('jabuti'), premio: eq.liberacoes().includes('Seu Jabuti'), total: FASES.length * 3 };
  });
  conferir('Seu Jabuti: só com 180 estrelas, que cabem no jogo, e sai no aviso de liberados',
    !trava.antes && !trava.com177 && trava.com180 && trava.premio && trava.total >= 180, JSON.stringify(trava));
  await p.context().close();

  const j = await pagina(b, { teste: true });
  await ir(j, 'fase', { modo: 'normal', fase: await indiceDaFase(j, 'c3-6-1') });
  const perigos = await j.evaluate(() => {
    const s = window.jogo.scene.getScene('fase');
    s.scene.pause();
    s.estado = 'jogando';
    const j = s.jogadores[0];
    const medir = (piloto, item) => {
      j.equipe = { ...j.equipe, pilotos: j.equipe.pilotos.map(() => piloto), itens: j.equipe.itens.map(() => item), poderes: [] };
      j.poderes = {};
      j.aviao.setPosition(200, 500);
      j.destino.set(200, 500);
      s.arrastar(j, 10, 0);
      return j.aviao.x - 200;
    };
    const vento = [medir('nenhum', 'nenhum'), medir('jabuti', 'nenhum'), medir('jabuti', 'lastro')];
    medir('jabuti', 'nenhum');
    j.aviao.setPosition(200, 500);
    j.escudoPronto = false;
    j.vidas = 9;
    j.meioGolpe = false;
    s.mecanica = { ...s.mecanica, fere: () => true };
    const golpes = [0, 1, 2, 3].map(() => {
      j.graca = j.invencivel = 0;
      const vidas = j.vidas;
      s.conferirAviao(j, 0.01);
      return vidas - j.vidas;
    });
    return { vento, golpes };
  });
  conferir('Seu Jabuti: o vento empurra a metade (sem somar com o Lastro)', JSON.stringify(perigos.vento) === '[10,5,5]', JSON.stringify(perigos.vento));
  conferir('Seu Jabuti: dos golpes do cenário, só um em cada dois tira coração', JSON.stringify(perigos.golpes) === '[0,1,0,1]', JSON.stringify(perigos.golpes));
  await j.context().close();

  // a cena do fim: aparece no mapa da última área depois de vencer a última fase, uma vez só
  const m = await pagina(b);
  const aparece = async () => {
    await ir(m, 'mapa', { ilha: await m.evaluate(async () => (await import('/src/fases.ts')).primeiraIlha(3) + 5) });
    await m.waitForTimeout(600);
    return m.evaluate(() => window.jogo.scene.getScene('mapa').children.list.some((o) => o.type === 'Text' && o.visible && o.text === 'Vapor no ar'));
  };
  const semVencer = await aparece();
  await m.evaluate(async () => {
    const pr = await import('/src/progresso.ts');
    const { FASES } = await import('/src/fases.ts');
    for (const f of FASES) pr.guardarResultado('normal', f.id, 1, 1);
    // as histórias anteriores já foram vistas
    for (const v of ['maco1', 'maco2', 'maco3', 'maco4', 'maco5', 'capitulo2', 'capitulo3', 'fim-ceu']) pr.marcarVista(v);
  });
  const vencendo = await aparece();
  const paginas = await m.evaluate(() => {
    const s = window.jogo.scene.getScene('mapa');
    const faltam = s.children.list.filter((o) => o.texture?.key === '__MISSING' && o.visible).length;
    return { faltam };
  });
  await m.evaluate(async () => (await import('/src/progresso.ts')).marcarVista('fim-estacoes'));
  const depois = await aparece();
  conferir('o fim do capítulo 3 aparece depois de vencer a última fase, uma vez só, sem desenho faltando',
    !semVencer && vencendo && !depois && paginas.faltam === 0, JSON.stringify({ semVencer, vencendo, depois, paginas }));

  // em nenhum quadrinho o texto encosta no título ou no botão, na tela baixa e na alta
  for (const altura of [640, 800]) {
    const h = await pagina(b, { largura: 360, altura });
    await ir(h, 'mapa', { ilha: 0 });
    const apertados = await h.evaluate(async () => {
      const historia = await import('/src/historia.ts');
      const s = window.jogo.scene.getScene('mapa');
      const ruins = [];
      for (const [nome, paginas] of Object.entries(historia).filter(([, v]) => Array.isArray(v)))
        for (const pagina of paginas) {
          const antes = new Set(s.children.list);
          historia.mostrarHistoria(s, s.scale.height / 2, [pagina], () => {});
          const novos = s.children.list.filter((o) => !antes.has(o));
          const titulo = novos.find((o) => o.type === 'Text' && o.text === pagina.titulo.replace(/Pipoca(?!-)/g, 'Pipoca'));
          const texto = novos.find((o) => o.type === 'Text' && o.style.wordWrapWidth === 300);
          const botao = novos.find((o) => o.type === 'Rectangle' && o.width === 220 && o.input);
          const t = texto.getBounds();
          if (t.top < titulo.getBounds().bottom - 4 || t.bottom > botao.getBounds().top) ruins.push(`${nome}: ${pagina.titulo}`);
          novos.forEach((o) => o.destroy());
        }
      return ruins;
    });
    conferir(`quadrinhos da história em 360x${altura}: o texto não encosta no título nem no botão`, !apertados.length, apertados.join(', '));
    await h.context().close();
  }
  await m.context().close();
}

/** Raio e laser saem em rajadas, com o mesmo dano por segundo dos outros; pedras do avião e do estilingue não quicam. */
async function armas(b) {
  const p = await pagina(b, { teste: true });
  await ir(p, 'fase', { modo: 'normal', fase: 0 });
  const r = await p.evaluate(async () => {
    const { AVIOES } = await import('/src/jogador.ts');
    const s = window.jogo.scene.getScene('fase');
    s.scene.pause();
    s.estado = 'jogando';
    const j = s.jogadores[0];
    j.equipe = { ...j.equipe, itens: j.equipe.itens.map(() => 'nenhum'), poderes: [] };
    j.poderes = {};
    j.solto = false;
    j.aviao.setPosition(200, 600);
    const usar = (tiro) => {
      j.modelo = AVIOES.findIndex((a) => a.tiro === tiro);
      j.esperaTiro = 0;
      s.inimigos = [];
      s.tiros.getChildren().forEach((t) => s.tiros.killAndHide(t));
    };

    // sem nenhum inimigo, o raio liga e desliga: rajada e pausa
    usar('bobina');
    const quadros = Array.from({ length: 80 }, () => {
      s.atirar(1 / 60);
      return s.desenhoFeixe.commandBuffer.length > 0;
    });
    const raio = { ligado: quadros.filter(Boolean).length, desligado: quadros.filter((q) => !q).length };

    // dano por segundo de cada avião: num alvo perto e num inimigo pequeno lá no alto
    const porSegundo = {};
    for (const [onde, raioDoAlvo, altura] of [['perto', 40, 440], ['longe', 20, 80]]) for (const aviao of AVIOES) {
      usar(aviao.tiro);
      let dano = 0;
      s.inimigos = [{ img: { x: 200, y: altura, active: true }, raio: raioDoAlvo, vida: 1e9, ferir: (d) => (dano += d), atualizar() {}, gelar() {}, empurrar() {}, queimar() {} }];
      const andar = (segundos) => {
        for (let i = 0; i < segundos * 60; i++) {
          s.atirar(1 / 60);
          s.moverInimigos(1 / 60);
        }
      };
      andar(3);
      dano = 0;
      andar(12);
      porSegundo[`${aviao.nome} ${onde}`] = Math.round((dano / 12) * 100) / 100;
      s.inimigos = [];
    }

    // com três tiros, o laser sai todo do bico: a parte de baixo das barras no mesmo ponto
    usar('laser');
    j.poderes = { selo: 2 };
    s.atirar(0.001);
    const bico = s.tiros.getChildren().filter((t) => t.active).map((t) => [Math.round(t.x - Math.sin(t.rotation) * 26), Math.round(t.y + Math.cos(t.rotation) * 26)].join());
    j.poderes = {};

    // o tiro de pedra sai pela lateral sem voltar
    usar('estilingue');
    s.atirar(0.01);
    const pedra = s.tiros.getChildren().find((t) => t.active);
    pedra.setPosition(4, 300).setRotation(-0.5);
    j.esperaTiro = 99;
    for (let i = 0; i < 6; i++) s.atirar(0.05);
    const tiro = { ativa: pedra.active, giro: Math.round(pedra.rotation * 100) / 100 };

    // e a pedrinha do reforço também
    const solta = (x, y, vx, vy, dano) => {
      const p = { img: s.add.image(x, y, 'pedrinha'), j, vx, vy, vida: 2.6, dano };
      s.pedras = [p];
      for (let i = 0; i < 4; i++) s.moverPedras(0.05);
      return { resta: s.pedras.length, vx: p.vx, vy: p.vy };
    };
    return { raio, porSegundo, bico, tiro, lado: solta(6, 300, -380, -50), alto: solta(200, 6, 20, -380), meteoro: solta(6, 300, -330, -50, 16) };
  });
  conferir('bobina: o raio sai em rajadas, com pausa, mesmo sem inimigo', r.raio.ligado > 15 && r.raio.desligado > 15, JSON.stringify(r.raio));
  const danos = Object.values(r.porSegundo);
  conferir('todos os aviões dão o mesmo dano por segundo, de perto e de longe', Math.max(...danos) / Math.min(...danos) < 1.06, JSON.stringify(r.porSegundo));
  conferir('laser de três tiros: os três saem do mesmo ponto, no bico', r.bico.length === 3 && new Set(r.bico).size === 1, JSON.stringify(r.bico));
  conferir('pedras do avião e do estilingue não quicam: saem da tela', !r.tiro.ativa && r.tiro.giro === -0.5 && r.lado.resta === 0 && r.lado.vx === -380 && r.alto.resta === 0 && r.alto.vy === -380, JSON.stringify([r.tiro, r.lado, r.alto]));
  conferir('os meteoros do especial continuam quicando', r.meteoro.resta === 1 && r.meteoro.vx === 330, JSON.stringify(r.meteoro));
  await p.context().close();
}

/** K221: nas áreas 3 a 6 do capítulo 3 cada modo ficou um degrau mais leve; as áreas 1 e 2 não mudaram. */
async function alivio(b) {
  const p = await pagina(b, { teste: true });
  const lido = {};
  for (const modo of ['facil', 'normal', 'dificil'])
    for (const area of [1, 2, 3, 4, 5, 6]) {
      await ir(p, 'fase', { modo, fase: await indiceDaFase(p, `c3-${area}-1`) });
      lido[`${modo}-${area}`] = await p.evaluate(async () => {
        const { MODOS } = await import('/src/config.ts');
        const s = window.jogo.scene.getScene('fase');
        s.scene.pause();
        const base = MODOS[s.modo];
        const q = s.perfil;
        s.balas.forEach((x) => x.img.setVisible(false));
        s.soltarBala(200, 100, Math.PI / 2, 'bala', 100);
        const tiro = s.balas.find((x) => x.img.visible).vy / (100 * base.fatorTiro);
        return {
          tiro: +tiro.toFixed(2), recarga: +(q.cadencia / base.cadencia).toFixed(2), vida: +(q.vidaInimigo / base.vidaInimigo).toFixed(2),
          vivos: base.maximo - q.maximo, aviso: +(q.aviso - base.aviso).toFixed(2), chefe: q.folgaDoChefe ?? 1,
        };
      });
    }
  await p.context().close();
  const igual = (x) => x.tiro === 1 && x.recarga === 1 && x.vida === 1 && !x.vivos && !x.aviso && x.chefe === 1;
  const leve = (x) => x.tiro < 1 && x.recarga > 1 && x.vida < 1 && x.vivos >= 1 && x.aviso > 0 && x.chefe < 1;
  const modos = ['facil', 'normal', 'dificil'];
  // o dono pediu 5% a mais de agressividade no fácil da área 1; o resto das áreas 1 e 2 não muda
  const praia = lido['facil-1'];
  conferir('capítulo 3: no fácil da área 1 os inimigos atiram 5% mais e nada mais muda', praia.recarga === 0.95 && igual({ ...praia, recarga: 1 }), JSON.stringify(praia));
  conferir('capítulo 3: o resto das áreas 1 e 2 segue com a dificuldade de antes', ['facil-2', 'normal-1', 'normal-2', 'dificil-1', 'dificil-2'].every((k) => igual(lido[k])), JSON.stringify(lido));
  conferir('capítulo 3: nas áreas 3 a 6 o inimigo atira menos e mais devagar, aguenta menos e o chefe avisa mais, nos três modos',
    modos.every((m) => [3, 4, 5, 6].every((a) => leve(lido[`${m}-${a}`]))), JSON.stringify(lido));
}

(async () => {
  const b = await chromium.launch();
  const saves = JSON.parse(lerReferencia('saves.json'));

  // capítulo 2 trancado até vencer o capítulo 1; a arte dele só carrega quando é aberto
  const p = await pagina(b);
  const arte = () => p.evaluate(() => window.jogo.textures.exists('ceu-nuvens'));
  await ir(p, 'oficina'); await ir(p, 'arquivo'); await ir(p, 'mapa', { ilha: 0 });
  await p.mouse.click(200, 70);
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
  await q.mouse.click(200, 70);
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
    return [6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((ilha) => {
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
  parecidos.forEach(([diferenca, par], i) => {
    const onde = i < 4 ? `capítulo 2, área ${i + 2}` : `capítulo 3, área ${i - 3}`;
    conferir(`${onde}: nenhuma fase repete o fundo de outra`, diferenca > 0.25, `${par}: ${diferenca}`);
  });
  await cap2.context().close();

  await capitulo3(b);
  await mata(b);
  await serra(b);
  await deserto(b);
  await tempestade(b);
  await vulcao(b);
  await hangar(b);
  await fimDoCapitulo3(b);
  await armas(b);
  await alivio(b);

  await b.close();
  fim();
})();
