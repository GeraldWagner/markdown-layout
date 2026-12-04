# Markdown Layout & Design — Design Spec

**Datum:** 2026-12-04
**Status:** Umgesetzt (v0.6, Serif-Test)
**Repo:** `/Users/g-rald/Development/playground/markdown-layout`

## 1. Ziel

Eine lokale VS-Code-Extension, die den eingebauten Markdown-Preview gezielt verfeinert und explizite Spalten im Markdown erlaubt.

Die Extension überträgt die Design-DNA der Vorlage auf den Preview: Seitenhintergrund `bg`, Karten auf `surface`, IBM Plex Serif für den Fließtext, IBM Plex Sans für Headlines, die Referenz-Typografie und Blau als Akzent. Das komplette Code-Highlighting bleibt der VS-Code-Default, ebenso der Editor-Font für Code.

Zusätzlich entstehen drei Beispiele, die denselben Inhalt in drei Formen zeigen:

1. `01-original-html` — sauberer Nachbau der Design-Vorlage als HTML mit Inline-SVG.
2. `02-html-drawio-svg` — derselbe Nachbau, Diagramme als referenzierte `.drawio.svg`.
3. `03-markdown` — derselbe Inhalt als reines Markdown mit `.drawio.svg`-Referenzen, gerendert mit der Extension.

Die Beispiele vergleichen **Inhalt, Struktur und Diagrammtreue**, nicht Pixel-Gleichheit. `01`/`02` zeigen den vollen Referenz-Look; `03` zeigt, was mit Standard-Markdown plus Feinschliff-Schicht daraus wird.

## 2. Nicht-Ziele

- Kein Marketplace-Release, kein `.vsix` in v1.
- Kein eigenes Sidebar-Panel und keine Theme-Auswahl-UI.
- Kein Farbsystem außerhalb der Vorlage. Die Palette kommt aus der Referenz; Abweichungen sind nur die Varianten in Abschnitt 12.
- Keine eigene Code-Typografie und keine eigenen Code-Farben. IBM Plex Serif/Sans/Mono werden lokal gebündelt; Code bleibt der VS-Code-Editor-Font, Highlight.js bleibt Default.
- Keine Spezialkomponenten (Facts-Grid, Chips, Steps, Findings, Panels) als eigene Markdown-Syntax. Im Markdown-Beispiel werden sie zu Tabellen, Listen und Zitaten.
- Keine Editor-Unterstützung (Syntax-Highlighting, Vorschau-Snippets) für `:::`.
- Keine PDF-/HTML-Export-Funktion.
- Keine Abhängigkeit von der draw.io-Desktop-App oder einem MCP-Server.

## 3. Vorlage und Design-DNA

Quelle: `Agent Hub Zielbild - LangChain-Basis.html`.

Aus der Vorlage übernehmen wir nur die Farb-DNA, nicht das komplette Layout. Die Vorlage dient als Referenz für die HTML-Beispiele; die Extension selbst bleibt default-nah.

### 3.1 Referenzpalette

| Token | Light | Dark | Verwendung |
|---|---|---|---|
| `surface` | `#ffffff` | `#19202a` | Flächen in den HTML-Beispielen |
| `muted` | `#586474` | `#98a4b3` | Sekundärtext in den HTML-Beispielen |
| `line` | `#ccd3dc` | `#2e3845` | Rahmen und Trennlinien in den HTML-Beispielen |
| `accent` | `#1d5ea8` | `#72a9ea` | Links und Akzente in den HTML-Beispielen |
| `accent-soft` | `#e2ebf7` | `#1b2a3d` | Inline-Code in den HTML-Beispielen |
| `bg` | `#f3f5f8` | `#11151b` | Nur in den HTML-Beispielen |
| `ext` | `#2f7552` | `#6fc499` | Nur in den HTML-Beispielen |
| `dormant` | `#9a5b12` | `#e2a55c` | Nur in den HTML-Beispielen |
| `cms` | `#6b4aa0` | `#b79be6` | Nur in den HTML-Beispielen |

Das ist die Palette der Vorlage, der HTML-Beispiele und der Extension-Default. Die konkreten Tokens stehen in Abschnitt 5.1.

### 3.2 Typografie

