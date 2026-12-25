// Valida o banco de histórias contra regras do schema e da rubrica. Sem dependências.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rubric = JSON.parse(readFileSync(join(root, 'content/rubric.json'), 'utf8')).niveis;
const taxo = JSON.parse(readFileSync(join(root, 'content/taxonomy.json'), 'utf8'));
const mecanismos = new Set(taxo.mecanismos.map(m => m.id));
const avisos = new Set(taxo.avisos_de_conteudo);
const prefix = { facil: 'F', medio: 'M', dificil: 'D' };
const respostas = new Set(['sim', 'nao', 'irrelevante', 'parcial']);
const ids = new Set();
let erros = 0, total = 0;
const err = (id, msg) => { erros++; console.error(`  ✗ ${id}: ${msg}`); };
const inRange = (v, [a, b]) => v >= a && v <= b;

for (const nivel of Object.keys(rubric)) {
  const dir = join(root, 'content/stories', nivel);
  for (const f of readdirSync(dir).filter(n => n.endsWith('.json'))) {
    total++;
    const s = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    const id = s.id ?? f;
    const need = ['id','idioma','nivel','titulo','enigma','solucao','solucao_resumo','dificuldade','fatos_chave','dicas','perguntas_canonicas','tags','aviso_conteudo','origem','status','verificacao'];
    for (const k of need) if (s[k] === undefined) err(id, `campo ausente: ${k}`);
    if (erros && need.some(k => s[k] === undefined)) continue;

    if (ids.has(s.id)) err(id, 'id duplicado'); ids.add(s.id);
    if (s.nivel !== nivel) err(id, `nível "${s.nivel}" não bate com a pasta "${nivel}"`);
    if (!new RegExp(`^DS-${prefix[nivel]}-\\d{4}$`).test(s.id)) err(id, 'id fora do padrão DS-F|M|D-0000');
    if (f !== `${s.id}.json`) err(id, 'nome do arquivo deve ser <id>.json');
    if (s.idioma !== 'pt-BR') err(id, 'idioma deve ser pt-BR');
    if (!['rascunho','em_revisao','publicado'].includes(s.status)) err(id, 'status inválido (reprovadas vão para content/descartadas)');

    // Base referencial: nenhuma solução pode depender de mito.
    const v = s.verificacao;
    if (!['fato_real','ficcao_plausivel'].includes(v.base)) err(id, 'verificacao.base inválida');
    if (v.base === 'fato_real' && v.afirmacoes.length === 0) err(id, 'base fato_real exige ao menos 1 afirmação verificada');
    for (const a of v.afirmacoes) {
      if (a.resultado === 'mito') err(id, `afirmação desmentida: "${a.texto}"`);
      if (s.status !== 'rascunho' && a.resultado !== 'confirmado') err(id, `afirmação não confirmada em história ${s.status}: "${a.texto}"`);
      if (a.resultado === 'confirmado' && (a.fontes?.length ?? 0) < 2) err(id, `afirmação confirmada precisa de 2+ fontes independentes: "${a.texto}"`);
      if (a.resultado === 'confirmado' && !/^\d{4}-\d{2}-\d{2}$/.test(a.verificado_em ?? '')) err(id, `afirmação confirmada sem "verificado_em" (data em que as fontes foram abertas e lidas): "${a.texto}"`);
      for (const f of a.fontes ?? []) if (!/^https:\/\//.test(f.url ?? '') || !(f.titulo ?? '').trim()) err(id, `fonte sem título ou sem URL https: ${JSON.stringify(f)}`);
      if (new Set((a.fontes ?? []).map(f => f.url)).size !== (a.fontes ?? []).length) err(id, `fontes repetidas na mesma afirmação: "${a.texto}"`);
    }

    const r = rubric[nivel], d = s.dificuldade;
    if (!inRange(d.nota, r.nota)) err(id, `nota ${d.nota} fora da faixa ${r.nota} de ${nivel}`);
    if (!inRange(d.saltos, r.saltos)) err(id, `saltos ${d.saltos} fora da faixa ${r.saltos}`);
    if (!inRange(d.pistas_falsas, r.pistas_falsas)) err(id, `pistas_falsas ${d.pistas_falsas} fora da faixa ${r.pistas_falsas}`);
    if (!inRange(d.conhecimento_externo, r.conhecimento_externo)) err(id, `conhecimento_externo ${d.conhecimento_externo} fora da faixa ${r.conhecimento_externo}`);
    if (!inRange(d.tempo_estimado_min, r.tempo_min)) err(id, `tempo ${d.tempo_estimado_min} fora da faixa ${r.tempo_min}`);

    if (s.dicas.length !== 3) err(id, 'precisa de exatamente 3 dicas');
    if (s.fatos_chave.length < 3 || s.fatos_chave.length > 8) err(id, 'fatos_chave deve ter 3 a 8 itens');
    const fatos = new Set(s.fatos_chave.map(x => x.id));
    if (fatos.size !== s.fatos_chave.length) err(id, 'ids de fatos_chave duplicados');
    const cobertos = new Set();
    if (s.perguntas_canonicas.length < 12) err(id, 'mínimo de 12 perguntas_canonicas');
    const iscas = s.perguntas_canonicas.filter(q => !q.revela).length;
    if (iscas < 4) err(id, `precisa de ao menos 4 iscas (perguntas sem "revela"); tem ${iscas}`);
    if (new Set(s.perguntas_canonicas.map(q => q.resposta)).size < 3) err(id, 'perguntas_canonicas precisa usar ao menos 3 tipos de resposta');
    // O jogo trata "O que...", "Quem...", "Qual..." etc. como pergunta aberta e recusa. Toda pergunta do banco precisa ser de sim ou não.
    for (const q of s.perguntas_canonicas) {
      if (/^\s*(o que|oque|que |qual|quais|quem|como|por ?que|porque|quando|onde|quanto|quantos|quantas)\b/i.test(q.pergunta)) err(id, `pergunta do banco começa como pergunta aberta (reescreva para sim ou não): "${q.pergunta}"`);
      if (!/\?\s*$/.test(q.pergunta)) err(id, `pergunta sem interrogação: "${q.pergunta}"`);
    }
    const textos = s.perguntas_canonicas.map(q => q.pergunta.trim().toLowerCase());
    if (new Set(textos).size !== textos.length) err(id, 'perguntas_canonicas repetidas');
    for (const q of s.perguntas_canonicas) {
      if (!respostas.has(q.resposta)) err(id, `resposta inválida: "${q.resposta}"`);
      if (q.revela) { if (!fatos.has(q.revela)) err(id, `revela fato inexistente: ${q.revela}`); cobertos.add(q.revela); }
    }
    for (const fid of fatos) if (!cobertos.has(fid)) err(id, `fato ${fid} não é revelado por nenhuma pergunta canônica`);
    if (s.mecanismo && !mecanismos.has(s.mecanismo)) err(id, `mecanismo desconhecido: ${s.mecanismo}`);
    for (const a of s.aviso_conteudo) if (!avisos.has(a)) err(id, `aviso de conteúdo desconhecido: ${a}`);
    if (s.enigma.toLowerCase().includes(s.solucao_resumo.toLowerCase().slice(0, 25))) err(id, 'enigma parece vazar a solução');
  }
}
console.log(erros ? `\n${erros} erro(s) em ${total} história(s).` : `OK: ${total} história(s) válidas.`);
process.exit(erros ? 1 : 0);
