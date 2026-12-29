/** Abre todas as telas, abas, áreas e fases: acusa travamento, erro, texto cortado e botão que falta. */
const { SAIDA, chromium, pagina, ir, conferir, listaDeFases, lerReferencia, fim } = require('./base.cjs');

/** Textos visíveis da tela atual, inclusive os de dentro de grupos, com a caixa de cada um. */
const textos = (p) => p.evaluate(() => {
  const lista = [];
  const olhar = (o) => {
    if (!o.visible || o.alpha === 0) return;
    if (o.list) return o.list.forEach(olhar);
    if (o.type !== 'Text' || !o.text) return;
    const r = o.getBounds();
    lista.push({ t: o.text, x: r.centerX, y: r.centerY, de: r.left, ate: r.right });
  };
  window.jogo.scene.getScenes(true)[0].children.list.forEach(olhar);
  return lista;
});
const cortados = (l) => l.filter((o) => o.de < -2 || o.ate > 402).map((o) => `${o.t.replace(/\n/g, ' ')} (${Math.round(o.de)} a ${Math.round(o.ate)})`);

/** Marca as histórias do mapa como vistas, para não ficarem na frente dos marcos. */
const semHistorias = (p) => p.evaluate(async () => { const pr = await import('/src/progresso.ts'); for (const v of ['maco1', 'maco2', 'maco3', 'maco4', 'maco5', 'capitulo2', 'capitulo3']) pr.marcarVista(v); });

/** A tela continua desenhando: se travou, a resposta não vem ou o quadro não anda. */
async function viva(p) {
  const quadro = () => Promise.race([p.evaluate(() => window.jogo.loop.frame), new Promise((r) => setTimeout(() => r(-1), 8000))]);
  const a = await quadro();
  await p.waitForTimeout(300);
  return a >= 0 && (await quadro()) > a;
}

async function olhar(p, nome) {
  const ok = await viva(p);
  const fora = ok ? cortados(await textos(p)) : [];
  conferir(`${nome}: abre sem travar e sem texto cortado`, ok && !fora.length, ok ? fora.join(' | ') : 'a tela parou');
}

async function tocar(p, comeco) {
  const alvo = (await textos(p)).find((o) => o.t.startsWith(comeco));
  if (!alvo) return false;
  await p.mouse.click(alvo.x, alvo.y);
  await p.waitForTimeout(900);
  return true;
}

