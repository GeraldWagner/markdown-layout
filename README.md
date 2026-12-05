# markdown-layout

![Markdown Layout im dunklen VS-Code-Preview](extension/media/screenshot-dark.png)

*Echter VS-Code-Markdown-Preview mit One Dark Pro: IBM Plex, ruhige Tabellenkarte, grüne Inline-Code-Chips und Diagramm-Lightbox.*

Lokale VS-Code-Extension, die die Design-DNA der Referenz auf den Markdown-Preview überträgt: `bg` + `surface`, IBM Plex Sans für Fließtext und Headlines, IBM Plex Mono für Code, Blau als Akzent und grüne Inline-Code-Chips (`ext-soft`). Dazu kommen Tabellenkarten, eine Diagramm-Lightbox und **eine** dunkle, theme-unabhängige Diagrammkarte pro Diagramm. Ein Klick auf ein `.drawio.svg`-Bild öffnet den draw.io-Editor, der ⤢-Button öffnet die Lightbox; dort führt **✎ Bearbeiten** zurück in den Editor. Das Code-Highlighting in `pre`-Blöcken bleibt theme-eigen (z. B. One Dark Pro). Aufbau und Style-Strings der Diagramme stehen im [Draw.io-Stilführer](docs/drawio-style-guide.md).

| Dark (One Dark Pro) | Light |
|---|---|
| ![Dark](extension/media/screenshot-dark.png) | ![Light](extension/media/screenshot-light.png) |

## Struktur

```
extension/                  Die VS-Code-Extension
  media/                    fonts.css, design.css, preview.js, Screenshots
  media/fonts/              IBM Plex Sans/Serif/Mono, lokal gebündelt (OFL)
  test/                     Node-Tests (assets.test.js)
  scripts/                  install-local.mjs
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
  render-sections.mjs       Multi-Width-Screenshots pro Sektion
  verify-preview.mjs        Prüft die echte VS-Code-Preview per DevTools-Protokoll
  preview-harness/          Test-Extension, die den Preview automatisch öffnet
docs/
  drawio-style-guide.md     Canvas, Palette und Style-Strings für die Diagramme
  superpowers/              Spec, Handover und Implementierungsplan
```

## Extension installieren

```bash
cd extension
npm install
node scripts/install-local.mjs
```

Danach in VS Code: `Cmd+Shift+P` → **Developer: Reload Window**.

Für die Entwicklung: den Repo-Ordner in VS Code öffnen und F5 drücken.

Alternativ als VSIX (lokales Build-Artefakt, nicht im Marketplace):

```bash
cd extension
npx --yes @vscode/vsce package --no-dependencies --out ../markdown-layout-0.13.0.vsix
code --install-extension ../markdown-layout-0.13.0.vsix --force
```

## Design

- **Flächen:** Light: `bg #f3f5f8`, `surface #ffffff`, `line #e3e7ec`, `line-strong #cfd6de`, `accent #1d5ea8`, `accent-soft #e2ebf7`. Dark: `bg #11151b`, `surface #19202a`, `line #2e3845`, `line-strong #3a4757`, `ink #e3e8ef`, `body #d8e0ea`, `muted #98a4b3`, `accent #72a9ea`, `accent-soft #1b2a3d`. Die Dark-Palette ist identisch mit den Diagramm-SVGs.
- **Radius:** 6px für Karten, Code-Blöcke, Tabellen und Bilder; 3px für kleine Elemente wie Inline-Code, `kbd` und Blockquote.
- **Typografie:** IBM Plex Sans 17px/1.7 für Fließtext, H1–H6 und Tabellen, Lesebreite 920px, Absätze auf 80ch begrenzt. IBM Plex Mono für Inline-Code (0.86em). H1 `clamp(30px, 4vw, 42px)`, H2 24px, H3 18px; H4–H6 muted.
- **Inline-Code:** IBM Plex Mono 0.86em, sehr subtiler grüner `ext-soft`-Chip (Light `#f2f8f5`, Dark `color-mix(#6fc499 5%, surface)`), grüner `ext`-Text (Light `#2f7552`, Dark `#9fd6b9`), 1px leicht grün getönter Rahmen (Light 15%, Dark 30%) und `padding: 0.5px 4px 1.5px`. Der Chip hat rechts 3px Abstand (`margin: 0 3px 0 0`); links kommen 3px nur über `:not(:first-child)` hinzu, also wenn etwas davor steht. Am Absatzanfang gibt es keinen linken Versatz.
- **Listen:** Marker von `ol` und `ul` (auch verschachtelt) in warmem Orange: Light `#9a5b12`, Dark `#e2a55c`, High Contrast `var(--vscode-textLink-foreground)`, `font-weight: 600`. Einrückung bleibt `padding-left: 1.5em`.
- **Code-Blöcke:** Navy-`surface` mit `line`-Rahmen und 6px Radius; die Syntaxfarben bleiben theme-eigen (One Dark Pro im Editor). Die Extension setzt dort keine Tokenfarben.
- **Tabellen:** zweischichtige Karte aus `.md-table-wrap` (Rahmen, Radius, Clip) und `.md-table-scroll` (horizontaler Scroll). Die Tabelle nutzt IBM Plex Sans 14px, der Header 13px/muted in Sentence Case auf `surface`, nur horizontale Trennlinien. Unter 720px wird jede Zeile zum Block mit `data-label` aus dem Spaltenkopf.
- **Blockquote:** kein Vollrahmen, stattdessen 2px Accent links und ein `surface`-/Accent-Tint.
- **Trennlinie:** `hr` als 1px `line` bei 80% Deckkraft.
- **Diagramme:** Genau eine dunkle, deckende Karte pro Diagramm (`examples/03-markdown/assets/*.drawio.svg`): Canvas `#19202a`, Rahmen `#2e3845` 2px. Sie ist in Light und Dark identisch — das Light-Theme zeigt bewusst eine dunkle Medienkarte. Keine `-light`-/`-dark`-Varianten und kein Bild-Swap. Ein Klick auf das Bild folgt dem relativen `.drawio.svg`-Pfad und öffnet damit den draw.io-Editor. Canvas, Palette und Style-Strings: [Draw.io-Stilführer](docs/drawio-style-guide.md).
- **Lightbox:** Der ⤢-Button öffnet das Diagramm im Vollbild. Die Lightbox enthält zusätzlich den Link **✎ Bearbeiten**, der dieselbe relative Datei im draw.io-Editor öffnet. Schließen per Button, Escape oder Backdrop; Fokusfalle, inert Hintergrund und Fokus-Rückgabe inklusive.

