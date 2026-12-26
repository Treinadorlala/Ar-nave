import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** Gera o sw.js com a lista dos arquivos do build, para o jogo abrir sem internet. */
function semInternet(): Plugin {
  return {
    name: 'pipoca-sem-internet',
    apply: 'build',
    generateBundle(_, pacote) {
      const nomes = ['./', ...Object.keys(pacote), ...readdirSync('public')].filter((n) => n !== 'index.html');
      const versao = createHash('sha256').update(nomes.join()).update(String(Date.now())).digest('hex').slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const VERSAO = 'pipoca-${versao}';
const ARQUIVOS = ${JSON.stringify(nomes)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('pipoca-') && k !== VERSAO).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // a página vem da internet quando dá (para chegarem as novidades); o resto vem do aparelho
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(() => caches.match('./', { cacheName: VERSAO })));
    return;
  }
  e.respondWith(caches.match(e.request, { cacheName: VERSAO, ignoreVary: true }).then((r) => r || fetch(e.request)));
});
`,
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [semInternet()],
  build: { chunkSizeWarningLimit: 2000 },
});
