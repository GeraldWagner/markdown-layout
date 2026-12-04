# markdown-layout

Lokale VS-Code-Extension für einen aufgeräumten Markdown-Preview: IBM Plex Sans, eine leichte Farbabstufung der Überschriften, abgerundete Ecken und explizite Spalten. Größen, Zeilenabstand, Seitenhintergrund und Code-Highlighting bleiben die VS-Code-Defaults.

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

- **Default: Cool Teal** — H2 in Petrol, frische Flächen, H1 fast schwarz, H3 türkisgrau.
- **Alternativen:** Editorial Blue (näher am Referenz-Look) und Warm Terracotta (wärmer, cremiger).
- **Varianten:** `examples/03-markdown/variants/compare.html` im Browser öffnen. Dort liegen alle drei Richtungen, jeweils Light und Dark.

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

Verfügbar: `--md-ink`, `--md-body`, `--md-surface`, `--md-tint`, `--md-cell-bg`, `--md-muted`, `--md-line`, `--md-accent`, `--md-accent-soft`, `--md-code-bg`, `--md-code-border`, `--md-inline-code-bg`, `--md-h1` bis `--md-h4`.

Die Flächen-Tokens (`--md-tint`, `--md-cell-bg`, `--md-code-bg`, `--md-inline-code-bg`) sind Alpha-Tints über `color-mix(… transparent)`. Dadurch bleiben sie auf jedem Hintergrund dezent und übernehmen automatisch die Akzentfarbe.

Wer die Warm- oder Teal-Richtung will, kopiert den passenden Token-Block aus `tools/render-variants.mjs`.
