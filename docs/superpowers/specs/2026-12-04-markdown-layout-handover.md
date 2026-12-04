# Markdown Layout — Handover-Spec

**Datum:** 2026-12-04
**Repo:** `/Users/g-rald/Development/playground/markdown-layout`
**Aktueller Quellstand:** `0.3.1` (committed)
**Installiert:** `local.markdown-layout@0.3.1` als VSIX + alter Symlink `local.markdown-layout` (0.1.0)
**Letzter Commit:** `f81b0e6 feat: apply reference design DNA and fix preview image swap`

## 1. Worum es geht

Eine lokale VS-Code-Extension, die den eingebauten Markdown-Preview gestaltet:

- Design-DNA der Referenz (`bg` + `surface`, IBM Plex, Blau als Akzent)
- IBM Plex Serif für den Fließtext, IBM Plex Sans für Headlines/Tabellenköpfe, Mono für Code
- explizite Spalten über `::: columns` / `::: column`
- abgerundete Karten, Code-Blöcke, Tabellen, Zitate, Bilder
- drei Beispiel-Ordner: Original-HTML, HTML mit `.drawio.svg`, Markdown mit `.drawio.svg`
- Design-Varianten: Reference Blue, Cool Teal, Warm Terracotta

Das Design ist in `compare.html` sichtbar und gefällt. Der **echte VS-Code-Preview** zeigte wiederholt einen anderen Stand. Das ist der Kern des Handovers.

## 2. Aktueller Zustand in einem Satz

Die Extension funktioniert im **Extension Development Host** und in einem **frisch geöffneten Fenster mit VSIX 0.2.0**. Ein **altes Fenster** läuft noch mit **0.1.0** und zeigt deshalb keine Headline-Farben. Die **Tabellen-Ecken** sind noch nicht sauber (geplante Wrapper-Card-Lösung nicht umgesetzt). Die Multi-Width-Screenshots sind nur teilweise erzeugt.

## 3. Dateien und Struktur

```
extension/
  package.json                 # 0.2.0, contributes: previewStyles, previewScripts, markdownItPlugins
  extension.js                 # activate() -> { extendMarkdownIt }
  lib/columns.js               # eigene markdown-it-Block-Rule mit Nesting-Zähler
  media/
    fonts.css                  # IBM Plex Sans/Mono/Serif (lokal, OFL)
    design.css                 # Tokens, Typografie, Karten, Tabellen, Radien
    columns.css                # .md-columns / .md-column, responsive Stacking <720px
    preview.js                 # Dark-Image-Swap, Table-Wrapper, Figure-Wrapper
    fonts/                     # woff2 + LICENSE
  test/
    columns.test.js            # Parser-Tests
    assets.test.js             # CSS-/Preview-Smoke-Tests
    extension.test.js          # activate() + Manifest
  scripts/install-local.mjs    # Symlink/Copy-Installation
examples/
  01-original-html/            # Referenz-Nachbau, Inline-SVG
  02-html-drawio-svg/          # gleicher Nachbau, Diagramme als .drawio.svg
  03-markdown/                 # Markdown + .drawio.svg, Extension-Preview
    variants/                  # 3 Varianten, compare.html
  fonts/                       # IBM Plex für die HTML-Beispiele
tools/
  make-diagrams.mjs            # erzeugt SVG + .drawio.svg (Light/Dark/adaptiv)
  build-examples.mjs           # baut 01/02 aus der Referenz-HTML
  render-preview.mjs           # statische 03-Vorschau (Light/Dark)
  render-variants.mjs          # compare.html + Varianten
  render-sections.mjs          # Multi-Width-Screenshots pro Sektion
  snapshot-vscode.sh           # echtes VS-Code-Fenster per screencapture
  make-diagrams.mjs --check    # prüft content-Attribut
docs/superpowers/
  specs/2026-12-04-markdown-layout-design.md
  specs/2026-12-04-markdown-layout-handover.md
  plans/2026-12-04-markdown-layout.md
```

## 4. Die vielen Versuche (chronologisch)

### 4.1 Parser