- Fließtext: IBM Plex Serif, lokal als woff2 gebündelt (OFL), 16px/1.65. VS Code setzt `--markdown-font-family` und `--markdown-font-size` immer inline; deshalb verwendet die Extension eigene Tokens `--md-body-font` und `--md-body-size`. Ein eigenes `markdown.styles` kann diese Tokens überschreiben.
- Headlines und Tabellenköpfe: IBM Plex Sans.
- Code: bleibt der VS-Code-Editor-Font (`--vscode-editor-font-family`), Highlight.js bleibt Default.
- Größen: H1 `clamp(28px, 4vw, 40px)`, H2 23px, H3 16px; Fließtext `max-width: 72ch`.
- Überschriften-Hierarchie:
  - H1: Ink, 1px Unterstrich in `--md-line`
  - H2: Referenz-Blau, 1px Unterstrich in `--md-accent-soft`
  - H3: gedämpftes Blaugrau
  - H4–H6: `--md-muted`

### 3.3 Light/Dark

Die Vorlage schaltet über `prefers-color-scheme` und `data-theme`. Im VS-Code-Preview reagiert die Extension stattdessen auf die von VS Code gesetzten Body-Klassen:

- `body.vscode-light`
- `body.vscode-dark`
- `body.vscode-high-contrast`
- `body.vscode-high-contrast-light`

Damit folgt das Design dem VS-Code-Theme, nicht dem Betriebssystem.

## 4. Extension

### 4.1 Dateien

```
extension/
├── package.json
├── extension.js
├── lib/columns.js
├── media/
│   ├── fonts.css
│   ├── design.css
│   ├── columns.css
│   ├── preview.js
│   └── fonts/
│       ├── ibm-plex-sans.woff2
│       ├── ibm-plex-mono-400.woff2
│       ├── ibm-plex-mono-500.woff2
│       └── LICENSE.txt
├── test/columns.test.js
└── scripts/install-local.mjs
```

### 4.2 Manifest

```json
{
  "name": "markdown-layout",
  "displayName": "Markdown Layout & Design",
  "description": "Abgerundete Ecken, Akzentfarben und Spalten für den Markdown-Preview.",
  "version": "0.1.0",
  "publisher": "local",
  "engines": { "vscode": "^1.85.0" },
  "categories": ["Other"],
  "main": "./extension.js",
  "contributes": {
    "markdown.previewStyles": [
      "./media/fonts.css",
      "./media/design.css",
      "./media/columns.css"
    ],
    "markdown.previewScripts": [
      "./media/preview.js"
    ],
    "markdown.markdownItPlugins": true
  },
  "devDependencies": {
    "markdown-it": "^14.0.0"
  },
  "scripts": {
    "test": "node --test test/*.test.js"
  }
}
```

`markdown.markdownItPlugins: true` aktiviert die Extension lazy beim ersten Preview. `markdown.previewStyles` wird nach den eingebauten Styles und vor `markdown.styles` geladen. `markdown.previewScripts` tauscht `.drawio.svg`-Bilder im Dark Mode gegen `*-dark.drawio.svg`, sofern vorhanden.

### 4.3 Einstiegspunkt

`extension.js` exportiert `activate()` und gibt `{ extendMarkdownIt }` zurück. `extendMarkdownIt(md)` registriert die beiden Container `columns` und `column`.

```js
const { extendMarkdownIt } = require('./lib/columns');

function activate() {
  return { extendMarkdownIt };
}

module.exports = { activate };
```

### 4.4 Spalten-Syntax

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

| Schreibweise | Ergebnis |
|---|---|
| `::: columns` | 2 gleich breite Spalten |
| `::: columns 3` | 3 gleich breite Spalten |
| `::: columns 1-2` | 2 Spalten, Verhältnis 1:2 |
| `::: columns 2-1-1` | 3 Spalten, Verhältnis 2:1:1 |

Regeln:

- Eine einzelne Zahl `n` erzeugt `repeat(n, minmax(0, 1fr))`.
- Zwei bis sechs Zahlen mit Bindestrich erzeugen `n1fr n2fr …`.
- `n` und die Verhältniszahlen werden auf `1..12` geklemmt; die Anzahl der Spalten auf `2..6`.
- Alles andere (leer, `0`, `1`, `abc`, negativ) fällt still auf 2 gleiche Spalten zurück.
- `::: column` außerhalb von `::: columns` wird als normaler Block gerendert, ohne Fehler.
- Eine nicht geschlossene Box schließt markdown-it am Dokumentende automatisch.
- Passen weniger oder mehr `::: column`-Blöcke zur deklarierten Anzahl, fließt das CSS-Grid weiter; es gibt keinen Parserfehler.

