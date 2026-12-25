import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

test('build do site: gera dist com service worker preenchido e histórias válidas', () => {
  execFileSync(process.execPath, [join(raiz, 'scripts/build-site.mjs'), '--rascunhos'], { stdio: 'pipe' });
  for (const f of ['index.html', 'sw.js', 'manifest.webmanifest', 'data/stories.js', '.nojekyll', 'fonts/anton-latin-400-normal.woff2', 'icons/icon-512.png']) {
    assert.ok(existsSync(join(raiz, 'dist', f)), `faltou dist/${f}`);
  }
  const sw = readFileSync(join(raiz, 'dist/sw.js'), 'utf8');
  assert.ok(!sw.includes('__VERSAO__') && !sw.includes('__ARQUIVOS__'), 'marcadores do sw.js não foram trocados');
  const lista = JSON.parse(sw.match(/const ARQUIVOS = (\[[\s\S]*?\]);/)[1]);
  for (const f of lista.filter((x) => x !== './')) assert.ok(existsSync(join(raiz, 'dist', f)), `sw.js lista arquivo inexistente: ${f}`);
  assert.ok(lista.includes('./data/stories.js') && lista.includes('./index.html'));
  assert.ok(!lista.includes('./sw.js'));
});

test('build do site: sem --rascunhos e sem histórias publicadas, falha de propósito', () => {
  const tem = JSON.parse(readFileSync(join(raiz, 'content/stories/medio/DS-M-0001.json'), 'utf8')).status === 'publicado';
  if (tem) return; // quando houver publicadas, este caso deixa de se aplicar
  assert.throws(() => execFileSync(process.execPath, [join(raiz, 'scripts/build-site.mjs')], { stdio: 'pipe' }));
  execFileSync(process.execPath, [join(raiz, 'scripts/build-site.mjs'), '--rascunhos'], { stdio: 'pipe' });
});
