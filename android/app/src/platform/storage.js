// Adaptador de armazenamento. Se o navegador bloquear o localStorage (modo privado, política),
// o jogo segue funcionando na memória, sem salvar entre visitas.

export function criarStorage(backend) {
  let usavel = false;
  try {
    const b = backend === undefined ? globalThis.localStorage : backend;
    if (b) { b.setItem('__ds_teste', '1'); b.removeItem('__ds_teste'); usavel = true; backend = b; }
  } catch (e) { usavel = false; }
  const memoria = new Map();
  return {
    persistente: usavel,
    get(chave) {
      let v = null;
      try { if (usavel) v = backend.getItem(chave); } catch (e) { v = null; }
      return v ?? memoria.get(chave) ?? null; // se a escrita falhou (cota cheia), o valor ainda está na memória
    },
    set(chave, valor) {
      memoria.set(chave, valor);
      if (!usavel) return false;
      try { backend.setItem(chave, valor); return true; } catch (e) { return false; }
    },
    remove(chave) { memoria.delete(chave); try { if (usavel) backend.removeItem(chave); } catch (e) { /* ignora */ } }
  };
}
