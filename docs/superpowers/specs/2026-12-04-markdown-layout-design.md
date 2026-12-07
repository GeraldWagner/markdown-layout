# Markdown Layout & Design — Design Spec

**Datum:** 2026-12-04
**Status:** Quellstand v0.16.0 (Light/White-Basis + Dark-Variante je Diagramm, Preview-Theme `markdownLayout.previewTheme`, Bildklick öffnet die angezeigte Datei in draw.io, ⤢ öffnet die Lightbox, Lightbox **✎ Bearbeiten**); VSIX, Installation und packaged QA folgen dem Handoff.
**Repo:** `/Users/g-rald/Development/playground/markdown-layout`

> **Spalten-Feature am 2026-12-05 entfernt/vertagt.** Alle `:::`-Container,
> `lib/columns.js`, `media/columns.css` und die Spalten-Tests sind gelöscht.
> Die folgenden Abschnitte zu Spalten (4.3–4.5, 5.4, Teile von 6.3, 10, 11)
> sind **historisch** und beschreiben nicht mehr den aktuellen Stand.

## 1. Ziel

Eine lokale VS-Code-Extension, die den eingebauten Markdown-Preview gezielt verfeinert.

Die Extension überträgt die Design-DNA der Vorlage auf den Preview: Seitenhintergrund `bg`, Karten auf `surface`, IBM Plex Serif für den Fließtext, IBM Plex Sans für Headlines, die Referenz-Typografie und Blau als Akzent. Das komplette Code-Highlighting bleibt der VS-Code-Default, ebenso der Editor-Font für Code.

Zusätzlich entstehen drei Beispiele, die denselben Inhalt in drei Formen zeigen:

1. `01-original-html` — sauberer Nachbau der Design-Vorlage als HTML mit Inline-SVG.
2. `02-html-drawio-svg` — derselbe Nachbau, Diagramme als referenzierte `.drawio.svg`.
3. `03-markdown` — derselbe Inhalt als reines Markdown mit `.drawio.svg`-Referenzen, gerendert mit der Extension.

Die Beispiele vergleichen **Inhalt, Struktur und Diagrammtreue**, nicht Pixel-Gleichheit. `01`/`02` zeigen den vollen Referenz-Look; `03` zeigt, was mit Standard-Markdown plus Feinschliff-Schicht daraus wird.

## 2. Nicht-Ziele

- Kein Marketplace-Release. Das `.vsix` ist ein lokales Build-Artefakt.
- Kein eigenes Sidebar-Panel und keine Theme-Auswahl-UI.
- Kein Farbsystem außerhalb der Vorlage. Die Palette kommt aus der Referenz; Abweichungen sind nur die Varianten in Abschnitt 12.
- Keine eigene Code-Typografie und keine eigenen Code-Farben. IBM Plex Serif/Sans/Mono werden lokal gebündelt; Code bleibt der VS-Code-Editor-Font, Highlight.js bleibt Default.
- Keine Spezialkomponenten (Facts-Grid, Chips, Steps, Findings, Panels) als eigene Markdown-Syntax. Im Markdown-Beispiel werden sie zu Tabellen, Listen und Zitaten.
- Keine Editor-Unterstützung (Syntax-Highlighting, Vorschau-Snippets) für `:::`.
- Keine PDF-/HTML-Export-Funktion.
- Keine Abhängigkeit von der draw.io-Desktop-App oder einem MCP-Server.
- Keine draw.io-Schrift-Einbettung. Die `.drawio.svg`-Dateien werden unverändert an den draw.io-Editor übergeben; Font-Embedding ist am 2026-12-05 bewusst vertagt (Nutzerentscheidung).

## 3. Vorlage und Design-DNA

Quelle: `Agent Hub Zielbild - LangChain-Basis.html`.

Aus der Vorlage übernehmen wir nur die Farb-DNA, nicht das komplette Layout. Die Vorlage dient als Referenz für die HTML-Beispiele; die Extension selbst bleibt default-nah.

### 3.1 Referenzpalette

