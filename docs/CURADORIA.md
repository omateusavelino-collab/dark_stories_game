# Curadoria: como entra uma história

## Princípio
Uma história só entra se a solução for **justa, verdadeira no mundo real (ou declaradamente ficção plausível) e original**.
Todo fato que sustenta a solução é verificado antes de escrever, não depois.

## Níveis (escala interna 1-10)
| Nível | Nota | Saltos | Pistas falsas | Tempo típico |
|---|---|---|---|---|
| Fácil | 3 a 4 | 2 | 0 a 1 | 5 a 12 min |
| Médio | 5 a 7 | 3 | 1 a 2 | 10 a 25 min |
| Difícil | 8 a 10 | 4 a 6 | 2 a 4 | 20 a 60 min |

Nada abaixo de 3. **Salto** é uma conclusão não óbvia entre o enigma e a solução.

## Regra de fonte: aberta e lida
Listar uma fonte numa busca não é verificar. Cada fonte só entra depois de aberta e lida, e cada afirmação confirmada leva a data (`verificado_em`). Se a frase da história for mais forte do que a fonte, a frase muda. Foi assim que, no reaudit de 24/12/2026, corrigimos 10 pontos nas 18 primeiras histórias (por exemplo, uma duração do choque do frio que as 3 fontes dão de formas diferentes, e uma estatística de socorristas que só uma fonte apoiava).

## Funil de qualidade (6 portões)
1. **Âncora factual.** Escolher o fato real que sustenta a história e confirmá-lo em 2 ou mais fontes independentes (livro acadêmico, órgão oficial, verificador de fatos, manual técnico). Registrar em `verificacao.afirmacoes`.
2. **Teste de mito.** Se o fato vem de lenda urbana ou "todo mundo sabe", procurar desmentido antes de escrever. Resultado `mito` reprova a história.
3. **Escrita original.** Do zero, a partir do mecanismo. Nada copiado de cartas, livros ou sites.
4. **Justiça.** Todo fato necessário é descobrível por sim/não, e as 3 dicas bastam para resolver. As 12 ou mais perguntas canônicas têm resposta coerente com a solução.
5. **Ahá.** O jogador desfaz uma suposição que ele mesmo fez ao ler.
6. **Teste com jogadores.** 3 pessoas por história; registrar tempo e se a nota de dificuldade bate. Só então `publicado`.

## Regras automáticas (validador)
- Base `fato_real` exige afirmações verificadas.
- Afirmação `mito` bloqueia a história.
- História em revisão ou publicada só aceita afirmações `confirmado`, cada uma com 2 ou mais fontes.
- Notas, saltos, pistas falsas e tempo precisam caber na faixa do nível.
- Todo fato-chave precisa ser revelado por alguma pergunta canônica.
- Mínimo de 12 perguntas canônicas, sendo ao menos 4 iscas (sem `revela`), sem repetição, com ao menos 3 tipos de resposta. As iscas existem para o modo solo não virar clicar em tudo.

## Verificação do texto (além do validador)
O validador confere estrutura. Duas checagens extras rodam em `tests/content.test.mjs`: toda história pode ser vencida só com suas perguntas, pelo menos 40% do banco de perguntas é isca, pergunta que revela fato só responde sim ou não, e o enigma não repete trechos da solução. Respostas de perguntas contra a física ou a biologia (por exemplo, vidro plano que não incendeia sozinho) só são pegas por releitura, então fazem parte da revisão humana.

## Perguntas e dicas
- **Perguntas do banco** precisam ser de sim ou não e não podem começar com "O que", "Quem", "Qual", "Como", "Por que", "Quando", "Onde" ou "Quanto". O jogo recusa perguntas abertas, e o validador barra o padrão. Escreva "A pessoa que...", "Aquilo que...", "Foi...?" ou "Houve...?".
- **Dicas** seguem uma escada: a dica 1 muda o ângulo sem reciclar o enigma, a dica 2 entrega um fato-chave com outras palavras, e a dica 3 dá quase tudo e deixa a última ligação para o jogador. `tests/dicas.test.mjs` vigia a repetição do enigma, a variedade das aberturas e a dica 1 que entrega demais. Antes e depois em `content/DICAS-ANTES-DEPOIS.md`.
- Como o oráculo responde pelo banco, **quanto mais perguntas o banco tiver, mais o jogo entende**. As iscas valem para o solo livre também: um jogador testa hipóteses que a história não cita.

## Ciclo de status
`rascunho` → `em_revisao` → `publicado`. Reprovadas vão para `content/descartadas/` com o motivo, para não voltarem por engano.

## Tamanho do banco
Mercado: 50 a 100 por caixa ou livro, 200+ nos apps grandes. Meta: 90 histórias no lançamento (30 por nível) e 120 no v1.1, em lotes de 30. Qualidade antes de volume. Etapas em `docs/ETAPAS.md`.
