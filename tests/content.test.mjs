import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from '../app/src/domain/session.js';
import { pontuar } from '../app/src/domain/scoring.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const historias = [];
for (const nivel of ['facil', 'medio', 'dificil']) {
  const dir = join(raiz, 'content/stories', nivel);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.json'))) historias.push(JSON.parse(readFileSync(join(dir, f), 'utf8')));
}

test('o banco não está vazio e cada nível tem ao menos 2 histórias', () => {
  for (const n of ['facil', 'medio', 'dificil']) assert.ok(historias.filter((h) => h.nivel === n).length >= 2, `nível ${n} com menos de 2`);
});

for (const h of historias) {
  test(`${h.id} (${h.titulo}): pode ser vencida só com as perguntas do banco`, () => {
    let s = S.criarSessao({ modo: 'solo', nivel: h.nivel, historia: h, agora: 0, aleatorio: () => 0.5 });
    // 1) uma história não pode ser vencida antes de descobrir todos os fatos
    assert.equal(S.completa(s), false);
    // 2) perguntar só as que revelam fatos já basta, e não precisa de todas (as iscas são opcionais)
    const reveladoras = h.perguntas_canonicas.map((q, i) => (q.revela ? i : -1)).filter((i) => i >= 0);
    for (const i of reveladoras) s = S.perguntar(s, i);
    assert.equal(S.completa(s), true, 'faltou algum fato');
    const fim = S.encerrar(s, 'venceu', 1000);
    assert.equal(fim.desfecho, 'venceu');
    // 3) a pontuação é positiva e respeita o piso
    const c = S.contagem(fim);
    const pts = pontuar({ modo: 'solo', desfecho: 'venceu', perguntas: c.perguntas, dicas: 0, nivel: h.nivel });
    assert.ok(pts >= 100);
  });

  test(`${h.id}: as iscas ocupam boa parte do banco e não revelam nada`, () => {
    const iscas = h.perguntas_canonicas.filter((q) => !q.revela);
    assert.ok(iscas.length >= 4);
    assert.ok(iscas.length / h.perguntas_canonicas.length >= 0.4, 'iscas demais poucas, o solo viraria clicar em tudo que importa');
  });

  test(`${h.id}: pergunta que revela fato não pode ter resposta 'irrelevante' ou 'parcial'`, () => {
    for (const q of h.perguntas_canonicas.filter((x) => x.revela)) assert.ok(['sim', 'nao'].includes(q.resposta), q.pergunta);
  });

  test(`${h.id}: o enigma não repete trechos longos da solução (sem vazamento)`, () => {
    const palavras = h.solucao.toLowerCase().split(/\s+/);
    for (let i = 0; i + 8 <= palavras.length; i++) {
      const trecho = palavras.slice(i, i + 8).join(' ');
      assert.ok(!h.enigma.toLowerCase().includes(trecho), `enigma contém trecho da solução: "${trecho}"`);
    }
  });
}
