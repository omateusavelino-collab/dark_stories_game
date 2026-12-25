// Regras da partida. Funções puras: cada ação devolve uma nova sessão e nunca mexe na anterior.
// A sessão é JSON simples (exceto `historia`, que é anexada em tempo de execução), então pode ser salva e retomada.

export const RESPOSTAS = Object.freeze(['sim', 'nao', 'irrelevante', 'parcial']);
export const MAX_DICAS = 3;
export const MODOS = Object.freeze(['solo', 'grupo']);
// venceu: solo, todos os fatos cobertos | revelou: solo, o jogador diz que resolveu e se autoavalia | desistiu: solo
// acertaram: grupo, o Mestre confirma que alguém acertou | mestre: grupo, o Mestre revela a solução sem acerto
export const DESFECHOS = Object.freeze(['venceu', 'revelou', 'desistiu', 'acertaram', 'mestre']);
export const JULGAMENTOS = Object.freeze(['acertei', 'quase', 'errei']);
export const VEREDITOS = Object.freeze(['correta', 'quase', 'errada']);
export const MAX_NOME = 40;
export const MAX_TEXTO = 160;

export function embaralhar(lista, aleatorio = Math.random) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function criarSessao({ modo, nivel, historia, agora = Date.now(), aleatorio = Math.random }) {
  if (!MODOS.includes(modo)) throw new Error(`modo inválido: ${modo}`);
  if (!historia || !Array.isArray(historia.perguntas_canonicas) || !Array.isArray(historia.fatos_chave)) {
    throw new Error('história inválida');
  }
  return {
    v: 1,
    modo,
    nivel,
    historia,
    ordem: embaralhar(historia.perguntas_canonicas.map((_, i) => i), aleatorio),
    // solo: { tipo:'livre', texto, resposta, i|null } ou { tipo:'pergunta', i, resposta } | grupo: { tipo:'mestre', resposta } ou { tipo:'palpite', resultado, quem }
    log: [],
    marcados: [],   // fatos marcados à mão pelo Mestre (só no grupo)
    dicas: 0,
    t0: agora,
    t1: null,
    desfecho: null,
    julgamento: null,   // solo: como o jogador avaliou o próprio palpite (depois de ver a solução)
    vencedor: null,     // grupo: quem o Mestre marcou como autor do acerto
    resultado: null
  };
}

const encerrada = (s) => s.desfecho !== null;

const ehPalpite = (e) => e.tipo === 'palpite';

/** Fatos descobertos. Solo: pelas perguntas respondidas e pela teoria. Grupo: marcados pelo Mestre. */
export function fatosCobertos(s) {
  if (s.modo === 'grupo') return s.marcados.slice();
  const ids = [];
  for (const e of s.log) {
    if (e.tipo !== 'pergunta' && e.tipo !== 'livre') continue;
    const rev = Number.isInteger(e.i) ? s.historia.perguntas_canonicas[e.i]?.revela : null;
    if (rev && !ids.includes(rev)) ids.push(rev);
  }
  for (const id of s.marcados) if (!ids.includes(id)) ids.push(id);
  return ids;
}

export const totalFatos = (s) => s.historia.fatos_chave.length;
export const completa = (s) => fatosCobertos(s).length >= totalFatos(s);

export function contagem(s) {
  return {
    perguntas: s.log.filter((e) => !ehPalpite(e)).length,
    palpites: s.log.filter(ehPalpite).length,
    dicas: s.dicas, fatos: fatosCobertos(s).length, totalFatos: totalFatos(s)
  };
}

export function jaPerguntada(s, i) {
  return s.log.some((e) => (e.tipo === 'pergunta' || e.tipo === 'livre') && e.i === i);
}

/** Resposta já dada antes a uma pergunta equivalente (mesma pergunta do banco), ou null. */
export function respostaAnterior(s, i, texto = '') {
  if (Number.isInteger(i)) return s.log.find((e) => (e.tipo === 'pergunta' || e.tipo === 'livre') && e.i === i) ?? null;
  const n = String(texto).trim().toLowerCase();
  return n ? s.log.find((e) => e.tipo === 'livre' && e.i === null && String(e.texto).trim().toLowerCase() === n) ?? null : null;
}