`markdown-it-container` unterstützt keine verschachtelten Container mit demselben `:::`-Marker: der äußere Block würde am ersten inneren `:::` schließen. Deshalb implementiert `lib/columns.js` eine kleine eigene Block-Rule mit einem Nesting-Zähler. Die Syntax bleibt wie oben; die Extension hat dadurch keine Runtime-Abhängigkeit. `:::`-Zeilen innerhalb eines Code-Fence werden beim Suchen des Container-Endes übersprungen.

### 4.5 Rendering

Die Block-Rule setzt `class` und `style` direkt auf den Tokens; der Renderer ruft `self.renderToken(...)` auf. Dadurch bleiben VS Codes `data-line`-/`code-line`-Attribute für die Editor-Synchronisation erhalten.

Ergebnis:

```html
<div class="md-columns code-line" data-line="12"
     style="grid-template-columns: 1fr 2fr">
  <div class="md-column code-line">…</div>
  <div class="md-column code-line">…</div>
</div>
```

`lib/columns.js` kennt nur Markdown rein und HTML raus. Es importiert weder `vscode` noch CSS und ist damit in Node testbar.

## 5. CSS-Feinschliff

### 5.1 Tokens

Die Extension definiert nur Tokens, die sie tatsächlich braucht, auf den Theme-Klassen:

```css
body.vscode-light {
  --md-bg: #f3f5f8;
  --md-surface: #ffffff;
  --md-ink: #16202c;
  --md-body: #16202c;
  --md-muted: #586474;
  --md-line: #ccd3dc;
  --md-accent: #1d5ea8;
  --md-accent-soft: #e2ebf7;
  --md-h1: #16202c;
  --md-h2: #1d5ea8;
  --md-h3: #3d5a78;
  --md-h4: #586474;
  --md-code-bg: #ffffff;
  --md-code-border: #ccd3dc;
  --md-inline-code-bg: #e2ebf7;
  --md-table-head-bg: #f3f5f8;
}

body.vscode-dark {
  --md-bg: var(--vscode-editor-background);
  --md-surface: color-mix(in srgb, var(--vscode-editor-background) 86%, white 14%);
  --md-ink: var(--vscode-editor-foreground);
  --md-body: var(--vscode-editor-foreground);
  --md-muted: var(--vscode-descriptionForeground);
  --md-line: color-mix(in srgb, var(--vscode-editor-foreground) 22%, transparent);
  --md-accent: #72a9ea;
  --md-accent-soft: color-mix(in srgb, #72a9ea 16%, transparent);
  --md-h1: var(--vscode-editor-foreground);
  --md-h2: #72a9ea;
  --md-h3: #a9c3e0;
  --md-h4: var(--vscode-descriptionForeground);
  --md-code-bg: color-mix(in srgb, var(--vscode-editor-background) 86%, white 14%);
  --md-code-border: color-mix(in srgb, var(--vscode-editor-foreground) 18%, transparent);
  --md-inline-code-bg: color-mix(in srgb, var(--vscode-editor-foreground) 10%, transparent);
  --md-table-head-bg: var(--vscode-editor-background);
}
```

`body.vscode-high-contrast` und `body.vscode-high-contrast-light` mappen dieselben Tokens auf `--vscode-*`-Variablen, damit hoher Kontrast erhalten bleibt.

### 5.2 Grundregel

**Nicht anfassen:** Code-Textfarben, Highlight.js-Tokenfarben, Copy-Button, die VS-Code-Editor-Schrift für Code.

**Anfassen:** Seitenhintergrund (`bg`), Kartenflächen (`surface`), `font-family` (IBM Plex Sans mit VS-Code-Fallback), Überschriftenfarben und -größen, `border-radius`, `border-color`, Tabellenkopf, Akzentfarbe von Links und Zitatkanten.

### 5.3 Element-Mapping

