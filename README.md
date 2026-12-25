# Dark Stories (Web no GitHub Pages + APK Android)

Jogo de histórias sombrias: o jogador recebe um enigma curto e descobre a solução com perguntas de sim/não.

## Estrutura
```
dark-stories/
├─ content/        Banco de histórias (fonte da verdade), rubrica, taxonomia, descartadas, fontes de pesquisa
├─ schema/         Contrato de cada história
├─ app/            O jogo: src/domain (regras), src/ui (telas), src/platform, css, fonts, icons
├─ scripts/        validate-content, build-site, serve
├─ tests/          Testes das regras e do build
├─ docs/           ARQUITETURA, CURADORIA, ETAPAS
├─ design.md       Sistema de design travado (Hallmark)
├─ android/        Projeto Android (Capacitor)
├─ capacitor.config.json
└─ .github/workflows/   pages.yml (site) e apk.yml (APK)
```

## Comandos
- `npm run validar`: confere o banco contra schema, rubrica e regra anti-mito
- `npm test`: testes das regras do jogo e do build
- `npm run build:teste`: gera `dist/` incluindo rascunhos (versão de teste)
- `npm run build`: gera `dist/` só com histórias `publicado`
- `npm start`: serve `dist/` em http://localhost:8080
- `npm run check`: validar, testar e gerar de uma vez
- `npm run android:sync`: gera o site e copia para o projeto Android (`android/`)
- `npm run android:abrir`: abre o projeto no Android Studio (opcional)

Banco completo: 90 histórias (30 por nível), todas em `em_revisao`. Detalhes em `docs/ETAPAS.md`.
Etapas e status: `docs/ETAPAS.md`.
