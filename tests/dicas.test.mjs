import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const historias = [];
for (const n of ['facil', 'medio', 'dificil']) for (const f of readdirSync(join(raiz, 'content/stories', n))) historias.push(JSON.parse(readFileSync(join(raiz, 'content/stories', n, f), 'utf8')));

const STOP = new Set('de da do das dos a o as os e em um uma uns umas que se por para com sem na no nas nos ao aos ou mas nao foi era eram ser sao como mais menos muito ja so tambem isso essa esse este esta ele ela eles elas seu sua seus suas lhe me te nos ate sobre entre depois antes quando onde qual quais ter tinha tem havia haver ha ficou nem pode podem faz fazem fez cada'.split(' '));
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]+/g) || [];
const conteudo = (s) => norm(s).filter((w) => !STOP.has(w) && w.length > 3).map((w) => w.slice(0, 5));
// fração das palavras de conteúdo da dica que já aparecem no enigma ou no título
function repeticao(dica, h) {
  const ref = new Set(conteudo(`${h.enigma} ${h.titulo}`));
  const w = conteudo(dica);
  return w.length ? w.filter((x) => ref.has(x)).length / w.length : 0;
}
const media = (a) => a.reduce((x, y) => x + y, 0) / a.length;

test('dicas: cada história tem 3 dicas diferentes, curtas, com ponto final e sem travessão', () => {
  for (const h of historias) {
    assert.equal(h.dicas.length, 3, h.id);
    assert.equal(new Set(h.dicas).size, 3, `${h.id}: dicas repetidas`);
    for (const d of h.dicas) {
      assert.ok(d.length >= 40 && d.length <= 260, `${h.id}: dica com ${d.length} caracteres`);
      assert.match(d.trim(), /[.?!]$/, `${h.id}: sem pontuação final`);
      assert.ok(!/[—–]/.test(d), `${h.id}: travessão`);
    }
  }
});

test('dicas: a dica 1 muda o ângulo e não recicla o enigma', () => {
  const r = historias.map((h) => repeticao(h.dicas[0], h));
  assert.ok(media(r) <= 0.15, `em média ${(100 * media(r)).toFixed(0)}% das palavras da dica 1 já estão no enigma`);
  for (const h of historias) assert.ok(repeticao(h.dicas[0], h) <= 0.6, `${h.id}: dica 1 repete ${(100 * repeticao(h.dicas[0], h)).toFixed(0)}% do enigma`);
});

test('dicas: a dica 2 traz informação nova, e não só o enigma reescrito', () => {
  const r = historias.map((h) => repeticao(h.dicas[1], h));
  assert.ok(media(r) <= 0.22, `em média ${(100 * media(r)).toFixed(0)}%`);
  for (const h of historias) assert.ok(repeticao(h.dicas[1], h) <= 0.6, `${h.id}: dica 2 repete ${(100 * repeticao(h.dicas[1], h)).toFixed(0)}% do enigma`);
});

test('dicas: a dica 3 não é a solução inteira copiada e a dica 1 não entrega a solução', () => {
  for (const h of historias) {
    assert.notEqual(h.dicas[2].trim(), h.solucao_resumo.trim(), `${h.id}: dica 3 igual ao resumo da solução`);
    assert.ok(h.dicas[2].length < h.solucao.length, `${h.id}: dica 3 maior que a solução`);
    const s1 = new Set(conteudo(h.dicas[0]));
    const sr = conteudo(h.solucao_resumo);
    const dentro = sr.filter((x) => s1.has(x)).length / Math.max(1, sr.length);
    assert.ok(dentro <= 0.5, `${h.id}: a dica 1 já contém ${(100 * dentro).toFixed(0)}% do resumo da solução`);
  }
});

test('dicas: aberturas variadas (nenhuma fórmula domina o banco)', () => {
  const abre = new Map();
  for (const h of historias) for (const d of h.dicas) { const k = norm(d).slice(0, 3).join(' '); abre.set(k, (abre.get(k) || 0) + 1); }
  const [k, n] = [...abre.entries()].sort((a, b) => b[1] - a[1])[0];
  assert.ok(n <= 12, `a abertura "${k}" aparece ${n} vezes`);
});
