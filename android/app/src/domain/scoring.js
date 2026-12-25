// Pontuação. Só o modo solo pontua; no grupo quem decide o jogo é o Mestre.
// Menos perguntas e menos dicas rendem mais pontos; níveis maiores multiplicam.

export const PONTUACAO = Object.freeze({
  base: 1000,
  porPergunta: 25,
  porDica: 100,
  minimoVitoria: 100,
  multiplicador: Object.freeze({ facil: 1, medio: 1.5, dificil: 2 })
});

export function pontuar({ modo, desfecho, perguntas, dicas, nivel }) {
  if (modo !== 'solo' || desfecho !== 'venceu') return 0;
  const mult = PONTUACAO.multiplicador[nivel] ?? 1;
  const bruto = PONTUACAO.base - perguntas * PONTUACAO.porPergunta - dicas * PONTUACAO.porDica;
  return Math.round(Math.max(PONTUACAO.minimoVitoria, bruto) * mult);
}
