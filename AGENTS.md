# AGENTS.md — markdown-layout

Aktueller Stand: **0.14.0** installiert
(`local.markdown-layout@0.14.0`; Tag `v0.14.0`). Light/White-Basis und
Dark-Variante der Diagramme sind umgesetzt; packaged QA 90/90 grün. Offen:
VS Code vollständig neu starten, öffentlicher GitHub-Push/Release.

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
```

Ein Testfenster gleichzeitig. Vor dem Lauf prüfen:
`pgrep -fl "ml-vscode-|preview-harness"`.

## Harte Regeln

- Nur die **Markdown-Preview** gestalten; VS Code, Chat und JetBrains bleiben
  unangetastet.
- Code-Syntaxfarben gehören dem Theme (One Dark Pro); keine `.hljs-*`-
  Overrides.
- Kein Spalten-Feature.
- Keine relativen README-Bilder im VSIX: Der Extensions-Manager braucht
  absolute GitHub-Raw-URLs; das Repo muss **public** und gepusht sein.
- Diagramme: Light-Basis + `-dark`, Seitenhintergrund im `mxGraphModel`,
  Klick = draw.io, ⤢ = Lightbox, ✎ = Bearbeiten.
- Keine installierten Altversionen; `.obsolete` bereinigen; nach dem Update
  VS Code **vollständig neu starten**.
- Release erst nach `npm test` + Light-/Dark-Preview + packaged QA.
