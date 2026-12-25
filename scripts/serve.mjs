// Servidor estático mínimo para testar o site local. Uso: node scripts/serve.mjs [pasta] [porta]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(process.argv[2] || join(fileURLToPath(new URL('.', import.meta.url)), '..', 'dist'));
const porta = Number(process.argv[3] || process.env.PORT || 8080);
const tipos = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'
};

createServer(async (req, res) => {
  try {
    let caminho = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (caminho.endsWith(sep) || caminho.endsWith('/')) caminho = join(caminho, 'index.html');
    const arquivo = resolve(join(raiz, caminho));
    if (arquivo !== raiz && !arquivo.startsWith(raiz + sep)) { res.writeHead(403).end('Proibido'); return; }
    await stat(arquivo);
    res.writeHead(200, { 'Content-Type': tipos[extname(arquivo)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(await readFile(arquivo));
  } catch (e) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Não encontrado');
  }
}).listen(porta, '127.0.0.1', () => console.log(`Dark Stories em http://localhost:${porta}  (pasta: ${raiz})`));
