// Monta o site em dist/: valida o banco, gera o pacote de histórias, copia o app e cria o service worker.
// Uso: node scripts/build-site.mjs [--rascunhos]
//   sem flag: só histórias com status "publicado".
//   --rascunhos: inclui rascunho e em_revisao (versão de teste).
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, cpSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(raiz, 'dist');
const comRascunhos = process.argv.includes('--rascunhos');

execFileSync(process.execPath, [join(raiz, 'scripts/validate-content.mjs')], { stdio: 'inherit' });

const rubrica = JSON.parse(readFileSync(join(raiz, 'content/rubric.json'), 'utf8')).niveis;
const taxonomia = JSON.parse(readFileSync(join(raiz, 'content/taxonomy.json'), 'utf8'));

const niveis = {};
let rascunhos = 0;
for (const nivel of ['facil', 'medio', 'dificil']) {
  const dir = join(raiz, 'content/stories', nivel);
  niveis[nivel] = readdirSync(dir).filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')))
    .filter((s) => comRascunhos || s.status === 'publicado')
    .sort((a, b) => a.id.localeCompare(b.id));
  rascunhos += niveis[nivel].filter((s) => s.status !== 'publicado').length;
}
const total = Object.values(niveis).reduce((n, l) => n + l.length, 0);
if (total === 0) {
  console.error('Nenhuma história publicada. Publique ao menos uma ou use --rascunhos para uma versão de teste.');
  process.exit(1);
}

rmSync(dist, { recursive: true, force: true });
cpSync(join(raiz, 'app'), dist, { recursive: true, filter: (src) => !src.endsWith('sw.template.js') });

const dados = { versao: 1, niveis, rubrica, avisos: taxonomia.avisos_de_conteudo, rascunhos };
mkdirSync(join(dist, 'data'), { recursive: true });
writeFileSync(join(dist, 'data/stories.js'), `// Gerado por scripts/build-site.mjs. Não editar à mão.\nexport const STORIES = ${JSON.stringify(dados)};\n`);
writeFileSync(join(dist, '.nojekyll'), '');

const arquivos = [];
(function varrer(dir) {
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) varrer(p);
    else if (nome !== '.nojekyll' && nome !== 'sw.js') arquivos.push(relative(dist, p).split(sep).join('/'));
  }
})(dist);
arquivos.sort();

const hash = createHash('sha256');
for (const f of arquivos) { hash.update(f); hash.update(readFileSync(join(dist, f))); }
const versao = hash.digest('hex').slice(0, 12);
const lista = ['./', ...arquivos.map((f) => './' + f)];
const sw = readFileSync(join(raiz, 'app/sw.template.js'), 'utf8')
  .replace('__VERSAO__', versao).replace('__ARQUIVOS__', JSON.stringify(lista, null, 2));
writeFileSync(join(dist, 'sw.js'), sw);

const resumo = Object.entries(niveis).map(([n, l]) => `${n}: ${l.length}`).join(' | ');
console.log(`Site gerado em dist/ (versão ${versao}). Histórias: ${resumo}${rascunhos ? ` (${rascunhos} ainda não publicadas)` : ''}. ${arquivos.length} arquivos no cache offline.`);
