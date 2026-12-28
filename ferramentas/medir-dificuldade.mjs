// Mede a dificuldade como quem joga sente: um piloto automático desvia como uma pessoa (reage com atraso,
// anda a ~240 px/s, escolhe reforços, sai de cima de raio, lava e golpe marcado) e conta os golpes que leva,
// nas ondas e no chefe. Serve para comparar um modo ou uma área com outra, não como nota absoluta:
// ele subestima o que atrapalha gente (perigo do cenário e tela cheia).
// Uso: com o `npm run dev` aberto,
//   node ferramentas/medir-dificuldade.mjs "c3-6-1,c3-6-2" [facil,normal,dificil] [vezes] > medidas.json
// (precisa do Playwright; BASE muda o endereço, SO_CHEFE=1 mede só o chefe, PARALELO muda quantas abas)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.env.BASE ?? 'http://localhost:5173/';
const ids = process.argv[2].split(',');
const modos = (process.argv[3] ?? 'facil,normal,dificil').split(',');
const vezes = Number(process.argv[4] ?? 1);
const nav = await chromium.launch();
const fila = [];
for (const modo of modos) for (const id of ids) for (let v = 0; v < vezes; v++) fila.push({ id, modo });
const saida = [];
async function medir() {
  const p = await nav.newPage({ viewport: { width: 400, height: 800 } });
  for (let t; (t = fila.shift()); ) {
    await p.goto(`${base}?x=${Math.random()}#teste`);
    await p.waitForFunction(() => window.jogo?.scene.isActive('menu'), null, { timeout: 90000 });
    await p.evaluate(async ({ id, modo, so }) => {
      const { FASES } = await import('/src/fases.ts');
      const g = window.jogo;
      for (const s of g.scene.getScenes(true)) s.scene.stop();
      g.scene.start('fase', { modo, fase: FASES.findIndex((f) => f.id === id), noChefe: !!so });
      window.sortear = (await import('/src/habilidades.ts')).sortear;
    }, { ...t, so: process.env.SO_CHEFE });
    await p.waitForTimeout(300);
    saida.push({ ...t, ...(await p.evaluate(() => {
      const s = window.jogo.scene.getScene('fase');
      s.scene.pause();
      const j = s.jogadores[0];
      // as marcas dos raios, para o piloto poder sair de cima como uma pessoa faria
      let marcas = [];
      const ceu = s.children.list.find((o) => o.type === 'Graphics' && o.depth === 2.8);
      if (ceu) {
        const limpa = ceu.clear.bind(ceu), circulo = ceu.strokeCircle.bind(ceu);
        ceu.clear = () => { marcas = []; return limpa(); };
        ceu.strokeCircle = (x, y, r) => { if (r <= 31) marcas.push({ x, y }); return circulo(x, y, r); };
      }
      const conta = { ondas: {}, chefe: {} };
      let fase = 'ondas';
      const conferir = s.conferirAviao.bind(s);
      s.conferirAviao = (q, dt) => {
        const antes = q.vidas, escudo = q.escudoPronto;
        const a = q.aviao;
        const bala = s.balas.find((b) => b.img.visible && Math.hypot(b.img.x - a.x, b.img.y - a.y) < 21);
        const corpo = s.inimigos.some((e) => Math.hypot(e.img.x - a.x, e.img.y - a.y) < e.raio + 10);
        const perigo = !!s.mecanica?.fere?.(a.x, a.y);
        conferir(q, dt);
        if (q.vidas < antes || (escudo && !q.escudoPronto)) {
          const k = bala ? 'tiro' : perigo ? 'cenario' : corpo ? 'trombada' : 'chefe';
          conta[fase][k] = (conta[fase][k] ?? 0) + 1;
          q.vidas = q.maxVidas;
        }
      };
      const idade = new Map(), lugar = new Map(), rumo = new Map();
      let agora = 0, passos = 0, passosChefe = 0, meta = { x: j.x, y: j.y };
      const perigoEm = (x, y, alvoX) => {
        let soma = 0;
        for (const b of s.balas) {
          if (!b.img.visible || (idade.get(b) ?? 0) < 5) continue;
          for (let k = 0; k <= 5; k++) {
            const d = Math.hypot(b.img.x + b.vx * k * 0.1 - x, b.img.y + b.vy * k * 0.1 - y);
            if (d < 27) soma += 120 / (1 + k * 0.6);
            else if (d < 44) soma += 12 / (1 + k * 0.6);
          }
        }
        for (const e of s.inimigos) {
          const [vx, vy] = rumo.get(e) ?? [0, 0];
          for (let k = 0; k <= 4; k++) {
            const d = Math.hypot(e.img.x + vx * k * 0.1 - x, e.img.y + vy * k * 0.1 - y);
            if (d < e.raio + 20) soma += 150 / (1 + k * 0.5);
          }
        }
        if (s.chefe && s.chefe.atinge(x, y, 18)) soma += 300;
        // as zonas marcadas pelo chefe: a pessoa vê o aviso e sai antes
        for (const m of s.chefe?.marcas ?? []) {
          if (!m.fere) continue;
          // no aviso a pessoa já vê o caminho inteiro (a linha da pedra que rola, a área marcada)
          if (m.t < 0) for (let tt = 0; tt < Math.min(m.dura, 2); tt += 0.1) if (m.fere(x, y, tt)) { soma += 70; break; }
          // de 0,1 em 0,1 s: com saltos maiores, o que anda depressa passava entre uma amostra e outra
          for (let adiante = 0; adiante <= 0.6; adiante += 0.1) {
            const tt = m.t + adiante;
            if (tt >= 0 && tt < m.dura && [-12, 0, 12].some((d) => m.fere(x + d, y, tt))) soma += 100 / (1 + adiante * 2);
          }
        }
        for (const m of marcas) if (Math.hypot(m.x - x, m.y - y) < 42) soma += 90;
        for (const c of s.mecanica?.colunas?.() ?? []) if (Math.abs(c.x - x) < 42) soma += 110;
        return soma + Math.abs(x - alvoX) * 0.03 + Math.abs(y - (s.altura - 140)) * 0.04 + (x < 45 || x > 355 ? 6 : 0);
      };
      for (; passos < 40000 && s.estado !== 'fim' && !s.queda && passosChefe < 18000; passos++) {
        s.estado = 'jogando'; s.pausado = false; s.primeiroReforco = 0;
        while (s.pendentes > 0) {
          const ofertas = window.sortear({ poderes: j.poderes, vidas: j.vidas, faltando: j.maxVidas - j.vidas, noChefe: !!s.chefe, inimigos: s.inimigos.length, novos: j.equipe.novos, caidos: 0, ombro: false, ilha: s.fase.ilha });
          if (ofertas.length) s.conceder(j, ofertas[Math.floor(Math.random() * ofertas.length)].id);
          s.pendentes--;
        }
        if (s.chefe) { fase = 'chefe'; passosChefe++; if (j.carga >= 1) s.especial(j); }
        j.solto = false;
        for (const b of s.balas) idade.set(b, b.img.visible ? (idade.get(b) ?? 0) + 1 : 0);
        for (const e of s.inimigos) {
          const antes = lugar.get(e) ?? [e.img.x, e.img.y];
          rumo.set(e, [(e.img.x - antes[0]) / 0.05, (e.img.y - antes[1]) / 0.05]);
          lugar.set(e, [e.img.x, e.img.y]);
        }
        if (passos % 4 === 0) {
          const baixo = [...s.inimigos].sort((a, b) => b.img.y - a.img.y)[0];
          const alvoX = s.chefe ? s.chefe.img.x : baixo ? baixo.img.x : 200;
          let melhor = Infinity;
          for (const dx of [-72, -36, -18, 0, 18, 36, 72])
            for (const dy of [-30, -15, 0, 15, 30]) {
              const x = Math.max(34, Math.min(366, j.aviao.x + dx)), y = Math.max(s.altura * 0.45, Math.min(s.altura - 44, j.aviao.y + dy));
              const v = perigoEm(x, y, alvoX) * (0.6 + Math.random() * 0.8) + Math.hypot(dx, dy) * 0.01;
              if (v < melhor) { melhor = v; meta = { x, y }; }
            }
        }
        j.destino.set(meta.x, meta.y);
        s.update((agora += 50), 50);
      }
      const segOndas = (passos - passosChefe) * 0.05, segChefe = passosChefe * 0.05;
      const soma = (o) => Object.values(o).reduce((a, b) => a + b, 0);
      return { segOndas, segChefe, ondas: soma(conta.ondas), chefe: soma(conta.chefe), de: conta, venceu: passosChefe < 18000 };
    })) });
    process.stderr.write('.');
  }
  await p.close();
}
await Promise.all(Array.from({ length: Number(process.env.PARALELO ?? 4) }, medir));
await nav.close();
// resumo por área e modo: golpes levados por fase
for (const modo of modos) {
  const areas = new Map();
  for (const x of saida.filter((x) => x.modo === modo)) {
    const a = x.id.replace(/-\d+$/, '');
    areas.set(a, [...(areas.get(a) ?? []), x]);
  }
  for (const [a, l] of [...areas].sort()) {
    const media = (f) => (l.reduce((n, x) => n + f(x), 0) / l.length).toFixed(1);
    process.stderr.write(`\n${modo} ${a}: ondas ${media((x) => x.ondas)} + chefe ${media((x) => x.chefe)} = ${media((x) => x.ondas + x.chefe)} golpes por fase`);
  }
}
process.stderr.write('\n');
console.log(JSON.stringify(saida));
