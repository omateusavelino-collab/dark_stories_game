// Escolha de histórias: filtro por avisos de conteúdo e sorteio sem repetir.

export const NIVEIS = Object.freeze(['facil', 'medio', 'dificil']);

export function filtrar(historias, ocultar = []) {
  return historias.filter((h) => !h.aviso_conteudo.some((a) => ocultar.includes(a)));
}

export function acharPorId(dados, id) {
  for (const n of NIVEIS) {
    const h = (dados.niveis[n] || []).find((x) => x.id === id);
    if (h) return h;
  }
  return null;
}

/**
 * Sorteia uma história que o jogador ainda não viu.
 * Se já viu todas, reinicia o ciclo (`reiniciou: true`) sem repetir a última, quando houver outra.
 */
export function sortear(pool, vistas = [], aleatorio = Math.random, ultimaId = null) {
  if (pool.length === 0) return null;
  const novas = pool.filter((h) => !vistas.includes(h.id));
  if (novas.length > 0) return { historia: novas[Math.floor(aleatorio() * novas.length)], reiniciou: false };
  const outras = pool.length > 1 ? pool.filter((h) => h.id !== ultimaId) : pool;
  return { historia: outras[Math.floor(aleatorio() * outras.length)], reiniciou: true };
}

export function jogadas(pool, vistas = []) {
  return pool.filter((h) => vistas.includes(h.id)).length;
}