## Design Description (Draw.io)

Eine dunkle Medienkarte pro Diagramm, editierbar als `.drawio.svg`; dieselbe Datei erscheint in Light und Dark.

- **Canvas:** `#19202a`, Rahmen `#2e3845` 2 px, Seitenhintergrund `#19202a` im `mxGraphModel`, 20-px-Raster, 14-px-Innenabstand, 20-px-Lücken.
- **Typografie:** IBM Plex Sans 13/600 für Titel, 11.5 für Body/Unterzeilen, IBM Plex Mono 10.5 für technische Labels.
- **Knoten:** Standard `surface`/`line`/`ink`; Hub `accent-soft`/`accent`; extern `ext-soft`/`ext`; CMS `cms-soft`/`cms`; dormant `dormant-soft`/`dormant` gestrichelt; Frame `accent` gestrichelt.
- **Kanten:** muted `#98a4b3` 1.4, accent `#72a9ea` 2.2, gestrichelt für externe Pfade.
- **Export:** als `.drawio.svg`, Seitenhintergrund an, keine Light-/Dark-Varianten; eine dunkle Medienkarte bleibt in beiden Themes identisch.

Vollständige Style-Strings, Palette und Export: [Draw.io-Stilführer](docs/drawio-style-guide.md).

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
node ../tools/verify-preview.mjs --theme=light --vsix=../markdown-layout-0.13.0.vsix
```

Der Verifier öffnet **eine** Test-Instanz mit eigenem Wegwerf-Profil, liest die berechneten Styles aus der echten Webview, macht Screenshots und schließt das Fenster wieder. Er startet nie eine zweite Test-Instanz parallel. Aktueller Stand: **18/18 Unit-Tests**; die packaged QA und Installation für 0.13.0 sind noch offen (kein GUI-Lauf in dieser Runde). Screenshots unter `/tmp/ml-preview/real/`.

## Anpassen

Die Farben sind CSS-Variablen und lassen sich über ein eigenes `markdown.styles` überschreiben:

```css
body.vscode-light {
  --md-accent: #b5482a;
  --md-accent-soft: #f7e3dc;
  --md-h2: #9a4f1f;
}
```

Verfügbar: `--md-bg`, `--md-surface`, `--md-ink`, `--md-body`, `--md-muted`, `--md-line`, `--md-accent`, `--md-accent-soft`, `--md-code-bg`, `--md-code-border`, `--md-inline-code-bg`, `--md-inline-code-border`, `--md-inline-code-ink`, `--md-list-marker`, `--md-table-head-bg`, `--md-h1` bis `--md-h4`, `--md-body-font`, `--md-body-size`, `--md-radius-card`, `--md-radius-small`.

Die VS-Code-Einstellungen `markdown.preview.fontFamily` und `markdown.preview.fontSize` werden bewusst überschrieben; eigene Schriften und Größen laufen über `--md-body-font` und `--md-body-size`.

## Grenzen

- Die Syntaxfarben in `pre`-Blöcken gehören dem Theme (z. B. One Dark Pro); die Extension überschreibt bewusst keine Tokenfarben. Nur die Inline-Code-Chips sind grün gefärbt.
- Eine zweite Farbvariante aus der Marketplace-/One-Dark-Vorlage (rote Überschriften, grüne Strings, orange Zahlen) ist am 2026-12-05 **verworfen/vertagt** und aktuell nicht geplant.
- **draw.io-Schrift-Einbettung ist bewusst vertagt** (Nutzerentscheidung 2026-12-05). Die `.drawio.svg`-Dateien werden unverändert geöffnet; es werden keine Schriften in die SVGs eingebettet oder nachträglich verändert.
- Kein eigenes Sidebar-Panel, keine Theme-Auswahl.
- Keine Spezialkomponenten wie Facts-Grid, Chips oder Steps als eigene Syntax.
- Das frühere Spalten-Feature (`::: columns`) wurde am 2026-12-05 **entfernt/vertagt** und ist nicht mehr Teil der Extension.

## Lizenz

MIT, siehe [`LICENSE`](LICENSE). Die gebündelten IBM-Plex-Schriften stehen unter der SIL Open Font License 1.1, siehe [`extension/media/fonts/LICENSE.txt`](extension/media/fonts/LICENSE.txt).
