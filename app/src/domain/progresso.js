// Progresso e configurações salvos no aparelho (uma chave versionada).

export const CHAVE = 'darkstories.v1';

export const vazio = () => ({ v: 1, config: { ocultar: [] }, vistas: [], recordes: {}, jogadas: 0 });

const num = (x) => (Number.isFinite(x) && x >= 0 ? x : 0);

/** Lê e limpa o que veio do armazenamento: qualquer dado estranho é descartado, nunca quebra o app. */
export function carregar(storage, avisosValidos = []) {
  const base = vazio();
  let raw;
  try { raw = JSON.parse(storage.get(CHAVE) || 'null'); } catch (e) { return base; }
  if (!raw || raw.v !== 1) return base;
  const strs = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string') : []);
  const recordes = {};
  if (raw.recordes && typeof raw.recordes === 'object') {
    for (const [id, r] of Object.entries(raw.recordes)) {
      if (r && typeof r === 'object') recordes[id] = { pontos: num(r.pontos), perguntas: num(r.perguntas), dicas: num(r.dicas), tempoMs: num(r.tempoMs) };
    }
  }
  return {
    v: 1,
    config: { ocultar: strs(raw.config && raw.config.ocultar).filter((a) => avisosValidos.length === 0 || avisosValidos.includes(a)) },
    vistas: strs(raw.vistas),
    recordes,
    jogadas: num(raw.jogadas)
  };
}

export function salvar(storage, estado) {
  return storage.set(CHAVE, JSON.stringify(estado));
}

export function marcarVista(estado, id) {
  return estado.vistas.includes(id) ? estado : { ...estado, vistas: [...estado.vistas, id] };
}

export function reiniciarVistas(estado, ids) {
  return { ...estado, vistas: estado.vistas.filter((v) => !ids.includes(v)) };
}

export function definirOcultar(estado, lista) {
  return { ...estado, config: { ...estado.config, ocultar: Array.from(new Set(lista)) } };
}

/** Registra uma vitória no solo. `recorde` é verdadeiro quando supera (ou cria) o melhor resultado da história. */
export function registrarVitoria(estado, { historiaId, pontos, perguntas, dicas, tempoMs }) {
  const anterior = estado.recordes[historiaId] || null;
  const recorde = !anterior || pontos > anterior.pontos;
  const recordes = recorde ? { ...estado.recordes, [historiaId]: { pontos, perguntas, dicas, tempoMs } } : estado.recordes;
  return { estado: { ...estado, recordes, jogadas: estado.jogadas + 1 }, recorde, anterior: anterior ? anterior.pontos : null };
}
