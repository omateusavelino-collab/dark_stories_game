import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../app/src/domain/progresso.js';
import { criarStorage } from '../app/src/platform/storage.js';

const fake = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
const AV = ['morte', 'crime'];

test('carregar: vazio quando não há nada salvo', () => {
  assert.deepEqual(P.carregar(criarStorage(fake()), AV), P.vazio());
});

test('salvar e carregar: ida e volta', () => {
  const st = criarStorage(fake());
  let e = P.definirOcultar(P.vazio(), ['crime', 'crime']);
  e = P.marcarVista(P.marcarVista(e, 'a'), 'a');
  assert.deepEqual(e.config.ocultar, ['crime']);
  assert.deepEqual(e.vistas, ['a']);
  P.salvar(st, e);
  assert.deepEqual(P.carregar(st, AV), e);
});

test('carregar: JSON quebrado, versão errada e dados sujos não derrubam', () => {
  const b = fake();
  const st = criarStorage(b);
  b.setItem(P.CHAVE, '{nao e json');
  assert.deepEqual(P.carregar(st, AV), P.vazio());
  b.setItem(P.CHAVE, JSON.stringify({ v: 9 }));
  assert.deepEqual(P.carregar(st, AV), P.vazio());
  b.setItem(P.CHAVE, JSON.stringify({ v: 1, config: { ocultar: ['crime', 'inventado', 5] }, vistas: ['a', 3, null], recordes: { x: { pontos: -4, perguntas: 'a' }, y: null }, jogadas: 'dez' }));
  const e = P.carregar(st, AV);
  assert.deepEqual(e.config.ocultar, ['crime']);
  assert.deepEqual(e.vistas, ['a']);
  assert.deepEqual(e.recordes, { x: { pontos: 0, perguntas: 0, dicas: 0, tempoMs: 0 } });
  assert.equal(e.jogadas, 0);
});

test('registrarVitoria: cria recorde, só substitui se superar', () => {
  let e = P.vazio();
  let r = P.registrarVitoria(e, { historiaId: 'a', pontos: 700, perguntas: 12, dicas: 0, tempoMs: 5 });
  assert.equal(r.recorde, true); assert.equal(r.anterior, null);
  e = r.estado;
  r = P.registrarVitoria(e, { historiaId: 'a', pontos: 600, perguntas: 5, dicas: 3, tempoMs: 5 });
  assert.equal(r.recorde, false); assert.equal(r.anterior, 700);
  assert.equal(r.estado.recordes.a.pontos, 700);
  r = P.registrarVitoria(r.estado, { historiaId: 'a', pontos: 900, perguntas: 4, dicas: 0, tempoMs: 5 });
  assert.equal(r.recorde, true);
  assert.equal(r.estado.jogadas, 3);
});

test('reiniciarVistas remove só os ids pedidos', () => {
  const e = { ...P.vazio(), vistas: ['a', 'b', 'c'] };
  assert.deepEqual(P.reiniciarVistas(e, ['a', 'c']).vistas, ['b']);
});

test('storage: sem localStorage usa memória; escrita que falha não derruba', () => {
  const st = criarStorage(null);
  assert.equal(st.persistente, false);
  st.set('k', 'v');
  assert.equal(st.get('k'), 'v');
  st.remove('k');
  assert.equal(st.get('k'), null);
  const cheio = { getItem: () => null, setItem(k) { if (k !== '__ds_teste') throw new Error('cota'); }, removeItem() {} };
  const st2 = criarStorage(cheio);
  assert.equal(st2.set('k', 'v'), false);
  assert.equal(st2.get('k'), 'v');
});
