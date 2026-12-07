# markdown-layout

![Markdown Layout im Light-Preview mit weißer Diagrammkarte](extension/media/screenshot-light.png)

*Echter VS-Code-Markdown-Preview im Light-Theme: IBM Plex, ruhige Tabellenkarte, grüne Inline-Code-Chips, weiße Diagrammkarte und Diagramm-Lightbox.*

Lokale VS-Code-Extension, die die Design-DNA der Referenz auf den Markdown-Preview überträgt: `bg` + `surface`, IBM Plex Sans für Fließtext und Headlines, IBM Plex Mono für Code, Blau als Akzent und grüne Inline-Code-Chips (`ext-soft`). Dazu kommen Tabellenkarten, eine Diagramm-Lightbox und **zwei bewusste Diagrammkarten** pro Diagramm: die Light/White-Basis `<name>.drawio.svg` und die Dark-Variante `<name>-dark.drawio.svg`. Ein Klick auf ein Diagrammbild öffnet die **angezeigte** Datei im draw.io-Editor, der ⤢-Button öffnet die Lightbox; dort führt **✎ Bearbeiten** ebenfalls die angezeigte Datei. Mit `markdownLayout.previewTheme` lässt sich die Preview unabhängig von der Workbench auf `light` oder `dark` stellen; in `auto` bleibt das Code-Highlighting theme-eigen (z. B. One Dark Pro). Aufbau und Style-Strings der Diagramme stehen im [Draw.io-Stilführer](docs/drawio-style-guide.md) und im [Diagramm-Skill](.agents/skills/drawio-diagrams/SKILL.md).

| Light/White | Dark (One Dark Pro) |
|---|---|
| ![Light mit weißer Diagrammkarte](extension/media/screenshot-light.png) | ![Dark mit dunkler Diagrammkarte](extension/media/screenshot-dark.png) |

*`previewTheme: "light"` bei dunkler Workbench: Nur die Preview wechselt auf Light/White, inklusive weißer Diagrammkarte und heller Code-Karte.*

![Dunkle Workbench mit heller Markdown-Preview](extension/media/screenshot-preview-light.png)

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
  04-markdown-features/     Kitchen Sink: Standard-Markdown, GFM und HTML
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
npx --yes @vscode/vsce package --no-dependencies --out ../markdown-layout-0.16.0.vsix
code --install-extension ../markdown-layout-0.16.0.vsix --force
```

### Andere VS-Code-Installation oder anderes Profil

Es reicht **nicht**, die Extension oder die `.vsix` nur irgendwo auf dem Rechner
zu haben. Jede VS-Code-Installation und jedes Profil hat eine eigene
Extension-Liste. VS Code durchsucht nicht die Festplatte.

Die VSIX liegt nach dem Build im Repo-Root:
`markdown-layout-0.16.0.vsix`.

**Andere Installation (CLI der Ziel-Installation verwenden):**

```bash
# Stable
code --install-extension /pfad/zu/markdown-layout-0.16.0.vsix --force

# Insiders
code-insiders --install-extension /pfad/zu/markdown-layout-0.16.0.vsix --force