1. **markdown-it-container** war der erste Plan. Beim Prüfen der Quelle zeigte sich: Das Paket unterstützt **keine verschachtelten Container mit demselben `:::`-Marker**. Der äußere `::: columns`-Block würde am ersten inneren `:::` schließen.
2. Deshalb: **eigene Block-Rule** in `lib/columns.js` mit Nesting-Zähler und Fence-Erkennung. Dependency-frei, 17 Tests.

### 4.2 Design

1. **Volle Referenz-Übertragung**: eigener `bg`, `surface`, IBM Plex Sans, 1120px, Panels.
2. Nutzerfeedback: „nicht auf GitHub aufbauen, Defaults nutzen, ein bisschen rumschauen". → **Default-first**: nur Radien, Akzente, Flächen; keine Schriften, kein Seitenhintergrund.
3. Ergebnis wirkte flach. → **GitHub-artige Overrides** mit Rändern/Flächen.
4. Nutzer mochte **Cool Teal** am meisten. → Teal als Default, Alpha-Tints.
5. Nutzer: „sieht schlecht aus, Farben greifen nicht für Headlines". → **Referenz-DNA wieder ernst genommen**: IBM Plex, `bg` + `surface`, Blau, H1/H2/H3-Farbhierarchie.
6. **Alpha-Tints** (color-mix mit transparent) für Code/Tabellen, sehr dezent.
7. **Serif-Test**: IBM Plex Serif für den Fließtext, IBM Plex Sans für Headlines, Mono für Code. Der Test bewies, dass die Font-Pipeline lädt.
8. **Dark-Palette fixiert**: statt `var(--vscode-editor-background)` (One Dark Pro, blaustichig) jetzt neutral `#1e1e1e`, `#d4d4d4`, `color-mix`-Flächen. Das entspricht eher der dunklen Compare-Variante.
9. **Radien-Skala**: Karten 12px, klein 5px. H1/H2-Unterstriche entfernt, Tabellenkopf von UPPERCASE auf Sentence Case.
10. **Noch offen**: Tabellen-Wrapper als eine Karte (ein Rahmen, ein Radius, `overflow: auto`), statt pro Zelle gerundeter Ecken.

### 4.3 Tabellen-Ecken

1. Erster Versuch: `clip-path: inset(0 round 8px)` → **Kanten wirkten „weg"**, weil der Rahmen an den Ecken weggeschnitten wurde.
2. Zweiter Versuch: Rahmen aus **Zellrändern** + `border-radius` auf den vier Eckzellen. → **komisches Rendering** an den Ecken/Übergängen.
3. Geplante Lösung: `.md-table-wrap` als **eine Card** (Border + Radius + `overflow: auto`), Tabelle innen ohne Außenrahmen, nur innere Trennlinien. Der Wrapper wird von `preview.js` erzeugt. **Noch nicht umgesetzt.**

### 4.4 Dark-Diagramme

1. `.drawio.svg` mit gebackenem hellen Hintergrund → im Dark Mode eine weiße Karte.
2. `preview.js` sollte auf `*-dark.drawio.svg` tauschen. **Bug**: Das Script lief vor dem initialen Inhalt und fand keine Bilder.
3. Fix: `DOMContentLoaded`, `MutationObserver` (childList/subtree/class), verzögertes `update()`.
4. Zusätzlich: **adaptives SVG** mit Light-/Dark-Gruppe und `@media (prefers-color-scheme: dark)`. Damit funktioniert das Diagramm auch ohne Preview-Script.
5. Im Dev Host bestätigt: Badge zeigte `assets/landscape-dark.drawio.svg`.

### 4.5 Installation und Fenster

1. Symlink `~/.vscode/extensions/local.markdown-layout` → Quelle. Schnell für Entwicklung, aber VS Code cached Manifest/README und lädt Änderungen nicht automatisch.
2. Extension-Seite zeigte **Version 0.1.0, `Source: VSIX`, alte README** → der Extension Host war stale.
3. „Restart Extension Host" scheiterte mehrfach am Bestätigungsdialog („Restart Anyway").
4. VSIX **0.2.0** gebaut; nach den Fixes **0.3.1** gebaut und installiert. `code --list-extensions` zeigt `local.markdown-layout@0.3.1`.
5. Ein **neues Fenster** (`code -n`) lädt die höchste installierte Version (0.3.1); das **alte Fenster** läuft weiter mit 0.1.0. Der Nutzer schaute ins alte Fenster → Headline-Farben fehlten.
6. Der **Extension Development Host** (`code --extensionDevelopmentPath=...`) lädt immer den Quellstand und zeigt das aktuelle Design inkl. blauer H2.

