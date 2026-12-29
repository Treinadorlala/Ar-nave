/** Coop de verdade: um navegador por jogador, com 2 e com 3 pessoas, numa fase de cada capítulo. */
const { chromium, URL_DO_JOGO, SAIDA, conferir, vigiar, noMenu, ir, indiceDaFase, fim } = require('./base.cjs');

// cada um encosta o dedo na tela e segura, longe do botão do especial
const segurar = async (paginas) => {
  for (const [i, p] of paginas.entries()) { await p.mouse.up(); await p.mouse.move(200 - i * 70, 560); await p.mouse.down(); await p.waitForTimeout(120); }
};
const tocarEm = async (p, x, y) => { await p.mouse.up(); await p.mouse.click(x, y, { delay: 120 }); };
// o waitForFunction não espera promessa (dá como certo na hora): aqui o resultado é esperado de verdade
const esperar = async (p, fn, arg, ms = 30000) => {
  for (const ate = Date.now() + ms; ; await p.waitForTimeout(300)) {
    if (await p.evaluate(fn, arg)) return true;
    if (Date.now() > ate) return false;
  }
};
const estado = (dono) => dono.evaluate(() => {
  const s = window.jogo.scene.getScene('fase');
  return { estado: s.estado, vez: s.escolhendo, pausado: s.pausado, pendentes: s.pendentes, inimigos: s.inimigos.length, chefe: !!s.chefe?.presente, tiros: s.balas.filter((b) => b.img.visible).length };
});

/** O grupo joga por um tempo: segura o dedo e, na sua vez, escolhe a primeira carta. */
async function jogar(dono, amigos, segundos) {
  // em grupo, um reforço sozinho fica esperando o par para a escolha abrir
  const paraAbrir = amigos.length + 1;
  const r = { cartas: 0, andando: 0, maisInimigos: 0, maisTiros: 0 };
  let ate = Date.now() + segundos * 1000;
  const limite = ate + 90000;
  for (;;) {
    const e = await estado(dono);
    r.maisInimigos = Math.max(r.maisInimigos, e.inimigos);
    r.maisTiros = Math.max(r.maisTiros, e.tiros);
    if (e.estado === 'escolhendo') {
      await dono.waitForTimeout(900);
      await tocarEm(e.vez === 0 ? dono : amigos[e.vez - 1], 66, 400);
      r.cartas++;
      ate += 2500; // escolher não conta como tempo jogado
    } else if (e.pausado) await segurar([dono, ...amigos]);
    else r.andando++;
    if (Date.now() > ate && e.estado === 'jogando' && !e.pausado && e.pendentes < paraAbrir) return { ...r, ...e };
    if (Date.now() > limite) return { ...r, ...e, travou: true };
    await dono.waitForTimeout(600);
  }
}

