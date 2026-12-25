// Oráculo offline: responde perguntas livres do jogador (sim, não, parcial, irrelevante) sem IA e sem internet.
//
// Como funciona: cada história traz um banco de perguntas com resposta conhecida (perguntas_canonicas).
// A pergunta digitada é comparada com esse banco por palavras-chave (com radical, sinônimos e peso por raridade).
// Só há resposta quando UMA pergunta do banco cobre bem o que foi perguntado. Em dúvida, o oráculo devolve
// "não entendi" em vez de chutar: um sim ou não errado estraga a partida mais do que uma pergunta sem resposta.
//
// A mesma interface (`responder(texto)` e `conferirTeoria(texto)`) pode ser trocada por uma IA no futuro.

const STOP = new Set(('a o as os um uma uns umas de do da dos das dum duma em no na nos nas num numa por pelo pela pelos pelas ' +
  'para pra com e ou que se foi era eram houve ha tinha tinham tem tiveram teve ser sao sera seria estava estavam esta estao ' +
  'esteve como mais muito muita ja so tambem ele ela eles elas seu sua seus suas isso esse essa esses essas este esta estes estas ' +
  'aquele aquela aquilo lhe lhes me te nos eu voce voces algum alguma alguns algumas algo alguem tudo todo toda todos todas ' +
  'ao aos as foram sido ter fez fazer fazem ate sobre entre depois antes quando onde qual quais quem ' +
  'ficou ficaram fica ficar vez vezes ainda apenas mesmo mesma outro outra outros outras ver vi viu sem').split(/\s+/));

// "sem" NÃO entra aqui: "sem oxigênio" descreve algo, não nega a pergunta.
const NEGACAO = new Set(['nao', 'nunca', 'nem', 'jamais', 'nenhum', 'nenhuma', 'ninguem']);

// Grupos de sinônimos: tudo vira a primeira palavra do grupo.
const SINONIMOS = [
  ['morr', 'morrer', 'morreu', 'morreram', 'morte', 'morto', 'mortos', 'faleceu', 'faleceram', 'obito', 'fatal', 'letal', 'mortal', 'matou', 'mataram', 'matar'],
  ['pesso', 'pessoa', 'pessoas', 'gente', 'individuo', 'humano', 'humanos'],
  ['carro', 'veiculo', 'automovel', 'viatura'],
  ['aviao', 'aeronave', 'jato', 'avioes'],
  ['navio', 'barco', 'embarcacao', 'nau'],
  ['remed', 'remedio', 'remedios', 'medicamento', 'medicamentos', 'farmaco', 'comprimido', 'comprimidos'],
  ['venen', 'veneno', 'toxina', 'toxico', 'venenoso', 'toxicos', 'intoxicacao', 'envenenou', 'envenenado', 'envenenamento'],
  ['fogo', 'incendio', 'chama', 'chamas', 'queimou', 'pegou fogo'],
  ['comid', 'comida', 'alimento', 'refeicao', 'prato'],
  ['casa', 'lar', 'residencia', 'moradia', 'domicilio'],
  ['crime', 'criminoso', 'assassinato', 'homicidio', 'assassino'],
  ['doenc', 'doenca', 'enfermidade', 'molestia', 'doente'],
  ['bebe', 'bebes', 'nenem', 'recemnascido'],
  ['crianc', 'crianca', 'criancas', 'menino', 'menina', 'filho', 'filha', 'filhos'],
  ['propos', 'proposito', 'intencional', 'intencionalmente', 'deliberado', 'deliberadamente', 'proposital', 'propositalmente'],
  ['acident', 'acidente', 'acidental', 'acidentalmente', 'sem querer']
];
const MAPA_SIN = new Map();
for (const g of SINONIMOS) for (const w of g) MAPA_SIN.set(w.replace(/\s+/g, ''), g[0]);

// Causas dramáticas que jogadores testam muito. Se a história inteira NÃO as menciona, a resposta é "não".
// Lista curta de propósito: uma palavra comum que não aparece NÃO prova que é falsa (pode ter outro nome).
const HIPOTESES_FALSAS = ('tubarao bomba explosivo sequestro sequestrado assalto assaltante roubo raio alienigena extraterrestre fantasma vampiro ' +
  'zumbi lobisomem magia feitico maldicao bruxa demonio tiro tiroteio bala facada faca esfaqueado estrangulado enforcado afogado ' +
  'suicidio overdose terremoto tsunami tornado furacao vulcao meteoro atentado terrorista sabotagem espiao hacker ' +
  'drogas cocaina editada photoshop montagem hipnose sonambulismo gemeo gemeos clone ' +
  'robo robot cachorro gato cobra aranha escorpiao urso lobo').split(/\s+/);