| Token | Light | Dark | Verwendung im Preview |
|---|---|---|---|
| `bg` | `#f7f3e9` (warmes Papier) | `#11151b` | Seitenhintergrund |
| `surface` | `#ffffff` | `#19202a` | Karten, Tabellenbody, Code, Blockquote, Bilder |
| `ink` | `#16202c` | `#e3e8ef` | Fließtext und Titel |
| `body` | `#16202c` | `#d8e0ea` | Fließtext |
| `muted` | `#586474` | `#98a4b3` | Sekundärtext, Tabellenkopf |
| `line` | `#e4dccb` | `#2e3845` | Rahmen und Trennlinien |
| `line-strong` | `#d2c8b5` | `#3a4757` | Tabellen-Trennlinien |
| `accent` | `#1d5ea8` | `#72a9ea` | H1/H2, Links, Fokus-Outline, Akzentkanten |
| `accent-soft` | `#e2ebf7` | `#1b2a3d` | H2-Unterstrich, `mark`, `aside` |
| `inline-code-bg` | `#f2f8f5` | `color-mix(in srgb, #6fc499 5%, var(--md-surface))` | Inline-Code-Chip (subtile grüne `ext`-Palette) |
| `inline-code-border` | `color-mix(in srgb, #2f7552 15%, transparent)` | `color-mix(in srgb, #9fd6b9 30%, transparent)` | Leichter grüner Chip-Rahmen |
| `inline-code-ink` | `#2f7552` | `#9fd6b9` | Inline-Code-Text (grüne `ext`-Palette) |
| `list-marker` | `#d98b6d` | `#e2a55c` | `ol`-/`ul`-Marker, pastelliges Terrakotta |
| `frontmatter-line` | `#cbb7df` | `var(--md-line)` | Lila Trennlinien der Frontmatter-Tabelle |
| `table-head-bg` | `#ffffff` | `#19202a` | Tabellenkopf |

Zusätzlich nutzen die HTML-Beispiele `ext`, `dormant` und `cms`. Im Preview
werden `ext` als grüne Inline-Code-Palette (`ext-soft`-Chip, `ext`-Text und
-Rahmen) und `dormant` als warmes Orange für Listen-Marker verwendet. `cms`
hat im Preview keine Entsprechung. Die konkreten Tokens stehen in
Abschnitt 5.1.

### 3.2 Typografie

- Fließtext: IBM Plex Serif, lokal als woff2 gebündelt (OFL), 17px/1.7. VS Code setzt `--markdown-font-family` und `--markdown-font-size` immer inline; deshalb verwendet die Extension eigene Tokens `--md-body-font` und `--md-body-size`. Ein eigenes `markdown.styles` kann diese Tokens überschreiben.
- Headlines und Tabellen: IBM Plex Sans. Inline-Code: IBM Plex Mono mit 0.86em.
- Code-Blöcke: bleiben beim VS-Code-Editor-Font (`--vscode-editor-font-family`), Highlight.js bleibt Default.
- Größen: H1 `clamp(30px, 4vw, 42px)`, H2 24px, H3 18px; Lesebreite 920px, Fließtext `max-width: 80ch`.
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
├── .vscodeignore
├── LICENSE
├── media/
│   ├── fonts.css
│   ├── design.css
│   ├── preview.js
│   ├── screenshot-dark.png
│   ├── screenshot-light.png
│   └── fonts/
│       ├── ibm-plex-sans.woff2
│       ├── ibm-plex-mono-400.woff2
│       ├── ibm-plex-mono-500.woff2
│       └── LICENSE.txt
├── test/assets.test.js
└── scripts/install-local.mjs
```

### 4.2 Manifest

```json
{
  "name": "markdown-layout",
  "displayName": "Markdown Layout & Design",
  "description": "Referenz-Design für den VS-Code-Markdown-Preview: IBM Plex, ruhige Tabellen, grüne Inline-Codes, Diagramm-Lightbox und draw.io-Bearbeitung.",
  "version": "0.12.0",
  "publisher": "local",
  "license": "MIT",
  "engines": { "vscode": "^1.85.0" },
  "categories": ["Other"],
  "contributes": {
    "markdown.previewStyles": [
      "./media/fonts.css",
      "./media/design.css"
    ],
    "markdown.previewScripts": [
      "./media/preview.js"
    ]
  },
  "devDependencies": {
    "markdown-it": "^14.0.0"
  },
  "scripts": {
    "test": "node --test test/*.test.js",
    "verify:preview": "node ../tools/verify-preview.mjs"
  }
}
```

`markdown.previewStyles` wird nach den eingebauten Styles und vor `markdown.styles` geladen. `markdown.previewScripts` legt die zweischichtige Tabellenkarte an, wickelt Diagramme in Bearbeiten-Links und steuert die Lightbox (Öffnen, Schließen, Fokus). Das Diagrammbild ist seit 0.12.0 theme-unabhängig; es gibt keinen Light-/Dark-Swap mehr. Seit 0.11.0 gibt es keinen `main`-Einstieg und keine `markdownItPlugins` mehr.

### 4.3 Einstiegspunkt (historisch)

> Spalten-Feature am 2026-12-05 entfernt/vertagt. `extension.js` und
> `lib/columns.js` existieren nicht mehr.

`extension.js` exportierte `activate()` und gab `{ extendMarkdownIt }` zurück. `extendMarkdownIt(md)` registrierte die beiden Container `columns` und `column`.

```js
const { extendMarkdownIt } = require('./lib/columns');

