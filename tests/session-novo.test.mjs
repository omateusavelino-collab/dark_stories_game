import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../app/src/domain/session.js';
import { pontuar } from '../app/src/domain/scoring.js';
import { historiaFalsa, aleatorioFixo } from './fixtures.mjs';

const nova = (modo = 'solo') => S.criarSessao({ modo, nivel: 'medio', historia: historiaFalsa(), agora: 1000, aleatorio: aleatorioFixo([0.3, 0.7, 0.1]) });
const r = (resposta, i = null) => ({ tipo: 'resposta', resposta, i });

test('perguntaLivre: registra, revela o fato da pergunta do banco e não duplica a equivalente', () => {
  let s = nova();
  s = S.perguntarLivre(s, 'O P1 aconteceu?', r('sim', 0));
  assert.equal(S.contagem(s).perguntas, 1);
  assert.deepEqual(S.fatosCobertos(s), ['f1']);
  assert.equal(S.respostaAnterior(s, 0).resposta, 'sim');
  const igual = S.perguntarLivre(s, 'Outra forma de perguntar P1?', r('sim', 0));
  assert.equal(igual, s, 'pergunta equivalente não conta duas vezes');
});

test('perguntaLivre: hipótese sem índice conta, e a mesma frase repetida é detectada', () => {
  let s = nova();
  s = S.perguntarLivre(s, 'Foi um tubarão?', { tipo: 'resposta', resposta: 'nao', i: null });
  assert.equal(S.contagem(s).perguntas, 1);
  assert.ok(S.respostaAnterior(s, null, 'Foi um tubarão?'), 'mesma frase');
  assert.ok(S.respostaAnterior(s, null, '  FOI UM TUBARÃO?  '), 'ignora caixa e espaços nas pontas');
  assert.equal(S.respostaAnterior(s, null, 'Foi uma bomba?'), null, 'frase diferente não é repetida');
});

test('perguntaLivre: não entendi, modo errado e sessão encerrada não registram', () => {
  const s = nova();
  assert.equal(S.perguntarLivre(s, 'x', { tipo: 'nao_entendi', motivo: 'sem_match' }), s);
  assert.equal(S.perguntarLivre(s, '', r('sim', 0)), s);
  assert.equal(S.perguntarLivre(nova('grupo'), 'P1?', r('sim', 0)).log.length, 0);
  assert.equal(S.perguntarLivre(s, 'P1?', { tipo: 'resposta', resposta: 'talvez', i: 0 }), s);
  const fim = S.encerrar(s, 'desistiu', 2000);
  assert.equal(S.perguntarLivre(fim, 'P1?', r('sim', 0)), fim);
});

test('teoria: registrarTeoria soma fatos, ignora inválidos e não remove', () => {
  let s = nova();
  s = S.registrarTeoria(s, ['f1', 'zzz']);
  assert.deepEqual(S.fatosCobertos(s), ['f1']);
  s = S.registrarTeoria(s, ['f2']);
  assert.deepEqual(S.fatosCobertos(s).sort(), ['f1', 'f2']);
  assert.equal(S.registrarTeoria(s, ['f1']), s);
  assert.equal(S.registrarTeoria(nova('grupo'), ['f1']).marcados.length, 0);
});

test('teoria + perguntas podem completar os fatos e permitir "venceu"', () => {
  let s = nova();
  s = S.perguntarLivre(s, 'P1?', r('sim', 0));
  s = S.registrarTeoria(s, ['f2', 'f3']);
  assert.equal(S.completa(s), true);
  assert.equal(S.encerrar(s, 'venceu', 5000).desfecho, 'venceu');
});

test('revelou: só no solo; julgar só uma vez e só depois de revelar', () => {
  let s = nova();
  assert.equal(S.julgar(s, 'acertei'), s, 'sem revelar não julga');
  s = S.encerrar(s, 'revelou', 3000);
  assert.equal(s.desfecho, 'revelou');
  const j = S.julgar(s, 'quase');
  assert.equal(j.julgamento, 'quase');
  assert.equal(S.julgar(j, 'acertei'), j, 'não muda de ideia');
  assert.equal(S.julgar(s, 'talvez'), s);
  assert.equal(S.encerrar(nova('grupo'), 'revelou', 1).desfecho, null);
});

