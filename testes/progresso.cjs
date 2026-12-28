/** Saves antigos (guardados em referencia/) continuam sendo lidos igual: ninguém perde o que já ganhou. */
const { chromium, pagina, conferir, fim, lerReferencia } = require('./base.cjs');

const ler = (p) => p.evaluate(async () => {
  const pr = await import('/src/progresso.ts'); const eq = await import('/src/equipe.ts'); const { FASES } = await import('/src/fases.ts');
  const vencidas = FASES.filter((f) => pr.concluida(f.id)).map((f) => f.id);
  const resultados = Object.fromEntries(FASES.map((f) => [f.id, ['facil', 'normal', 'dificil'].map((m) => pr.resultado(m, f.id))]).filter(([, r]) => r.some((x) => x.estrelas || x.pontos)));
  return {
    estrelas: pr.totalDeEstrelas(), proximaFase: FASES[pr.faseAtual()].id, capitulo2: pr.capituloAberto(2), modo: pr.modoEscolhido(), vencidas, resultados,
    liberado: eq.liberacoes().sort(), equipe: eq.minhaEquipe(),
  };
});

/**
 * A referência guarda a equipe no formato antigo (um piloto e um equipamento para a frota, poderes por avião).
 * Hoje piloto e equipamento são por avião e os poderes são uma lista só, a do avião em uso (pedido do dono, 2026-12-28).
 */
const equipeDeHoje = (antiga, save) => {
  const em = (x) => antiga.especiais.map(() => x);
  return {
    pilotos: em(antiga.piloto), itens: em(antiga.item), especiais: antiga.especiais,
    poderes: antiga.poderes[JSON.parse(save).equipe?.aviao ?? 0], novos: antiga.novos, roupas: antiga.roupas,
  };
};

(async () => {
  const b = await chromium.launch();
  const esperado = JSON.parse(lerReferencia('saves.json'));
  for (const [nome, { save, lido }] of Object.entries(esperado)) {
    lido.equipe = equipeDeHoje(lido.equipe, save);
    const p = await pagina(b, { save });
    const agora = await ler(p);
    // liberações novas podem aparecer; as antigas não podem sumir
    const sumiram = lido.liberado.filter((x) => !agora.liberado.includes(x));
    conferir(`${nome}: nada do que estava liberado sumiu`, !sumiram.length, sumiram.join(', '));
    for (const k of ['estrelas', 'proximaFase', 'capitulo2', 'modo', 'vencidas', 'resultados', 'equipe']) {
      const igual = JSON.stringify(agora[k]) === JSON.stringify(lido[k]);
      conferir(`${nome}: ${k} igual`, igual, igual ? '' : JSON.stringify([lido[k], agora[k]]).slice(0, 300));
    }
    // baixar o save, apagar tudo e carregar de volta devolve o mesmo
    const volta = await p.evaluate(async () => { const pr = await import('/src/progresso.ts'); return pr.exportarSave(); });
    const limpa = await pagina(b);
    const carregou = await limpa.evaluate(async (t) => (await import('/src/progresso.ts')).importarSave(t), volta);
    const depois = await ler(limpa);
    conferir(`${nome}: baixar e carregar o save devolve o mesmo progresso`, carregou && depois.estrelas === agora.estrelas && JSON.stringify(depois.vencidas) === JSON.stringify(agora.vencidas));
    await p.context().close();
    await limpa.context().close();
  }
  await b.close();
  fim();
})();
