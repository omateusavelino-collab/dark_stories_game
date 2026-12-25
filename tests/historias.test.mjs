import test from 'node:test';
import assert from 'node:assert/strict';
import { filtrar, sortear, jogadas, acharPorId } from '../app/src/domain/historias.js';
import { historiaFalsa, aleatorioFixo } from './fixtures.mjs';

const h = (id, avisos = []) => historiaFalsa({ id, aviso_conteudo: avisos });

test('filtrar: esconde histórias com aviso marcado', () => {
  const l = [h('a', ['morte']), h('b', ['crime']), h('c', [])];
  assert.deepEqual(filtrar(l, ['morte']).map((x) => x.id), ['b', 'c']);
  assert.deepEqual(filtrar(l, []).length, 3);
  assert.deepEqual(filtrar(l, ['morte', 'crime']).map((x) => x.id), ['c']);
});

test('sortear: lista vazia devolve null', () => assert.equal(sortear([], []), null));

test('sortear: nunca repete enquanto há novas', () => {
  const pool = [h('a'), h('b'), h('c')];
  const r = sortear(pool, ['a', 'b'], aleatorioFixo([0.99]));
  assert.equal(r.historia.id, 'c');
  assert.equal(r.reiniciou, false);
});

test('sortear: ao esgotar reinicia o ciclo e evita a última jogada', () => {
  const pool = [h('a'), h('b')];
  for (const v of [0, 0.5, 0.99]) {
    const r = sortear(pool, ['a', 'b'], aleatorioFixo([v]), 'a');
    assert.equal(r.reiniciou, true);
    assert.equal(r.historia.id, 'b');
  }
});

test('sortear: com uma só história, repete e avisa que reiniciou', () => {
  const r = sortear([h('a')], ['a'], aleatorioFixo([0]), 'a');
  assert.equal(r.historia.id, 'a');
  assert.equal(r.reiniciou, true);
});

test('jogadas e acharPorId', () => {
  const pool = [h('a'), h('b')];
  assert.equal(jogadas(pool, ['a', 'zzz']), 1);
  const dados = { niveis: { facil: [], medio: pool, dificil: [] } };
  assert.equal(acharPorId(dados, 'b').id, 'b');
  assert.equal(acharPorId(dados, 'x'), null);
});