| Element | Änderung |
|---|---|
| Body | `background: var(--md-bg)`, `color: var(--md-body)`, `font-family: var(--markdown-font-family, "IBM Plex Serif", …)`, `font-size: var(--markdown-font-size, 16px)`, `line-height: 1.65` |
| `.markdown-body` | `max-width: 1120px`, zentriert, `padding: 40px clamp(16px, 4vw, 40px) 72px` |
| `h1`–`h6` | `font-family: "IBM Plex Sans", …` |
| `h1` | `font-size: clamp(28px, 4vw, 40px)`, `color: var(--md-h1)`, 1px Unterstrich in `--md-line` |
| `h2` | `font-size: 23px`, `color: var(--md-h2)`, 1px Unterstrich in `--md-accent-soft` |
| `h3` | `font-size: 16px`, `color: var(--md-h3)` |
| `h4`–`h6` | `color: var(--md-h4)` |
| `p` | `max-width: 72ch` |
| `a` | `color: var(--md-accent)` |
| `code` inline | `background: var(--md-inline-code-bg)`, `color: var(--md-ink)`, `padding: 1px 5px`, `border-radius: 3px` |
| `pre` | `background: var(--md-code-bg)`, `border: 1px solid var(--md-code-border)`, `border-radius: 6px`, `overflow: hidden`; Textfarben und Highlight.js bleiben Default |
| `pre code` | kein eigener Hintergrund, kein zusätzliches Padding |
| `blockquote` | `background: var(--md-surface)`, `border: 1px solid var(--md-line)`, `border-left: 3px solid var(--md-accent)`, `border-radius: 6px`, `padding: 12px 16px` |
| `.md-table-wrap` | eine Card: `border: 1px solid var(--md-line)`, `border-radius: var(--md-radius-card)`, `background: var(--md-surface)`, `overflow-x: auto` |
| `table` | `border-collapse: separate; border-spacing: 0`, transparent; nur innere Trennlinien, keine Außenkanten |
| `thead th` | `background: var(--md-table-head-bg)`, `color: var(--md-h3)`, `font-family: "IBM Plex Sans", …`, 13px, Sentence Case, `font-weight: 600` |
| `tbody td` | `background: var(--md-surface)` |
| `hr` | `border-color: var(--md-line)` |
| `img` | `border-radius: 6px` |
| `kbd` | `border-radius: 3px`, `border: 1px solid var(--md-line)` |
| `details` | `background: var(--md-surface)`, `border: 1px solid var(--md-line)`, `border-radius: 6px`, `padding: 8px 12px` |
| `mark` | `background: var(--md-accent-soft)`, `color: inherit` |

Der Wrapper `.md-table-wrap` besitzt Rahmen, Radius und Scroll-Container. Die Tabelle selbst zeichnet nur vertikale und horizontale Trennlinien zwischen den Zellen; Außenkanten und gerundete Eckzellen entfallen. `media/preview.js` legt den Wrapper um jede Tabelle.

### 5.4 Spalten-CSS

```css
.md-columns {
  display: grid;
  gap: 20px;
  align-items: start;
  margin: 1.25em 0;
}

.md-column {
  min-width: 0;
}

.md-column > :first-child { margin-top: 0; }
.md-column > :last-child  { margin-bottom: 0; }

@media (max-width: 720px) {
  .md-columns { grid-template-columns: 1fr !important; }
}
```

`min-width: 0` verhindert, dass lange Code-Zeilen das Grid sprengen. Unter 720px Breite klappen die Spalten untereinander. Das `!important` ist nötig, weil die Spaltenanzahl als Inline-Style auf dem Element steht.

### 5.5 Override-Punkt

Alle Tokens sind CSS-Variablen. Ein Nutzer kann sie in seinem eigenen `markdown.styles` überschreiben, ohne die Extension zu ändern. Die README dokumentiert die Variablen.

## 6. Beispiele

### 6.1 `examples/01-original-html`

Eigenständiger, sauberer Nachbau der Vorlage:

- `index.html` + `styles.css`
- Komponenten: Header mit Eyebrow/H1/Lede/Meta, Facts-Grid, Sektionen, Panels, Zwei-Spalten-Blöcke, Tabellen, Chips, Steps, Findings, Footer
- Drei Diagramme als Inline-SVG im HTML, mit den CSS-Variablen der Vorlage gestylt
- IBM Plex Sans/Mono über Google Fonts, wie in der Vorlage
- Schaltet Light/Dark über `prefers-color-scheme` und `data-theme="light|dark"`

### 6.2 `examples/02-html-drawio-svg`

Gleiche Seite, gleiche Komponenten, gleiches CSS. Unterschied:

- Die drei Diagramme sind keine Inline-SVGs mehr, sondern `<img>`- bzw. `<picture>`-Referenzen auf `assets/*.drawio.svg`.
- Für Light/Dark liegen je Diagramm zwei Dateien vor (`*-light.drawio.svg`, `*-dark.drawio.svg`); `<picture>` wählt per `prefers-color-scheme`.
- Der Vergleich zeigt: referenzierte SVGs können keine CSS-Variablen der Seite erben, deshalb sind gebackene Farben und ein Light/Dark-Paar nötig.

