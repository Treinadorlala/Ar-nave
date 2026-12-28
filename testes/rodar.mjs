/**
 * Roda as verificações de regressão (leia o TESTES.md).
 *   node testes/rodar.mjs          rápido: build, números, saves, regras e telas
 *   node testes/rodar.mjs tudo     mais as fases, os avisos dos chefes e o Coop
 *   node testes/rodar.mjs coop     só as que você nomear
 * Sobe o jogo (e os servidores do Coop) sozinho e desliga no fim.
 */
import { spawn, execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAPIDAS = ['build', 'numeros', 'progresso', 'regras', 'telas', 'instalar', 'controles', 'liberados'];
const TODAS = [...RAPIDAS, 'fases', 'avisos', 'coop'];
const pedidos = process.argv.slice(2);
const lista = !pedidos.length ? RAPIDAS : pedidos.includes('tudo') ? TODAS : pedidos;
const erradas = lista.filter((n) => !TODAS.includes(n));
if (erradas.length) {
  console.log(`não conheço: ${erradas.join(', ')}. Existem: ${TODAS.join(', ')}, tudo`);
  process.exit(1);
}

const porta = Number(process.env.TESTE_PORTA || 5299);
const env = {
  ...process.env,
  TESTE_URL: `http://localhost:${porta}/`,
  // o Playwright costuma estar instalado para a máquina toda
  NODE_PATH: [execSync('npm root -g').toString().trim(), join(raiz, 'testes/rede/node_modules'), process.env.NODE_PATH].filter(Boolean).join(':'),
};
const ligados = [];
const ligar = (comando, args, cwd, pronto) =>
  new Promise((ok, falhou) => {
    const p = spawn(comando, args, { cwd, env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    ligados.push(p);
    let saida = '';
    const ler = (d) => { saida += d; if (pronto(saida)) ok(); };
    p.stdout.on('data', ler);
    p.stderr.on('data', ler);
    p.on('exit', () => falhou(new Error(`não subiu:\n${saida}`)));
    setTimeout(() => falhou(new Error(`demorou demais para subir:\n${saida}`)), 60000).unref();
  });
const desligar = () => { for (const p of ligados) try { process.kill(-p.pid); } catch { /* já saiu */ } };
process.on('exit', desligar);
process.on('SIGINT', () => process.exit(130));

const rodar = (comando, args) => new Promise((fim) => spawn(comando, args, { cwd: raiz, env, stdio: 'inherit' }).on('exit', (c) => fim(c ?? 1)));

if (lista.some((n) => n !== 'build')) await ligar('npx', ['vite', '--port', String(porta), '--strictPort'], raiz, (s) => s.includes('ready in'));
if (lista.includes('coop')) {
  const rede = join(raiz, 'testes/rede');
  if (!existsSync(join(rede, 'node_modules'))) execSync('npm install --no-audit --no-fund', { cwd: rede, stdio: 'inherit' });
  await ligar('node', ['servidores.cjs'], rede, (s) => s.includes('ponte pronta') && s.includes('encontro pronto'));
}

const resumo = [];
for (const nome of lista) {
  console.log(`\n=== ${nome} ===`);
  const inicio = Date.now();
  const codigo = nome === 'build' ? await rodar('npm', ['run', 'build']) : await rodar('node', [`testes/${nome}.cjs`]);
  resumo.push(`${codigo ? 'FALHOU' : 'passou'}  ${nome} (${Math.round((Date.now() - inicio) / 1000)} s)`);
}
console.log(`\n=== resumo ===\n${resumo.join('\n')}`);
process.exit(resumo.some((r) => r.startsWith('FALHOU')) ? 1 : 0);