function activate() {
  return { extendMarkdownIt };
}

module.exports = { activate };
```

### 4.4 Spalten-Syntax (historisch)

> Spalten-Feature am 2026-12-05 entfernt/vertagt. Die Syntax wird nicht mehr
> unterstützt.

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

### 4.5 Rendering (historisch)

> Spalten-Feature am 2026-12-05 entfernt/vertagt.

Die Block-Rule setzte `class` und `style` direkt auf den Tokens; der Renderer ruft `self.renderToken(...)` auf. Dadurch bleiben VS Codes `data-line`-/`code-line`-Attribute für die Editor-Synchronisation erhalten.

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
  --md-bg: #f7f3e9;
  --md-surface: #ffffff;
  --md-ink: #16202c;
  --md-body: #16202c;
  --md-muted: #586474;
  --md-line: #e4dccb;
  --md-accent: #1d5ea8;
  --md-accent-soft: #e2ebf7;
  --md-h1: #1d5ea8;
  --md-h2: #1d5ea8;
  --md-h3: #3d5a78;
  --md-h4: #586474;
  --md-code-bg: #ffffff;
  --md-code-border: #e4dccb;
  --md-inline-code-bg: #f2f8f5;
  --md-inline-code-border: color-mix(in srgb, #2f7552 15%, transparent);
  --md-inline-code-ink: #2f7552;
  --md-list-marker: #d98b6d;
  --md-frontmatter-line: #cbb7df;
  --md-table-head-bg: #ffffff;
}

body.vscode-dark {
  /* Referenzpalette, identisch mit den Diagramm-SVGs. */
  --md-bg: #11151b;
  --md-surface: #19202a;
  --md-ink: #e3e8ef;
  --md-body: #d8e0ea;
  --md-muted: #98a4b3;
  --md-line: #2e3845;
  --md-accent: #72a9ea;
  --md-accent-soft: #1b2a3d;
  --md-h1: #72a9ea;
  --md-h2: #72a9ea;
  --md-h3: #a9c3e0;
  --md-h4: #98a4b3;
  --md-code-bg: #19202a;
  --md-code-border: #2e3845;
  --md-inline-code-bg: color-mix(in srgb, #6fc499 5%, var(--md-surface));
  --md-inline-code-border: color-mix(in srgb, #9fd6b9 30%, transparent);
  --md-inline-code-ink: #9fd6b9;
  --md-list-marker: #e2a55c;
  --md-table-head-bg: #11151b;
}
```

Zusätzlich setzt `.vscode-body` `--md-radius-card: 6px`, `--md-radius-small: 3px`, `--md-body-font` und `--md-body-size: 17px`. Die Dark-Werte stehen auch als Fallback auf `.vscode-body`, falls die Theme-Klasse fehlt; dazu gehören dieselben grünen Inline-Code-Tokens (`#6fc499`-Mix, `#9fd6b9`-Border, `#9fd6b9`) und `--md-list-marker: #e2a55c`.

`body.vscode-high-contrast` und `body.vscode-high-contrast-light` mappen dieselben Tokens auf `--vscode-*`-Variablen, damit hoher Kontrast erhalten bleibt. Für Inline-Code sind das `--vscode-editor-background` (Chip), `--md-line` (Border) und `--vscode-editor-foreground` (Ink).

### 5.2 Grundregel

