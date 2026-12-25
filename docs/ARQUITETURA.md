# Arquitetura

## Decisão de stack
**Um app web em HTML, CSS e JavaScript puro (módulos ES), sem bundler e sem dependências de execução.** O jogo é texto, cartas e navegação, então não precisa de motor de jogo.

| Alvo | Como |
|---|---|
| PC e celular (navegador) | `dist/` publicado no GitHub Pages, instalável como PWA e funcionando offline |
| Android (APK) | Capacitor 8 embrulha o mesmo `dist/` (pasta `android/`); o GitHub Actions compila e assina o APK |

Sem iOS, Windows nativo ou lojas.

## Pastas
- `content/`: banco de histórias (fonte da verdade) e regras de curadoria. Não importa nada do app.
- `app/src/domain/`: regras puras, sem DOM. Sessão, pontuação, sorteio, progresso. Coberto por testes.
- `app/src/platform/`: adaptadores. Hoje só armazenamento (localStorage, com memória como reserva).
- `app/src/ui/`: telas (`views.js`) e roteador/eventos (`app.js`).
- `app/css/`, `app/fonts/`, `app/icons/`: visual, travado em `design.md`.
- `scripts/`: validação do banco, build do site, servidor local.
- `dist/`: saída do build (não vai para o Git).

## Fluxo de dados
`content/stories/*.json` → `validate-content.mjs` (schema, rubrica, anti-mito) → `build-site.mjs` → `dist/data/stories.js` → app.
O build só inclui histórias `publicado`. O flag `--rascunhos` inclui as demais e marca o site como versão de teste.

## Modos de jogo
| Modo | Como funciona | Internet |
|---|---|---|
| Solo guiado | O jogador escolhe entre 12 ou mais perguntas do banco, com iscas; cada uma responde sim, não, irrelevante ou parcial e pode revelar um fato | Não |
| Grupo | Um aparelho com abas Mesa (o grupo vê o enigma) e Mestre (solução trancada, respostas, dicas, fatos marcados à mão) | Não |
| Mestre IA | Pergunta livre respondida por IA, comparando com `solucao` e `fatos_chave` | Sim. Fase futura, sem mudar o banco |

## Regras implementadas
- Vitória no solo: todos os fatos-chave cobertos. Desistir ou o Mestre encerrar mostra a solução sem pontos.
- 3 dicas por história, cada uma desconta pontos.
- Pontos (só solo): `(1000 - 25 por pergunta - 100 por dica)`, mínimo 100, vezes 1 (fácil), 1,5 (médio) ou 2 (difícil). Recorde por história.
- Sorteio sem repetir; ao esgotar o nível, o ciclo reinicia sem repetir a última.
- A partida em andamento é salva a cada ação e retomada ao reabrir. A solução do Mestre volta trancada.
- Filtro de avisos de conteúdo nas configurações, aplicado ao sorteio.

## Segurança e robustez
- CSP estrita no `index.html`: sem scripts, estilos ou recursos externos e sem inline. Todo texto dos dados passa por escape.
- Dados salvos corrompidos ou de versão diferente são descartados sem quebrar o app.
- Spoiler: as soluções ficam no pacote do navegador (jogo local e offline). Isso é gestão de spoiler, não proteção. Se um dia houver servidor, a conferência sai do cliente.

## Offline
O service worker guarda os arquivos listados no build (versão por hash do conteúdo). Cache-first; ao publicar uma versão nova, o cache antigo é apagado na ativação.

## APK (Android)
- `capacitor.config.json`: id `br.darkstories.jogo`, fundo `#0a0704`, esquema `https`, plugin SystemBars em modo escuro com insets por CSS.
- O site vai embutido no aparelho: o APK funciona sem internet e não registra service worker.
- Áreas seguras (barra de status e de gestos) vêm de `--safe-*` em `tokens.css`; no navegador comum valem zero.
- Assinatura: chave fixa `android/app/dark-stories.keystore` (senha no `build.gradle`), para o celular aceitar atualizações. É uma chave de uso pessoal e está no repositório; para publicar na Play Store, crie outra.
- `versionCode` = número da execução do workflow, então cada APK novo atualiza por cima do anterior.
- Links de fontes abrem no navegador do sistema (comportamento padrão do Capacitor).
