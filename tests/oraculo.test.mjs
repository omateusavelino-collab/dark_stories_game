import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { responder, conferirTeoria, extrair, normalizar } from '../app/src/domain/oraculo.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const historias = [];
for (const n of ['facil', 'medio', 'dificil']) for (const f of readdirSync(join(raiz, 'content/stories', n))) historias.push(JSON.parse(readFileSync(join(raiz, 'content/stories', n, f), 'utf8')));
const H = (id) => historias.find((h) => h.id === id);

test('normalizar: acentos, caixa e pontuação', () => {
  assert.equal(normalizar('  Foi um ACIDENTE, não é?! '), 'foi um acidente nao e');
});

test('extrair: negação e radicais (plural, sinônimos)', () => {
  assert.equal(extrair('A família não estava dormindo?').negado, true);
  assert.equal(extrair('A família estava dormindo?').negado, false);
  assert.deepEqual(extrair('garagem garagens').tokens, ['garag']);
  assert.equal(extrair('morreu morreram faleceu').tokens.length, 1);
  assert.equal(extrair('Sem oxigênio?').negado, false, '"sem" não nega a pergunta');
});

test('oráculo: pergunta vazia, aberta e curta não recebem resposta', () => {
  const h = H('DS-F-0001');
  assert.equal(responder(h, '').motivo, 'vazia');
  assert.equal(responder(h, '   ?? ').motivo, 'vazia');
  assert.equal(responder(h, 'O que aconteceu com a família?').motivo, 'aberta');
  assert.equal(responder(h, 'Por que eles morreram?').motivo, 'aberta');
  assert.equal(responder(h, 'Quem matou eles?').motivo, 'aberta');
  assert.equal(responder(h, 'ok?').tipo, 'nao_entendi');
});

test('oráculo: perguntas escritas à mão recebem a resposta certa (ou nenhuma, nunca a errada)', () => {
  const casos = [
    ['DS-F-0001', 'Houve incêndio?', ['nao']], ['DS-F-0001', 'A família estava dormindo?', ['sim']],
    ['DS-F-0001', 'A família não estava dormindo?', ['nao']], ['DS-F-0001', 'Foi um raio que matou eles?', ['nao']],
    ['DS-F-0002', 'Eles beberam água do mar?', ['sim']], ['DS-F-0002', 'O bote estava furado?', ['nao']],
    ['DS-F-0003', 'Os cogumelos eram venenosos?', ['sim']], ['DS-F-0003', 'Ferver mais teria resolvido?', ['nao']],
    ['DS-M-0001', 'Tinha alguém escondido na casa?', ['sim']], ['DS-M-0001', 'A foto foi editada?', ['nao']],
    ['DS-D-0001', 'Os pilotos estavam sem oxigênio?', ['sim']], ['DS-D-0001', 'O avião ficou sem combustível?', ['sim']],
    ['DS-D-0001', 'Houve sequestro?', ['nao']], ['DS-D-0002', 'Ele morreu de frio?', ['sim']], ['DS-D-0002', 'Foi um assalto?', ['nao', null]],
    ['DS-M-0002', 'O animal era um urso?', ['sim']], ['DS-M-0002', 'A carne estava estragada?', ['nao', null]]
  ];
  let respondidas = 0;
  for (const [id, q, ok] of casos) {
    const r = responder(H(id), q);
    if (r.tipo === 'resposta') { respondidas++; assert.ok(ok.includes(r.resposta), `${id} "${q}" respondeu ${r.resposta}`); }
  }
  assert.ok(respondidas >= 13, `só ${respondidas} de ${casos.length} respondidas`);
});

test('oráculo: hipótese dramática que a história não cita vira "não"; se a história cita, não vale', () => {
  assert.equal(responder(H('DS-F-0002'), 'Foi um tubarão?').resposta, 'nao');
  assert.equal(responder(H('DS-F-0002'), 'Não foi um tubarão?').resposta, 'sim');
  // "raio" faz parte da história DS-F-0026: a regra automática não pode responder "não" por ausência
  const r = responder(H('DS-F-0026'), 'Foi um raio?');
  assert.ok(!(r.tipo === 'resposta' && r.hipotese), 'não pode usar a regra de ausência quando a palavra existe na história');
});