/**
 * Solo, pergunta livre. `r` é o resultado do oráculo ({ tipo:'resposta', resposta, i }).
 * Sem resposta (não entendi) não conta como pergunta. Repetir uma equivalente não conta de novo.
 */
export function perguntarLivre(s, texto, r) {
  if (encerrada(s) || s.modo !== 'solo' || !r || r.tipo !== 'resposta' || !RESPOSTAS.includes(r.resposta)) return s;
  const i = Number.isInteger(r.i) ? r.i : null;
  if (i !== null && jaPerguntada(s, i)) return s;
  const t = String(texto ?? '').trim().slice(0, MAX_TEXTO);
  if (!t) return s;
  return { ...s, log: [...s.log, { tipo: 'livre', texto: t, resposta: r.resposta, i }] };
}

/** Solo: a teoria do jogador cobriu estes fatos (ids). Só soma, nunca remove. */
export function registrarTeoria(s, ids) {
  if (encerrada(s) || s.modo !== 'solo') return s;
  const validos = new Set(s.historia.fatos_chave.map((f) => f.id));
  const novos = (ids || []).filter((id) => validos.has(id) && !s.marcados.includes(id));
  return novos.length ? { ...s, marcados: [...s.marcados, ...novos] } : s;
}

/** Solo: o jogador escolhe uma pergunta do banco. Repetir a mesma não conta duas vezes. */
export function perguntar(s, i) {
  if (encerrada(s) || s.modo !== 'solo') return s;
  const q = s.historia.perguntas_canonicas[i];
  if (!q || jaPerguntada(s, i)) return s;
  return { ...s, log: [...s.log, { tipo: 'pergunta', i, resposta: q.resposta }] };
}

/** Próxima pergunta ainda não feita, a partir da posição de `i` na ordem sorteada. */
export function proximaPergunta(s, i) {
  const pos = s.ordem.indexOf(i);
  const depois = s.ordem.slice(pos + 1).concat(s.ordem.slice(0, pos + 1));
  const livre = depois.find((j) => !jaPerguntada(s, j));
  return livre === undefined ? null : livre;
}

/** Grupo: o Mestre registra uma resposta dada em voz alta. */
export function responder(s, resposta) {
  if (encerrada(s) || s.modo !== 'grupo' || !RESPOSTAS.includes(resposta)) return s;
  return { ...s, log: [...s.log, { tipo: 'mestre', resposta }] };
}

const limparNome = (n) => String(n ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_NOME);

/**
 * Grupo: o Mestre confere o palpite de alguém. correta | quase | errada.
 * `correta` encerra a partida e guarda quem acertou (opcional).
 */
export function palpite(s, resultado, quem = '', agora = Date.now()) {
  if (encerrada(s) || s.modo !== 'grupo' || !VEREDITOS.includes(resultado)) return s;
  const nome = limparNome(quem);
  const com = { ...s, log: [...s.log, { tipo: 'palpite', resultado, quem: nome }] };
  if (resultado !== 'correta') return com;
  return { ...com, desfecho: 'acertaram', t1: agora, vencedor: nome || null };
}

/** Solo: depois de ver a solução (desfecho 'revelou'), o jogador diz se acertou. Só uma vez. */
export function julgar(s, julgamento) {
  if (s.modo !== 'solo' || s.desfecho !== 'revelou' || s.julgamento || !JULGAMENTOS.includes(julgamento)) return s;
  return { ...s, julgamento };
}

export function desfazer(s) {
  if (encerrada(s) || s.modo !== 'grupo' || s.log.length === 0) return s;
  return { ...s, log: s.log.slice(0, -1) };
}

export function pedirDica(s) {
  if (encerrada(s) || s.dicas >= MAX_DICAS) return s;
  return { ...s, dicas: s.dicas + 1 };
}

export function marcarFato(s, id, ligado) {
  if (encerrada(s) || s.modo !== 'grupo') return s;
  if (!s.historia.fatos_chave.some((f) => f.id === id)) return s;
  const tem = s.marcados.includes(id);
  if (ligado && !tem) return { ...s, marcados: [...s.marcados, id] };
  if (!ligado && tem) return { ...s, marcados: s.marcados.filter((x) => x !== id) };
  return s;
}