**Nicht anfassen:** Code-Textfarben in `pre code`, Highlight.js-/Theme-Tokenfarben, Copy-Button, die VS-Code-Editor-Schrift für Code.

**Anfassen:** Seitenhintergrund (`bg`), Kartenflächen (`surface`), `font-family` (IBM Plex Sans mit VS-Code-Fallback), Überschriftenfarben und -größen, `border-radius`, `border-color`, Tabellenkopf, Akzentfarbe von Links und Zitatkanten, Hintergrund/Text/Rahmen der Inline-Code-Chips, Markerfarbe der Listen.

Die Syntaxfarben in Code-Blöcken bleiben im Modus `auto` bewusst theme-eigen.
Mit One Dark Pro im Editor liefert das Theme auch die Tokenfarben im Preview;
die Extension setzt dort nur Fläche, Rahmen und Typografie, keine Tokenfarben.
Seit 0.15.0 gilt eine bewusste Ausnahme für `markdownLayout.previewTheme:
light|dark`: Dann folgen auch Code-Fläche und eine kompakte preview-eigene
Token-Palette dem erzwungenen Preview-Theme. Sonst wären z. B. One-Dark-Pro-
Token auf einer weißen Code-Karte unlesbar. `.hljs-*`-Overrides sind
ausschließlich unter `body.md-force-light`/`md-force-dark` erlaubt.
Die grünen Inline-Code-Tokens gelten ausschließlich für Backtick-Chips
(`:not(pre) > code`), nicht für `pre code`. Der Chip hat rechts 3px Abstand;
links kommt derselbe Abstand nur über `:not(:first-child)` hinzu. CSS kann
keine vorangehenden Textknoten inspizieren, daher ist das die Approximation
für „nur wenn etwas davor steht“: Am Anfang eines Blocks sitzt der Chip
bündig, mitten im Satz trennt bereits das natürliche Leerzeichen.

### 5.3 Element-Mapping

| Element | Änderung |
|---|---|
| Body | `background: var(--md-bg)`, `color: var(--md-body)`, `font-family: var(--md-body-font)`, `font-size: var(--md-body-size)`, `line-height: 1.7` |
| `.markdown-body` | `max-width: 920px`, zentriert, `padding: 40px clamp(20px, 4vw, 44px) 80px` |
| `h1`–`h6` | `font-family: "IBM Plex Sans", …` |
| `h1` | `font-size: clamp(30px, 4vw, 42px)`, `color: var(--md-h1)`, 1px Unterstrich in `--md-line` |
| `h2` | `font-size: 24px`, `color: var(--md-h2)`, 1px Unterstrich in `--md-accent-soft` |
| `h3` | `font-size: 18px`, `color: var(--md-h3)` |
| `h4`–`h6` | `color: var(--md-h4)` |
| `p` | `max-width: 80ch` |
| `a` | `color: var(--md-accent)` |
| `code` inline | `font-family: "IBM Plex Mono", …`, `font-size: 0.86em`, `background: var(--md-inline-code-bg)` (subtiles grünes `ext-soft`), `color: var(--md-inline-code-ink)` (grünes `ext`), `border: 1px solid var(--md-inline-code-border)` (leicht grün getönt), `border-radius: 3px`, `padding: 0.5px 4px 1.5px`, `margin: 0 3px 0 0`; links zusätzlich 3px nur bei `:not(:first-child)`, also wenn etwas davor steht. Am Absatzanfang kein linker Versatz. |
| `li::marker` | `color: var(--md-list-marker)` (warmes `dormant`-Orange), `font-weight: 600`; gilt für `ol` und `ul`, verschachtelte Listen erben; `ul`/`ol` behalten `padding-left: 1.5em` |
| `pre` | `background: var(--md-code-bg)`, `border: 1px solid var(--md-code-border)`, `border-radius: 6px`, `overflow: auto`; Textfarben und Highlight.js bleiben Default |
| `pre code` | kein eigener Hintergrund, kein zusätzliches Padding, `white-space: pre` |
| `blockquote` | kein Vollrahmen; `border-left: 2px solid var(--md-accent)`, `background` als Surface-/Accent-Tint, `border-radius: 3px`, `padding: 14px 18px` |
| `.md-table-wrap` | äußere Karte: `border: 1px solid var(--md-line)`, `border-radius: var(--md-radius-card)`, `background: var(--md-surface)`, `overflow: hidden` |
| `.md-table-scroll` | innerer Scrollcontainer: `overflow-x: auto`, `-webkit-overflow-scrolling: touch` |
| `table` | `border-collapse: separate; border-spacing: 0`, transparent, `min-width: 720px`, IBM Plex Sans 14px; nur horizontale Trennlinien, keine Außenkanten |
| `thead th` | `background: var(--md-table-head-bg)`, `color: var(--md-muted)`, IBM Plex Sans, 12px, uppercase, `letter-spacing: 0.06em`, `font-weight: 600` |
| `tbody td` | `background: var(--md-surface)`, `color: var(--md-body)` |
| `hr` | 1px `--md-line` bei 80% Deckkraft, kein Border |
| `img` | `border-radius: 6px` |
| `.md-figure img` | `min-width: 760px`, `width: 100%`, `cursor: pointer` (Klick öffnet draw.io); auf schmalen Screens 520px |
| `.md-figure .md-diagram-link` | umschließt das Bild, `display: block`, `text-decoration: none`, `href`/`data-href` = relative `data-src` |
| `.md-lightbox` | fixes Overlay, `display: grid` bei `.is-open`, Backdrop-Blur; Bild max. 96vw/88vh, Close-Button, Bearbeiten-Link, Fokusfalle |
| `.md-lightbox-edit` | expliziter Link **✎ Bearbeiten** oben links, oberflächenfarbene Karte, Accent-Rahmen bei Hover |
| `kbd` | `border-radius: 3px`, `border: 1px solid var(--md-line)` |
| `details` | `background: var(--md-surface)`, `border: 1px solid var(--md-line)`, `border-radius: 6px`, `padding: 8px 12px` |
| `mark` | `background: var(--md-accent-soft)`, `color: inherit` |

