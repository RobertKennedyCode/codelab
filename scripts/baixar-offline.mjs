// Gera dist/offline/<página>.html: um arquivo por página, com CSS, JavaScript e
// imagens embutidos, que abre com duplo clique. Rode depois de `vite build`:
//   node scripts/baixar-offline.mjs
// Os links entre páginas continuam relativos, então funcionam se os arquivos
// ficarem na mesma pasta.
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const destino = join(raiz, 'dist', 'offline');
const publica = join(raiz, 'public');

const TIPOS = {
  '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
};

async function arquivos(pasta) {
  if (!existsSync(pasta)) return [];
  const itens = await readdir(pasta, { recursive: true, withFileTypes: true });
  return itens.filter((i) => i.isFile()).map((i) => join(i.parentPath, i.name));
}

// Arquivos de public/ são copiados sem passar pelo empacotador. Referências
// escritas por extenso viram data URI no próprio texto. Caminhos montados em
// tempo de execução (ex.: `./logos/${arquivo}`) são resolvidos por um script
// no início da página, que troca o src das imagens pelo data URI.
async function embutirPublicos(html) {
  const dinamicos = {};
  for (const caminho of await arquivos(publica)) {
    const tipo = TIPOS[extname(caminho).toLowerCase()];
    if (!tipo) continue;
    const nome = relative(publica, caminho).split(sep).join('/');
    const escapado = nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const referencia = new RegExp(`(["'\`(])(?:\\./|/)?${escapado}(?=["'\`)])`, 'g');
    const porExtenso = referencia.test(html);
    if (!porExtenso && !html.includes(basename(nome))) continue;
    const dados = `data:${tipo};base64,${(await readFile(caminho)).toString('base64')}`;
    if (porExtenso) html = html.replace(referencia, (_, abre) => abre + dados);
    else dinamicos[nome] = dados;
  }
  if (!Object.keys(dinamicos).length) return html;
  const observador = `<script>
(() => {
  const arquivos = ${JSON.stringify(dinamicos)};
  const resolver = (valor) => arquivos[String(valor).replace(/^\\.?\\//, '')] || valor;
  // Troca já na atribuição, antes de o navegador tentar buscar o arquivo.
  const definir = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (nome, valor) {
    definir.call(this, nome, nome === 'src' || nome === 'href' && this.tagName === 'image' ? resolver(valor) : valor);
  };
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(valor) { src.set.call(this, resolver(valor)); } });
  // O observador cobre o que entra por innerHTML.
  const trocar = (no) => {
    if (!['IMG', 'image', 'SOURCE'].includes(no.tagName)) return;
    for (const atributo of ['src', 'href']) {
      const atual = no.getAttribute(atributo);
      if (atual && resolver(atual) !== atual) definir.call(no, atributo, resolver(atual));
    }
  };
  new MutationObserver((mudancas) => {
    for (const m of mudancas) {
      if (m.type === 'attributes') trocar(m.target);
      else for (const no of m.addedNodes) {
        if (no.nodeType !== 1) continue;
        trocar(no);
        no.querySelectorAll('img, image, source').forEach(trocar);
      }
    }
  }).observe(document.documentElement, { subtree: true, childList: true, attributeFilter: ['src', 'href'] });
})();
</script>`;
  return html.replace('<head>', () => `<head>\n    ${observador}`);
}

async function gerar(pagina) {
  const saida = await mkdtemp(join(tmpdir(), 'codelab-offline-'));
  try {
    await build({
      root: raiz,
      configFile: false,
      base: './',
      logLevel: 'error',
      build: {
        outDir: saida,
        emptyOutDir: true,
        copyPublicDir: false,
        modulePreload: false,
        cssCodeSplit: false,
        assetsInlineLimit: () => true,
        rollupOptions: { input: join(raiz, pagina), output: { codeSplitting: false } },
      },
    });
    const gerados = await arquivos(saida);
    const juntar = async (ext) =>
      (await Promise.all(gerados.filter((a) => a.endsWith(ext)).map((a) => readFile(a, 'utf8')))).join('\n');
    const css = (await juntar('.css')).replaceAll('</style', '<\\/style');
    const js = (await juntar('.js')).replaceAll('</script', '<\\/script');
    let html = (await readFile(join(saida, pagina), 'utf8'))
      .replace(/\s*<script\b[^>]*\bsrc="\.\/assets\/[^"]*"[^>]*><\/script>/g, '')
      .replace(/\s*<link\b[^>]*\brel="(?:stylesheet|modulepreload)"[^>]*>/g, '');
    // O script vai no fim do body: em file:// ele precisa do DOM já montado.
    html = html
      .replace('</head>', () => `<style>${css}</style>\n  </head>`)
      .replace('</body>', () => `<script type="module">${js}</script>\n  </body>`);
    await writeFile(join(destino, pagina), await embutirPublicos(html));
  } finally {
    await rm(saida, { recursive: true, force: true });
  }
}

const paginas = (await readdir(resolve(raiz))).filter((n) => n.endsWith('.html')).sort();
await rm(destino, { recursive: true, force: true });
await mkdir(destino, { recursive: true });
for (const pagina of paginas) {
  await gerar(pagina);
  console.log(`dist/offline/${pagina}`);
}