test('palpite do grupo: errada e quase registram sem encerrar; correta encerra e guarda quem acertou', () => {
  let g = nova('grupo');
  g = S.palpite(g, 'errada', 'Ana');
  g = S.palpite(g, 'quase', '  Bruno  ');
  assert.equal(g.desfecho, null);
  assert.equal(S.contagem(g).palpites, 2);
  assert.equal(S.contagem(g).perguntas, 0, 'palpite não é pergunta');
  assert.equal(S.ultimoPalpite(g).quem, 'Bruno');
  g = S.palpite(g, 'correta', 'Carla', 9000);
  assert.equal(g.desfecho, 'acertaram');
  assert.equal(g.vencedor, 'Carla');
  assert.equal(S.tempoMs(g), 8000);
  assert.equal(S.palpite(g, 'errada', 'X'), g, 'depois de encerrar, nada muda');
});

test('palpite: nome opcional, limitado e limpo; só no grupo; veredito inválido é ignorado', () => {
  const g = S.palpite(nova('grupo'), 'correta', '');
  assert.equal(g.vencedor, null);
  const longo = S.palpite(nova('grupo'), 'quase', 'x'.repeat(500));
  assert.equal(longo.log[0].quem.length, S.MAX_NOME);
  assert.equal(S.palpite(nova('solo'), 'correta', 'A').log.length, 0);
  const s = nova('grupo');
  assert.equal(S.palpite(s, 'talvez', 'A'), s);
});

test('ultimaResposta ignora palpites; desfazer remove também o último palpite', () => {
  let g = nova('grupo');
  g = S.responder(g, 'sim');
  g = S.palpite(g, 'quase', 'Ana');
  assert.equal(S.ultimaResposta(g), 'sim');
  g = S.desfazer(g);
  assert.equal(S.contagem(g).palpites, 0);
});

test('desfechos respeitam o modo', () => {
  assert.equal(S.encerrar(nova('grupo'), 'desistiu', 1).desfecho, null);
  assert.equal(S.encerrar(nova('solo'), 'mestre', 1).desfecho, null);
  assert.equal(S.encerrar(nova('solo'), 'acertaram', 1).desfecho, null, 'acertaram só vem do palpite');
  assert.equal(S.encerrar(nova('grupo'), 'mestre', 1).desfecho, 'mestre');
});

test('serializar e restaurar mantêm perguntas livres, palpites, vencedor e julgamento; descartam lixo', () => {
  let s = nova();
  s = S.perguntarLivre(s, 'Foi P1?', r('sim', 0));
  s = S.perguntarLivre(s, 'Foi um tubarão?', { tipo: 'resposta', resposta: 'nao', i: null });
  s = S.encerrar(s, 'revelou', 4000);
  s = S.julgar(s, 'quase');
  const json = JSON.parse(JSON.stringify(S.serializar(s)));
  const rest = S.restaurar(json, () => historiaFalsa());
  assert.equal(rest.log.length, 2);
  assert.equal(rest.julgamento, 'quase');
  assert.deepEqual(S.fatosCobertos(rest), ['f1']);
  const g = S.palpite(S.palpite(nova('grupo'), 'quase', 'Ana'), 'correta', 'Bia', 7000);
  const rg = S.restaurar(JSON.parse(JSON.stringify(S.serializar(g))), () => historiaFalsa());
  assert.equal(rg.vencedor, 'Bia');
  assert.equal(S.contagem(rg).palpites, 2);
  const sujo = S.restaurar({ ...json, log: [{ tipo: 'livre', texto: 'x', resposta: 'sim', i: 999 }, { tipo: 'palpite', resultado: 'zzz' }, null, { tipo: 'livre', texto: 'ok', resposta: 'nao', i: null }], julgamento: 'lixo', vencedor: 5 }, () => historiaFalsa());
  assert.equal(sujo.log.length, 1);
  assert.equal(sujo.julgamento, null);
});

test('pontuação: venceu e acertei valem cheio, quase vale metade, errei/desistiu/grupo valem zero', () => {
  const base = { modo: 'solo', perguntas: 4, dicas: 0, nivel: 'facil' };
  const cheio = pontuar({ ...base, desfecho: 'venceu' });
  assert.equal(cheio, 900);
  assert.equal(pontuar({ ...base, desfecho: 'revelou', julgamento: 'acertei' }), cheio);
  assert.equal(pontuar({ ...base, desfecho: 'revelou', julgamento: 'quase' }), 450);
  assert.equal(pontuar({ ...base, desfecho: 'revelou', julgamento: 'errei' }), 0);
  assert.equal(pontuar({ ...base, desfecho: 'revelou', julgamento: null }), 0);
  assert.equal(pontuar({ ...base, desfecho: 'desistiu' }), 0);
  assert.equal(pontuar({ ...base, modo: 'grupo', desfecho: 'acertaram' }), 0);
});
