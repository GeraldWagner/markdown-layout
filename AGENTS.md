# AGENTS.md — markdown-layout

Aktueller Stand: **0.16.0** lokal installiert
(`local.markdown-layout@0.16.0`); Commit/Tag/Push offen. Light/White-Basis,
Dark-Variante, die Preview-Theme-Einstellung
`markdownLayout.previewTheme` (`auto`/`light`/`dark`) und das Kitchen-Sink-
HTML-Styling sind umgesetzt; packaged QA grün. Offen: VS Code vollständig neu
starten, Commit/Tag/Push.

## Zuerst lesen

- **Handoff (0.14.0, umgesetzt):**
  `docs/superpowers/specs/2026-12-05-light-variant-handoff.md`
- **Diagramm-Skill:**
  `.agents/skills/drawio-diagrams/SKILL.md`
- **Retro / Qualitätsmaßstab:**
  `docs/superpowers/retros/2026-12-05-markdown-layout-retro.md`
- **Draw.io-Style-Guide:** `docs/drawio-style-guide.md`
- **Design-Spec:** `docs/superpowers/specs/2026-12-04-markdown-layout-design.md`
- **Handover (Historie/Release):**
  `docs/superpowers/specs/2026-12-04-markdown-layout-handover.md`

## Befehle

```bash
cd extension && npm test && cd ..
node tools/make-diagrams.mjs --check
node tools/verify-preview.mjs --theme=light
node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro"
node tools/verify-preview.mjs --theme=dark --preview-theme=light --color-theme="One Dark Pro"
node tools/verify-preview.mjs --theme=light --preview-theme=dark
```

Ein Testfenster gleichzeitig. Vor dem Lauf prüfen:
`pgrep -fl "ml-vscode-|preview-harness"`.

## Harte Regeln

- Nur die **Markdown-Preview** gestalten; VS Code, Chat und JetBrains bleiben
  unangetastet.
- Code-Syntaxfarben gehören in `auto` dem Theme (One Dark Pro); `.hljs-*`-
  Overrides nur in den Forced-Modi `light`/`dark`.
- Kein Spalten-Feature.
- Keine relativen README-Bilder im VSIX: Der Extensions-Manager braucht
  absolute GitHub-Raw-URLs; das Repo muss **public** und gepusht sein.
- Diagramme: Light-Basis + `-dark`, Seitenhintergrund im `mxGraphModel`,
  Klick = draw.io, ⤢ = Lightbox, ✎ = Bearbeiten.
- `markdownLayout.previewTheme` steuert **nur** die Preview; in `light`/`dark`
  folgen auch Code-Karte und Token-Palette, in `auto` bleibt das Theme
  zuständig.
- Keine installierten Altversionen; `.obsolete` bereinigen; nach dem Update
  VS Code **vollständig neu starten**.
- Release erst nach `npm test` + Light-/Dark-Preview + packaged QA.