# VSCodium
codium --install-extension /pfad/zu/markdown-layout-0.16.0.vsix --force
```

**Oder in der GUI:** In der Ziel-Installation **Extensions** öffnen → `…` →
**Install from VSIX…** → Datei wählen.

**Anderes Profil:** In VS Code oben im Profil-Menü das Zielprofil wählen und
die VSIX dort installieren. Ein anderes Profil derselben Installation sieht
die Extension sonst nicht.

Danach die Ziel-Installation **vollständig neu starten** und prüfen:

```bash
code --list-extensions --show-versions | grep markdown-layout
# erwartet: local.markdown-layout@0.16.0
```

Die Extension ist lokal/privat und nicht im Marketplace; Settings Sync ist
deshalb kein zuverlässiger Ersatz für die Installation pro Installation/Profil.

## Design

- **Flächen:** Light: `bg #f7f3e9` (warmes Papier), `surface #ffffff`, `line #e4dccb`, `line-strong #d2c8b5`, `accent #1d5ea8`, `accent-soft #e2ebf7`. Dark: `bg #11151b`, `surface #19202a`, `line #2e3845`, `line-strong #3a4757`, `ink #e3e8ef`, `body #d8e0ea`, `muted #98a4b3`, `accent #72a9ea`, `accent-soft #1b2a3d`. Die Dark-Palette ist identisch mit den Diagramm-SVGs.
- **Radius:** 6px für Karten, Code-Blöcke, Tabellen und Bilder; 3px für kleine Elemente wie Inline-Code, `kbd` und Blockquote.
- **Typografie:** IBM Plex Sans 17px/1.7 für Fließtext, H1–H6 und Tabellen, Lesebreite 920px, Absätze auf 80ch begrenzt. IBM Plex Mono für Inline-Code (0.86em). H1 `clamp(30px, 4vw, 42px)` und H2 in Akzentblau, H3 18px; H4–H6 muted.
- **Inline-Code:** IBM Plex Mono 0.86em, sehr subtiler grüner `ext-soft`-Chip (Light `#f2f8f5`, Dark `color-mix(#6fc499 5%, surface)`), grüner `ext`-Text (Light `#2f7552`, Dark `#9fd6b9`), 1px leicht grün getönter Rahmen (Light 15%, Dark 30%) und `padding: 0.5px 4px 1.5px`. Der Chip hat rechts 3px Abstand (`margin: 0 3px 0 0`); links kommen 3px nur über `:not(:first-child)` hinzu, also wenn etwas davor steht. Am Absatzanfang gibt es keinen linken Versatz.
- **Listen:** Marker von `ol` und `ul` (auch verschachtelt) in warmem Rot-Orange: Light `#d98b6d`, Dark `#e2a55c`, High Contrast `var(--vscode-textLink-foreground)`, `font-weight: 600`. Einrückung bleibt `padding-left: 1.5em`.
- **Code-Blöcke:** `surface` mit `line`-Rahmen und 6px Radius. Im Modus `auto` bleiben die Syntaxfarben theme-eigen (One Dark Pro im Editor). In `light`/`dark` folgt auch die Code-Karte der Preview-Palette; eine kompakte preview-eigene Token-Palette hält sie lesbar.
- **Tabellen:** zweischichtige Karte aus `.md-table-wrap` (Rahmen, Radius, Clip) und `.md-table-scroll` (horizontaler Scroll). Die Tabelle nutzt IBM Plex Sans 14px, der Header 13px/muted in Sentence Case auf `surface`, nur horizontale Trennlinien. Unter 720px wird jede Zeile zum Block mit `data-label` aus dem Spaltenkopf.
- **HTML im Markdown:** `details/summary`, `kbd`, `mark`, `figure/figcaption`, `picture`, `dl/dt/dd`, `aside`, `ruby`, `abbr`, `caption` und die Frontmatter-Tabelle folgen der Preview-Palette. Die Frontmatter-Tabelle nutzt lila Trennlinien (`#cbb7df`); Headlines bleiben blau.
- **Blockquote:** kein Vollrahmen, stattdessen 2px Accent links und ein `surface`-/Accent-Tint.
- **Trennlinie:** `hr` als 1px `line` bei 80% Deckkraft.
- **Diagramme:** Zwei bewusste, deckende Karten pro Diagramm in `examples/03-markdown/assets/`: die **Light/White-Basis** `<name>.drawio.svg` (Canvas `#ffffff`, Rahmen `#ccd3dc` 2px) und die **Dark-Variante** `<name>-dark.drawio.svg` (Canvas `#19202a`, Rahmen `#2e3845` 2px). Im Light-Theme zeigt der Preview die weiße Basis, im Dark-Theme die dunkle Datei. Mit `markdownLayout.previewTheme` lässt sich das **nur für die Preview** überschreiben: `light` zeigt auch bei dunkler Workbench die weiße Karte, `dark` auch bei heller Workbench die dunkle. Es gibt kein `-light`-File, keine dritte adaptive Variante und kein `prefers-color-scheme`. Ein Klick auf das Bild folgt dem relativen Pfad der **angezeigten** Datei und öffnet damit den draw.io-Editor; ⤢ öffnet die Lightbox, **✎ Bearbeiten** dieselbe Datei. Canvas, Palette und Style-Strings: [Draw.io-Stilführer](docs/drawio-style-guide.md).
- **Lightbox:** Der ⤢-Button öffnet das Diagramm im Vollbild. Die Lightbox enthält zusätzlich den Link **✎ Bearbeiten**, der dieselbe relative Datei im draw.io-Editor öffnet. Schließen per Button, Escape oder Backdrop; Fokusfalle, inert Hintergrund und Fokus-Rückgabe inklusive.

## Design Description (Draw.io)

Zwei bewusste Diagrammdateien pro Diagramm, editierbar als `.drawio.svg`; die Light/White-Basis ist der visuelle Maßstab, die Dark-Variante ergänzt sie.

- **Dateien:** `<name>.drawio.svg` = Light/White (Basis, Fallback), `<name>-dark.drawio.svg` = Dark. Kein `-light`-File, kein dritter adaptiver Satz.
- **Canvas:** Light `#ffffff` / Rahmen `#ccd3dc` 2 px; Dark `#19202a` / Rahmen `#2e3845` 2 px. Der Seitenhintergrund steht jeweils passend im `mxGraphModel`; 20-px-Raster, 14-px-Innenabstand, 20-px-Lücken.
- **Typografie:** IBM Plex Sans 13/600 für Titel, 11.5 für Body/Unterzeilen, IBM Plex Mono 10.5 für technische Labels.
- **Knoten:** Standard `surface`/`line`/`ink`; Hub `accent-soft`/`accent`; extern `ext-soft`/`ext`; CMS `cms-soft`/`cms`; dormant `dormant-soft`/`dormant` gestrichelt; Frame `accent` gestrichelt.
- **Kanten:** muted `#586474` (Light) bzw. `#98a4b3` (Dark) 1.4; accent `#1d5ea8` bzw. `#72a9ea` 2.2; gestrichelt für externe Pfade.
- **Export:** Light als Basis, Dark als `-dark`; Seitenhintergrund an; im Markdown-Beispiel referenziert `index.md` nur die Basis, `preview.js` wählt die angezeigte Variante.