## 5. Wie getestet wurde

### 5.1 Automatisiert

```bash
cd extension && npm test        # 17/17 grün
node tools/make-diagrams.mjs --check
for f in examples/.../*.drawio.svg; do xmllint --noout "$f"; done
node --check extension/media/preview.js
```

Tests decken ab:

- Spalten: 2/3 Spalten, Verhältnis, Fallbacks, Clamping, Markdown-Inhalt, Nesting, unclosed, Fence, Attributerhalt
- CSS-Smoke: Tokens, Serif/Sans/Mono-Fonts, `preview.js`, Manifest
- activate() und Manifest-Contributions

### 5.2 Statische Browser-Snapshots

```bash
node tools/render-preview.mjs /tmp/ml-preview/light.html
node tools/render-preview.mjs /tmp/ml-preview/dark.html /tmp/vscode-markdown.css --dark
node tools/render-variants.mjs
```

Chrome headless, `--window-size`, `sips`-Crops. Damit wurden Light/Dark, Code, Blockquote, Tabellen und die Varianten geprüft.

### 5.3 Multi-Width-Sektionen

```bash
node tools/render-sections.mjs --widths=1440,1024,768,390
node tools/render-sections.mjs --only=die-vier-grundentscheidungen --widths=768,390
```

Das Script rendert jede `##`-Sektion als eigenes HTML und startet Chrome pro Sektion/Width. **Problem:** 44 Chrome-Starts sind zu langsam; der erste Lauf lief in das 300s-Timeout und erzeugte nur `intro` und `kernempfehlung` (8 Bilder).

### 5.4 Echtes VS Code

```bash
tools/snapshot-vscode.sh /tmp/vscode.png
```

Nutzt `osascript` (Fensterbounds) + `screencapture`. Kein RobotJS, keine Installation. Damit wurden der alte Preview, der Dev Host und das neue 0.2.0-Fenster geprüft.

### 5.5 Was verifiziert ist / was nicht

**Verifiziert:**

- 17 Tests grün, 12 Drawio-Dateien XML-valide
- Dev Host: H2 blau, H3 blaugrau, Serif-Body, Sans-Headlines, Code-Karte, dunkles Diagramm
- `compare.html`: alle drei Varianten, Light/Dark, laden
- IBM Plex Serif/Sans/Mono laden lokal
- VSIX 0.2.0 installiert

**Nicht vollständig verifiziert:**

- Der normale Preview im **alten Fenster** (0.1.0) — stale
- Tabellen-Rendering nach dem geplanten Wrapper-Card-Fix
- Responsive 768/390 für Tabelle/Columns/Diagramm (Screenshots fehlen)
- `prefers-color-scheme` im VS-Code-Webview bei Light-Theme + dunklem OS (nicht getestet)
- Ob der Nutzer die 0.2.0 im normalen Fenster nach Reload sieht

## 6. Woran es liegen könnte (Hypothesen)

### 6.1 Headline-Farben fehlen

**Wahrscheinlichste Ursache:** Der Nutzer schaut in das **alte Fenster** mit **0.1.0** (default-first-CSS, keine H2-Farbe). Die aktuelle Quelle und der Dev Host zeigen H2 blau. Die Extension-Seite zeigt 0.1.0 + alte README als Indiz.

Gegenprobe: Im Dev Host ist „Skills on demand" blau, die H3-Headlines blaugrau. In den statischen `kernempfehlung`-Screenshots ist die H2 ebenfalls blau.

**Fix:** Altes Fenster **Developer: Reload Window** oder das neue 0.2.0-Fenster/Dev Host nutzen.

### 6.2 Komisches Rendering um die Tabellen

