# markdown-layout

Lokale VS-Code-Extension, die die Design-DNA der Referenz auf den Markdown-Preview überträgt: `bg` + `surface`, IBM Plex Sans, die Referenz-Typografie, Blau als Akzent und explizite Spalten. Das Code-Highlighting bleibt der VS-Code-Default.

## Struktur

```
extension/                  Die VS-Code-Extension
  media/fonts/              IBM Plex Sans/Mono, lokal gebündelt (OFL)
examples/
  01-original-html/         Referenz-Nachbau mit Inline-SVG
  02-html-drawio-svg/       Derselbe Nachbau, Diagramme als .drawio.svg
  03-markdown/              Markdown + .drawio.svg, gerendert mit der Extension
    variants/               Drei Design-Richtungen zum Vergleichen
  fonts/                    IBM Plex für die HTML-Beispiele
tools/
  make-diagrams.mjs         Erzeugt die .drawio.svg aus Node-/Edge-Modellen
  build-examples.mjs        Baut 01 und 02 aus der Referenz-HTML
  render-preview.mjs        Rendert 03 als statische HTML-Vorschau
  render-variants.mjs       Baut die Varianten-Vergleichsseite
docs/superpowers/           Spec und Implementierungsplan
```

## Extension installieren

```bash
cd extension
npm install
node scripts/install-local.mjs
```

Danach in VS Code: `Cmd+Shift+P` → **Developer: Reload Window**.

Für die Entwicklung: den Repo-Ordner in VS Code öffnen und F5 drücken.

## Spalten

```markdown
::: columns 1-2
::: column
Links
:::
::: column
Rechts
:::
:::
```

`::: columns` = zwei gleiche Spalten, `::: columns 3` = drei gleiche, `::: columns 1-2` = Verhältnis 1:2. Unter 720px klappen die Spalten untereinander.

## Design

- **Default: Reference Blue.** Light: `bg #f3f5f8`, `surface #ffffff`, Ink `#16202c`, Akzent `#1d5ea8`. Dark: der Preview übernimmt deinen VS-Code-Editor-Hintergrund und legt Karten leicht heller darüber.
- **Schrift:** IBM Plex Serif für den Fließtext (16px/1.65), IBM Plex Sans für Headlines und Tabellenköpfe, IBM Plex Mono bzw. der VS-Code-Editor-Font für Code. Alles lokal gebündelt, offline nutzbar.
- **Überschriften:** H1 Ink mit Linie, H2 im Referenz-Blau, H3 gedämpftes Blaugrau, H4–H6 muted.
- **Flächen:** Code, Zitate und Tabellen liegen als Surface-Karten mit `line`-Rahmen auf dem `bg`-Grund. Die Tabelle hat einen leicht abgesetzten Kopf.
- **Dark Mode:** Die `.drawio.svg`-Dateien enthalten selbst eine Light- und eine Dark-Gruppe (`prefers-color-scheme`). `media/preview.js` tauscht zusätzlich auf `*-dark.drawio.svg`, sofern es geladen ist.
- **Varianten:** `examples/03-markdown/variants/compare.html`. Dort liegen Reference Blue (Default), Cool Teal und Warm Terracotta, jeweils Light und Dark.

## Beispiele ansehen

- `examples/01-original-html/index.html` und `examples/02-html-drawio-svg/index.html` direkt im Browser öffnen.
- `examples/03-markdown/index.md` in VS Code öffnen und `Cmd+Shift+V` drücken.
- `examples/03-markdown/variants/compare.html` für die Design-Varianten.

## Neu erzeugen

```bash
node tools/make-diagrams.mjs
node tools/build-examples.mjs
node tools/render-preview.mjs
node tools/render-variants.mjs
```

## Tests

```bash
cd extension
npm test
```

## Anpassen

Die Farben sind CSS-Variablen und lassen sich über ein eigenes `markdown.styles` überschreiben:

```css
body.vscode-light {
  --md-accent: #b5482a;
  --md-accent-soft: #f7e3dc;
  --md-h2: #9a4f1f;
}
```

Verfügbar: `--md-bg`, `--md-surface`, `--md-ink`, `--md-body`, `--md-muted`, `--md-line`, `--md-accent`, `--md-accent-soft`, `--md-code-bg`, `--md-code-border`, `--md-inline-code-bg`, `--md-table-head-bg`, `--md-h1` bis `--md-h4`.

Wer die Warm- oder Teal-Richtung will, kopiert den passenden Token-Block aus `tools/render-variants.mjs`.