const HIPOTESES = new Set(HIPOTESES_FALSAS.map((w) => radical(w)));

const ABERTA = /^(o que|oque|que |qual|quais|quem|como|por ?que|porque|quando|onde|quanto|quantos|quantas|me (diga|fale|conte)|explique|conte)\b/;

export function normalizar(t) {
  return String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function radical(w) {
  if (/^\d+$/.test(w)) return w;
  const s = MAPA_SIN.get(w) ?? w;
  if (s !== w) return s;
  let r = w.replace(/oes$|aes$/, 'ao');
  if (r.length > 5) return r.slice(0, 5);
  if (r.length === 5 && r.endsWith('es')) return r.slice(0, 3);
  if (r.length > 3 && r.endsWith('s')) return r.slice(0, -1);
  return r;
}

/** Palavras de conteúdo (radicais) e se há negação. */
export function extrair(texto) {
  const n = normalizar(texto);
  const brutas = n ? n.split(' ') : [];
  let negacoes = 0;
  const tokens = [];
  for (const w of brutas) {
    if (NEGACAO.has(w)) { negacoes++; continue; }
    if (STOP.has(w) || w.length < 2) continue;
    tokens.push(radical(w));
  }
  return { tokens: [...new Set(tokens)], negado: negacoes % 2 === 1, temNegacao: negacoes > 0, normal: n };
}

const peso = (idf, t) => idf.get(t) ?? idf.get('__novo__');

function preparar(historia) {
  const docs = historia.perguntas_canonicas.map((q) => extrair(q.pergunta));
  const N = docs.length;
  const df = new Map();
  for (const d of docs) for (const t of d.tokens) df.set(t, (df.get(t) ?? 0) + 1);
  const idf = new Map();
  for (const [t, c] of df) idf.set(t, Math.log(1 + N / c));
  idf.set('__novo__', Math.log(1 + N));

  // Vocabulário da história inteira: se uma hipótese não está aqui, ela não faz parte do que aconteceu.
  const vocab = new Set();
  const juntar = (s) => { for (const x of extrair(s).tokens) vocab.add(x); };
  juntar(historia.titulo); juntar(historia.enigma); juntar(historia.solucao); juntar(historia.solucao_resumo);
  for (const f of historia.fatos_chave) juntar(f.texto);
  for (const q of historia.perguntas_canonicas) juntar(q.pergunta);
  for (const d of historia.dicas || []) juntar(d);
  for (const f of historia.pistas_falsas || []) juntar(f);

  const frases = String(historia.solucao).split(/(?<=[.!?])\s+/).map((f) => extrair(f).tokens);
  const fatos = new Map(historia.fatos_chave.map((f) => [f.id, extrair(f.texto).tokens]));

  // Palavras "suaves": vêm da frase da solução e do fato ligados àquela pergunta, e ampliam o vocabulário aceito.
  const base = docs.map((d, i) => {
    const duros = new Set(d.tokens);
    const suaves = new Set();
    let melhor = null; let melhorPeso = 0;
    for (const fr of frases) {
      const p = fr.reduce((a, t) => a + (duros.has(t) ? peso(idf, t) : 0), 0);
      if (p > melhorPeso) { melhorPeso = p; melhor = fr; }
    }
    const minimo = 0.5 * d.tokens.reduce((a, t) => a + peso(idf, t), 0);
    if (melhor && melhorPeso >= minimo) for (const t of melhor) if (!duros.has(t)) suaves.add(t);
    const rev = historia.perguntas_canonicas[i].revela;
    if (rev && fatos.has(rev)) for (const t of fatos.get(rev)) if (!duros.has(t)) suaves.add(t);
    return { duros, suaves, negado: d.negado, temNegacao: d.temNegacao };
  });
  return { idf, base, vocab };
}

const cache = new WeakMap();
const preparado = (h) => { if (!cache.has(h)) cache.set(h, preparar(h)); return cache.get(h); };

const MAX_PERGUNTA = 160;
const MAX_TEORIA = 600;

/**
 * Responde a uma pergunta livre.
 * Devolve { tipo: 'resposta', resposta, i, revela? } ou { tipo: 'nao_entendi', motivo }.
 * motivos: 'vazia', 'aberta' (não é sim ou não), 'curta' (poucas palavras), 'sem_match', 'ambigua'.
 */
export function responder(historia, texto) {
  const t = String(texto ?? '').slice(0, MAX_PERGUNTA);
  const p = extrair(t);
  if (!p.normal) return { tipo: 'nao_entendi', motivo: 'vazia' };
  if (ABERTA.test(p.normal)) return { tipo: 'nao_entendi', motivo: 'aberta' };
  if (p.tokens.length < 1) return { tipo: 'nao_entendi', motivo: 'curta' };

  const { idf, base, vocab } = preparado(historia);
  // Hipótese dramática que a história nunca cita: não aconteceu.
  const ausentes = p.tokens.filter((x) => HIPOTESES.has(x) && !vocab.has(x));
  if (ausentes.length) {
    const resto = p.tokens.filter((x) => !HIPOTESES.has(x));
    // só vale quando a pergunta é essa hipótese pura ("Foi um tubarão?"), com no máximo mais uma palavra.
    if (resto.length <= 1) {
      return { tipo: 'resposta', resposta: p.negado ? 'sim' : 'nao', i: null, hipotese: true };
    }
  }
  // Uma palavra só: só vale se for rara na história (uma palavra comum, como 'pessoa', não identifica nada).
  if (p.tokens.length === 1 && peso(idf, p.tokens[0]) < Math.log(1 + base.length / 3)) return { tipo: 'nao_entendi', motivo: 'curta' };
  const total = p.tokens.reduce((a, x) => a + peso(idf, x), 0);
  const candidatos = [];
  for (let i = 0; i < base.length; i++) {
    const b = base[i];
    let duro = 0; let suave = 0; let nDuro = 0; let nTotal = 0;
    for (const x of p.tokens) {
      if (b.duros.has(x)) { duro += peso(idf, x); nDuro++; nTotal++; }
      else if (b.suaves.has(x)) { suave += peso(idf, x); nTotal++; }
    }
    const cobDuro = duro / total;
    const cobTotal = (duro + suave) / total;
    if (nDuro < 1 || nTotal < Math.min(2, p.tokens.length) || cobDuro < 0.5 || cobTotal < 0.8) continue;
    let somaB = 0; for (const x of b.duros) somaB += peso(idf, x);
    const cobB = duro / somaB;
    candidatos.push({ i, score: 0.7 * cobTotal + 0.3 * cobB });
  }
  if (!candidatos.length) return { tipo: 'nao_entendi', motivo: 'sem_match' };
  candidatos.sort((a, b) => b.score - a.score);

  const resp = (c) => {
    const q = historia.perguntas_canonicas[c.i];
    const b = base[c.i];
    let r = q.resposta;
    if (r === 'sim' || r === 'nao') {
      if (p.negado !== b.negado) {
        // Negação explícita do jogador sobre uma pergunta sem negação: inverte. O contrário é ambíguo.
        if (b.temNegacao) return null;
        r = r === 'sim' ? 'nao' : 'sim';
      }
    }
    return { resposta: r, i: c.i, ...(q.revela && r === q.resposta ? { revela: q.revela } : {}) };
  };

  const topo = candidatos[0];
  const outro = candidatos[1];
  const rTopo = resp(topo);
  if (!rTopo) return { tipo: 'nao_entendi', motivo: 'ambigua' };
  if (outro && topo.score - outro.score < 0.08) {
    const rOutro = resp(outro);
    if (!rOutro || rOutro.resposta !== rTopo.resposta) return { tipo: 'nao_entendi', motivo: 'ambigua' };
  }
  return { tipo: 'resposta', ...rTopo };
}

/**
 * Compara a teoria do jogador com os fatos-chave da história.
 * Um fato conta como coberto quando a teoria usa a maior parte das suas palavras-chave (tolera paráfrase).
 * Devolve { cobertos: [ids], total }.
 */
export function conferirTeoria(historia, texto) {
  const t = extrair(String(texto ?? '').slice(0, MAX_TEORIA));
  const conj = new Set(t.tokens);
  const cobertos = [];
  for (const f of historia.fatos_chave) {
    const ft = extrair(f.texto).tokens;
    if (ft.length < 2) continue;
    const ach = ft.filter((x) => conj.has(x)).length;
    if (ach >= 2 && ach / ft.length >= 0.6) cobertos.push(f.id);
  }
  return { cobertos, total: historia.fatos_chave.length };
}

export const MENSAGENS = Object.freeze({
  vazia: 'Escreva uma pergunta de sim ou não.',
  aberta: 'Só respondo sim ou não. Transforme em pergunta fechada, por exemplo: "Foi um acidente?"',
  curta: 'Pergunta curta demais. Diga mais: quem, o quê ou onde.',
  sem_match: 'Não sei responder essa. Tente de outro jeito, ou use uma dica. Perguntas sobre pessoas, objetos e lugares da cena funcionam melhor.',
  ambigua: 'Essa pergunta pode ser entendida de dois jeitos. Reformule, deixando uma ideia só.'
});
