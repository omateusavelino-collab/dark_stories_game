// Regras da partida. Funções puras: cada ação devolve uma nova sessão e nunca mexe na anterior.
// A sessão é JSON simples (exceto `historia`, que é anexada em tempo de execução), então pode ser salva e retomada.

export const RESPOSTAS = Object.freeze(['sim', 'nao', 'irrelevante', 'parcial']);
export const MAX_DICAS = 3;
export const MODOS = Object.freeze(['solo', 'grupo']);
export const DESFECHOS = Object.freeze(['venceu', 'desistiu', 'mestre']);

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
    log: [],        // { tipo: 'pergunta', i, resposta } (solo) | { tipo: 'mestre', resposta } (grupo)
    marcados: [],   // fatos marcados à mão pelo Mestre (só no grupo)
    dicas: 0,
    t0: agora,
    t1: null,
    desfecho: null,
    resultado: null
  };
}

const encerrada = (s) => s.desfecho !== null;

/** Fatos descobertos. Solo: derivados das perguntas feitas. Grupo: marcados pelo Mestre. */
export function fatosCobertos(s) {
  if (s.modo === 'grupo') return s.marcados.slice();
  const ids = [];
  for (const e of s.log) {
    if (e.tipo !== 'pergunta') continue;
    const rev = s.historia.perguntas_canonicas[e.i]?.revela;
    if (rev && !ids.includes(rev)) ids.push(rev);
  }
  return ids;
}

export const totalFatos = (s) => s.historia.fatos_chave.length;
export const completa = (s) => fatosCobertos(s).length >= totalFatos(s);

export function contagem(s) {
  return { perguntas: s.log.length, dicas: s.dicas, fatos: fatosCobertos(s).length, totalFatos: totalFatos(s) };
}

export function jaPerguntada(s, i) {
  return s.log.some((e) => e.tipo === 'pergunta' && e.i === i);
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

export function ultimaResposta(s) {
  const e = s.log[s.log.length - 1];
  return e ? e.resposta : null;
}

/** 'venceu' só vale no solo e com todos os fatos cobertos. */
export function encerrar(s, desfecho, agora = Date.now()) {
  if (encerrada(s) || !DESFECHOS.includes(desfecho)) return s;
  if (desfecho === 'venceu' && !(s.modo === 'solo' && completa(s))) return s;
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
    const log = obj.log.filter((e) => e && RESPOSTAS.includes(e.resposta) && (e.tipo === 'mestre' || (e.tipo === 'pergunta' && Number.isInteger(e.i) && e.i >= 0 && e.i < n)));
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
      resultado: obj.resultado ?? null
    };
  } catch (e) {
    return null;
  }
}
