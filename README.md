# markdown-layout

Lokale VS-Code-Extension, die die Design-DNA der Referenz auf den Markdown-Preview überträgt: `bg` + `surface`, IBM Plex Serif für den Fließtext, IBM Plex Sans für Headlines, Blau als Akzent und explizite Spalten. Das Code-Highlighting bleibt der VS-Code-Default.

## Struktur

```
extension/                  Die VS-Code-Extension
  media/fonts/              IBM Plex Sans/Serif/Mono, lokal gebündelt (OFL)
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
  verify-preview.mjs        Prüft die echte VS-Code-Preview per DevTools-Protokoll
  preview-harness/          Test-Extension, die den Preview automatisch öffnet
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

- **Default: Reference Blue.** Light: `bg #f3f5f8`, `surface #ffffff`, Ink `#16202c`, Akzent `#1d5ea8`. Dark: neutral `#1e1e1e` mit leicht aufgehellten Karten.
- **Schrift:** IBM Plex Serif für den Fließtext (16px/1.65), IBM Plex Sans für Headlines und Tabellenköpfe, der VS-Code-Editor-Font für Code. Serif, Sans und Mono liegen lokal als woff2 bei.
- **Typografie-Tokens:** `--md-body-font` und `--md-body-size` überschreiben bewusst `--markdown-font-family`/`--markdown-font-size`; sonst würde VS Code den Serif-Text still durch System-Sans und 14px ersetzen.
- **Überschriften:** H1 Ink, H2 im Referenz-Blau, H3 gedämpftes Blaugrau, H4–H6 muted.
- **Flächen:** Code, Zitate und Tabellen liegen als Surface-Karten mit `line`-Rahmen auf dem `bg`-Grund. Eine Tabelle ist **eine** Karte mit 12px Radius und `overflow-x: auto`; innen zeichnet die Tabelle nur Trennlinien.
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

# echte VS-Code-Preview in einer separaten Test-Instanz
npm run verify:preview -- --theme=light
npm run verify:preview -- --theme=dark

# verpackte VSIX prüfen
node ../tools/verify-preview.mjs --theme=light --vsix=../markdown-layout-0.3.0.vsix
```

Der Verifier öffnet **eine** Test-Instanz mit eigenem Wegwerf-Profil, liest die berechneten Styles aus der echten Webview, macht Screenshots und schließt das Fenster wieder. Er startet nie eine zweite Test-Instanz parallel.

## Anpassen

Die Farben sind CSS-Variablen und lassen sich über ein eigenes `markdown.styles` überschreiben:

```css
body.vscode-light {
  --md-accent: #b5482a;
  --md-accent-soft: #f7e3dc;
  --md-h2: #9a4f1f;
}
```

Verfügbar: `--md-bg`, `--md-surface`, `--md-ink`, `--md-body`, `--md-muted`, `--md-line`, `--md-accent`, `--md-accent-soft`, `--md-code-bg`, `--md-code-border`, `--md-inline-code-bg`, `--md-table-head-bg`, `--md-h1` bis `--md-h4`, `--md-body-font`, `--md-body-size`, `--md-radius-card`, `--md-radius-small`.

Wer die Warm- oder Teal-Richtung will, kopiert den passenden Token-Block aus `tools/render-variants.mjs`.
