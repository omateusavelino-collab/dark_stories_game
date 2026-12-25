export const NIVEL_NOME = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };
export const RESP = { sim: 'Sim', nao: 'Não', irrelevante: 'Irrelevante', parcial: 'Parcial' };
export const AVISO = {
  morte: 'Morte', violencia: 'Violência', crime: 'Crime', suicidio_mencionado: 'Suicídio mencionado',
  sangue: 'Sangue', doenca: 'Doença', crianca_em_risco: 'Criança em risco'
};

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const intervalo = (a, b, um, varios) => (a === b ? `${a} ${a === 1 ? um : varios}` : `${a} a ${b} ${varios}`);

export function mmss(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const pontos = (n) => new Intl.NumberFormat('pt-BR').format(n);

export function avisoLinha(h) {
  return h.aviso_conteudo.length
    ? `Contém: ${h.aviso_conteudo.map((a) => AVISO[a] || a).join(', ').toLowerCase()}.`
    : 'Sem avisos de conteúdo.';
}

export const ehRascunho = (h) => h.status !== 'publicado';