(async () => {
  for (const [idDaFase, quantos] of [['1-1', 2], ['c2-1-1', 3]]) {
    const nome = `coop ${quantos} na ${idDaFase}`;
    const navegadores = [];
    const abrir = async () => {
      const b = await chromium.launch();
      navegadores.push(b);
      const p = await b.newPage({ viewport: { width: 400, height: 800 } });
      vigiar(p);
      await p.addInitScript(() => { window.PONTE_URLS = ['ws://127.0.0.1:8888']; window.OPCOES_PEER = { host: '127.0.0.1', port: 9000, path: '/' }; });
      await p.goto(`${URL_DO_JOGO}?x=${Math.random()}#teste`);
      await noMenu(p);
      return p;
    };
    const dono = await abrir();
    const amigos = [];
    for (let i = 1; i < quantos; i++) amigos.push(await abrir());
    const todos = [dono, ...amigos];
    for (const a of amigos)
      await a.evaluate(async () => { const eq = await import('/src/equipe.ts'); eq.guardarPoderes(['olhada']); });

    await ir(dono, 'sala');
    await dono.evaluate(async () => { const { sessao } = await import('/src/rede/sessao.ts'); sessao.criar(); window.jogo.scene.getScene('sala').scene.restart({}); });
    await dono.waitForTimeout(1500);
    const codigo = await dono.evaluate(async () => (await import('/src/rede/sessao.ts')).sessao.codigo);
    for (const a of amigos) { await ir(a, 'sala', { codigo }); await a.waitForTimeout(3500); }
    const entraram = await esperar(dono, async (n) => (await import('/src/rede/sessao.ts')).sessao.presentes.length === n, quantos - 1, 40000);
    conferir(`${nome}: os amigos entram na sala pelo código`, entraram);

    const fase = await indiceDaFase(dono, idDaFase);
    const chamar = async (dados) => {
      await ir(dono, 'fase', dados);
      for (const a of amigos) await a.waitForFunction(() => window.jogo.scene.isActive('convidado'), null, { timeout: 60000, polling: 200 });
      // ninguém cai enquanto o teste não mandar
      await dono.evaluate(() => { const s = window.jogo.scene.getScene('fase'); clearInterval(window.fica); window.fica = setInterval(() => s.jogadores.forEach((j) => (j.graca = 999)), 100); });
    };

    await chamar({ modo: 'normal', fase });
    conferir(`${nome}: a partida abre com ${quantos} aviões`, await dono.evaluate((n) => window.jogo.scene.getScene('fase').jogadores.length === n, quantos));
    const ondas = await jogar(dono, amigos, 14);
    conferir(`${nome}: a partida anda, os inimigos entram e cada um escolhe o reforço`, !ondas.travou && ondas.andando > 3 && ondas.maisInimigos > 0 && ondas.cartas >= quantos, `${ondas.cartas} escolhas`);
    for (const [n, a] of amigos.entries()) {
      const falta = await a.evaluate(() => window.jogo.scene.getScene('convidado').children.list.filter((o) => o.visible && o.texture?.key === '__MISSING').length);
      conferir(`${nome}: amigo ${n + 1} sem desenho faltando`, !falta, `${falta}`);
    }

    // soltar o dedo não para os outros
    await amigos[0].mouse.up();
    await dono.waitForTimeout(1000);
    const solto = await estado(dono);
    conferir(`${nome}: um dedo solto não para a partida dos outros`, !solto.pausado || solto.estado === 'escolhendo');
    await jogar(dono, amigos, 2);

    // o amigo troca as cartas (Segunda olhada)
    await dono.evaluate(() => { const s = window.jogo.scene.getScene('fase'); s.jogadores.forEach((j) => (j.olhou = false)); s.pendentes = 1; s.abrirEscolha(); });
    await dono.waitForTimeout(1500);
    let vez = (await estado(dono)).vez;
    if (vez === 0) {
      await tocarEm(dono, 66, 400);
      await dono.waitForTimeout(1200);
      await dono.evaluate(() => { const s = window.jogo.scene.getScene('fase'); s.pendentes = 1; s.abrirEscolha(); });
      await dono.waitForTimeout(1500);
      vez = (await estado(dono)).vez;
    }
    if (vez > 0) {
      await tocarEm(amigos[vez - 1], 200, 567);
      await dono.waitForTimeout(1500);
      conferir(`${nome}: o amigo troca as cartas pelo botão`, await dono.evaluate((v) => window.jogo.scene.getScene('fase').jogadores[v].olhou, vez));
      await tocarEm(amigos[vez - 1], 66, 400);
      await dono.waitForFunction(() => window.jogo.scene.getScene('fase').estado === 'jogando', null, { timeout: 15000, polling: 200 });
    } else conferir(`${nome}: chega a vez de um amigo escolher`, false, `vez ${vez}`);

    // todos recebem as cartas ao mesmo tempo e podem escolher em qualquer ordem
    await jogar(dono, amigos, 1);
    await dono.evaluate((n) => { const s = window.jogo.scene.getScene('fase'); s.pendentes = n; s.abrirEscolha(); }, quantos);
    await dono.waitForTimeout(1500);
    const mesa = await dono.evaluate(() => window.jogo.scene.getScene('fase').mesa.size);
    const comCartas = await Promise.all(amigos.map((a) => a.evaluate(() => !!window.jogo.scene.getScene('convidado').escolha)));
    conferir(`${nome}: todos recebem as cartas ao mesmo tempo`, mesa === quantos && comCartas.every(Boolean), JSON.stringify([mesa, comCartas]));
    for (const a of amigos) { await tocarEm(a, 66, 400); await dono.waitForTimeout(700); }
    const falta = await estado(dono);
    conferir(`${nome}: o jogo espera o último escolher`, falta.estado === 'escolhendo' && falta.pendentes === 1, JSON.stringify(falta));
    await tocarEm(dono, 66, 400);
    await dono.waitForFunction(() => window.jogo.scene.getScene('fase').estado === 'jogando', null, { timeout: 15000, polling: 200 });
    const atraso = await dono.evaluate(async () => (await import('/src/rede/sessao.ts')).sessao.atraso);
    conferir(`${nome}: a ligação mede o atraso`, atraso > 0 && atraso < 2000, `${atraso} ms`);

    // o escudo de soltar o dedo: é separado dos outros, some no toque e não é gasto em dobro
    await dono.evaluate(() => {
      const s = window.jogo.scene.getScene('fase');
      window.nivel = [s.subirDeNivel, s.abrirEscolha];
      s.subirDeNivel = () => {};
      s.abrirEscolha = () => {};
      s.pendentes = 0;
      s.jogadores.forEach((j) => { Object.assign(j, { saidas: 0, guarda: false, solto: false, escudoPronto: false, bolha: 0 }); delete j.poderes.escudo; });
    });
    const escudos = async () => {
      await dono.waitForTimeout(700);
      const la = await dono.evaluate(() => { const j = window.jogo.scene.getScene('fase').jogadores[1]; return { guarda: j.guarda, saidas: j.saidas }; });
      const ca = await amigos[0].evaluate(() => { const j = window.jogo.scene.getScene('convidado').foto.jogadores[1]; return { guarda: j.guarda, outro: j.escudo }; });
      return { ...la, tela: ca.guarda, outro: ca.outro };
    };
    await segurar(todos);
    await amigos[0].mouse.up();
    const soltou = await escudos();
    await dono.evaluate(() => { const s = window.jogo.scene.getScene('fase'); s.largou(s.jogadores[1]); });
    const foco = await escudos();
    await amigos[0].mouse.down();
    const tocou = await escudos();
    await dono.evaluate(() => (window.jogo.scene.getScene('fase').jogadores[1].escudoPronto = true));
    await amigos[0].mouse.up();
    const comDois = await escudos();
    await amigos[0].mouse.down();
    const sobrou = await escudos();
    conferir(`${nome}: soltar o dedo dá o escudo próprio e o toque tira`, soltou.guarda && soltou.tela && !soltou.outro && soltou.saidas === 1 && !tocou.guarda && !tocou.tela && !tocou.outro, JSON.stringify([soltou, tocou]));
    conferir(`${nome}: perder o foco depois de soltar não gasta outro escudo`, foco.saidas === 1 && foco.guarda, JSON.stringify(foco));
    conferir(`${nome}: no toque sai só o escudo de soltar, o outro escudo fica`, comDois.tela && comDois.outro && comDois.saidas === 2 && !sobrou.tela && sobrou.outro, JSON.stringify([comDois, sobrou]));
    await dono.evaluate(() => { const s = window.jogo.scene.getScene('fase'); [s.subirDeNivel, s.abrirEscolha] = window.nivel; s.jogadores[1].escudoPronto = false; });

    // um nível novo espera o par; com um para cada, todos escolhem juntos
    await jogar(dono, amigos, 1);
    const um = await dono.evaluate(() => { const s = window.jogo.scene.getScene('fase'); s.estado = 'jogando'; s.pausado = false; s.pendentes = 0; s.primeiroReforco = 0; s.subirDeNivel(); s.esperaEscolha = 0; s.update(performance.now(), 16); return { estado: s.estado, pendentes: s.pendentes }; });
    conferir(`${nome}: um nível só ainda não abre a escolha`, um.estado === 'jogando' && um.pendentes >= 1, JSON.stringify(um));

    // o aviso das cartas e a resposta podem se perder no caminho: nada trava
    await dono.evaluate(() => { const s = window.jogo.scene.getScene('fase'); s.estado = 'jogando'; s.pendentes = 0; });
    for (const a of amigos)
      await a.evaluate(async () => {
        const { sessao } = await import('/src/rede/sessao.ts');
        const ouvir = sessao.ouvir, enviar = sessao.enviar.bind(sessao);
        const perder = { escolher: 1, escolha: 1 };
        sessao.ouvir = (m, de) => (m.t === 'escolher' && perder.escolher-- > 0 ? undefined : ouvir(m, de));
        sessao.enviar = (m, lugar) => (m.t === 'escolha' && perder.escolha-- > 0 ? undefined : enviar(m, lugar));
      });
    await dono.evaluate((n) => { const s = window.jogo.scene.getScene('fase'); s.pendentes = n; s.abrirEscolha(); }, quantos);
    for (const a of amigos) await a.waitForFunction(() => !!window.jogo.scene.getScene('convidado').escolha, null, { timeout: 15000, polling: 200 }).catch(() => {});
    await dono.waitForTimeout(900);
    for (const a of amigos) { await tocarEm(a, 66, 400); await dono.waitForTimeout(400); }
    await tocarEm(dono, 66, 400);
    const destravou = await dono.waitForFunction(() => window.jogo.scene.getScene('fase').estado === 'jogando', null, { timeout: 15000, polling: 200 }).then(() => true, () => false);
    conferir(`${nome}: cartas ou resposta perdidas são reenviadas, sem travar`, destravou, JSON.stringify(await estado(dono)));

    // o ritmo das fotos é de cada amigo: um na ponte não atrasa o outro
    if (amigos.length === 2) {
      await jogar(dono, amigos, 1);
      const ritmo = await dono.evaluate(async () => {
        const { sessao } = await import('/src/rede/sessao.ts');
        const s = window.jogo.scene.getScene('fase');
        const [, a, b] = sessao.amigos;
        const antes = { direto: b.direto, atraso: b.atraso, cheioA: a.cheio, cheioB: b.cheio };
        a.cheio = b.cheio = () => false;
        const contagem = { a: 0, b: 0, somA: 0, somB: 0 };
        const contar = (canal, q, som) => { const enviar = canal.enviar; canal.enviar = (m) => { if (m.t === 'q') { contagem[q]++; if (m.sons.includes('prova')) contagem[som]++; } enviar(m); }; return () => (canal.enviar = enviar); };
        const soltar = [contar(a, 'a', 'somA'), contar(b, 'b', 'somB')];
        Object.defineProperty(b, 'atraso', { get: () => 300, set: () => {}, configurable: true });
        b.direto = false;
        for (let i = 0; i < 60; i++) { if (i === 30) s.sons.add('prova'); s.fotografarPara(16); }
        soltar.forEach((f) => f());
        Object.defineProperty(b, 'atraso', { value: antes.atraso, writable: true, configurable: true });
        b.direto = antes.direto;
        a.cheio = antes.cheioA;
        b.cheio = antes.cheioB;
        return contagem;
      });
      conferir(`${nome}: um amigo na ponte não reduz o ritmo de quem está direto`, ritmo.a >= 14 && ritmo.b <= ritmo.a * 0.7, JSON.stringify(ritmo));
      conferir(`${nome}: nenhum som se perde para o amigo mais lento`, ritmo.somA === 1 && ritmo.somB === 1, JSON.stringify(ritmo));
    }

    // cada um tem só o seu botão de especial
    for (let n = 0; n < quantos; n++) {
      await jogar(dono, amigos, 1);
      await dono.evaluate(() => window.jogo.scene.getScene('fase').jogadores.forEach((j) => (j.carga = 1)));
      await dono.waitForTimeout(300);
      await tocarEm(todos[n], 52, 738);
      await dono.waitForTimeout(400);
      const cargas = await dono.evaluate(() => window.jogo.scene.getScene('fase').jogadores.map((j) => (j.carga >= 1 ? 1 : 0)));
      conferir(`${nome}: o botão do jogador ${n + 1} gasta só o especial dele`, cargas.every((c, i) => c === (i === n ? 0 : 1)), JSON.stringify(cargas));
    }

    // um cai e os outros seguem; volta a jogar depois
    await jogar(dono, amigos, 1);
    const queda = await dono.evaluate(() => {
      clearInterval(window.fica);
      const s = window.jogo.scene.getScene('fase'); const j = s.jogadores[1];
      s.jogadores.forEach((o) => (o.graca = 999));
      let t = performance.now();
      for (let n = 0; n < 40 && j.vivo; n++) {
        s.estado = 'jogando'; s.pausado = false; s.pendentes = 0; s.primeiroReforco = 0;
        Object.assign(j, { vidas: 1, reserva: false, escudoPronto: false, graca: 0, invencivel: 0, guarda: false, bolha: 0 });
        s.soltarBala(j.aviao.x, j.aviao.y, 0, 'bala', 0);
        s.update((t += 20), 20);
      }
      window.fica = setInterval(() => s.jogadores.forEach((o) => (o.graca = 999)), 100);
      return { caiu: !j.vivo, estado: s.estado };
    });
    conferir(`${nome}: um cai e a partida continua`, queda.caiu && queda.estado !== 'fim', JSON.stringify(queda));

    // chefe no grupo, com os avisos de golpe chegando a todos
    await chamar({ modo: 'normal', fase, noChefe: true });
    await jogar(dono, amigos, 5);
    for (const p of todos) await p.evaluate(() => {
      window.visto = 0;
      window.olho = setInterval(() => {
        const l = window.jogo.scene.getScenes(true)[0].children.list;
        // o aviso de um golpe é uma exclamação ou um desenho no céu (colunas, faixas, miras)
        if (l.some((o) => (o.type === 'Text' && o.visible && o.text === '!') || (o.type === 'Graphics' && (o.depth === 0.5 || o.depth === 3.6) && o.commandBuffer.length))) window.visto++;
      }, 60);
    });
    const luta = await jogar(dono, amigos, 45);
    conferir(`${nome}: o chefe entra na luta com o grupo`, !luta.travou && luta.chefe);
    const vistos = [];
    for (const p of todos) vistos.push(await p.evaluate(() => window.visto));
    conferir(`${nome}: o chefe ataca e todos veem os avisos de golpe`, vistos.every((v) => v > 0), JSON.stringify(vistos));
    for (const [n, p] of todos.entries()) await p.screenshot({ path: `${SAIDA}/coop${quantos}-jogador${n + 1}.png` });

    // a vitória em grupo fica no aparelho do amigo, marcada como ganha no jogo de outra pessoa
    await chamar({ modo: 'normal', fase });
    await jogar(dono, amigos, 2);
    await dono.evaluate(() => window.jogo.scene.getScene('fase').terminar(true));
    await dono.waitForTimeout(2000);
    for (const [n, a] of amigos.entries()) {
      const save = await a.evaluate(async () => JSON.parse((await import('/src/progresso.ts')).exportarSave()).progresso);
      conferir(`${nome}: a fase vencida fica salva no aparelho do amigo ${n + 1}`, !!(save.fases?.normal?.[idDaFase]?.estrelas & 1) && !!save.amigo?.includes(idDaFase), JSON.stringify(save.amigo));
    }
    for (const n of navegadores) await n.close();
  }
  // quem cria a sala demora a se registrar (saiu para mandar o código): começa pela ponte e passa ao direto
  {
    const navegadores = [];
    const abrir = async (atraso) => {
      const b = await chromium.launch();
      navegadores.push(b);
      const p = await b.newPage({ viewport: { width: 400, height: 800 } });
      vigiar(p);
      if (atraso) await p.routeWebSocket(/:9000\//, (ws) => { setTimeout(() => ws.connectToServer(), atraso); });
      await p.addInitScript(() => { window.PONTE_URLS = ['ws://127.0.0.1:8888']; window.OPCOES_PEER = { host: '127.0.0.1', port: 9000, path: '/' }; });
      await p.goto(`${URL_DO_JOGO}?x=${Math.random()}#teste`);
      await noMenu(p);
      return p;
    };
    const dono = await abrir(9000), amigo = await abrir(0);
    await ir(dono, 'sala');
    await dono.evaluate(async () => { const { sessao } = await import('/src/rede/sessao.ts'); sessao.criar(); window.jogo.scene.getScene('sala').scene.restart({}); });
    await dono.waitForTimeout(1000);
    const codigo = await dono.evaluate(async () => (await import('/src/rede/sessao.ts')).sessao.codigo);
    await ir(amigo, 'sala', { codigo });
    const ver = () => amigo.evaluate(async () => { const { sessao } = await import('/src/rede/sessao.ts'); return { conectado: sessao.conectado, direto: sessao.direto, motivo: sessao.motivo }; });
    await dono.waitForTimeout(7500);
    const antes = await ver();
    conferir('coop: sem registro ainda, o amigo entra pela ponte', antes.conectado && !antes.direto, JSON.stringify(antes));
    conferir('coop: pela ponte, a sala do amigo diz por que a direta não abriu', antes.motivo === 'a sala não estava no encontro', antes.motivo);
    await amigo.screenshot({ path: `${SAIDA}/coop-ponte.png` });
    const passou = await esperar(amigo, async () => { const { sessao } = await import('/src/rede/sessao.ts'); return sessao.conectado && sessao.direto; });
    conferir('coop: a ligação direta que chega depois substitui a ponte', passou, JSON.stringify(await ver()));
    // a ponte antiga não derruba ninguém depois
    await dono.waitForTimeout(14000);
    const presentes = await dono.evaluate(async () => (await import('/src/rede/sessao.ts')).sessao.presentes.length);
    conferir('coop: depois da troca o amigo continua na sala', presentes === 1, `presentes ${presentes}`);
    for (const n of navegadores) await n.close();
  }
  // botão "Ligar direto": na ponte, pede o microfone, tenta de novo e desliga o microfone
  for (const permite of [true, false]) {
    const navegadores = [];
    let aberto = false;
    const abrir = async (preso) => {
      const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
      navegadores.push(b);
      const p = await b.newPage({ viewport: { width: 400, height: 800 } });
      vigiar(p);
      if (preso) await p.routeWebSocket(/:9000\//, (ws) => { if (aberto) ws.connectToServer(); });
      await p.addInitScript((permite) => {
        window.PONTE_URLS = ['ws://127.0.0.1:8888'];
        window.OPCOES_PEER = { host: '127.0.0.1', port: 9000, path: '/' };
        window.fluxos = [];
        const pedir = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia = async (o) => {
          if (!permite) throw new DOMException('negado', 'NotAllowedError');
          const f = await pedir(o);
          window.fluxos.push(f);
          return f;
        };
      }, permite);
      await p.goto(`${URL_DO_JOGO}?x=${Math.random()}#teste`);
      await noMenu(p);
      return p;
    };
    // o amigo começa sem o caminho direto
    const dono = await abrir(false), amigo = await abrir(true);
    await ir(dono, 'sala');
    await dono.evaluate(async () => { const { sessao } = await import('/src/rede/sessao.ts'); sessao.criar(); window.jogo.scene.getScene('sala').scene.restart({}); });
    await dono.waitForTimeout(1500);
    const codigo = await dono.evaluate(async () => (await import('/src/rede/sessao.ts')).sessao.codigo);
    await ir(amigo, 'sala', { codigo });
    const naPonte = await esperar(amigo, async () => { const { sessao } = await import('/src/rede/sessao.ts'); return sessao.conectado && !sessao.direto; });
    await amigo.waitForTimeout(1500);
    const botaoLigar = () => amigo.evaluate(() => { const t = window.jogo.scene.getScene('sala').children.list.find((o) => o.text === 'Ligar direto'); return t ? { x: t.x, y: t.y } : null; });
    const onde = await botaoLigar();
    conferir(`coop: na ponte, quem entrou vê o botão Ligar direto`, naPonte && !!onde);
    await amigo.screenshot({ path: `${SAIDA}/coop-ligar-direto.png` });
    // agora o caminho existe: só o botão refaz a chamada com ele
    aberto = true;
    if (onde) await tocarEm(amigo, onde.x, onde.y);
    if (permite) {
      const ligou = await esperar(amigo, async () => { const { sessao } = await import('/src/rede/sessao.ts'); return sessao.conectado && sessao.direto; }, undefined, 20000);
      await amigo.waitForTimeout(800);
      conferir('coop: o botão Ligar direto troca a ponte pela ligação direta', ligou && !(await botaoLigar()));
      const faixas = await amigo.evaluate(() => window.fluxos.flatMap((f) => f.getTracks().map((t) => t.readyState)));
      conferir('coop: o microfone é desligado assim que liga', faixas.length > 0 && faixas.every((e) => e === 'ended'), JSON.stringify(faixas));
    } else {
      await amigo.waitForTimeout(1500);
      const avisou = await amigo.evaluate(async () => {
        const { sessao } = await import('/src/rede/sessao.ts');
        const t = window.jogo.scene.getScene('sala').children.list.some((o) => o.text === 'Sem a permissão do microfone não dá para tentar.');
        return t && sessao.conectado && !sessao.direto;
      });
      conferir('coop: sem a permissão do microfone, avisa e continua na ponte', avisou);
    }
    for (const n of navegadores) await n.close();
  }
  // servidor de retransmissão: o jogo pede a senha, passa por ele e avisa na sala
  for (const soServidor of [true, false]) {
    const navegadores = [];
    const abrir = async () => {
      const b = await chromium.launch();
      navegadores.push(b);
      const p = await b.newPage({ viewport: { width: 400, height: 800 } });
      vigiar(p);
      // o endereço de senha é de mentira e aponta para o TURN local; a porta 53 tem de ser descartada
      await p.route('https://senha.teste/**', (r) => r.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: JSON.stringify({ iceServers: [{ urls: ['turn:127.0.0.1:53?transport=udp', 'turn:127.0.0.1:3479?transport=udp'], username: 'teste', credential: 'teste' }] }) }));
      await p.addInitScript((so) => { window.PONTE_URLS = []; window.OPCOES_PEER = { host: '127.0.0.1', port: 9000, path: '/' }; window.TURN_URL = 'https://senha.teste/'; window.SO_RETRANSMISSAO = so; }, soServidor);
      await p.goto(`${URL_DO_JOGO}?x=${Math.random()}#teste`);
      await noMenu(p);
      return p;
    };
    const dono = await abrir(), amigo = await abrir();
    await ir(dono, 'sala');
    await dono.evaluate(async () => { const { sessao } = await import('/src/rede/sessao.ts'); sessao.criar(); window.jogo.scene.getScene('sala').scene.restart({}); });
    await dono.waitForTimeout(1500);
    const codigo = await dono.evaluate(async () => (await import('/src/rede/sessao.ts')).sessao.codigo);
    await ir(amigo, 'sala', { codigo });
    await esperar(amigo, async () => (await import('/src/rede/sessao.ts')).sessao.conectado);
    await amigo.waitForTimeout(5000);
    const ver = (p) => p.evaluate(async () => {
      const { sessao } = await import('/src/rede/sessao.ts');
      const sala = window.jogo.scene.getScene('sala').children.list.find((o) => o.text?.includes('de 3'))?.text ?? '';
      return { direto: sessao.direto, servidor: sessao.retransmitido, sala };
    });
    const [d, a] = [await ver(dono), await ver(amigo)];
    if (soServidor) conferir('coop: pelo servidor de retransmissão, os dois ligam e a sala diz "pelo servidor"', [d, a].every((x) => x.direto && x.servidor && x.sala.includes('pelo servidor')), JSON.stringify([d, a]));
    else conferir('coop: havendo caminho direto, o servidor não é usado', [d, a].every((x) => x.direto && !x.servidor && x.sala.includes('ligação direta')), JSON.stringify([d, a]));
    for (const n of navegadores) await n.close();
  }
  fim();
})();
