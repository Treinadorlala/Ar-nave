/** Fotografia dos números do jogo: acusa qualquer mudança de equilíbrio feita sem querer. */
const fs = require('node:fs');
const path = require('node:path');
const { chromium, pagina, ir, conferir, fim, REFERENCIA } = require('./base.cjs');
const arquivo = path.join(REFERENCIA, 'numeros.json');

function diferencas(a, b, onde = '', lista = []) {
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diferencas(a[k], b[k], onde ? `${onde}.${k}` : k, lista);
  } else if (a !== b) lista.push(`${onde}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  return lista;
}

(async () => {
  const b = await chromium.launch();
  const p = await pagina(b, { teste: true });
  const numeros = await p.evaluate(async () => {
    const c = await import('/src/config.ts');
    const { FASES } = await import('/src/fases.ts');
    const eq = await import('/src/equipe.ts');
    const { HABILIDADES } = await import('/src/habilidades.ts');
    const { AVIOES } = await import('/src/jogador.ts');
    const perfis = {};
    for (const modo of Object.keys(c.MODOS)) for (const n of [1, 2, 3]) perfis[`${modo}-${n}`] = c.perfilDe(modo, n);
    const { REGRAS, CHEFE, ESPECIAL, MODOS, DUPLA, VIDA_DA_AREA, CHEFAO_DA_AREA, VIDA_DO_CAPITULO_2, VIDA_DO_CAPITULO_3, VIDA_DA_AREA_DO_CAPITULO_3, RODA_DO_CAPITULO_3, ALIVIO_DO_CAPITULO_3, INIMIGOS, PIPOCA, NIVEL } = c;
    return JSON.parse(JSON.stringify({
      REGRAS, CHEFE, ESPECIAL, MODOS, DUPLA, VIDA_DA_AREA, CHEFAO_DA_AREA, VIDA_DO_CAPITULO_2, VIDA_DO_CAPITULO_3, VIDA_DA_AREA_DO_CAPITULO_3, RODA_DO_CAPITULO_3, ALIVIO_DO_CAPITULO_3, INIMIGOS, PIPOCA, NIVEL, perfis,
      fases: Object.fromEntries(FASES.map((f) => [f.id, { ilha: f.ilha, chefe: f.chefe, elite: !!f.elite, ondas: f.ondas }])),
      AVIOES, PILOTOS: eq.PILOTOS, ITENS: eq.ITENS, ESPECIAIS: eq.ESPECIAIS, PODERES: eq.PODERES, HABILIDADES,
    }));
  });

  // vida que cada chefe tem de verdade quando entra, sozinho, em cada modo
  const fases = await p.evaluate(async () => (await import('/src/fases.ts')).FASES.map((f, i) => ({ i, id: f.id, ilha: f.ilha, elite: !!f.elite, chefe: f.chefe })));
  const vida = {};
  // com os escudos de cada etapa somados: é a vida que o jogador precisa tirar
  const comEscudo = {};
  for (const modo of ['facil', 'normal', 'dificil']) {
    vida[modo] = {};
    comEscudo[modo] = {};
    for (const f of fases.filter((f) => f.chefe)) {
      await ir(p, 'fase', { modo, fase: f.i, noChefe: true });
      [vida[modo][f.id], comEscudo[modo][f.id]] = await p.evaluate(() => {
        const c = window.jogo.scene.getScene('fase').chefe;
        return [Math.round(c.vidaTotal), Math.round(c.vidaTotal + (c.escudoCheio ?? 0) * c.etapas.length)];
      });
    }
  }
  numeros.vidaDosChefes = vida;
  await b.close();

  // progressão: em cada área os chefes de elite têm menos vida que o chefão, e o chefão cresce de área para área
  for (const modo of Object.keys(vida)) {
    const chefoes = fases.filter((f) => f.chefe && !f.elite);
    const fora = fases.filter((f) => f.chefe && f.elite).filter((f) => {
      const dono = chefoes.find((c) => c.ilha === f.ilha);
      return dono && vida[modo][f.id] >= vida[modo][dono.id];
    });
    conferir(`${modo}: em cada área o chefe de elite tem menos vida que o chefão`, !fora.length, fora.map((f) => f.id).join(', '));
    // o capítulo 2 fica de fora: o último chefe dele tem escudo e menos vida de propósito (K04)
    for (const [capitulo, nome] of [['', ''], ['c3-', ' no capítulo 3']]) {
      const umCapitulo = chefoes.filter((f) => (capitulo ? f.id.startsWith(capitulo) : !/^c\d/.test(f.id))).map((f) => comEscudo[modo][f.id]);
      conferir(`${modo}: a vida do chefão cresce de área para área${nome}`, umCapitulo.every((v, i) => !i || v > umCapitulo[i - 1]), umCapitulo.join(' < '));
    }
  }

  if (process.env.ATUALIZAR) {
    fs.writeFileSync(arquivo, JSON.stringify(numeros, null, 1) + '\n');
    console.log('referência dos números regravada');
  } else {
    const d = diferencas(JSON.parse(fs.readFileSync(arquivo, 'utf8')), numeros);
    conferir('os números do jogo são os mesmos da referência', !d.length, d.length ? `\n  ${d.slice(0, 25).join('\n  ')}${d.length > 25 ? `\n  ... mais ${d.length - 25}` : ''}` : '');
  }
  fim();
})();