Der Wrapper `.md-table-wrap` besitzt Rahmen, Radius und Clip; `.md-table-scroll` übernimmt den horizontalen Scroll. Die Tabelle selbst zeichnet nur horizontale Trennlinien; Außenkanten und gerundete Eckzellen entfallen. `media/preview.js` legt beide Ebenen um jede Tabelle und setzt `data-label` aus den Header-Zellen. Unter 720px werden Header und Zellen zu Blöcken, der Header wird ausgeblendet.

### 5.4 Spalten-CSS (historisch)

> Spalten-Feature am 2026-12-05 entfernt/vertagt. `media/columns.css` ist
> gelöscht.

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

@media (max-width: 860px) {
  .md-columns { grid-template-columns: 1fr !important; }
}
```

`min-width: 0` verhindert, dass lange Code-Zeilen das Grid sprengen. Unter 860px Breite klappen die Spalten untereinander. Das `!important` ist nötig, weil die Spaltenanzahl als Inline-Style auf dem Element steht.

### 5.5 Diagramm-Klick, Lightbox und Bearbeiten

`media/preview.js` unterscheidet zwei Aktionen pro Diagramm:

- **Bildklick = draw.io bearbeiten.** Liegt das Bild noch in keinem `<a>`, wird es in `<a class="md-diagram-link" href="<data-src>" data-href="<data-src>" title="In draw.io bearbeiten">` gewickelt. `data-src` ist der ursprüngliche relative Markdown-Pfad (z. B. `assets/landscape.drawio.svg`), nicht die aufgelöste Webview-Ressource. Im Dark-Theme setzt `swapImages()` `href` und `data-href` auf die angezeigte `-dark`-Datei. Nur relative Pfade, die auf `.drawio.svg` enden, werden gewickelt; absolute, Remote- und bereits verlinkte Bilder bleiben unangetastet. Der Klick läuft über den Link-Handler des eingebauten Previews (postMessage → Extension-Host). Ist die draw.io-Extension der Standard-Editor für `*.drawio.svg`, öffnet sich der Editor.
- **⤢ = Lightbox.** Der Button bleibt der einzige Lightbox-Trigger. Er ruft `preventDefault()` und `stopPropagation()` auf, damit der umschließende Bearbeiten-Link nicht zusätzlich reagiert.

Die Lightbox ist ein `<div role="dialog" aria-modal="true">` mit vergrößertem Bild, Close-Button und einem expliziten Link **✎ Bearbeiten** (`.md-lightbox-edit`). Dessen `href`/`data-href` wird beim Öffnen aus derselben angezeigten relativen Datei gesetzt und bleibt verborgen, wenn kein relativer Diagrammpfad existiert. Ein Klick darauf läuft ebenfalls durch den eingebauten Link-Handler; ein `pointerdown` schließt die Lightbox nach 120 ms, damit sie nach dem Editor-Start nicht stehen bleibt. Schließen per Button, Escape oder Klick auf den Backdrop. Beim Öffnen wird `.markdown-body` `inert` und `aria-hidden`, der Fokus wandert auf den Close-Button; Tab bleibt in der Lightbox. Beim Schließen werden `inert` und `aria-hidden` zurückgesetzt und der Fokus kehrt zum auslösenden Element (⤢-Button) zurück. Wird der Inhalt bei geöffnetem Dialog ersetzt oder das Theme gewechselt, aktualisieren sich das vergrößerte Bild und der Bearbeiten-Link, ohne den Dialog zu schließen. Seit 0.14.0 tauscht `swapImages()` die Light-Basis gegen die `-dark`-Datei und zieht Link und Lightbox-Edit nach; ein fehlendes `-dark`-File fällt über den `mdDarkMissing`-Guard auf die Basis zurück. **Historie:** Von 0.12.0 bis 0.13.0 gab es nur eine dunkle Karte und keinen Swap.

Das Bild selbst ist kein zweiter Button: `role`, `tabindex` und `aria-label` werden entfernt, sobald es im Bearbeiten-Link liegt. `md-zoomable` bleibt als Hook erhalten, der Cursor ist aber `pointer` (Bearbeiten); nur der ⤢-Button zeigt `zoom-in`.

Der `MutationObserver` beobachtet `childList`/`subtree` für Inhalt und getrennt davon `attributes`/`attributeFilter: ['class']` ausschließlich auf `<body>` für Theme-Wechsel. Updates laufen über `requestAnimationFrame`; `wrapFigures()` schreibt die `md-figure`-Klasse nur, wenn sie fehlt, und wickelt nur, wenn `image.closest('a')` leer ist. Das verhindert die Endlosschleife, die die Webview zuvor einfrieren ließ.

### 5.6 Override-Punkt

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

- Standard-Markdown (Abschnitte, Tabellen, Listen, Code)
- Bildreferenzen auf `assets/*.drawio.svg`

Kein HTML, keine Inline-SVGs, keine `<picture>`-Elemente. Die Spezialkomponenten werden übersetzt:

| Vorlage | Markdown-Pendant |
|---|---|
| Facts-Grid | Tabelle mit zwei Spalten |
| Chips | Inline-Code oder fettes Label |
| Steps | geordnete Liste |
| Findings | `###`-Überschrift + Absatz |
| Panels | Blockquote |
| Diagramme | `![…](assets/….drawio.svg)` |

Zwei-Spalten-Blöcke werden seit dem 2026-12-05 als sequenzielle
`###`-Abschnitte dargestellt (Spalten-Feature entfernt/vertagt).

Weil `<img>`-SVGs die Theme-Variablen nicht erben, hat jedes Diagramm seit 0.14.0 **zwei bewusste Dateien**: die Light/White-Basis `<name>.drawio.svg` (`fill="#ffffff"`, Rahmen `#ccd3dc` 2px) und die Dark-Variante `<name>-dark.drawio.svg` (`fill="#19202a"`, Rahmen `#2e3845` 2px). `index.md` referenziert nur die Basis; `media/preview.js` tauscht im Dark-Theme (oder bei `previewTheme: dark`) Bild, `a.md-diagram-link` und `.md-lightbox-edit` auf die angezeigte Datei. Es gibt kein `-light`-File, keine dritte adaptive Variante und kein `prefers-color-scheme`. Ein Klick auf das Bild öffnet draw.io; nur der ⤢-Button öffnet die Lightbox. Die Extension gibt Bildern abgerundete Ecken (6px), keinen eigenen Rahmen. Der Aufbau ist im [Draw.io-Stilführer](../../drawio-style-guide.md) dokumentiert. **Historie:** Bis 0.13.0 war jedes Diagramm eine einzige dunkle, theme-unabhängige Karte ohne Swap.

## 7. draw.io-SVG-Erzeugung

`tools/make-diagrams.mjs` ist ein dependency-freies Node-ESM-Skript. Es definiert die drei Diagramme (Systemlandschaft, Harness-Schleife, Ingestion-Pipeline) als Datenstruktur aus Nodes und Edges und erzeugt daraus:

- `examples/01-original-html/diagrams/*.svg` — eigenständige SVGs, die inline eingebettet werden
- `examples/02-html-drawio-svg/assets/*-light.drawio.svg` und `*-dark.drawio.svg` (für `<picture>`)
- `examples/03-markdown/assets/<name>.drawio.svg` (Light-Basis) und `<name>-dark.drawio.svg` (Dark-Variante)

Jede `.drawio.svg` besteht aus:

1. einem gerenderten SVG-Body mit den sichtbaren Knoten, Kanten und Labels,
2. einem `content`-Attribut auf dem Root-`<svg>`, das das XML-escapte `<mxfile>` mit `<mxGraphModel>` enthält.

Die Markdown-Karten sind einfarbig gebacken: Light `fill="#ffffff"` / `stroke="#ccd3dc"`, Dark `fill="#19202a"` / `stroke="#2e3845"`, jeweils `stroke-width="2"` und 1 px eingerückt (`backgroundStroke` in `renderSvgBody`). Jede Karte trägt ihren passenden Seitenhintergrund im `mxGraphModel`. Es gibt kein `prefers-color-scheme`; den Bild-Swap macht `preview.js` anhand der Body-Theme-Klasse. Das HTML-Beispiel 02 behält sein `<picture>`-Paar.

Das XML ist unkomprimiert, enthält die Pflichtzellen `<mxCell id="0"/>` und `<mxCell id="1" parent="0"/>`, eindeutige IDs, `vertex="1"` für Knoten und `edge="1"` für Kanten. Damit lässt sich jede Datei unter `app.diagrams.net` öffnen und weiterbearbeiten, ohne lokale draw.io-Installation.

Das Skript ist deterministisch: gleiche Eingabe erzeugt byte-gleiche Ausgabe. Ein `--check`-Modus prüft, ob alle **12** erwarteten Dateien existieren (02: 6, 03: 6), das `content`-Attribut wohlgeformtes XML enthält und die 03-Karten deckend sind: Light `#ffffff` mit `#ccd3dc`, Dark `#19202a` mit `#2e3845`, jeweils mit passendem Seitenhintergrund und ohne `prefers-color-scheme`.

## 8. Tests

`extension/test/` nutzt `node:test` und `node:assert`. Die Suite umfasst 25 Tests:

- **CSS-/Preview-Smoke** (`assets.test.js`): Light-/Dark-Pflichtwerte, 920px/17px/1.7, 80ch, 6px/3px-Radien, Tabellenkarte, Inline-Code, Blockquote, `hr`, Lightbox-Markup inkl. Bearbeiten-Link, Diagramm-Wrapping, `preview.js`, Manifest.
- Das frühere Spalten-Parser-Testfile (`columns.test.js`) und `extension.test.js` sind am 2026-12-05 mit dem Spalten-Feature entfallen.

Der Verifier `tools/verify-preview.mjs` startet genau eine VS-Code-Testinstanz mit Wegwerf-Profil, öffnet den echten Preview, liest die berechneten Styles aus der Webview und prüft Light/Dark, Plex-Fonts, Kontraste, Tabellenkarte, Mobile-Layout (720px), Lightbox sowie Light-Basis und Dark-Variante der Diagramme. Spalten-Checks sind am 2026-12-05 entfallen. Seit 0.10.0 prüft er zusätzlich, dass das erste Diagramm in `a.md-diagram-link` mit relativem `.drawio.svg`-Href liegt, dass die Lightbox einen sichtbaren Bearbeiten-Link mit demselben Href zeigt und dass der ⤢-Button der Lightbox-Trigger bleibt; das Bild wird dabei nicht geklickt. Seit 0.14.0 prüft er in Light die Basis `.drawio.svg` und in Dark `-dark.drawio.svg`, dazu `a.md-diagram-link` und `.md-lightbox-edit` auf der angezeigten Datei sowie beide SVG-Hintergründe (`#ffffff` / `#19202a`). Beim Inline-Code prüft er `padding: 0.5px 4px 1.5px`, den rechten 3px-Abstand, den zusätzlichen linken 3px-Abstand bei `:not(:first-child)` und `0px 3px 0px 0px` am Blockanfang. Seit 0.15.0 prüft er zusätzlich `markdownLayout.previewTheme`: `--preview-theme=light|dark` muss Palette, Diagramm-Href und Code-Karte passend umschalten, ohne die Workbench zu ändern. Screenshots und Report landen unter `/tmp/ml-preview/real/`. Die 0.16.0-QA läuft mit Light, Dark + One Dark Pro, Forced-Light, Forced-Dark sowie packaged gegen das VSIX.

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

1. `npm test` in `extension/` läuft mit 18/18 grün.
2. F5 startet den Extension Development Host ohne Fehler.
3. `examples/03-markdown/index.md` zeigt im Preview den Referenz-Look: `bg` + `surface`, IBM Plex, blaue H2, Tabellenkarte, Blockquote und Code-Blöcke; in `auto` bleibt das Code-Highlighting theme-eigen, in `light`/`dark` folgt es der Preview-Palette. `examples/04-markdown-features/index.md` ist das Kitchen Sink für Standard-Markdown, GFM, HTML und Frontmatter.
4. Ein Wechsel des VS-Code-Themes wechselt die Akzent- und Rahmenfarben korrekt.
5. Tabellen wechseln unter 720px ins Block-Layout mit `data-label`. Das Spalten-Feature ist am 2026-12-05 entfernt/vertagt und wird nicht mehr geprüft.
6. Der Copy-Button auf Code-Blöcken funktioniert weiter.
7. `examples/01-original-html/index.html` und `examples/02-html-drawio-svg/index.html` sehen bei gleicher Fensterbreite praktisch gleich aus.
8. Alle `.drawio.svg` lassen sich unter `app.diagrams.net` öffnen und zeigen das erwartete Diagramm.
9. `examples/03-markdown/index.md` enthält kein HTML und kein Inline-SVG.
10. Die Symlink-Installation macht den Feinschliff nach einem Reload im normalen VS Code sichtbar.
11. Die Preview-Konsole zeigt keine Fehler.
12. Ein Klick auf ein Diagrammbild öffnet den draw.io-Editor; der ⤢-Button öffnet die Lightbox mit **✎ Bearbeiten**. Die Lightbox schließt per Button/Escape/Backdrop; Fokus wird gefangen und zurückgegeben. `tools/verify-preview.mjs` prüft die neuen Link-Checks zusätzlich.

## 11. Annahmen

- **Historisch:** `::: columns` galt als „Markdown" im Sinne der Vorgabe „nur Markdown und drawio.svg". Das Spalten-Feature ist am 2026-12-05 entfernt/vertagt.
- Die Markdown-Diagramme haben je zwei deckende Dateien: die Light/White-Basis `<name>.drawio.svg` (`#ffffff`, Rahmen `#ccd3dc` 2px) und `<name>-dark.drawio.svg` (`#19202a`, Rahmen `#2e3845` 2px). `preview.js` tauscht im Dark-Theme Bild und Edit-Links; ein `-light`-File und ein dritter adaptiver Satz existieren nicht. **Historie:** Bis 0.13.0 war es eine einzige dunkle Karte ohne Swap.
- Die Extension fügt kein Sidebar-Panel hinzu. Sie erscheint in der Extensions-Liste und verändert den Markdown-Preview.
- Die Extension übernimmt die Referenz-DNA (IBM Plex, `bg` + `surface`, 920px). Die HTML-Beispiele zeigen denselben Look mit den vollen Spezialkomponenten; das Markdown-Beispiel zeigt die realistische Reduktion auf Standard-Markdown.

## 12. Design-Varianten

Unter `examples/03-markdown/variants/compare.html` liegen drei Richtungen als Live-Iframes, jeweils Light und Dark:

- **A — Reference Blue (Default):** die DNA der Vorlage: `bg` + `surface`, Ink, Blau, IBM Plex.
- **B — Cool Teal:** kühler Teal-Akzent, frische Flächen, H2 in Petrol.
- **C — Warm Terracotta:** wärmerer Akzent, cremige Flächen, H2 in Terrakotta.

Die Varianten sind reine Token-Overrides. Wer eine andere Richtung will, kopiert den Block aus `tools/render-variants.mjs` in ein eigenes `markdown.styles` oder ändert die Tokens in `media/design.css`.
