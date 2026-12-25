export function historiaFalsa(extra = {}) {
  const perguntas = [
    ['P1', 'sim', 'f1'], ['P2', 'nao', null], ['P3', 'sim', 'f2'], ['P4', 'irrelevante', null],
    ['P5', 'sim', 'f3'], ['P6', 'parcial', null], ['P7', 'nao', null], ['P8', 'sim', null],
    ['P9', 'nao', null], ['P10', 'sim', 'f3'], ['P11', 'nao', null], ['P12', 'irrelevante', null]
  ].map(([pergunta, resposta, revela]) => ({ pergunta, resposta, ...(revela ? { revela } : {}) }));
  return {
    id: 'DS-M-9999', nivel: 'medio', titulo: 'Teste', enigma: 'Enigma de teste', solucao: 'Solução de teste',
    dicas: ['d1', 'd2', 'd3'], aviso_conteudo: ['crime'],
    fatos_chave: [{ id: 'f1', texto: 'um' }, { id: 'f2', texto: 'dois' }, { id: 'f3', texto: 'três' }],
    perguntas_canonicas: perguntas, ...extra
  };
}
export const aleatorioFixo = (valores) => { let i = 0; return () => valores[i++ % valores.length]; };