**Wahrscheinlichste Ursache:** Die Tabelle kombiniert:

- Rahmen aus Zellrändern,
- `border-radius` auf vier Eckzellen,
- `.md-table-wrap` mit `overflow-x: auto`,
- Header-Hintergrund und Body-Surface.

An den Ecken entstehen dadurch Übergänge/Doppelkanten, die wie „weg" oder „komisch" wirken.

**Fix:** Wrapper als **eine Card**:

```css
.md-table-wrap {
  border: 1px solid var(--md-line);
  border-radius: var(--md-radius-card);
  overflow: auto;
  background: var(--md-surface);
}
.md-table-wrap table { margin: 0; background: transparent; }
.md-table-wrap th,
.md-table-wrap td { border-top: 0; border-left: 0; }
.md-table-wrap th:last-child,
.md-table-wrap td:last-child { border-right: 0; }
.md-table-wrap tbody tr:last-child td { border-bottom: 0; }
```

Die Eckzellen-Radien entfallen; der Wrapper besitzt die Rundung.

### 6.3 Compare.html sieht anders aus als der Preview

**Ursachen:**

- `compare.html` zeigt **Light und Dark**; der echte Preview zeigt nur das aktive Theme.
- Die Compare-Iframes sind **~450px** breit, der Preview **860px**.
- Der statische Compare nutzt simulierte VS-Code-Variablen (`#1e1e1e`), der echte Preview nutzt One Dark Pro für Syntaxfarben.
- Der echte Preview lädt zusätzlich `markdown.styles` (falls gesetzt; aktuell keine Markdown-Settings gefunden) und die Built-in-CSS.

**Nicht** die Ursache: eine andere CSS-Datei. Beide nutzen `design.css`.

### 6.4 Weißes Diagramm im Dark Mode

- Preview-Script im stale Host nicht geladen → kein Swap.
- Adaptive SVG-Gruppe nutzt `prefers-color-scheme` (OS). Bei dunklem OS wird sie dunkel. Bei hellem VS-Code-Theme + dunklem OS kann sie falsch sein.
- Fix im Dev Host bestätigt; im normalen Fenster erst nach Reload.

### 6.5 „Source: VSIX" / alte README

- `extensions.json` zeigt auf den Symlink `local.markdown-layout` (0.1.0).
- Zusätzlich existiert `local.markdown-layout-0.2.0/` (VSIX).
- VS Code cached Manifest/README bis zum Reload; das alte Fenster hält 0.1.0.
- `code --list-extensions` zeigt 0.2.0, weil die CLI die installierte Version liest.

### 6.6 Subagent ohne sichtbaren Fortschritt

- Der QA-Subagent läuft im Hintergrund (`ses_dbcfa541cffekLTOt60eBOtm9f`).
- Er nutzt `render-sections.mjs`, das pro Screenshot einen Chrome-Prozess startet; das ist langsam.
- Der Hauptlauf lief ins 300s-Timeout; nur 8 Bilder.
- Kein Report sichtbar, weil der Subagent noch läuft oder am selben langsamen Loop hängt.

## 7. Nächste Schritte (priorisiert)

1. **Table-Card-Fix** umsetzen (siehe 6.2), dann `die-vier-grundentscheidungen` bei 1440/768/390 snapshotten.
2. **Clean Install**:
   - Alte 0.1.0-Symlink-Instanz deaktivieren/entfernen **oder** eine 0.3.0-VSIX bauen und installieren.
   - Fenster reloaden; Extension-Seite muss `0.3.0` und die neue README zeigen.
3. **VSIX neu bauen** nach den letzten CSS-/JS-Änderungen; die aktuelle 0.2.0-VSIX ist älter als der Quellstand.
4. **Responsive-QA** beschleunigen:
   - Nur 3 Breiten (1440/768/390) und 4 Sektionen (Tabelle, Columns, Diagramm, RAG).
   - Chrome-Launches reduzieren (ein Prozess, mehrere Tabs) oder Screenshots im Hintergrund.
