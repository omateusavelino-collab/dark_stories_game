import test from 'node:test';
import assert from 'node:assert/strict';
import { pontuar, PONTUACAO } from '../app/src/domain/scoring.js';

const base = { modo: 'solo', desfecho: 'venceu', perguntas: 0, dicas: 0, nivel: 'facil' };

test('vitória perfeita rende a base', () => assert.equal(pontuar(base), PONTUACAO.base));
test('cada pergunta e cada dica descontam', () => {
  assert.equal(pontuar({ ...base, perguntas: 10 }), 1000 - 250);
  assert.equal(pontuar({ ...base, dicas: 2 }), 1000 - 200);
});
test('multiplicador por nível', () => {
  assert.equal(pontuar({ ...base, nivel: 'medio', perguntas: 4 }), Math.round(900 * 1.5));
  assert.equal(pontuar({ ...base, nivel: 'dificil', perguntas: 4 }), 1800);
});
test('piso de vitória: nunca abaixo do mínimo', () => {
  assert.equal(pontuar({ ...base, perguntas: 100, dicas: 3 }), PONTUACAO.minimoVitoria);
});
test('sem pontos para desistência, grupo ou desfecho do Mestre', () => {
  assert.equal(pontuar({ ...base, desfecho: 'desistiu' }), 0);
  assert.equal(pontuar({ ...base, desfecho: 'mestre' }), 0);
  assert.equal(pontuar({ ...base, modo: 'grupo' }), 0);
});
test('nível desconhecido usa multiplicador 1', () => assert.equal(pontuar({ ...base, nivel: '???' }), 1000));
