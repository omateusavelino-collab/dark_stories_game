import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../app/src/domain/session.js';
import { historiaFalsa, aleatorioFixo } from './fixtures.mjs';

const nova = (modo = 'solo') => S.criarSessao({ modo, nivel: 'medio', historia: historiaFalsa(), agora: 1000, aleatorio: aleatorioFixo([0.3, 0.7, 0.1]) });

test('criarSessao: ordem é uma permutação das 12 perguntas', () => {
  const s = nova();
  assert.equal(s.ordem.length, 12);
  assert.deepEqual([...s.ordem].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
});

test('criarSessao: rejeita modo e história inválidos', () => {
  assert.throws(() => S.criarSessao({ modo: 'x', historia: historiaFalsa() }));
  assert.throws(() => S.criarSessao({ modo: 'solo', historia: {} }));
});

test('perguntar: registra resposta e revela fato', () => {
  let s = nova();
  s = S.perguntar(s, 0);
  assert.equal(S.ultimaResposta(s), 'sim');
  assert.deepEqual(S.fatosCobertos(s), ['f1']);
});

test('perguntar: repetir a mesma pergunta não conta duas vezes', () => {
  let s = S.perguntar(nova(), 0);
  const antes = s;
  s = S.perguntar(s, 0);
  assert.equal(s, antes);
  assert.equal(S.contagem(s).perguntas, 1);
});

test('perguntar: índice inválido é ignorado e não muta a sessão anterior', () => {
  const s = nova();
  assert.equal(S.perguntar(s, 99), s);
  assert.equal(S.perguntar(s, -1), s);
  S.perguntar(s, 0);
  assert.equal(s.log.length, 0);
});

test('fatos: dois caminhos para o mesmo fato contam uma vez', () => {
  let s = nova();
  s = S.perguntar(S.perguntar(s, 4), 9);
  assert.deepEqual(S.fatosCobertos(s), ['f3']);
});

test('completa: só com todos os fatos', () => {
  let s = nova();
  for (const i of [0, 2, 4]) s = S.perguntar(s, i);
  assert.equal(S.completa(s), true);
});

test('dicas: máximo de 3', () => {
  let s = nova();
  for (let k = 0; k < 5; k++) s = S.pedirDica(s);
  assert.equal(s.dicas, 3);
});

test('proximaPergunta: pula as feitas e dá a volta; null quando acabam', () => {
  let s = nova();
  const primeira = s.ordem[0];
  s = S.perguntar(s, primeira);
  assert.equal(S.proximaPergunta(s, primeira), s.ordem[1]);
  for (const i of s.ordem) s = S.perguntar(s, i);
  assert.equal(S.proximaPergunta(s, primeira), null);
});

test('encerrar: venceu exige solo com todos os fatos', () => {
  let s = nova();
  assert.equal(S.encerrar(s, 'venceu').desfecho, null);
  for (const i of [0, 2, 4]) s = S.perguntar(s, i);
  const fim = S.encerrar(s, 'venceu', 5000);
  assert.equal(fim.desfecho, 'venceu');
  assert.equal(S.tempoMs(fim), 4000);
  const g = nova('grupo');
  assert.equal(S.encerrar(g, 'venceu').desfecho, null);
  assert.equal(S.encerrar(g, 'mestre').desfecho, 'mestre');
  assert.equal(S.encerrar(s, 'desistiu').desfecho, 'desistiu');
  assert.equal(S.encerrar(s, 'inexistente').desfecho, null);
});

test('sessão encerrada ignora qualquer ação', () => {
  let s = S.encerrar(nova(), 'desistiu', 2000);
  assert.equal(S.perguntar(s, 0), s);
  assert.equal(S.pedirDica(s), s);
  assert.equal(S.encerrar(s, 'desistiu', 9999).t1, 2000);
});

test('grupo: responder, desfazer e marcar fatos', () => {
  let g = nova('grupo');
  g = S.responder(g, 'sim');
  g = S.responder(g, 'parcial');
  assert.equal(S.ultimaResposta(g), 'parcial');
  assert.equal(S.responder(g, 'talvez'), g);
  g = S.desfazer(g);
  assert.equal(S.ultimaResposta(g), 'sim');
  g = S.marcarFato(g, 'f2', true);
  g = S.marcarFato(g, 'f2', true);
  assert.deepEqual(S.fatosCobertos(g), ['f2']);
  assert.equal(S.marcarFato(g, 'zzz', true), g);
  g = S.marcarFato(g, 'f2', false);
  assert.deepEqual(S.fatosCobertos(g), []);
});

test('modos não se misturam', () => {
  const solo = nova('solo');
  const grupo = nova('grupo');
  assert.equal(S.responder(solo, 'sim'), solo);
  assert.equal(S.marcarFato(solo, 'f1', true), solo);
  assert.equal(S.perguntar(grupo, 0), grupo);
});

test('serializar e restaurar: ida e volta sem perda', () => {
  let s = nova();
  s = S.perguntar(S.pedirDica(s), 0);
  const json = JSON.parse(JSON.stringify(S.serializar(s)));
  assert.equal(json.historia, undefined);
  const r = S.restaurar(json, (id) => (id === 'DS-M-9999' ? historiaFalsa() : null));
  assert.deepEqual(S.fatosCobertos(r), ['f1']);
  assert.equal(r.dicas, 1);
  assert.deepEqual(r.ordem, s.ordem);
});

test('restaurar: dados corrompidos viram null, nunca exceção', () => {
  const ok = JSON.parse(JSON.stringify(S.serializar(nova())));
  const acha = () => historiaFalsa();
  assert.equal(S.restaurar(null, acha), null);
  assert.equal(S.restaurar({}, acha), null);
  assert.equal(S.restaurar({ ...ok, v: 2 }, acha), null);
  assert.equal(S.restaurar({ ...ok, ordem: [0, 0, 1] }, acha), null);
  assert.equal(S.restaurar({ ...ok, ordem: 'x' }, acha), null);
  assert.equal(S.restaurar(ok, () => null), null);
  const sujo = S.restaurar({ ...ok, dicas: 99, log: [{ tipo: 'pergunta', i: 500, resposta: 'sim' }, { tipo: 'mestre', resposta: 'sim' }, null], marcados: ['f1', 'zzz'] }, acha);
  assert.equal(sujo.dicas, 3);
  assert.equal(sujo.log.length, 1);
  assert.deepEqual(sujo.marcados, ['f1', 'zzz'].filter((x) => x === 'f1'));
});