(async () => {
  const b = await chromium.launch();

  for (const [largura, altura] of [[400, 800], [360, 640]]) {
    const p = await pagina(b, { teste: true, largura, altura });
    await olhar(p, `menu ${largura}x${altura}`);
    for (const cena of ['oficina', 'arquivo', 'mapa', 'sala']) {
      await ir(p, cena);
      await olhar(p, `${cena} ${largura}x${altura}`);
    }
    await p.context().close();
  }

  // sala com um amigo dentro: nada sai do cartão e nenhum rótulo passa do botão
  // o último caso é sem tudo liberado: os aviões trancados têm o rótulo mais comprido
  for (const [largura, altura, papel, tudo] of [[400, 800, 'anfitriao', true], [360, 640, 'anfitriao', true], [360, 640, 'convidado', true], [393, 830, 'anfitriao', false]]) {
    const s = await pagina(b, { teste: tudo, largura, altura });
    await s.evaluate(async (papel) => {
      const { sessao } = await import('/src/rede/sessao.ts');
      const canal = { direto: false, atraso: 549, motivo: () => 'a sala não estava no encontro', cheio: () => false, enviar() {}, fechar() {} };
      sessao.papel = papel;
      sessao.codigo = 'KXQHM';
      sessao.presentes = [1];
      if (papel === 'anfitriao') sessao.amigos[1] = canal;
      else Object.assign(sessao, { canal, lugar: 1 });
    }, papel);
    await ir(s, 'sala');
    const erros = await s.evaluate(() => {
      const pecas = window.jogo.scene.getScene('sala').children.list;
      const fundo = pecas.find((o) => o.type === 'Rectangle' && o.width === 344);
      const cartao = fundo.getBounds();
      const fora = [], apertados = [];
      // só o que é desenhado por cima do cartão (as nuvens passam por trás)
      for (const o of pecas.slice(pecas.indexOf(fundo) + 1)) {
        if (!o.visible || !o.getBounds || o.width >= 344) continue;
        const c = o.getBounds();
        if (c.centerY < cartao.top || c.centerY > cartao.bottom) continue; // título e botão de sair
        if (c.left < cartao.left + 1 || c.right > cartao.right - 1 || c.bottom > cartao.bottom - 2) fora.push(`${o.text ?? o.type} ${Math.round(c.left)}..${Math.round(c.right)}, baixo ${Math.round(c.bottom - cartao.bottom)}`);
      }
      for (const t of pecas.filter((o) => o.type === 'Text' && o.depth === 10)) {
        const botao = pecas.find((o) => o.type === 'Rectangle' && o.input && o.depth === 9 && o.x === t.x && o.y === t.y);
        if (botao && t.displayWidth > botao.width - 12) apertados.push(`${t.text} ${Math.round(t.displayWidth)} em ${botao.width}`);
      }
      // o botão de sair fica abaixo do cartão
      const sair = pecas.find((o) => o.type === 'Text' && o.text === 'Sair da sala');
      const botaoSair = pecas.find((o) => o.type === 'Rectangle' && o.input && o.x === sair.x && o.y === sair.y).getBounds();
      if (botaoSair.top < cartao.bottom + 2) fora.push(`Sair da sala raspa ${Math.round(cartao.bottom - botaoSair.top)}`);
      return { fora, apertados };
    });
    conferir(`sala com amigo ${largura}x${altura} (${papel}${tudo ? '' : ', com trancados'}): nada sai do cartão e os rótulos cabem nos botões`, !erros.fora.length && !erros.apertados.length, JSON.stringify(erros));
    await s.screenshot({ path: `${SAIDA}/sala-amigo-${largura}-${papel}${tudo ? '' : '-trancados'}.png` });
    await s.context().close();
  }

  const p = await pagina(b, { teste: true });
  for (let i = 0; i < 11; i++) {
    await ir(p, 'oficina', { vendo: i });
    await olhar(p, `hangar, avião ${i + 1}`);
    for (const botao of ['Poderes', 'Roupas']) {
      await ir(p, 'oficina', { vendo: i });
      const tocou = await tocar(p, botao);
      conferir(`hangar, avião ${i + 1}: o botão ${botao} existe`, tocou);
      if (tocou) await olhar(p, `hangar, avião ${i + 1}, ${botao}`);
    }
  }

  // arquivo: cada aba pelo toque e todas as páginas pela seta
  await ir(p, 'arquivo');
  for (let aba = 0; aba < 3; aba++) {
    await p.mouse.click(200 + (aba - 1) * 122, 86);
    await p.waitForTimeout(900);
    let paginas = 1;
    await olhar(p, `arquivo, aba ${aba + 1}`);
    const inicio = (await textos(p)).map((o) => o.t).join();
    while (await tocar(p, '›')) {
      if (!(await viva(p)) || (await textos(p)).map((o) => o.t).join() === inicio || paginas > 30) break;
      paginas++;
    }
    conferir(`arquivo, aba ${aba + 1}: passa as ${paginas} página(s) e volta`, (await viva(p)) && paginas <= 30);
  }

  // mapa: cada área mostra todos os caminhos dela e abre o cartaz de cada um
  await semHistorias(p);
  const fases = await listaDeFases(p);
  const areas = [...new Set(fases.map((f) => f.ilha))];
  for (const ilha of areas) {
    const daIlha = fases.filter((f) => f.ilha === ilha);
    await ir(p, 'mapa', { ilha });
    await p.waitForTimeout(900);
    const marcos = (await textos(p)).filter((o) => /^\d-\d+$/.test(o.t));
    conferir(`mapa, área ${ilha + 1}: ${marcos.length} caminhos desenhados de ${daIlha.length}`, marcos.length === daIlha.length);
    // o desenho do mapa não pode pintar o fundo inteiro (as áreas 2 a 5 do capítulo 2 pareciam um print colado no céu)
    const vazios = await p.evaluate((chave) => {
      const c = window.jogo.textures.get(chave).getSourceImage();
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      // pontos pintados na borda: o desenho sairia cortado em linha reta (nuvem cortada no canto)
      let borda = 0;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x += y && y < c.height - 1 ? c.width - 1 : 1) if (d[(y * c.width + x) * 4 + 3] > 40) borda++;
      let livres = 0;
      for (let i = 3; i < d.length; i += 4) if (!d[i]) livres++;
      return { borda, livre: +(livres / (d.length / 4)).toFixed(2) };
    }, `mapa-${ilha}`);
    conferir(`mapa, área ${ilha + 1}: o céu aparece em volta e nada sai cortado na borda`, vazios.borda === 0 && vazios.livre > 0.3, JSON.stringify(vazios));
    await olhar(p, `mapa, área ${ilha + 1}`);
    for (const m of marcos) {
      await ir(p, 'mapa', { ilha });
      await p.waitForTimeout(900);
      await tocar(p, m.t);
      const agora = await textos(p);
      conferir(`mapa, área ${ilha + 1}: o cartaz ${m.t} abre, com o botão de teste (#teste) e sem texto cortado`, agora.some((o) => o.t.startsWith('Testar chef')) && !cortados(agora).length, cortados(agora).join(' | '));
    }
  }
  await p.context().close();

  // sem #teste o botão de testar chefão não pode aparecer
  const save = JSON.parse(lerReferencia('saves.json'))['começo do capítulo 2'].save;
  const q = await pagina(b, { save });
  await semHistorias(q);
  await ir(q, 'mapa', { ilha: 0 });
  await q.waitForTimeout(900);
  const abriu = await tocar(q, '1-4');
  const vistos = await textos(q);
  const aberto = abriu && ['Iniciar', 'Fechar'].every((b) => vistos.some((o) => o.t === b));
  conferir('sem #teste, o cartaz não mostra o botão de testar chefão', aberto && !vistos.some((o) => o.t.startsWith('Testar chef')), aberto ? '' : 'o cartaz não abriu');
  await q.context().close();

  // todas as fases, no começo das ondas e do chefe: o nome tem de caber na tela
  const r = await pagina(b, { teste: true });
  const ruins = [];
  for (const f of fases)
    for (const noChefe of f.chefe ? [false, true] : [false]) {
      await ir(r, 'fase', { modo: 'normal', fase: f.i, noChefe });
      const fora = cortados(await textos(r));
      if (fora.length || !(await viva(r))) ruins.push(`${f.id}${noChefe ? ' chefe' : ''}: ${fora.join(' | ') || 'parou'}`);
    }
  conferir(`as ${fases.length} fases abrem (ondas e chefe) sem texto cortado`, !ruins.length, ruins.slice(0, 8).join(' / '));
  await b.close();
  fim();
})();
