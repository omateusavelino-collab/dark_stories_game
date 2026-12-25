# Design: Dark Stories
The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: editorial
- Shape of the first page: app screen (title, level rows, play, result, settings)
- Theme: Manifesto (dealt by hand from the catalog, by request: black with red or white)
- Axes: dark/display-condensed/warm red · posture: committed
- Signature: the verdict stamp. Every answer is one word in Anton caps (Sim, Não, Irrelevante, Parcial), each with its own treatment that does not rely on colour alone.

## Tokens
`app/css/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(13% 0.01 60);  --color-paper-2: oklch(17% 0.011 60);  --color-paper-3: oklch(22% 0.012 60);
  --color-ink: oklch(95% 0.014 85);  --color-ink-2: oklch(84% 0.012 80);  --color-muted: oklch(64% 0.016 65);  --color-rule: oklch(31% 0.014 60);
  --color-accent: oklch(56% 0.228 28);  --color-accent-deep: oklch(49% 0.2 28);  --color-accent-text: oklch(64% 0.22 28);
  --color-accent-ink: oklch(98.5% 0.004 90);  --color-focus: oklch(64% 0.22 28);
  --font-display: "Anton", "Impact", "Arial Narrow", "Liberation Sans Narrow", sans-serif;
  --font-body: "Public Sans", ui-sans-serif, system-ui, sans-serif;  --font-outlier: var(--font-body);
  --radius-card: 0;  --radius-pill: 0;  --rule-hair: 1px;  --rule-bar: 4px;  --shadow-card: none;
}
```
The spacing scale, the type scale, the easings and the durations live in `tokens.css`. Computed contrast: ink on paper 17.4, muted on paper 6.0, accent-ink on accent 5.0, accent-text on paper 5.4.

## Rules for new screens
- The sheet stays dark and warm-tinted (hue 60 to 90); never a light ground, never a second accent.
- Red stays under 5% of a screen: the primary control, the one red word, the focus ring, the "No" verdict, found-fact labels. One red band per screen at most.
- Anton for display and verdicts only, uppercase. Labels, captions and meta are Public Sans 500, a step smaller, sentence case, untracked, muted.
- Radius 0, no shadows, no cards: hairlines divide, a well is paper-2 under a hairline.
- Content tone: imperative, short, plain; no emoji, no icons in coloured tiles, no dashes in copy.
- Every screen: one h1 that takes focus on route change; confirmation before any action that discards a game.
- Safe areas: header and main pad with `--safe-top/-bottom/-left/-right` (zero in a normal browser), so the Android app never draws under the status or gesture bar.
- No inline styles, inline scripts or external resources: the page runs under a strict CSP. Spacing comes from the utility classes in `app.css`.
- Score and records are numbers in Anton figures, never badges or confetti; a new record is one sentence of meta text.

## Entradas e conferência
- Campo de texto (`.field`): fundo paper-2, filete de 1px em ink-2, raio 0, 16px de texto para o teclado do celular não dar zoom, foco com anel de 2px no vermelho. Nunca um campo sem rótulo visível ou `.sr`.
- Resposta do oráculo: o mesmo carimbo do veredito. Aviso de "não entendi" é uma linha de texto de apoio abaixo do campo, nunca um alerta vermelho.
- Conferência do Mestre e autoavaliação do solo: três botões de resposta (Correta/Acertei = ink, Quase = contorno, Errada/Errei = vermelho), um por linha de decisão. A pergunta da autoavaliação usa a fonte de display.

## Controls
- Primary: accent fill, accent-ink text · radius 0 · 48px high; hover accent-deep; one per screen.
- Secondary: 1px ink-2 outline, ink text, inverts to accent on hover · same radius and height.
- Quiet: underlined text in ink-2, for leaving or undoing.
- All controls carry hover, focus-visible (2px focus ring, instant), active, disabled (aria-disabled, opacity and cursor) states.

## Motion
- Character: severe; one clip wipe at most, nothing orchestrated; transitions list their properties; under reduced motion everything ends at once.

## Exports
`tokens.css`, `base.css`, `fonts.css` and `app.css` in `app/css/`. Tailwind, DTCG or shadcn blocks are added here on request, per `export-formats.md`.
Fonts are self-hosted in `app/fonts/` (Anton 400, Public Sans 400/500/600, latin subset, OFL licences alongside), so the web build and the APK work offline.