test('oráculo: não responde a perguntas de outra história (taxa de resposta cruzada baixa)', () => {
  let n = 0; let resp = 0;
  for (let a = 0; a < historias.length; a++) {
    const outras = historias.filter((_, j) => j !== a);
    for (let k = 0; k < 8; k++) {
      const o = outras[(a * 7 + k * 13) % outras.length];
      const q = o.perguntas_canonicas[(k * 5) % o.perguntas_canonicas.length];
      n++; if (responder(historias[a], q.pergunta).tipo === 'resposta') resp++;
    }
  }
  assert.ok(resp / n < 0.06, `respondeu ${resp} de ${n} perguntas de outras histórias`);
});

test('oráculo: reescrever uma pergunta do banco (1 palavra a menos) mantém a resposta e nunca a troca', () => {
  let tot = 0; let certa = 0; let errada = 0;
  for (const h of historias) for (const q of h.perguntas_canonicas) {
    const ws = q.pergunta.replace(/\?/g, '').split(' ');
    if (ws.length < 5) continue;
    tot++;
    const r = responder(h, `${ws.filter((_, i) => i !== 2).join(' ')}?`);
    if (r.tipo === 'resposta') { if (r.resposta === q.resposta) certa++; else errada++; }
  }
  assert.equal(errada, 0, `${errada} respostas trocadas`);
  assert.ok(certa / tot > 0.9, `só ${(100 * certa / tot).toFixed(0)}% reconhecidas`);
});

test('oráculo: o índice devolvido aponta para uma pergunta do banco e revela o fato dela', () => {
  const h = H('DS-F-0001');
  const q = h.perguntas_canonicas.find((x) => x.revela);
  const r = responder(h, q.pergunta);
  assert.equal(r.tipo, 'resposta');
  assert.equal(h.perguntas_canonicas[r.i].revela, r.revela);
});

test('teoria: um texto com os fatos cobre todos; um texto sem relação não cobre nenhum', () => {
  for (const h of historias.slice(0, 30)) {
    const tudo = conferirTeoria(h, h.fatos_chave.map((f) => f.texto).join(' '));
    assert.equal(tudo.cobertos.length, h.fatos_chave.length, h.id);
  }
  const nada = conferirTeoria(H('DS-F-0001'), 'Eu acho que foi um alienígena que pousou na lua com um sorvete de chocolate.');
  assert.equal(nada.cobertos.length, 0);
  assert.equal(conferirTeoria(H('DS-F-0001'), '').cobertos.length, 0);
});

test('teoria e pergunta: entrada gigante, símbolos e HTML não quebram nada', () => {
  const h = H('DS-F-0001');
  assert.doesNotThrow(() => responder(h, 'a'.repeat(5000)));
  assert.doesNotThrow(() => responder(h, '<script>alert(1)</script>?'));
  assert.doesNotThrow(() => conferirTeoria(h, '💀'.repeat(2000)));
  assert.doesNotThrow(() => responder(h, null));
  assert.doesNotThrow(() => responder(h, undefined));
});

test('oráculo: toda pergunta do banco, digitada ao pé da letra, é reconhecida (todos os fatos são descobríveis)', () => {
  const falhas = [];
  for (const h of historias) {
    for (const q of h.perguntas_canonicas) {
      const r = responder(h, q.pergunta);
      if (r.tipo !== 'resposta' || r.resposta !== q.resposta) falhas.push(`${h.id} "${q.pergunta}" -> ${r.tipo === 'resposta' ? r.resposta : r.motivo} (esperado ${q.resposta})`);
    }
  }
  assert.ok(falhas.length === 0, `${falhas.length} perguntas do banco não reconhecidas:\n${falhas.slice(0, 12).join('\n')}`);
});

test('oráculo: perguntando cada pergunta reveladora do banco, o jogador cobre todos os fatos de cada história', () => {
  for (const h of historias) {
    const cobertos = new Set();
    for (const q of h.perguntas_canonicas.filter((x) => x.revela)) {
      const r = responder(h, q.pergunta);
      if (r.tipo === 'resposta' && r.revela) cobertos.add(r.revela);
    }
    assert.equal(cobertos.size, h.fatos_chave.length, `${h.id}: só ${cobertos.size} de ${h.fatos_chave.length} fatos descobríveis`);
  }
});