5. **Light/Dark-Entscheidung**: Wie GitHub Markdown Preview eine `colorTheme`-Einstellung (`auto|system|light|dark`) einbauen, damit der Preview unabhängig vom Editor-Theme dem Compare-Look folgen kann.
6. **Serif/Sans-Entscheidung**: Serif war ein Font-Test. Wenn sie bleibt, dokumentieren; wenn nicht, `design.css` Body-Font auf `IBM Plex Sans` zurückstellen.
7. **VSIX-Artefakt** aus dem Arbeitsbaum ignorieren (`*.vsix` in `.gitignore`) und Build reproduzierbar machen.
8. **Subagent-Workflow**: Kleinere, exakt begrenzte Aufträge, wenige Chrome-Starts, Report mit Screenshot-Dateinamen. Keine parallelen Edits an denselben Dateien.

## 8. Offene Design-Entscheidungen

- **Breite**: aktuell 860px. Compare-Iframes sind ~450px; 860px kann im volle Fenster leer wirken. 760–820px testen.
- **Radien**: 12px Karten / 5px klein. Nutzer will eher mehr Rundung, aber „nicht zu viel".
- **Tabellenkopf**: aktuell Sentence Case, 13px, `--md-h3`; vorher UPPERCASE. Moderner, aber weniger „Datenblatt".
- **H1/H2-Unterstriche**: entfernt; falls die Hierarchie zu leise ist, H2 wieder mit subtiler Akzentlinie.
- **Dark-Grund**: neutral `#1e1e1e` (Compare-Look) statt One-Dark-Pro-Blaugrau.
- **Serif**: IBM Plex Serif für Body, Sans für Headlines. Kann „altbacken" wirken; Alternative: alles Sans.
- **Light/Dark**: fester Look vs. Theme-Einstellung.

## 9. Subagent-Driven: Lehren

- Der Subagent war **read-only** und sollte Snapshots + Befund liefern. Das war richtig, aber der Auftrag war zu breit (viele Chrome-Starts).
- Besser: **ein** Subagent pro klar begrenzter Frage, z.B. „Nur Tabelle 768/390, 4 Screenshots, Befund + CSS-Fix".
- Der Hauptagent sollte währenddessen **nicht dieselben Dateien** ändern; das ist passiert (CSS-Edits während der QA).
- Reports brauchen **Screenshot-Dateinamen** und **exakte Selektoren**, sonst ist der Befund nicht nachvollziehbar.
- Bei langsamen Tools: Hintergrundlauf + kurze Zwischenmeldung; nicht den Nutzer ohne sichtbaren Fortschritt warten lassen.

## 10. Akzeptanz-Checkliste für die Übergabe

- [ ] Extension-Seite zeigt die erwartete Version und README
- [ ] Normaler Preview (kein Dev Host) zeigt H2 blau, H3 blaugrau
- [ ] Tabelle ist eine runde Card ohne Ecken-Artefakte
- [ ] Tabellen/Code/Diagramme scrollen bei 768/390 innerhalb ihres Containers
- [ ] Columns stacken unter 720px
- [ ] Dark-Diagramm ist dunkel, Light-Diagramm hell
- [ ] `npm test` 17/17
- [ ] `make-diagrams --check` + `xmllint` grün
- [ ] `compare.html` und Preview wirken wie derselbe Look (Light/Dark-Kontext beachten)

## 11. Wichtige Befehle

```bash
# Tests
cd extension && npm test

# Statische Vorschau
node tools/render-preview.mjs /tmp/ml-preview/light.html
node tools/render-preview.mjs /tmp/ml-preview/dark.html /tmp/vscode-markdown.css --dark

# Varianten
node tools/render-variants.mjs

# Sektionen / Responsive
node tools/render-sections.mjs --only=die-vier-grundentscheidungen --widths=768,390

# Diagramme
node tools/make-diagrams.mjs
node tools/make-diagrams.mjs --check

# Echtes VS Code Fenster
tools/snapshot-vscode.sh /tmp/vscode.png

# VSIX
cd extension
npx --yes @vscode/vsce package --no-dependencies --out ../markdown-layout-0.3.1.vsix
code --install-extension ../markdown-layout-0.3.1.vsix --force
```

## 12. Fazit