/** Última resposta dada (sim, não...), ignorando palpites. */
export function ultimaResposta(s) {
  for (let k = s.log.length - 1; k >= 0; k--) if (!ehPalpite(s.log[k])) return s.log[k].resposta;
  return null;
}

/** Último palpite conferido pelo Mestre, se for o último evento da partida. */
export function ultimoPalpite(s) {
  const e = s.log[s.log.length - 1];
  return e && ehPalpite(e) ? e : null;
}

/**
 * Regras de cada desfecho:
 *  venceu: só solo e com todos os fatos | revelou, desistiu: só solo | acertaram: só pelo palpite() | mestre: só grupo.
 */
export function encerrar(s, desfecho, agora = Date.now()) {
  if (encerrada(s) || !DESFECHOS.includes(desfecho)) return s;
  if (desfecho === 'venceu' && !(s.modo === 'solo' && completa(s))) return s;
  if ((desfecho === 'revelou' || desfecho === 'desistiu') && s.modo !== 'solo') return s;
  if (desfecho === 'mestre' && s.modo !== 'grupo') return s;
  if (desfecho === 'acertaram') return s;
  return { ...s, desfecho, t1: agora };
}

export function tempoMs(s, agora = Date.now()) {
  return Math.max(0, (s.t1 ?? agora) - s.t0);
}

export function serializar(s) {
  const { historia, ...resto } = s;
  return { ...resto, historiaId: historia.id };
}

/** Devolve null se o JSON estiver incompleto ou a história não existir mais. */
export function restaurar(obj, acharHistoria) {
  try {
    if (!obj || obj.v !== 1 || !MODOS.includes(obj.modo) || typeof obj.historiaId !== 'string') return null;
    const historia = acharHistoria(obj.historiaId);
    if (!historia) return null;
    const n = historia.perguntas_canonicas.length;
    const ordemOk = Array.isArray(obj.ordem) && obj.ordem.length === n && new Set(obj.ordem).size === n && obj.ordem.every((i) => Number.isInteger(i) && i >= 0 && i < n);
    if (!ordemOk || !Array.isArray(obj.log) || !Array.isArray(obj.marcados)) return null;
    const iOk = (i) => Number.isInteger(i) && i >= 0 && i < n;
    const log = [];
    for (const e of obj.log) {
      if (!e || typeof e !== 'object') continue;
      if (e.tipo === 'mestre' && RESPOSTAS.includes(e.resposta)) log.push({ tipo: 'mestre', resposta: e.resposta });
      else if (e.tipo === 'pergunta' && RESPOSTAS.includes(e.resposta) && iOk(e.i)) log.push({ tipo: 'pergunta', i: e.i, resposta: e.resposta });
      else if (e.tipo === 'livre' && RESPOSTAS.includes(e.resposta) && (e.i === null || iOk(e.i))) log.push({ tipo: 'livre', texto: String(e.texto ?? '').slice(0, MAX_TEXTO), resposta: e.resposta, i: e.i });
      else if (e.tipo === 'palpite' && VEREDITOS.includes(e.resultado)) log.push({ tipo: 'palpite', resultado: e.resultado, quem: limparNome(e.quem) });
    }
    const ids = new Set(historia.fatos_chave.map((f) => f.id));
    const { historiaId, ...resto } = obj;
    return {
      ...resto,
      historia,
      log,
      marcados: obj.marcados.filter((id) => ids.has(id)),
      dicas: Math.min(MAX_DICAS, Math.max(0, Number(obj.dicas) || 0)),
      t0: Number(obj.t0) || Date.now(),
      t1: obj.t1 == null ? null : Number(obj.t1),
      desfecho: DESFECHOS.includes(obj.desfecho) ? obj.desfecho : null,
      julgamento: JULGAMENTOS.includes(obj.julgamento) ? obj.julgamento : null,
      vencedor: obj.vencedor ? limparNome(obj.vencedor) : null,
      resultado: obj.resultado ?? null
    };
  } catch (e) {
    return null;
  }
}