### 6.3 `examples/03-markdown`

`index.md` enthält ausschließlich:

- Standard-Markdown
- die `::: columns`-Erweiterung der Extension
- Bildreferenzen auf `assets/*.drawio.svg`

Kein HTML, keine Inline-SVGs, keine `<picture>`-Elemente. Die Spezialkomponenten werden übersetzt:

| Vorlage | Markdown-Pendant |
|---|---|
| Facts-Grid | Tabelle mit zwei Spalten |
| Chips | Inline-Code oder fettes Label |
| Steps | geordnete Liste |
| Findings | `###`-Überschrift + Absatz |
| Panels | Blockquote |
| Zwei-Spalten-Blöcke | `::: columns` + `::: column` |
| Diagramme | `![…](assets/….drawio.svg)` |

Weil `<img>`-SVGs die Theme-Variablen nicht erben, liegt neben jedem Diagramm eine `*-dark.drawio.svg`. Das Markdown referenziert nur die helle Datei; `media/preview.js` tauscht im Dark Mode auf die dunkle Variante und fällt bei fehlender Datei auf die helle zurück. Die Extension gibt Bildern nur abgerundete Ecken, keinen eigenen Rahmen.

## 7. draw.io-SVG-Erzeugung

`tools/make-diagrams.mjs` ist ein dependency-freies Node-ESM-Skript. Es definiert die drei Diagramme (Systemlandschaft, Harness-Schleife, Ingestion-Pipeline) als Datenstruktur aus Nodes und Edges und erzeugt daraus:

- `examples/01-original-html/diagrams/*.svg` — eigenständige SVGs, die inline eingebettet werden
- `examples/02-html-drawio-svg/assets/*-light.drawio.svg` und `*-dark.drawio.svg`
- `examples/03-markdown/assets/*.drawio.svg` und `*-dark.drawio.svg`

Jede `.drawio.svg` besteht aus:

1. einem gerenderten SVG-Body mit den sichtbaren Knoten, Kanten und Labels,
2. einem `content`-Attribut auf dem Root-`<svg>`, das das XML-escapte `<mxfile>` mit `<mxGraphModel>` enthält.

Die Markdown-Varianten enthalten zusätzlich zwei Gruppen (`md-theme-light`/`md-theme-dark`) und eine `@media (prefers-color-scheme: dark)`-Regel. Dadurch schaltet das Diagramm auch ohne Preview-Script korrekt.

Das XML ist unkomprimiert, enthält die Pflichtzellen `<mxCell id="0"/>` und `<mxCell id="1" parent="0"/>`, eindeutige IDs, `vertex="1"` für Knoten und `edge="1"` für Kanten. Damit lässt sich jede Datei unter `app.diagrams.net` öffnen und weiterbearbeiten, ohne lokale draw.io-Installation.

Das Skript ist deterministisch: gleiche Eingabe erzeugt byte-gleiche Ausgabe. Ein `--check`-Modus prüft, ob alle erwarteten Dateien existieren und das `content`-Attribut wohlgeformtes XML enthält.

## 8. Tests

`extension/test/columns.test.js` nutzt `node:test` und `node:assert`. Getestet wird das Plugin mit einer echten `markdown-it`-Instanz:

1. `::: columns` erzeugt `md-columns` mit `grid-template-columns: repeat(2, minmax(0, 1fr))`.
2. `::: columns 3` erzeugt drei gleiche Spalten.
3. `::: columns 1-2` erzeugt `1fr 2fr`.
4. `::: columns 2-1-1` erzeugt `2fr 1fr 1fr`.
5. Ungültige Argumente (`0`, `1`, `abc`, leer, negativ) fallen auf zwei gleiche Spalten zurück.
6. Mehr als sechs Verhältnis-Teile werden auf sechs geklemmt.
7. Markdown in den Spalten (Listen, Code-Fences, Links) wird korrekt gerendert.
8. `::: column` außerhalb von `::: columns` erzeugt keinen Fehler.
9. Eine nicht geschlossene Box wird am Dokumentende geschlossen.
10. Der Renderer verwendet `self.renderToken` und verwirft von markdown-it gesetzte Attribute nicht.
11. Ein `:::` innerhalb eines Code-Fence schließt den Container nicht vorzeitig.

Der Test prüft keine VS-Code-Interna. Dafür gibt es `tools/verify-preview.mjs`: Es startet genau eine VS-Code-Testinstanz mit Wegwerf-Profil, öffnet den echten Preview, liest die berechneten Styles aus der Webview und prüft Light/Dark, Fonts, Tabellenkarte, Spalten und schmale Breiten. Screenshots und Report landen unter `/tmp/ml-preview/real/`.