Die Architektur ist richtig und getestet; das Design ist in `compare.html` und im Dev Host sichtbar. Der Table-Card-Fix ist umgesetzt; 0.3.1 ist installiert und der echte Verifier zeigt 23/23 in Light und Dark. Offen bleibt nur der saubere Fenster-Rollout (Reload/neues Fenster).

## 13. Nachtrag 2026-12-04 — echte Ursache gefunden

Die leere bzw. „falsche“ Preview war **nicht nur** ein stale Extension-Host. Zwei echte Bugs im Quellstand:

### 13.1 Eingefrorene Webview durch MutationObserver

`media/preview.js` beobachtete `childList`, `subtree` und `class` gemeinsam. `wrapFigures()` rief bei jedem Update `paragraph.classList.add('md-figure')` auf — auch wenn die Klasse schon gesetzt war. Die dadurch ausgelöste Mutation startete `update()` erneut; die Webview lief in eine Endlosschleife und fror ein. Ergebnis: weißes, leeres Preview, obwohl Extension und CSS geladen waren.

Beweis:

```bash
# mit dem alten preview.js: Chrome rendert nicht, Prozess läuft in den Timeout
# ohne <script>: rendert sofort
node tools/verify-preview.mjs --theme=light
```

Fix:

- `wrapFigures()` schreibt die Klasse nur, wenn sie fehlt.
- Zwei getrennte Observer: `childList`/`subtree` für Inhalt, `attributeFilter: ['class']` nur auf `<body>` für Theme-Wechsel.
- Updates werden über `requestAnimationFrame` gebündelt.
- Regressionstest in `extension/test/assets.test.js`.

### 13.2 Serif und 16px kamen im echten Preview nie an

VS Code setzt `--markdown-font-family` und `--markdown-font-size` immer inline. `font-family: var(--markdown-font-family, "IBM Plex Serif", …)` fiel daher **nie** auf IBM Plex Serif zurück; der echte Preview zeigte System-Sans und 14px. `compare.html` zeigte dagegen Serif, weil dort die Variable fehlt.

Fix: eigene Tokens `--md-body-font` und `--md-body-size` in `design.css`. Damit stimmen `compare.html` und der echte Preview wieder überein. Override über `markdown.styles` ist dokumentiert.

### 13.3 Tabellenkarte

Der geplante Wrapper-Fix ist umgesetzt: `.md-table-wrap` besitzt Rahmen, 12px Radius, Surface und `overflow-x: auto`; die Tabelle zeichnet nur innere Linien. Keine gerundeten Eckzellen mehr.

### 13.4 Echte Verifikation statt Screenshot-Raten

Neu: `tools/verify-preview.mjs` plus `tools/preview-harness/`. Der Verifier

- startet **genau eine** VS-Code-Testinstanz mit Wegwerf-Profil,
- öffnet `examples/03-markdown/index.md` über die Harness-Extension,
- verbindet sich per DevTools-Protokoll mit der echten Webview,
- liest berechnete Styles (Fonts, Farben, Tabellenkarte, Grid, Bild-Swap),
- prüft 900px/640px zusätzlich auf Stacking und Tabellen-Scroll,
- schreibt Screenshots/Report nach `/tmp/ml-preview/real/`,
- schließt die Testinstanz und entfernt das Profil.

Ergebnis Dev-Stand:

- Light: **23/23** Checks grün
- Dark: **23/23** Checks grün
- `npm test`: **19/19** grün
- Screenshots: `preview-light.png`, `preview-dark.png`, `preview-*-900.png`, `preview-*-640.png`

Wichtig: Immer nur **eine** Testinstanz parallel. Der Verifier killt am Ende alle Prozesse, die an seinem Wegwerf-Profil hängen.

### 13.5 Offene Punkte nach dem Nachtrag

- VSIX 0.3.0 bauen und in der echten Installation prüfen.
- Entscheidung dokumentieren: Das Design überschreibt bewusst `markdown.preview.fontFamily`/`fontSize`; Override läuft über `--md-body-font`/`--md-body-size`.
- `render-sections.mjs` bleibt langsam (ein Chrome-Start pro Screenshot); für die Abnahme reicht der neue Verifier.
