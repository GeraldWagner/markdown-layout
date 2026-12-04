# markdown-layout

Lokale VS-Code-Extension für einen aufgeräumten Markdown-Preview: abgerundete Ecken, Akzentfarben und explizite Spalten. Die VS-Code-Defaults bleiben die Basis; Schrift, Seitenhintergrund und Code-Highlighting werden nicht ersetzt.

## Struktur

```
extension/                  Die VS-Code-Extension
examples/
  01-original-html/         Referenz-Nachbau mit Inline-SVG
  02-html-drawio-svg/       Derselbe Nachbau, Diagramme als .drawio.svg
  03-markdown/              Markdown + .drawio.svg, gerendert mit der Extension
tools/
  make-diagrams.mjs         Erzeugt die .drawio.svg aus Node-/Edge-Modellen
  build-examples.mjs        Baut 01 und 02 aus der Referenz-HTML
  render-preview.mjs        Rendert 03 als statische HTML-Vorschau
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

## Beispiele ansehen

- `examples/01-original-html/index.html` und `examples/02-html-drawio-svg/index.html` direkt im Browser öffnen.
- `examples/03-markdown/index.md` in VS Code öffnen und `Cmd+Shift+V` drücken.

## Neu erzeugen

```bash
node tools/make-diagrams.mjs
node tools/build-examples.mjs
node tools/render-preview.mjs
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
}
```

Verfügbar: `--md-surface`, `--md-muted`, `--md-line`, `--md-accent`, `--md-accent-soft`.
