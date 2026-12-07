# Markdown Layout & Design

![Markdown Layout & Design – Light](https://github.com/GeraldWagner/markdown-layout/raw/HEAD/extension/media/screenshot-light.png)

*Light mit weißer Diagrammkarte und Diagramm-Lightbox.*

![Markdown Layout & Design – Dark](https://github.com/GeraldWagner/markdown-layout/raw/HEAD/extension/media/screenshot-dark.png)

*Dark mit One Dark Pro und dunkler Diagrammvariante.*

![Dunkle Workbench mit heller Markdown-Preview](https://github.com/GeraldWagner/markdown-layout/raw/HEAD/extension/media/screenshot-preview-light.png)

*`previewTheme: "light"` bei dunkler Workbench: Nur die Preview wird hell.*

Echter VS-Code-Markdown-Preview: IBM Plex, ruhige Tabellenkarte, grüne Inline-Code-Chips und Diagramm-Lightbox.

Eine lokale VS-Code-Extension, die den eingebauten Markdown-Preview gestaltet: Referenz-DNA mit `bg` + `surface`, IBM Plex Sans für Fließtext und Überschriften, IBM Plex Mono für Code, Blau als Akzent und grüne Inline-Code-Chips (`ext-soft`). Dazu kommen abgerundete Karten, eine Diagramm-Lightbox und draw.io-Bearbeitung. Jedes Diagramm hat **zwei bewusste Dateien**: die Light/White-Basis `<name>.drawio.svg` und die Dark-Variante `<name>-dark.drawio.svg`. Ein Klick auf das Bild öffnet die **angezeigte** Datei im draw.io-Editor; der ⤢-Button öffnet die Lightbox, in der **✎ Bearbeiten** dieselbe Datei öffnet. Im Modus `auto` bleibt das Syntax-Highlighting in Code-Blöcken theme-eigen (z. B. One Dark Pro); die Modi `light`/`dark` färben auch die Code-Karte passend zur Preview.

## Installation

```bash
cd extension
npm install
node scripts/install-local.mjs
```

Danach in VS Code: `Cmd+Shift+P` → **Developer: Reload Window**.

Alternativ für die Entwicklung: den Repo-Ordner öffnen und F5 drücken.

VSIX (lokales Build-Artefakt):

```bash
cd extension
npx --yes @vscode/vsce package --no-dependencies --out ../markdown-layout-0.16.0.vsix
code --install-extension ../markdown-layout-0.16.0.vsix --force
```

Entfernen:

```bash
rm ~/.vscode/extensions/local.markdown-layout
```

## Design

- **Flächen:** Light: `bg #f7f3e9` (warmes Papier), `surface #ffffff`, `line #e4dccb`, `line-strong #d2c8b5`, `accent #1d5ea8`, `accent-soft #e2ebf7`. Dark: `bg #11151b`, `surface #19202a`, `line #2e3845`, `line-strong #3a4757`, `ink #e3e8ef`, `body #d8e0ea`, `muted #98a4b3`, `accent #72a9ea`, `accent-soft #1b2a3d`. Dark entspricht exakt der Palette der Diagramm-SVGs.
- **Radius:** 6px Karten / 3px klein.
- **Schrift:** IBM Plex Sans 17px/1.7 für Fließtext, H1–H6 und Tabellen, Lesebreite 920px, Absätze max. 80ch. IBM Plex Mono 0.86em für Inline-Code. H1 `clamp(30px, 4vw, 42px)` und H2 in Akzentblau, H3 18px, H4–H6 muted.
- **Inline-Code:** sehr subtiler grüner `ext-soft`-Chip (Light `#f2f8f5`, Dark `color-mix(#6fc499 5%, surface)`), grüner `ext`-Text (Light `#2f7552`, Dark `#9fd6b9`), 1px leicht grün getönter Rahmen (Light 15%, Dark 30%), `padding: 0.5px 4px 1.5px`. Rechts 3px Abstand (`margin: 0 3px 0 0`), links 3px nur über `:not(:first-child)`; am Absatzanfang kein linker Versatz.
- **Listen:** Marker von `ol` und `ul` (auch verschachtelt) in warmem Rot-Orange: Light `#d98b6d`, Dark `#e2a55c`, High Contrast `var(--vscode-textLink-foreground)`, `font-weight: 600`. Einrückung bleibt `padding-left: 1.5em`.
- **Code-Blöcke:** `surface`, `line`-Rahmen, 6px Radius. Im Modus `auto` gehören die Syntaxfarben dem Theme (z. B. One Dark Pro); in `light`/`dark` nutzt die Preview eine passende eigene Code-Karte und Token-Palette.
- **Tabellen:** zweischichtige Karte: `.md-table-wrap` außen (Rahmen, Radius, Clip), `.md-table-scroll` innen (horizontaler Scroll). Tabelle in IBM Plex Sans 14px, Header 13px/muted in Sentence Case auf `surface`, nur horizontale Trennlinien. Unter 720px Block-Layout mit `data-label` aus dem Header.
- **Blockquote:** kein Vollrahmen; 2px Accent links auf `surface`-/Accent-Tint.
- **`hr`:** 1px `line` bei 80% Deckkraft.
- **Diagramme:** zwei bewusste, deckende Karten pro Diagramm (`assets/*.drawio.svg`): die Light/White-Basis mit Canvas `#ffffff` und Rahmen `#ccd3dc` 2px, die Dark-Variante `-dark.drawio.svg` mit `#19202a` und `#2e3845`. Der Preview zeigt im Light-Theme die weiße Basis, im Dark-Theme die dunkle Datei. `markdownLayout.previewTheme` (`auto`/`light`/`dark`) überschreibt das **nur für die Preview**. Kein `-light`-File, keine dritte adaptive Variante, kein `prefers-color-scheme`. Ein Klick auf das Diagrammbild folgt dem relativen Pfad der **angezeigten** Datei; ⤢ öffnet die Lightbox, **✎ Bearbeiten** dieselbe Datei. Button, Escape und Backdrop schließen die Lightbox. Fokusfalle, inert Hintergrund und Fokus-Rückgabe sind eingebaut.

## Design Description (Draw.io)

Zwei bewusste Diagrammdateien pro Diagramm, editierbar als `.drawio.svg`; die Light/White-Basis ist der visuelle Maßstab, die Dark-Variante ergänzt sie.

- **Dateien:** `<name>.drawio.svg` = Light/White (Basis, Fallback), `<name>-dark.drawio.svg` = Dark. Kein `-light`-File, kein dritter adaptiver Satz.
- **Canvas:** Light `#ffffff` / Rahmen `#ccd3dc` 2 px; Dark `#19202a` / Rahmen `#2e3845` 2 px. Der Seitenhintergrund steht jeweils passend im `mxGraphModel`; 20-px-Raster, 14-px-Innenabstand, 20-px-Lücken.
- **Typografie:** IBM Plex Sans 13/600 für Titel, 11.5 für Body/Unterzeilen, IBM Plex Mono 10.5 für technische Labels.
- **Knoten:** Standard `surface`/`line`/`ink`; Hub `accent-soft`/`accent`; extern `ext-soft`/`ext`; CMS `cms-soft`/`cms`; dormant `dormant-soft`/`dormant` gestrichelt; Frame `accent` gestrichelt.
- **Kanten:** muted `#586474` (Light) bzw. `#98a4b3` (Dark) 1.4; accent `#1d5ea8` bzw. `#72a9ea` 2.2; gestrichelt für externe Pfade.
- **Export:** Light als Basis, Dark als `-dark`; Seitenhintergrund an; im Markdown-Beispiel referenziert `index.md` nur die Basis, `preview.js` wählt die angezeigte Variante.

Vollständige Style-Strings, Palette und Export: [Draw.io-Stilführer](https://github.com/GeraldWagner/markdown-layout/blob/main/docs/drawio-style-guide.md) und [Diagramm-Skill](https://github.com/GeraldWagner/markdown-layout/blob/main/.agents/skills/drawio-diagrams/SKILL.md).

### Typografie überschreiben

VS Code setzt `--markdown-font-family` und `--markdown-font-size` immer inline. Deshalb verwendet die Extension eigene Tokens, damit der Preview nicht unbemerkt auf System-Sans und 14px zurückfällt:

```css
body.vscode-light {
  --md-body-font: "IBM Plex Sans", -apple-system, "Segoe UI", sans-serif;
  --md-body-size: 17px;
}
```

Die VS-Code-Einstellungen `markdown.preview.fontFamily` und `markdown.preview.fontSize` werden von diesem Design bewusst überschrieben. Für eigene Schriften die Tokens in `markdown.styles` setzen.

## Preview-Theme (nur Markdown)

Die Einstellung **Markdown Layout: Preview Theme** (`markdownLayout.previewTheme`)
liegt unter **Extensions → Markdown Layout**:

- `auto` (Default): Preview folgt dem Workbench-Theme.
- `light`: Preview immer Light/White, weiße Diagrammkarte, Basis-Href.
- `dark`: Preview immer Dark, `-dark`-Diagrammkarte, Dark-Href.

Workbench, Chat und Editor bleiben unverändert. In `auto` gehören die
Syntaxfarben weiter dem installierten Theme. In `light`/`dark` folgen auch
Code-Karte und Token-Palette der Preview: `light` nutzt eine helle Code-Karte
mit dunklen Tokenfarben, `dark` eine dunkle Code-Karte mit hellen Tokenfarben.
Bei dunkler Workbench mit `previewTheme: "light"` ist damit auch der Code-Block
hell und lesbar.

```json
"markdownLayout.previewTheme": "light"
```

## Anpassen

Alle Farben und Radien sind CSS-Variablen. Eigenes `markdown.styles` kann sie überschreiben:

```css
body.vscode-light {
  --md-accent: #b5482a;
  --md-accent-soft: #f7e3dc;
  --md-h2: #9a4f1f;
}
```

Verfügbar: `--md-bg`, `--md-surface`, `--md-ink`, `--md-body`, `--md-muted`, `--md-line`, `--md-accent`, `--md-accent-soft`, `--md-code-bg`, `--md-code-border`, `--md-inline-code-bg`, `--md-inline-code-border`, `--md-inline-code-ink`, `--md-list-marker`, `--md-table-head-bg`, `--md-h1` bis `--md-h4`, `--md-body-font`, `--md-body-size`, `--md-radius-card`, `--md-radius-small`.

## Testen

```bash
npm test

# echte VS-Code-Preview in einer separaten Test-Instanz prüfen
npm run verify:preview -- --theme=light
npm run verify:preview -- --theme=dark --color-theme="One Dark Pro"

# Preview-Theme-Override prüfen
npm run verify:preview -- --theme=dark --preview-theme=light --color-theme="One Dark Pro"
npm run verify:preview -- --theme=light --preview-theme=dark

# verpackte VSIX prüfen
node ../tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=../markdown-layout-0.16.0.vsix
```

`verify:preview` startet VS Code mit einem Wegwerf-Profil, öffnet `examples/03-markdown/index.md`, liest die berechneten Styles aus der echten Webview und schreibt Screenshots nach `/tmp/ml-preview/real/`. Aktuell: **25/25 Unit-Tests**; die packaged QA mit One Dark Pro und die Installation laufen mit 0.16.0. Geprüft werden unter anderem Plex-Fonts, Kontraste, grüne Inline-Code-Chips, Tabellenkarte, Mobile-Layout, Lightbox, die Light-Basis und Dark-Variante der Diagramme samt mitziehenden Edit-Links sowie die Preview-Theme-Modi `auto`, `light` und `dark`.

## Grenzen

- Kein eigenes Sidebar-Panel, keine Theme-Auswahl.
- Keine Spezialkomponenten wie Facts-Grid, Chips oder Steps als eigene Syntax.
- Editor-Syntaxfarben (z. B. One Dark Pro) bleiben in `pre`-Blöcken theme-eigen; die Extension überschreibt bewusst keine Tokenfarben. Nur Inline-Code-Chips sind grün. Eine zweite Farbvariante aus der Marketplace-/One-Dark-Vorlage (rote Überschriften, grüne Strings, orange Zahlen) ist am 2026-12-05 **verworfen/vertagt** und aktuell nicht geplant.
- **draw.io-Schrift-Einbettung ist bewusst vertagt** (Nutzerentscheidung 2026-12-05). Die `.drawio.svg`-Dateien werden unverändert geöffnet; es werden keine Schriften eingebettet oder nachträglich verändert.
- Das frühere Spalten-Feature (`::: columns`) wurde am 2026-12-05 **entfernt/vertagt** und ist nicht mehr Teil der Extension.

## Lizenz

MIT, siehe [`LICENSE`](LICENSE). Die gebündelten IBM-Plex-Schriften stehen unter der SIL Open Font License 1.1, siehe [`media/fonts/LICENSE.txt`](https://github.com/GeraldWagner/markdown-layout/blob/main/extension/media/fonts/LICENSE.txt).