Vollständige Style-Strings, beide Paletten und Export: [Draw.io-Stilführer](docs/drawio-style-guide.md).

## Beispiele ansehen

- `examples/01-original-html/index.html` und `examples/02-html-drawio-svg/index.html` direkt im Browser öffnen.
- `examples/03-markdown/index.md` in VS Code öffnen und `Cmd+Shift+V` drücken.
- `examples/04-markdown-features/index.md` ist das Kitchen Sink für Standard-
  Markdown, GFM und HTML-Elemente.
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
npm run verify:preview -- --theme=dark --color-theme="One Dark Pro"

# Preview-Theme-Override prüfen
npm run verify:preview -- --theme=dark --preview-theme=light --color-theme="One Dark Pro"
npm run verify:preview -- --theme=light --preview-theme=dark

# verpackte VSIX prüfen
node ../tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=../markdown-layout-0.16.0.vsix
```

Der Verifier öffnet **eine** Test-Instanz mit eigenem Wegwerf-Profil, liest die berechneten Styles aus der echten Webview, macht Screenshots und schließt das Fenster wieder. Er startet nie eine zweite Test-Instanz parallel. Aktueller Stand: **25/25 Unit-Tests**; Light-, Dark- und Forced-Theme-QA laufen mit 0.16.0. Screenshots unter `/tmp/ml-preview/real/`.

## Preview-Theme (nur Markdown)

`markdownLayout.previewTheme` liegt in den VS-Code-Einstellungen unter
**Extensions → Markdown Layout**:

| Wert | Wirkung |
|---|---|
| `auto` (Default) | Preview folgt dem Workbench-Theme. |
| `light` | Preview immer Light/White, inklusive weißer Diagrammkarte und Basis-Href. |
| `dark` | Preview immer Dark, inklusive `-dark`-Diagrammkarte und Dark-Href. |

Die Workbench, der Chat und der Editor bleiben unverändert. In `auto` gehören
die Syntaxfarben weiterhin dem installierten Theme. In `light`/`dark` folgen
auch Code-Karte und Token-Palette der Preview: `light` nutzt eine helle
Code-Karte mit dunklen Tokenfarben, `dark` eine dunkle Code-Karte mit hellen
Tokenfarben. So bleibt der Code bei einer dunklen Workbench mit
`previewTheme: "light"` hell und lesbar.

### So stellst du es in VS Code per Hand ein

1. **VS Code vollständig neu starten**, damit die installierte 0.16.0 geladen
   ist. Ein normales Reload Window reicht nach einem Update nicht immer.
2. Einstellungen öffnen:
   - macOS: `Cmd+,`
   - Windows/Linux: `Ctrl+,`
   - oder Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`) →
     **Preferences: Open Settings (UI)**.
3. Oben in der Suche `markdownLayout.previewTheme` eingeben (alternativ
   `@ext:local.markdown-layout previewTheme`).
4. Unter **Markdown Layout → Preview Theme** den Dropdown-Wert wählen:
   - `auto` — wie bisher dem Workbench-Theme folgen
   - `light` — nur die Preview wird hell, auch bei dunkler Workbench
   - `dark` — nur die Preview wird dunkel, auch bei heller Workbench
5. Die Einstellung wirkt normalerweise sofort; die Extension ruft
   `markdown.preview.refresh` selbst auf. Falls nicht: Command Palette →
   **Markdown: Refresh Preview** oder die Preview schließen und mit
   `Cmd+Shift+V` / `Ctrl+Shift+V` neu öffnen.
6. **Kontrolle bei `light` + dunkler Workbench:** Workbench, Explorer und Chat
   bleiben dunkel. Die Preview zeigt warmes Papier (`#f7f3e9`), weiße Karten
   und eine weiße Diagrammkarte. Ein Klick auf das Diagramm öffnet
   `assets/<name>.drawio.svg` (nicht `-dark`).

Die Einstellung liegt standardmäßig im **User**-Scope und gilt damit für alle
Fenster. Wenn sie nur für ein Projekt gelten soll, im Settings-UI den
**Workspace**-Tab wählen und dort setzen.

### Alternativ direkt in `settings.json`

Command Palette → **Preferences: Open User Settings (JSON)** und diese Zeile
ergänzen:

```json
"markdownLayout.previewTheme": "light"
```

Speichern genügt; ein Neustart ist dafür nicht nötig. Zum Zurückschalten den
Wert auf `"auto"` setzen oder den Dropdown wieder auf **auto** stellen.

Falls der Eintrag in den Einstellungen fehlt: prüfen, ob die richtige Version
installiert ist:

```bash
code --list-extensions --show-versions | grep markdown-layout
# erwartet: local.markdown-layout@0.16.0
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
