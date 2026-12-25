# Etapas do projeto: Dark Stories (Web no GitHub Pages + APK)

Escopo: **um só código web (HTML/JS)**. Ele roda no PC e no celular pelo navegador (GitHub Pages) e é empacotado como **APK** para Android. Sem iOS, sem Windows nativo, sem lojas.

Sem datas: cada etapa termina quando o critério de aceite for cumprido, e a próxima só começa depois da sua aprovação.

## Visão geral
| Etapa | Nome | Depende de você? | Pode ser feita de uma vez? |
|---|---|---|---|
| 0 | Fundação | concluída | |
| 1 | Design (Hallmark) | sim: 4 respostas e aprovação das telas | não |
| 2 | Núcleo do jogo (regras e testes) | concluída | sim, junto com 3 e 4 |
| 3 | App web completo | concluída, aguardando seu teste | sim, junto com 2 e 4 |
| 4 | Publicação no GitHub Pages | pronta; falta você criar o repositório e subir | sim, junto com 2 e 3 |
| 5 | APK Android | subir ao GitHub e testar no celular | projeto pronto; o APK sai na 1ª compilação do GitHub |
| 6 | Conteúdo | revisar por nível | piloto de 6 entregue (em revisão); depois o banco completo por nível |
| 7 | Playtest e calibragem | jogar com 3+ pessoas | não |
| 8 | Versão 1.0 | aprovar | |

## Etapa 0: Fundação (concluída)
Pesquisa de repositórios e mercado, estrutura de pastas, schema, rubrica de dificuldade, validador anti-mito e funil de curadoria.

## Etapa 1: Design
- Rodar o Hallmark: 4 perguntas (material, público, ação principal, tom).
- Nome, identidade e fluxo de telas: início, escolha de nível, partida, dicas, solução, resultado, configurações.
- Entrega: protótipo HTML das telas.
- Status: **90 de 90 histórias** escritas, todas em `em_revisao` (nenhuma `publicado` até você jogar e aprovar). Fácil 30, Médio 30, Difícil 30. Documentos de revisão: `PILOTO.md`, `REVISAO-FACIL-1/2/3.md`, `REVISAO-MEDIO-1/2.md` e `REVISAO-DIFICIL-1/2/3.md`. Próximo: sua revisão (fica, ajusta ou sai) e o playtest; depois o APK.
- **Aceite:** você aprova o visual no celular e no PC.

## Etapa 2: Núcleo do jogo
- `app/src/domain/`: sessão, perguntas (sim/não/irrelevante/parcial), fatos-chave, 3 dicas com custo, pontuação, sorteio sem repetir.
- Progresso salvo no próprio aparelho (localStorage).
- Testes automáticos de cada regra.
- Entregue: `app/src/domain/` com 35 testes automáticos (`npm test`).
- **Aceite:** testes passam e uma partida completa roda sem interface.

## Etapa 3: App web completo
- Telas da Etapa 1 ligadas ao núcleo.
- Modo solo guiado (offline) e modo Mestre presencial.
- Filtro de avisos de conteúdo.
- PWA instalável e funcionando sem internet.
- Entregue: telas, retomada de partida, recordes, filtro de avisos, PWA offline, fontes hospedadas, CSP estrita.
- **Aceite:** partida completa em cada nível, no celular e no PC. Hoje só o nível Médio tem história (rascunho de teste).

## Etapa 4: Publicação no GitHub Pages
- Workflow do GitHub Actions: valida o banco, gera o pacote, publica.
- Um histórico que falha no validador **não vai ao ar**.
- Entregue: `.github/workflows/pages.yml` (valida, testa, gera e publica). O site sai como versão de teste até existir história `publicado`.
- **Aceite:** link público abrindo e jogável.

## Etapa 5: APK Android
- Status: projeto Android pronto em `android/` (Capacitor 8.4.3, Java 21, Gradle 8.14.3). O workflow `.github/workflows/apk.yml` valida, testa, gera o site e compila o APK assinado, e o publica na aba Releases (tag `apk-atual`) e como artefato. Ainda não compilado: o ambiente de desenvolvimento não tem o Android SDK, então a primeira compilação no GitHub é o teste real.
- Capacitor embrulha o mesmo build web (funciona offline).
- Workflow gera o APK e o anexa a uma Release do GitHub.
- Assinatura própria, guardada em segredo do repositório.
- **Aceite:** APK instala e joga offline no seu celular.
- Observação: instalação fora da Play Store exige permitir "fontes desconhecidas" no Android.

## Etapa 6: Conteúdo
Cada lote de 10 (por nível) passa pelo funil de 6 portões: âncora factual com 2+ fontes, teste de mito, escrita original, justiça, "ahá", teste com jogadores.
| Lote | Meta | Acumulado |
|---|---|---|
| L1 | 30 (10 por nível) | 30 |
| L2 | 30 | 60 |
| L3 | 30 | 90 (versão 1.0) |
| L4 | 30 | 120 (atualização) |
Plano revisado: primeiro um piloto de 6 histórias (2 por nível), depois o banco completo, nível por nível, até 30 por nível. Você revisa ao fim de cada nível. A Etapa 5 (APK) passa para depois do conteúdo.

## Atualização de 25/12/2026: jogabilidade
Feedback do primeiro teste no ar: (1) faltava dizer que alguém resolveu, (2) as perguntas prontas deixavam o solo "quadrado", (3) o grupo não tinha como confirmar o acerto, (4) as dicas repetiam o enigma. Feito: perguntas livres com oráculo offline, teoria conferida com os fatos, botão Resolvi com autoavaliação, conferência do grupo (Correta, Quase, Errada) com o nome de quem acertou, e as 90 dicas reescritas. 14 perguntas do banco foram reescritas para sim ou não. Testes: 425 automáticos.

## Etapa 7: Playtest e calibragem
3 pessoas por história: registrar tempo, dificuldade percebida e soluções que pareceram injustas. Ajustar nota ou reprovar.

## Etapa 8: Versão 1.0
Banco de 90 histórias, site publicado, APK em Release, README com instruções de jogo e instalação.

## Riscos
| Risco | Mitigação |
|---|---|
| Verificar fontes toma mais tempo que escrever | Lançar com menos histórias, nunca sem verificação |
| Assinatura do APK perdida impede atualizar o app | Guardar a chave em dois lugares fora do repositório |
| Soluções com mito (já pegamos 2) | Validador bloqueia `mito` e exige 2+ fontes |
