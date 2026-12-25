// Pontuação. Só o modo solo pontua; no grupo quem decide o jogo é o Mestre.
// Menos perguntas e menos dicas rendem mais pontos; níveis maiores multiplicam.

export const PONTUACAO = Object.freeze({
  base: 1000,
  porPergunta: 25,
  porDica: 100,
  minimoVitoria: 100,
  multiplicador: Object.freeze({ facil: 1, medio: 1.5, dificil: 2 })
});

export const FATOR_QUASE = 0.5;

/**
 * Solo: 'venceu' (todos os fatos) e 'revelou' com autoavaliação 'acertei' valem pontos cheios;
 * 'quase' vale metade; 'errei', desistir e o grupo valem zero.
 */
export function pontuar({ modo, desfecho, julgamento = null, perguntas, dicas, nivel }) {
  if (modo !== 'solo') return 0;
  const vale = desfecho === 'venceu' || (desfecho === 'revelou' && (julgamento === 'acertei' || julgamento === 'quase'));
  if (!vale) return 0;
  const mult = PONTUACAO.multiplicador[nivel] ?? 1;
  const bruto = PONTUACAO.base - perguntas * PONTUACAO.porPergunta - dicas * PONTUACAO.porDica;
  const cheio = Math.round(Math.max(PONTUACAO.minimoVitoria, bruto) * mult);
  return desfecho === 'revelou' && julgamento === 'quase' ? Math.round(cheio * FATOR_QUASE) : cheio;
}