```bash
cd extension
npm test
npm run verify:preview -- --theme=light
npm run verify:preview -- --theme=dark
```

## 9. Verteilung und Entwicklung

### 9.1 Entwicklung

```bash
cd markdown-layout/extension
npm install
```

In VS Code den Ordner `markdown-layout` öffnen, F5 drücken, im Extension Development Host `examples/03-markdown/index.md` öffnen und `Cmd+Shift+V` drücken.

### 9.2 Dauerhafte lokale Installation

```bash
ln -s /Users/g-rald/Development/playground/markdown-layout/extension \
      ~/.vscode/extensions/local.markdown-layout
```

Danach `Cmd+Shift+P` → **Developer: Reload Window**. Entfernen:

```bash
rm ~/.vscode/extensions/local.markdown-layout
```

`extension/scripts/install-local.mjs` kapselt denselben Schritt, prüft ob das Ziel existiert, und bietet `--copy` als Fallback, falls VS Code dem Symlink nicht folgt.

### 9.3 Git

Das Repo wird in `markdown-layout/` initialisiert. `.gitignore` enthält `node_modules/`, `.DS_Store` und `*.log`. Die Spec wird als erster Commit eingecheckt.

## 10. Abnahmekriterien

1. `npm test` in `extension/` läuft grün.
2. F5 startet den Extension Development Host ohne Fehler.
3. `examples/03-markdown/index.md` zeigt im Preview den Referenz-Look: `bg` + `surface`, IBM Plex, blaue H2, abgerundete Code-Blöcke, Tabellen und Zitate; das Code-Highlighting bleibt unverändert.
4. Ein Wechsel des VS-Code-Themes wechselt die Akzent- und Rahmenfarben korrekt.
5. `::: columns 1-2` zeigt zwei Spalten im Verhältnis 1:2; unter 720px klappen sie untereinander.
6. Der Copy-Button auf Code-Blöcken funktioniert weiter.
7. `examples/01-original-html/index.html` und `examples/02-html-drawio-svg/index.html` sehen bei gleicher Fensterbreite praktisch gleich aus.
8. Alle `.drawio.svg` lassen sich unter `app.diagrams.net` öffnen und zeigen das erwartete Diagramm.
9. `examples/03-markdown/index.md` enthält kein HTML und kein Inline-SVG.
10. Die Symlink-Installation macht den Feinschliff nach einem Reload im normalen VS Code sichtbar.
11. Die Preview-Konsole zeigt keine Fehler.

## 11. Annahmen

- `::: columns` gilt als „Markdown" im Sinne der Vorgabe „nur Markdown und drawio.svg". Verboten sind rohe HTML-Blöcke und Inline-SVGs. Falls `:::` ebenfalls ausgeschlossen sein soll, kann das Markdown-Beispiel die Spalten nicht zeigen.
- Die Markdown-Diagramme enthalten beide Paletten im selben SVG (Light/Dark-Gruppen, `prefers-color-scheme`). `media/preview.js` tauscht zusätzlich auf `*-dark.drawio.svg`, falls das Script geladen ist. Das Markdown selbst bleibt bei einer Referenz.
- Die Extension fügt kein Sidebar-Panel hinzu. Sie erscheint in der Extensions-Liste und verändert den Markdown-Preview.
- Die Extension übernimmt die Referenz-DNA (IBM Plex, `bg` + `surface`, 1120px). Die HTML-Beispiele zeigen denselben Look mit den vollen Spezialkomponenten; das Markdown-Beispiel zeigt die realistische Reduktion auf Standard-Markdown.

## 12. Design-Varianten

Unter `examples/03-markdown/variants/compare.html` liegen drei Richtungen als Live-Iframes, jeweils Light und Dark:

- **A — Reference Blue (Default):** die DNA der Vorlage: `bg` + `surface`, Ink, Blau, IBM Plex.
- **B — Cool Teal:** kühler Teal-Akzent, frische Flächen, H2 in Petrol.
- **C — Warm Terracotta:** wärmerer Akzent, cremige Flächen, H2 in Terrakotta.

Die Varianten sind reine Token-Overrides. Wer eine andere Richtung will, kopiert den Block aus `tools/render-variants.mjs` in ein eigenes `markdown.styles` oder ändert die Tokens in `media/design.css`.
