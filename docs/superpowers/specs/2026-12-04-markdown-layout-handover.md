# Markdown Layout — Handover-Spec

**Datum:** 2026-12-04
**Repo:** `/Users/g-rald/Development/playground/markdown-layout`
**Aktueller Quellstand:** `0.16.0` (Kitchen Sink, HTML-Styling, violetter Light-Akzent)
**Installiert:** `local.markdown-layout@0.16.0` (nur `~/.vscode/extensions/local.markdown-layout-0.16.0`, in `extensions.json` gepinnt, `.obsolete` bereinigt); nach dem Update VS Code einmal **vollständig beenden und neu öffnen**
**Build-Artefakt:** `markdown-layout-0.16.0.vsix` mit default vsce link rewriting
**Diagramme:** zwei bewusste `.drawio.svg`-Dateien pro Diagramm (03): Light/White-Basis `<name>.drawio.svg` und Dark `<name>-dark.drawio.svg`; das HTML-`<picture>`-Beispiel (02) behält sein Sechser-Paar. `markdownLayout.previewTheme` (`auto`/`light`/`dark`) wählt die Preview-Variante unabhängig von der Workbench.
**Stilführer:** `docs/drawio-style-guide.md` (Canvas, Palette, Typografie, Draw.io-Style-Strings, Export)
**Spalten-Feature:** am 2026-12-05 **entfernt/vertagt** (`:::`-Container, `lib/columns.js`, `media/columns.css` und die Spalten-Tests sind gelöscht)
**Screenshots:** `extension/media/screenshot-dark.png` und `-light.png` sind im VSIX enthalten; der VSIX-README nutzt absolute GitHub-raw-URLs (siehe §23.2).
**Packaged QA:** 0.16.0 grün (92/92 dev forced light, 91/91 light, 92/92 dark)
**Letzter Commit:** Stand 0.16.0 (noch nicht getaggt)

## 1. Worum es geht

Eine lokale VS-Code-Extension, die den eingebauten Markdown-Preview gestaltet:

- Design-DNA der Referenz (`bg` + `surface`, IBM Plex, Blau als Akzent)
- IBM Plex Sans für Fließtext, Headlines/Tabellenköpfe, Mono für Code (seit 0.5.0; die früheren Serif-Experimente sind Historie)
- abgerundete Karten, Code-Blöcke, Tabellen, Zitate, Bilder
- Diagramm-Bearbeitung (Klick = draw.io, ⤢ = Lightbox mit **✎ Bearbeiten**)
- **Historisch:** explizite Spalten über `::: columns` / `::: column` — am 2026-12-05 entfernt/vertagt
- drei Beispiel-Ordner: Original-HTML, HTML mit `.drawio.svg`, Markdown mit `.drawio.svg`
- Design-Varianten: Reference Blue, Cool Teal, Warm Terracotta

Das Design ist in `compare.html` sichtbar und gefällt. Der **echte VS-Code-Preview** zeigte wiederholt einen anderen Stand. Das ist der Kern des Handovers.

## 2. Aktueller Zustand in einem Satz

Die Extension funktioniert im **Extension Development Host** und in einem **frisch geöffneten Fenster mit VSIX 0.2.0**. Ein **altes Fenster** lief noch mit **0.1.0** und zeigte deshalb keine Headline-Farben. Die **Tabellen-Ecken** waren noch nicht sauber (geplante Wrapper-Card-Lösung nicht umgesetzt). Die Multi-Width-Screenshots waren nur teilweise erzeugt.

> Historischer Stand vor der Polish-Runde. Der aktuelle Stand steht in §13 und §14.

## 3. Dateien und Struktur

```
extension/
  package.json                 # 0.11.0, contributes: previewStyles, previewScripts
  .vscodeignore                # hält Tests/Skripte/node_modules aus dem VSIX
  LICENSE                      # MIT
  CHANGELOG.md                 # im Repo-Root
  media/
    fonts.css                  # IBM Plex Sans/Mono/Serif (lokal, OFL)
    design.css                 # Tokens, Typografie, Karten, Tabellen, Radien
    preview.js                 # Dark-Image-Swap, Table-Wrapper, Figure-Wrapper
    screenshot-dark.png        # README-Screenshot (One Dark Pro)
    screenshot-light.png       # README-Screenshot (Light)
    fonts/                     # woff2 + LICENSE
  test/
    assets.test.js             # CSS-/Preview-/Manifest-Smoke-Tests (18)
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

### 4.4 Dark-Diagramme (Historie bis 0.13.0)

1. `.drawio.svg` mit gebackenem hellen Hintergrund → im Dark Mode eine weiße Karte.
2. `preview.js` sollte auf `*-dark.drawio.svg` tauschen. **Bug**: Das Script lief vor dem initialen Inhalt und fand keine Bilder.
3. Fix: `DOMContentLoaded`, `MutationObserver` (childList/subtree/class), verzögertes `update()`.
4. Zusätzlich: **adaptives SVG** mit Light-/Dark-Gruppe und `@media (prefers-color-scheme: dark)`. Damit funktioniert das Diagramm auch ohne Preview-Script.
5. Im Dev Host bestätigt: Badge zeigte `assets/landscape-dark.drawio.svg`.

> **Ab 0.14.0:** Es gibt wieder einen bewussten Swap, aber ohne dritte Variante und ohne `prefers-color-scheme`: Light zeigt die Basis `<name>.drawio.svg` (`#ffffff`), Dark die `<name>-dark.drawio.svg` (`#19202a`). `swapImages()` zieht `a.md-diagram-link` und `.md-lightbox-edit` mit; ein fehlendes Dark-File fällt über `mdDarkMissing` auf die Basis zurück.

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
cd extension && npm test        # 27/27 grün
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

### 6.4 Weißes Diagramm im Dark Mode (Historie bis 0.13.0)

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

- [ ] Extension-Seite zeigt die erwartete Version und README (0.5.0 installiert und gepinnt; nach Reload prüfen)
- [x] Echte Preview im Testfenster zeigt H2 blau, H3 blaugrau (Verifier, 70/70 Quellstand)
- [ ] Installierter Preview (kein Dev Host) zeigt denselben Stand (0.13.0 installiert; nach Neustart prüfen)
- [x] Tabelle ist eine runde Card ohne Ecken-Artefakte
- [x] Tabellen/Code/Diagramme scrollen bei 900/640px innerhalb ihres Containers
- [x] Columns stacken unter 860px
- [x] Dark-Diagramm ist dunkel, Light-Diagramm hell
- [x] `npm test` 28/28
- [x] `make-diagrams --check` + `xmllint` grün
- [ ] `compare.html` und Preview wirken wie derselbe Look (Palette jetzt identisch; kein erneuter Vergleich in dieser Runde)
- [x] Lightbox öffnet/schließt per Maus, Tastatur und Backdrop; Fokusfalle und Fokus-Rückgabe sind verifiziert (70/70 Quellstand)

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
npx --yes @vscode/vsce package --no-dependencies --out ../markdown-layout-0.5.0.vsix
code --install-extension ../markdown-layout-0.5.0.vsix --force

# Packaged QA (Wegwerf-Profil, keine Installation)
cd ..
node tools/verify-preview.mjs --theme=light --vsix=markdown-layout-0.5.0.vsix
node tools/verify-preview.mjs --theme=dark --vsix=markdown-layout-0.5.0.vsix
```

## 12. Fazit

Die Architektur ist richtig und getestet; das Design ist in `compare.html` und im Dev Host sichtbar. Der Table-Card-Fix ist umgesetzt; 0.3.1 ist installiert und der echte Verifier zeigte damals 23/23 in Light und Dark. Offen blieb der saubere Fenster-Rollout (Reload/neues Fenster). Der aktuelle Stand nach der Polish-Runde steht in §14.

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

## 14. Nachtrag 2026-12-04 — Polish-Runde

Die Polish-Runde hat die verbliebenen Design- und QA-Lücken geschlossen. Quellstand und VSIX sind jetzt **0.4.0**.

### 14.1 Behobene Ursachen

1. **Dark-Palette war generisch** (`--vscode-editor-background` + `color-mix`). Jetzt feste Referenz-/Diagramm-Palette: `bg #11151b`, `surface #19202a`, `line #2e3845`, `ink #e3e8ef`, `body #d8e0ea`, `muted #98a4b3`, `accent #72a9ea`, `accent-soft #1b2a3d`.
2. **Tabellen-Ecken und Doppelkanten** kamen von Zellrahmen plus Eckzellen-Radien. Jetzt zweischichtig: `.md-table-wrap` (Rahmen/Radius/Clip) außen, `.md-table-scroll` (Scroll) innen; die Tabelle zeichnet nur horizontale Linien.
3. **Typografie war zu eng**: 920px Lesebreite, 17px/1.7, Absätze 80ch; Karten 6px, Small 3px.
4. **Inline-Code, Blockquote, `hr`** wirkten grau/schwer: Plex Mono 0.86em auf `accent-soft` mit accent-getöntem Rahmen; Blockquote ohne Vollrahmen mit 2px Accent links; `hr` als 1px `line` bei 80%.
5. **Diagramme waren zu schmal und nicht zoombar**: `min-width: 760px`, explizite `*-light`-/`*-dark`-SVGs nach VS-Code-Theme, adaptive Basis als Fallback, Lightbox mit Fokusfalle, inert Hintergrund und Fokus-Rückgabe.
6. **Der Verifier prüfte zu wenig**: jetzt 65 Checks inkl. Tabellenkarte, Mobile-Layout, Lightbox, Fonts und Kontrast.

### 14.2 Ergebnis

- `npm test`: **27/27** grün.
- `verify:preview`: **65/65** Checks in Light und **65/65** in Dark.
- Screenshots/Reports: `/tmp/ml-preview/real/` (`preview-light.png`, `preview-dark.png`, `preview-*-table.png`, `preview-*-lightbox.png`, `preview-*-900.png`, `preview-*-640.png`).
- `make-diagrams --check`: 15 Dateien; `xmllint` auf allen 03-SVGs grün.
- VSIX: `markdown-layout-0.4.0.vsix` im Repo-Root gebaut und manuell nach `~/.vscode/extensions/local.markdown-layout-0.4.0` entpackt. `extensions.json` pinnt `0.4.0`; das laufende Fenster muss noch per **Developer: Reload Window** nachziehen.

### 14.3 Verbleibendes Follow-up

One Dark Pro bzw. die Editor-Syntaxfarben fließen nicht in den Preview, weil das eingebaute `highlight.css` fest ist. Eine zweite Farbvariante aus der Marketplace-/One-Dark-Vorlage (rote Überschriften, grüne Strings, orange Zahlen) ist bewusst zurückgestellt, bis das Hauptdesign abgeschlossen ist.

## 15. Nachtrag 2026-12-05 — Release 0.5.0 (Polish Task K)

### 15.1 Ursache des alten Looks

VS Code lud die installierte `local.markdown-layout@0.4.0`, während der
Arbeitsbaum bereits neuere Änderungen enthielt. Ein Reload zeigt nur dann den
neuen Stand, wenn die installierte Version auch dem Quellstand entspricht.
Deshalb blieb nach den Reloads die alte Gestaltung sichtbar.

### 15.2 Release-Stand

- `package.json` und `package-lock.json` stehen auf `0.5.0`.
- `markdown-layout-0.5.0.vsix` gebaut: **130.529 Bytes (127,47 KB), 21 Dateien**.
- `package.json`, `media/design.css` und `media/preview.js` im VSIX wurden per
  SHA-256 als byte-identisch zur Quelle geprüft.
- **Packaged QA:** `node tools/verify-preview.mjs --theme=dark --vsix=markdown-layout-0.5.0.vsix`
  → **70/70 Checks grün**.
- **Installiert:** manuell nach `~/.vscode/extensions/local.markdown-layout-0.5.0`
  entpackt und in `extensions.json` auf `0.5.0` gepinnt. Ein **Developer: Reload Window**
  genügt; danach Preview mit `Cmd+K V` neu öffnen.

### 15.3 Verifier-Installation ohne Code-CLI

`tools/verify-preview.mjs` ruft für `--vsix` nicht mehr die Code-CLI auf, weil
`--install-extension` in den Timeout lief. Stattdessen:

1. VSIX per reinem Node-ZIP-Reader (stored + deflate) in ein Temp-Verzeichnis
   entpacken,
2. `extension/package.json` lesen und `publisher`, `name`, `version` bestimmen,
3. `extension/` nach `<extensionsDir>/<publisher>.<name>-<version>` kopieren
   (`extension/`-Prefix wird entfernt),
4. `extension.vsixmanifest` als `<target>/.vsixmanifest` ablegen,
5. Temp-Verzeichnis immer entfernen.

### 15.4 Design- und QA-Stand (Quelle)

- **Typografie:** IBM Plex Sans für Fließtext, Überschriften und Tabellen;
  IBM Plex Mono für Code.
- **Linien:** Light `line #e3e7ec`, `line-strong #cfd6de`; Dark
  `line #2e3845`, `line-strong #3a4757`.
- **Tabellen:** Header auf `surface` in Sentence Case; blaue Code-Chips.
- **Diagramme:** Hintergrund mit `fill-opacity 0.65`.
- **Echte Preview (Quellstand):** 70/70 Checks in Light und 70/70 in Dark.
- **Unit-Tests:** 28/28. **Taste-Inspector:** 0 FAIL.
- **Statische Checks:** `make-diagrams --check` 15/15, `node --check` 3/3,
  `xmllint` auf allen 03-SVGs grün.

### 15.5 Offen

- Packaged QA der 0.5.0 in genau einem Testfenster; erst danach Installation
  und **Developer: Reload Window**.
- Die zweite Farbvariante (rote Überschriften, grüne Strings, orange Zahlen)
  bleibt bewusst als Follow-up vertagt.

## 16. Nachtrag 2026-12-05 — One Dark Pro und Uninstall-Falle

### 16.1 Warum Reloads weiter den alten Look zeigten

Zwei getrennte Ursachen:

1. **Uninstall/Reste:** Nach dem Uninstall stand
   `{"local.markdown-layout-0.5.0":true}` in `~/.vscode/extensions/.obsolete`,
   der Eintrag fehlte in `extensions.json`. VS Code lädt die Extension dann
   nicht, egal wie oft man das Fenster neu lädt.
2. **One Dark Pro überschreibt den Preview:** Das Theme liefert eigene
   `markdown.previewStyles` (`base-inside.css`, `markdown-inside.css`,
   `atom-one-dark-inside.css`) mit hoher Spezifität:
   Body `background:#282c34`, `color:#abb2bf`, `line-height:1.5`,
   `padding-top:20px`; `table { border-collapse: collapse }`;
   `td/th { border: 1px solid rgba(171,178,191,.5) !important; padding:0 }`;
   `hr`, `blockquote`, `h1–h6`, `p`, Listen und Links werden ebenfalls gesetzt.
   Unsere QA mit „Default Dark Modern" hat diese Styles nicht geladen und
   deshalb 70/70 gemeldet, während das echte Fenster mit One Dark Pro anders
   aussah.

### 16.2 Fix und Verifikation

- **Override-Layer** am Ende von `extension/media/design.css`:
  `body.vscode-body[data-vscode-theme-name] ...` plus `!important` für
  Hintergrund, Text, Typografie, Zeilenhöhe, Tabellen (`border-collapse`,
  Zellrahmen, Padding), `pre`, `blockquote`, `hr`, Listen, Links.
  Syntaxfarben der Code-Blöcke bleiben One Dark Pro.
- **Verifier:** neues `--color-theme="One Dark Pro"`; kopiert das Theme in
  das Wegwerf-Profil und prüft `data-vscode-theme-name`.
- **Packaged QA mit One Dark Pro:**
  `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.6.0.vsix`
  → **71/71 Checks grün**, inkl. Body-Hintergrund `#11151b`, Zeilenhöhe 1.7,
  keine vertikalen Tabellenlinien und One-Dark-Pro-Theme-Erkennung.
- **Release:** `0.6.0`, `markdown-layout-0.6.0.vsix`, 132.666 Bytes,
  21 Dateien; VSIX-Hashes identisch zur Quelle.
- **Installation:** nur `local.markdown-layout-0.6.0` bleibt in
  `~/.vscode/extensions`; alte 0.2.0–0.5.0 wurden nach
  `/tmp/ml-old-markdown-layout` verschoben, `.obsolete` wurde bereinigt,
  `extensions.json` pinnt `0.6.0`, `code --list-extensions` zeigt
  `local.markdown-layout@0.6.0`.
- **Wichtig:** Nach dem Uninstall/One-Dark-Pro-Fix VS Code **vollständig
  beenden und neu öffnen** (nicht nur Reload), dann Preview erneut öffnen.

### 16.3 Bewusste Grenze

Die zweite Farbvariante aus der Marketplace-/One-Dark-Pro-Vorlage (rote
Überschriften, grüne Strings, orange Zahlen) bleibt als Follow-up vertagt.

## 17. Nachtrag 2026-12-05 — Inline-Code grün + zweite Variante verworfen

### 17.1 Warum

Der Nutzer ist mit dem One-Dark-Pro-Syntaxhighlighting zufrieden. Nur die
Inline-Code-Chips (Backtick-Code) waren zu hell und sollten leicht grün
werden, analog zum grünen Diagramm-Knoten (`ext`). Die zweite Farbvariante
aus der Marketplace-/One-Dark-Pro-Vorlage (rote Überschriften, grüne Strings,
orange Zahlen) wurde am 2026-12-05 **verworfen/vertagt**: Sie ist aktuell
nicht geplant; One Dark Pro bleibt das Editor-Highlighting.

### 17.2 Exakte Tokens

| Token | Light | Dark |
|---|---|---|
| `--md-inline-code-bg` | `#e1f0e7` | `#1b2e22` |
| `--md-inline-code-border` | `color-mix(in srgb, #2f7552 25%, transparent)` | `color-mix(in srgb, #6fc499 38%, transparent)` |
| `--md-inline-code-ink` | `#2f7552` | `#9fd6b9` |

High Contrast mappt auf `--vscode-editor-background` (Chip), `--md-line`
(Border) und `--vscode-editor-foreground` (Ink). Die Dark-Fallback-Tokens
auf `.vscode-body` tragen dieselben grünen Werte. `pre code` und die
Syntax-Tokenfarben bleiben unangetastet; die Theme-Farben (One Dark Pro)
bleiben damit erhalten.

### 17.3 Kontrast und Verifikation

- Kontrast: Light **4.71:1**, Dark **8.76:1** (geprüft).
- Unit-Tests: **30/30** (`npm test`).
- `node --check` auf `preview.js`, `verify-preview.mjs`, `make-diagrams.mjs`.
- Statische Checks: `make-diagrams --check`, `xmllint` auf den 03-SVGs.
- **Kein GUI-Lauf in dieser Runde.** Die packaged QA mit One Dark Pro
  (`node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.7.0.vsix`)
  steht noch aus.

### 17.4 Release

`package.json`/`package-lock.json` stehen auf **`0.7.0`**;
`markdown-layout-0.7.0.vsix` ist gebaut. Die Installation in der echten
VS-Code-Instanz steht noch aus (bewusst nicht in dieser Runde).

### 17.5 0.8.0: Inline-Code-Breathing-Room

Der Nutzer wollte „ein Hauch“ mehr Luft um Inline-Code. Die grünen Chips
aus 0.7.0 bleiben unverändert, erhalten aber `padding: 2px 6px` und
`margin: 0 1px` (vorher `1px 5px` / `0`). Dieselben Werte tragen der
Theme-Override (`:not(pre) > code`) und die Tabellenzellen
(`.md-table-wrap td code`); `border-radius: 3px` und `pre code` bleiben
unangetastet.

- Quellstand `0.8.0`, Artefakt `markdown-layout-0.8.0.vsix`.
- Unit-Tests: **30/30** (`npm test`); Verifier prüft zusätzlich
  `padding: 2px 6px` und `margin: 0px 1px` als berechnete Styles.
- **Kein GUI-Lauf in dieser Runde.** Die packaged QA mit One Dark Pro
  (`node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.8.0.vsix`)
  steht noch aus. Installation in die echte VS-Code-Instanz bleibt offen.

## 18. Nachtrag 2026-12-05 — Polish Task O: Inline-Code entzerrt + Listen-Marker orange

### 18.1 Nutzerfeedback

> „less padding, more margin, subtler background, lighter outline; list
> markers orange“

Der Inline-Code-Chip soll also enger sitzen, aber mehr Abstand zum
umgebenden Text haben, weniger flächig wirken und einen leichteren Rahmen
tragen. Die Nummern- und Aufzählungszeichen der Listen bekommen den warmen
`dormant`-Orange-Ton der Referenzpalette.

### 18.2 Exakte Tokens und Regeln (0.9.0)

| Token | Light | Dark |
|---|---|---|
| `--md-inline-code-bg` | `#edf6f1` | `color-mix(in srgb, #6fc499 8%, var(--md-surface))` |
| `--md-inline-code-border` | `color-mix(in srgb, #2f7552 18%, transparent)` | `color-mix(in srgb, #9fd6b9 34%, transparent)` |
| `--md-inline-code-ink` | `#2f7552` | `#9fd6b9` |
| `--md-list-marker` | `#9a5b12` | `#e2a55c` |

- **Spacing:** `padding: 1px 4px`, `margin: 0 3px` (vorher `2px 6px` /
  `0 1px`) in allen Inline-Code-Regeln: Basis (`code`), Theme-Override
  (`:not(pre) > code`) und Tabellenzellen (`.md-table-wrap td code`).
  `border-radius: 3px`, IBM Plex Mono und `pre code` bleiben unverändert.
- **High Contrast:** Chip bleibt `--vscode-editor-background`, Border
  `--md-line`, Ink `--vscode-editor-foreground`; der Marker nutzt
  `--vscode-textLink-foreground`.
- **Listen:** `body.vscode-body li::marker` und der Theme-Override
  `body.vscode-body[data-vscode-theme-name][class] li::marker` setzen
  `color: var(--md-list-marker) !important; font-weight: 600;`. Das gilt
  für `ol` und `ul`, verschachtelte Listen erben. Die Einrückung bleibt
  `padding-left: 1.5em`.
- **Zweite Farbvariante:** bleibt **verworfen/vertagt**; One Dark Pro
  Syntax-Highlighting in `pre`-Blöcken wird nicht angefasst.

### 18.3 Tests und Verifikation

- Unit-Tests: **30/30** (`cd extension && npm test`).
- `node --check` auf `preview.js`, `verify-preview.mjs`, `make-diagrams.mjs`.
- `node tools/make-diagrams.mjs --check` → `checked 15 drawio files`.
- `xmllint --noout` auf den 03-SVGs → OK.
- Verifier prüft jetzt `padding: 1px 4px` / `margin: 0px 3px`; der
  Listen-Marker wird über `getComputedStyle(li, '::marker').color` gelesen,
  mit Fallback auf `getComputedStyle(body).getPropertyValue('--md-list-marker')`.
  Die One-Dark-Pro-Checks bleiben erhalten.
- **Kein GUI-Lauf in dieser Runde.** Die packaged QA steht aus:
  `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.9.0.vsix`

### 18.4 Release

- `package.json`/`package-lock.json`: **`0.9.0`**.
- Artefakt: `markdown-layout-0.9.0.vsix`, **130.44 KB** (133573 Bytes),
  SHA-256 `87c0fc306f34f64e4addecff3b99a4e7d8819cbcfba5ac9106e534515c69e51e`.
- Inhalts-Hashes (Quelle = VSIX): `package.json`
  `b2aa1907ccd44cb3fa2afbc0279b7a74e61a827a5ec05e89dcc87a96936d072b`,
  `design.css`
  `1b7ff3cc6858c02843bbd8e804531b06bc3c0f18aeb8ad696f2d023ef1ffc5f2`,
  `preview.js`
  `7c6b8a818f9a48a5fe6ed6eed9563dce4a0c50233a145b0ef7527f0843b6e89e`.
- **Nicht installiert.** `local.markdown-layout@0.8.0` bleibt die letzte
  Installation; 0.9.0 wird bewusst nicht in die echte VS-Code-Instanz
  geschrieben.

## 19. Polish Task P — Bildklick = draw.io, ⤢ = Lightbox (2026-12-05)

### 19.1 Verhalten

- **Bildklick öffnet draw.io.** `preview.js` wickelt ein `.markdown-body img[src$=".drawio.svg"]`, das noch in keinem `<a>` liegt, in einen relativen Bearbeiten-Link. Grundlage ist `image.dataset.src` (der ursprüngliche Markdown-Pfad), nicht die aufgelöste Webview-`src`.
- **Nur relative Pfade.** Kein Schema (`http:`, `file:`, `vscode-webview:` …), kein führender `/`, kein `//`, und der Pfad muss auf `.drawio.svg` enden. Absolute oder bereits verlinkte Bilder bleiben unangetastet.
- **⤢ bleibt der Lightbox-Trigger.** Der Button ruft `preventDefault()` und `stopPropagation()`; er öffnet die Lightbox. Bild-Click- und Keydown-Handler, die früher die Lightbox öffneten, sind entfernt.
- **Lightbox hat ✎ Bearbeiten.** Der Link wird einmal beim Aufbau der Lightbox erzeugt, startet mit `hidden`, bekommt beim Öffnen dasselbe relative `href`/`data-href` wie der Bild-Link und bleibt ohne relativen Diagrammpfad verborgen. Ein `pointerdown` schließt die Lightbox nach 120 ms, damit sie nach dem Editor-Start nicht stehen bleibt.
- **Kein zweiter Fokuspunkt am Bild.** `role`, `tabindex` und `aria-label` werden vom Bild entfernt; der Bearbeiten-Link ist fokussierbar. `md-zoomable` bleibt als Hook, der Cursor ist `pointer` (Bearbeiten); nur der ⤢-Button nutzt `zoom-in`.

### 19.2 DOM

```html
<p class="md-figure">
  <a class="md-diagram-link" href="assets/landscape.drawio.svg"
     data-href="assets/landscape.drawio.svg" title="In draw.io bearbeiten">
    <img class="md-zoomable" src="…/landscape-dark.drawio.svg"
         data-src="assets/landscape.drawio.svg" alt="…">
  </a>
  <button type="button" class="md-zoom-button" aria-label="Diagramm im Vollbild öffnen" title="Vollbild">⤢</button>
</p>

<div class="md-lightbox is-open" role="dialog" aria-modal="true" aria-label="Diagramm-Vollbild">
  <button type="button" class="md-lightbox-close" aria-label="Schließen">×</button>
  <a class="md-lightbox-edit" href="assets/landscape.drawio.svg"
     data-href="assets/landscape.drawio.svg" title="In draw.io bearbeiten">✎ Bearbeiten</a>
  <img src="…/landscape-dark.drawio.svg" alt="…">
</div>
```

`data-href` ist die Konvention des eingebauten Preview-Link-Handlers (`media/index.js`): Er postet `openLink` mit diesem relativen Pfad an den Extension-Host. Das zusätzliche Attribut ändert das sichtbare Verhalten nicht, macht den dynamisch erzeugten Link aber eindeutig als Preview-Link erkennbar.

### 19.3 CSS

- `.md-figure img { cursor: pointer; }`
- `.md-figure .md-diagram-link { display: block; text-decoration: none; }`
- `.md-figure .md-zoom-button { cursor: zoom-in; }` (bestehend)
- `.md-lightbox-edit`: absolut oben links, `inline-flex`, `gap: 6px`, `padding: 6px 10px`, `1px solid var(--md-line)`, `border-radius: var(--md-radius-small)`, `background: var(--md-surface)`, `color: var(--md-accent)`, `font: 600 13px "IBM Plex Sans", sans-serif`, `text-decoration: none`; Hover setzt `border-color: var(--md-accent)`.
- `.md-lightbox-edit[hidden] { display: none; }` verhindert, dass `inline-flex` das `hidden`-Attribut überstimmt.
- Der Theme-Override-Layer setzt die Cursor-Aufteilung (`img` = `pointer`, `.md-zoom-button` = `zoom-in`) und `text-decoration: none` für `.md-diagram-link` und `.md-lightbox-edit` mit `!important`, damit One Dark Pros Link-Hover keine Unterstreichung unter das Bild oder den Lightbox-Link zieht.

### 19.4 Tests und Verifikation

- Unit-Tests: **31/31** (`cd extension && npm test`). Neu: `preview.js wraps relative drawio images in an edit link`; die bestehenden Tests prüfen keinen Bild-Click-Lightbox-Handler mehr und erwarten `cursor: pointer`, `.md-diagram-link`, `.md-lightbox-edit` sowie den beim Öffnen gesetzten Href.
- Verifier: Nach dem Laden muss das erste Diagramm in `a.md-diagram-link` mit relativem, auf `.drawio.svg` endendem `href` liegen; die offene Lightbox muss einen sichtbaren `.md-lightbox-edit` mit demselben Href zeigen. Der ⤢-Button bleibt der einzige Lightbox-Trigger; das Bild wird im Test nicht geklickt, damit kein Editor-Tab aufgeht. Die bestehenden Open/Close-/Fokus-Checks bleiben.
- `node --check` auf `preview.js`, `verify-preview.mjs`, `make-diagrams.mjs` → OK.
- `node tools/make-diagrams.mjs --check` → `checked 15 drawio files`.
- `xmllint --noout` auf den 03-SVGs → OK.
- **Kein GUI-Lauf und keine Installation in dieser Runde.** Der packaged QA-Lauf steht aus:
  `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.10.0.vsix`

### 19.5 Release

- `package.json`/`package-lock.json`: **`0.10.0`**.
- Artefakt: `markdown-layout-0.10.0.vsix`, **132.60 KB** (135781 Bytes), 21 Dateien,
  SHA-256 `6640657728b9ed6eb851b23fa629018f1a6eb1f89da82de2e8a9e061f3347918`.
- Inhalts-Hashes (Quelle = VSIX): `package.json`
  `1b4adab269f6abeacd7e3cafdd1df3e1430087ab18049749f007fcbfab578d3f`,
  `design.css`
  `debc238b360d66d6f95098ea25972dce523130efd8a11f5f9d0ca458567bdde0`,
  `preview.js`
  `d12e58979fe0b5cdc464a3e6cf40a6d1d7bfae0388108b2144e293b86e2efa62`.
- **Build war vorläufig.** Der finale 0.10.0-Stand mit Inline-Tweaks und
  Bildklick/Ausgabe steht in §20 und ist installiert.
- **draw.io-Schrift-Einbettung ist bewusst vertagt** (Nutzerentscheidung
  2026-12-05). Die `.drawio.svg`-Dateien werden unverändert an den Editor
  übergeben.

## 20. Polish Task Q — finale Inline-Tweaks in 0.10.0 (2026-12-05)

### 20.1 0.10.0-Beschreibung

- **Bildklick = draw.io:** Ein Klick auf ein `.drawio.svg`-Bild folgt dem
  relativen Bearbeiten-Link und öffnet den draw.io-Editor.
- **⤢ = Lightbox:** Nur der Button öffnet das Vollbild; das Bild selbst ist
  kein zweiter Lightbox-Trigger.
- **Lightbox = ✎ Bearbeiten:** Der Link in der Lightbox nutzt denselben
  relativen Href und schließt die Lightbox nach dem Editor-Start.
- **Inline-Tweaks:** subtilere grüne Fläche und Rahmen, halber Pixel mehr
  Luft unten, kein linker Versatz am Absatzanfang.
- **draw.io-Schrift-Einbettung:** weiterhin **vertagt**
  (Nutzerentscheidung 2026-12-05); die SVGs werden unverändert geöffnet.

### 20.2 Exakte Inline-Code-Werte

| Token | Light | Dark |
|---|---|---|
| `--md-inline-code-bg` | `#f2f8f5` | `color-mix(in srgb, #6fc499 5%, var(--md-surface))` |
| `--md-inline-code-border` | `color-mix(in srgb, #2f7552 15%, transparent)` | `color-mix(in srgb, #9fd6b9 30%, transparent)` |
| `--md-inline-code-ink` | `#2f7552` | `#9fd6b9` |

- **Unverändert:** IBM Plex Mono mit `0.86em`, `border-radius: 3px`, die
  grünen Ink-Tokens und `pre code` (One-Dark-Pro-Highlighting).
- **Spacing:** `padding: 0.5px 4px 1.5px`, `margin: 0 3px 0 0` in Basis,
  Theme-Override (`:not(pre) > code`) und Tabellenzellen
  (`.md-table-wrap td code`).
- **Linker Abstand:** `:not(pre) > code:not(:first-child)` setzt
  `margin-left: 3px` (im Theme-Override mit `!important`). Damit sitzt ein
  Chip am Block-/Absatzanfang bündig; nach vorangehendem Inhalt kommen
  links 3px hinzu. CSS kann keine vorangehenden Textknoten inspizieren,
  daher ist das die Approximation für „nur wenn etwas davor steht“.
- **Verifier-Erwartung:** `padding: 0.5px 4px 1.5px`; erstes Elementkind
  `margin: 0px 3px 0px 0px`; Chip mitten im Satz `0px 3px 0px 3px`.
  One-Dark-Pro-, Bildklick- und Lightbox-Checks bleiben erhalten.

### 20.3 Tests und Verifikation

- Unit-Tests: **31/31** (`cd extension && npm test`).
- `node --check` auf `preview.js`, `verify-preview.mjs`, `make-diagrams.mjs`.
- `node tools/make-diagrams.mjs --check` → `checked 15 drawio files`.
- `xmllint --noout` auf den 03-SVGs → OK.
- **Kein GUI-Lauf und keine Installation in dieser Runde.** Packaged QA:
  `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.10.0.vsix`

### 20.4 Release (final)

- `package.json`/`package-lock.json`: **`0.10.0`**.
- Artefakt: `markdown-layout-0.10.0.vsix`, **133.02 KB** (136211 Bytes),
  19 Extension-Dateien / 21 VSIX-Einträge, SHA-256
  `4eaf086894e9666a2a559a2b22a663c3fac3ba9648a2d5f1acdfd3749b6b72d4`.
- Inhalts-Hashes (Quelle = VSIX): `package.json`
  `1b4adab269f6abeacd7e3cafdd1df3e1430087ab18049749f007fcbfab578d3f`,
  `design.css`
  `90b2fc0e0d37ef18715da0d5e81e0f6d016b78b37fe14a44af74b90bb2de5529`,
  `preview.js`
  `d12e58979fe0b5cdc464a3e6cf40a6d1d7bfae0388108b2144e293b86e2efa62`.
- **Nicht installiert.** `local.markdown-layout@0.9.0` bleibt die letzte
  Installation; 0.10.0 wird bewusst nicht in die echte VS-Code-Instanz
  geschrieben.

## 21. Polish Task R — 0.11.0 ohne Spalten, mit GitHub-Paket (2026-12-05)

### 21.1 Aktueller Stand

- **Quellstand:** `0.11.0`, nicht committed.
- **Spalten-Feature:** am 2026-12-05 **entfernt/vertagt**. Gelöscht:
  `extension.js`, `lib/columns.js`, `media/columns.css`,
  `test/columns.test.js`, `test/extension.test.js`. Das Beispiel
  `examples/03-markdown/index.md` hat statt `::: columns` sequenzielle
  `###`-Abschnitte.
- **Manifest:** kein `main`, keine `activationEvents`, kein
  `markdown.markdownItPlugins`; `markdown.previewStyles` =
  `fonts.css` + `design.css`, `markdown.previewScripts` = `preview.js`.
  Version `0.11.0`, `license: MIT`, Keywords und eine `repository`-URL
  (`https://github.com/GeraldWagner/markdown-layout.git`) für auflösbare
  README-Bilder.
- **Screenshots:** `extension/media/screenshot-dark.png` und
  `screenshot-light.png` (je 1440×1029) liegen im VSIX und sind in beiden
  READMEs eingebunden.
- **Packaging:** `extension/.vscodeignore`, MIT-`LICENSE` (Root +
  Extension) und `CHANGELOG.md` neu. Die IBM-Plex-Schriften bleiben OFL
  (`extension/media/fonts/LICENSE.txt`).

### 21.2 Tests und Checks

- `cd extension && npm test` → **18/18** (nur `assets.test.js`; neuer
  Manifest-Test).
- `node --check` auf `preview.js`, `verify-preview.mjs`,
  `make-diagrams.mjs`, `render-preview.mjs`, `render-sections.mjs`,
  `render-variants.mjs` → OK.
- `node tools/make-diagrams.mjs --check` → `checked 15 drawio files`.
- `xmllint --noout examples/03-markdown/assets/*.svg` → OK.
- `node tools/render-preview.mjs /tmp/ml-preview/{light,dark}.html` und
  `node tools/render-variants.mjs` → keine `md-columns`/`:::`-Spuren.
- Repo-Grep nach `::: columns`, `columns.css`, `lib/columns`,
  `extendMarkdownIt`: keine Live-Referenzen, nur historische Notizen.

### 21.3 Release

- **Artefakt:** `markdown-layout-0.11.0.vsix`, **889.55 KB**
  (910903 Bytes), 17 VSIX-Einträge / 15 Extension-Dateien.
- **SHA-256:** `e9c4b1a610d221b97bc7cc1d4086a3d62e9806210370518477afeaab614985f9`.
- **Inhalts-Hashes (Quelle = VSIX):** `package.json`
  `2b73527d81355a92cf19a6e660de0581fb71e83622547353f935e1d455323fd6`,
  `design.css`
  `90b2fc0e0d37ef18715da0d5e81e0f6d016b78b37fe14a44af74b90bb2de5529`,
  `preview.js`
  `d12e58979fe0b5cdc464a3e6cf40a6d1d7bfae0388108b2144e293b86e2efa62`.
- **Enthalten:** beide Screenshots und `media/fonts/LICENSE.txt`.
  **Ausgeschlossen:** `test/`, `scripts/`, `package-lock.json`,
  `node_modules/`.
- **Packaged QA mit One Dark Pro:**
  `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.11.0.vsix`
  → **83/83 Checks grün**.
- **Installiert:** nur
  `~/.vscode/extensions/local.markdown-layout-0.11.0`, in `extensions.json`
  auf `0.11.0` gepinnt, `.obsolete` bereinigt, alte Versionen nach
  `/tmp/ml-old-markdown-layout` verschoben. `code --list-extensions` zeigt
  `local.markdown-layout@0.11.0`.
- **Nächster Schritt:** VS Code **vollständig beenden und neu öffnen**.
- **GitHub:** Quellstand ist commit-fertig; VSIX ist per `.gitignore`
  ausgeschlossen und für ein GitHub-Release gedacht.

## 22. Polish Task S — eine Diagrammkarte + Stilführer, 0.12.0 (2026-12-05)

### 22.1 Diagramme

- **Eine Variante für Markdown.** `tools/make-diagrams.mjs` erzeugt für
  `examples/03-markdown/assets/` nur noch `<name>.drawio.svg`
  (`landscape`, `harness`, `ingestion`). Jede Datei ist eine deckende dunkle
  Karte: `fill="#19202a"` und `stroke="#2e3845" stroke-width="2"`, 1 px
  eingerückt über die neue Option `backgroundStroke` in `renderSvgBody`.
  Kein `prefers-color-scheme`, kein `fill-opacity`.
- **Gelöscht:** `landscape-light/-dark`, `harness-light/-dark` und
  `ingestion-light/-dark`. Das HTML-Beispiel 02 behält seine sechs
  Light-/Dark-Dateien, weil es `<picture>` verwendet.
- **`--check`:** erwartet **9** Dateien (02: 6, 03: 3) und prüft für 03
  zusätzlich fehlendes `prefers-color-scheme` sowie Hintergrund und Rahmen.
- **Preview:** Der dunkle Kartenhintergrund ist im Light-Theme gewollt. Im
  Preview rundet CSS die Karte mit `--md-radius-card` (6 px).

### 22.2 `preview.js`

- Entfernt: `isDark`, `DARK_CLASS`, `LIGHT_SUFFIX`, `DARK_SUFFIX`,
  `boundSwaps`, `baseSource`, `bindImageFallback`, `swapImages` und der
  Theme-`MutationObserver` (`attributes`/`class`).
- Geblieben: Tabellen-Wrapping, Figuren-Wrapping, relativer
  `.drawio.svg`-Bearbeiten-Link, Zoom-Button, Lightbox, **✎ Bearbeiten**,
  Fokusfalle/inert, Fokus-Rückgabe und der Content-Observer
  (`childList`/`subtree`).
- Das Bild nutzt direkt die eine `.drawio.svg`; die Lightbox dieselbe Quelle.
  `md-figure`/`md-zoomable` werden weiterhin nur bei Bedarf geschrieben.

### 22.3 Stilführer

Neu: `docs/drawio-style-guide.md`. Inhalt: Canvas (1200 × 760, `#19202a`,
2 px `#2e3845`, 6 px Radius im Preview), Palette, Typografie
(IBM Plex Sans 13/600, 11.5, IBM Plex Mono 10.5), Draw.io-Style-Strings für
Standard/Hub/External/CMS/Dormant/Frame/Accent-/Muted-/Dashed-Edge, Layout,
Export und Bearbeiten. Abgeleitet aus der gemessenen Design-DNA
(`design_system`/`design_style`); keine Verläufe/Glows auf Knoten. Beide
READMEs verlinken den Führer; die Extension-README hat zusätzlich einen
kurzen Abschnitt **Draw.io-Stil** mit Palettenübersicht.

### 22.4 Tests und Checks

- `assets.test.js`: Eine-Karten-/Datei-Checks, keine Light-/Dark-Swap-Symbole,
  keine Variantendateien in 03, reiner Content-Observer. Manifest erwartet
  `0.12.0`.
- `verify-preview.mjs`: prüft in Light und Dark, dass die erste Bildquelle
  auf `.drawio.svg` endet und weder `-light.drawio.svg` noch
  `-dark.drawio.svg` enthält; Lightbox-/Edit-Link-Checks bleiben.
- `npm test` (18/18), `node --check` auf `preview.js`,
  `verify-preview.mjs`, `make-diagrams.mjs`, `make-diagrams --check`
  (9 Dateien), `xmllint` auf den drei 03-SVGs, `render-variants` ohne
  Spalten. Kein GUI-Lauf, kein Build, keine Installation.

### 22.5 Release-Status

- `package.json`/`package-lock.json`: **`0.12.0`**, Icon `media/icon.png`.
- **VSIX gebaut:** `markdown-layout-0.12.0.vsix`, **920,7 KB**, inkl.
  Icon, beiden Screenshots und relativen README-Bildpfaden
  (`--no-rewrite-relative-links`).
- **Packaged QA mit One Dark Pro:** **83/83 Checks grün**. Light-QA
  **82/82**.
- **Installiert:** nur
  `~/.vscode/extensions/local.markdown-layout-0.12.0`, in
  `extensions.json` gepinnt, `.obsolete` bereinigt, alte Versionen nach
  `/tmp/ml-old-markdown-layout` verschoben.
- **Nächster Schritt:** VS Code **vollständig beenden und neu öffnen**.
- **Spalten-Feature:** bleibt entfernt/vertagt.

## 23. Polish Task T — Draw.io-Seitenhintergrund, GitHub-URLs, 0.13.0 (2026-12-05)

### 23.1 Draw.io-Seitenhintergrund

- `tools/make-diagrams.mjs` setzt `background="${palette.surface}"` direkt am
  `<mxGraphModel>`. Damit öffnet der draw.io-Editor auf derselben Fläche wie
  die Karte; der weiße Canvas-Rand entfällt.
- 03 nutzt `background="#19202a"`; 02 nutzt `#ffffff` (Light) bzw. `#19202a`
  (Dark). Regeneriert: **9** Dateien (02: 6, 03: 3).
- `make-diagrams --check` prüft den 03-Seitenhintergrund
  (`background=&quot;#19202a&quot;`), weiterhin 9 Dateien und keine
  Light-/Dark-Varianten in 03.
- Die SVG-Vorschau bleibt unverändert; nur der editierbare `content`-Anteil
  trägt den Seitenhintergrund.

### 23.2 GitHub-URLs und Extensions-manager

- `extension/package.json` `repository.url` und die README-/Doc-Links zeigen
  auf `https://github.com/GeraldWagner/markdown-layout` (authentifiziertes
  Konto `GeraldWagner`).
- **Wichtig für die Extensions-Seite:** Der VS Code Extensions manager rendert
  **keine relativen README-Bilder**; nur absolute URLs erscheinen. Deshalb wird
  das VSIX mit dem **default vsce link rewriting** gebaut (ohne
  `--no-rewrite-relative-links`). Die README-Bilder im VSIX werden zu
  `https://github.com/GeraldWagner/markdown-layout/raw/HEAD/media/screenshot-dark.png`
  bzw. `.../screenshot-light.png`.
- Die Snapshots erscheinen in der Extensions-Seite erst, wenn das Repo
  **öffentlich und gepusht** ist. Relative Bilder können dort grundsätzlich
  nicht funktionieren. Das Icon ist lokal (`media/icon.png`) und funktioniert
  bereits ohne Netz.

### 23.3 Design Description (Draw.io) und Release 0.13.0

- Beide READMEs haben einen kurzen Abschnitt **Design Description
  (Draw.io)**; der vollständige Führer bleibt `docs/drawio-style-guide.md`.
- `package.json`/`package-lock.json`: `0.13.0`; das VSIX wird mit default vsce
  rewriting gebaut:
  `cd extension && npx --yes @vscode/vsce package --no-dependencies --out ../markdown-layout-0.13.0.vsix`
- Checks: `npm test`, `node --check`, `make-diagrams --check`, `xmllint` auf
  02/03.
- **Artefakt:** `markdown-layout-0.13.0.vsix`, **942835 Bytes (920,74 KB)**,
  19 VSIX-Einträge (17 Extension-Dateien), SHA-256
  `e9d134583ea07f78fbb301e1c14c5ed0bbd5e74bfc43bd8e520f2f4566a40072`.
- Inhalts-Hashes (Quelle = VSIX): `package.json`
  `b6677d9abb4635d156c962c7e22230ab8edeae268acc14ecc078487264306c12`,
  `design.css`
  `90b2fc0e0d37ef18715da0d5e81e0f6d016b78b37fe14a44af74b90bb2de5529`,
  `preview.js`
  `4057bdc15a616e3b9e15f28ca00839a236843487d39b0f21415d95df639f0867`.
- **Packaged QA mit One Dark Pro:** **83/83 Checks grün**.
- **Installiert:** nur
  `~/.vscode/extensions/local.markdown-layout-0.13.0`, in `extensions.json`
  auf `0.13.0` gepinnt, `.obsolete` bereinigt, alte Versionen nach
  `/tmp/ml-old-markdown-layout` verschoben.
- **Snapshots im Extensions-Manager:** Der Manager rendert **keine relativen**
  README-Bilder. Das VSIX enthält absolute
  `https://github.com/GeraldWagner/markdown-layout/raw/HEAD/media/...`-URLs.
  Sie erscheinen erst, wenn das Repo öffentlich gepusht ist. Das Icon ist
  lokal und funktioniert unabhängig davon.
- **Nächster Schritt:** VS Code **vollständig beenden und neu öffnen**;
  Repo öffentlich nach `GeraldWagner/markdown-layout` pushen.

## 24. Light/White-Variante — 0.14.0 (2026-12-05)

### 24.1 Ergebnis

- **Drei Diagramme, je zwei Dateien:** `landscape`, `harness` und `ingestion`
  liegen als Light/White-Basis (`#ffffff` / `#ccd3dc`) und als
  `-dark.drawio.svg` (`#19202a` / `#2e3845`) unter
  `examples/03-markdown/assets/`. Zusammen mit den sechs `02`-Dateien sind es
  **12** `.drawio.svg`.
- **Preview:** `preview.js` erkennt das Body-Theme, tauscht im Dark-Theme das
  Bild auf `-dark`, zieht `a.md-diagram-link` und `.md-lightbox-edit` mit und
  fällt bei fehlender Dark-Datei über `mdDarkMissing` auf die Basis zurück.
  Der Theme-Observer lauscht nur auf `class` am `<body>`; der Content-Observer
  bleibt `childList`/`subtree`.
- **Kein `-light`-File, keine dritte adaptive Variante, kein
  `prefers-color-scheme`.**
- **Screenshots:** `extension/media/screenshot-light.png` und
  `-dark.png` sind Crops aus dem echten QA-Lauf (weiße bzw. dunkle
  Diagrammkarte, Tabelle, One-Dark-Pro-Syntax).

### 24.2 Checks

- `cd extension && npm test` → **19/19** grün.
- `node tools/make-diagrams.mjs --check` → `checked 12 drawio files`.
- `xmllint --noout` auf den 02- und 03-SVGs → OK.
- `node tools/verify-preview.mjs --theme=light` → **89/89** Checks grün.
- `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro"`
  → **90/90** Checks grün.
- Packaged QA:
  `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.14.0.vsix`
  → **90/90** Checks grün.

### 24.3 Release

- `package.json`/`package-lock.json`: **`0.14.0`**.
- **Artefakt:** `markdown-layout-0.14.0.vsix`, **906988 Bytes (885,73 KB)**,
  19 VSIX-Einträge / 17 Extension-Dateien, SHA-256
  `d9cef690cd8ced745ce4c95b09ad7e0bec44846a2411a894240591def0984f2f`.
- Inhalts-Hashes (Quelle = VSIX): `package.json`
  `c341602388240d423786849fa337fedc69e865b93919d480f2a3131eff0161e8`,
  `design.css`
  `90b2fc0e0d37ef18715da0d5e81e0f6d016b78b37fe14a44af74b90bb2de5529`,
  `preview.js`
  `f28952b6a6c51f3533ec67665d1aed86da0c9e60ed9e286b359563130c758927`.
- **Installiert:** nur
  `~/.vscode/extensions/local.markdown-layout-0.14.0`, in `extensions.json`
  auf `0.14.0` gepinnt, `.obsolete` bereinigt, die alte `0.13.0` nach
  `/tmp/ml-old-markdown-layout` verschoben. `code --list-extensions
  --show-versions` zeigt `local.markdown-layout@0.14.0`.
- **Offen:** VS Code **vollständig beenden und neu öffnen**; das laufende
  Fenster hält noch den Extension-Host der Vorgängerversion.
- **GitHub:** Das lokale Repo hat **keinen Remote** und
  `GeraldWagner/markdown-layout` existiert auf GitHub nicht. Ein öffentlicher
  Push, Tag und GitHub-Release mit dem VSIX als Asset sind deshalb nicht
  erfolgt. Die README-Bilder im VSIX zeigen bereits absolute
  `https://github.com/GeraldWagner/markdown-layout/raw/HEAD/media/...`-URLs;
  sie werden erst nach dem öffentlichen Push sichtbar.


## 25. Preview-Theme-Einstellung — 0.15.0 (2026-12-05)

### 25.1 Ergebnis

- **Neue Einstellung:** `markdownLayout.previewTheme` mit `auto`, `light`,
  `dark`. Sie erscheint in der VS-Code-Settings-UI unter **Extensions →
  Markdown Layout** und steuert ausschließlich die Markdown-Preview.
- **Mechanik:** Der Extension-Host (`src/extension.js`) schreibt den Modus nach
  `media/preview-theme.runtime.css` (`--md-preview-theme`) und ruft bei
  Änderungen `markdown.preview.refresh` auf. `preview.js` liest den Wert,
  setzt `md-force-light`/`md-force-dark` auf den Preview-Body und wählt den
  passenden Diagramm-Href. `design.css` definiert die erzwungenen Paletten.
- **Code-Karten:** In `light`/`dark` folgen auch `--md-code-bg`,
  `--md-code-border` und eine kompakte `md-force-*`-Token-Palette dem Preview.
  `light` ist hell mit dunklen Tokens, `dark` dunkel mit hellen Tokens. In
  `auto` bleiben Code-Fläche und Syntaxfarben vollständig beim Workbench-Theme.
- **Warmes Papier:** Die Light-Seitenfläche ist `#f7f3e9` (statt `#f3f5f8`),
  die UI-Linien sind `#e4dccb`/`#d2c8b5`. Karten und Diagramme bleiben weiß.
- **Live-Umschaltung verifiziert:** In einer geöffneten Test-Instanz wurde
  `markdownLayout.previewTheme` von `auto` auf `light` geändert; der Preview
  wechselte ohne Fenster-Reload auf `md-force-light`, hellen Hintergrund und
  `assets/landscape.drawio.svg`; die warme Papierfläche ist anschließend per
  QA geprüft.
- **Skill:** `.agents/skills/drawio-diagrams/SKILL.md` beschreibt den Modus,
  die mitziehenden Code-Karten, die QA-Befehle und die häufigen Fehler.

### 25.2 Checks

- `cd extension && npm test` → **24/24** grün.
- `node tools/make-diagrams.mjs --check` → `checked 12 drawio files`.
- `xmllint` auf den 02-/03-SVGs → OK.
- Dev-QA: Light **91/91**, Dark + One Dark Pro **92/92**.
- Forced QA: Dark + One Dark Pro + `--preview-theme=light` **92/92**;
  Light + `--preview-theme=dark` **91/91**.
- Packaged QA: `--theme=dark --preview-theme=light --color-theme="One Dark Pro"
  --vsix=markdown-layout-0.15.0.vsix` → **92/92**; `--theme=light
  --preview-theme=dark --vsix=...` → **91/91**.

### 25.3 Release

- `package.json`/`package-lock.json`: **`0.15.0`**.
- **Artefakt:** `markdown-layout-0.15.0.vsix`, **1110917 Bytes (1084,88 KB)**,
  24 VSIX-Einträge, SHA-256
  `bf3bc1adbc7ec598e44537d1b2fb39fffd8fc1f1b436fb3f59d80ef475b18cf0`.
- Inhalts-Hashes (Quelle = VSIX): `package.json`
  `c76056e87da37d87644ad8996759bfcb33fe3536bed5cf93d0805e88e95875b4`,
  `design.css`
  `965c8c3d76de75df6d4ae0b7297404809e8af89a9d15b535e8779d525f446047`,
  `preview.js`
  `77f3ed1f5febc4e22d34d0ed0ce9de2767a34cfcecea51bd003f74f70754a864`,
  `src/extension.js`
  `3929f69346fabd53fa8fa159d9e344049a15e01f4922b1a08bd156cc5a7d315b`,
  `src/preview-theme.js`
  `09ca24a15f7c49d8fc5e77310e42495f6b3b2542c48bdf56df57e41837978a9e`.
- **Installiert:** nur
  `~/.vscode/extensions/local.markdown-layout-0.15.0`, in `extensions.json`
  auf `0.15.0` gepinnt, `.obsolete` bereinigt, die alte `0.14.0` nach
  `/tmp/ml-old-markdown-layout` verschoben. `code --list-extensions
  --show-versions` zeigt `local.markdown-layout@0.15.0`.
- **Offen:** VS Code **vollständig beenden und neu öffnen**; das laufende
  Fenster hält noch den Extension-Host der Vorgängerversion.
- **GitHub:** weiterhin kein Remote und kein öffentliches Repo; Push/Tag/
  Release-Asset stehen aus.


## 26. Kitchen Sink, HTML-Styling und violetter Light-Akzent — 0.16.0 (2026-12-06)

### 26.1 Ergebnis

- **Kitchen Sink:** `examples/04-markdown-features/index.md` zeigt
  Standard-Markdown, GFM, HTML und Frontmatter; zwei lokale SVG-Assets für
  Bild und `<picture>`.
- **HTML-Styling:** `details/summary`, `kbd`, `mark`, `figure/figcaption`,
  `picture`, `dl/dt/dd`, `aside`, `ruby`, `abbr`, `caption` und die
  Frontmatter-Tabelle folgen der Preview-Palette.
- **Lila Frontmatter-Linien:** Die Frontmatter-Tabelle nutzt `#cbb7df` für
  Rahmen und Trennlinien. H1 und H2 sind beide im Akzentblau; Listenmarker
  nutzen das pastellige Terrakotta `#d98b6d`.
- **Kbd-Fix:** Eine letzte High-Specificity-Regel mit `!important` gewinnt
  gegen One Dark Pro und die Built-in-Preview; `Cmd`/`Ctrl` bleiben Keycaps
  in der Preview-Palette.

### 26.2 Checks

- `cd extension && npm test` → **25/25** grün.
- `node tools/make-diagrams.mjs --check` → 12 Dateien.
- `node tools/verify-preview.mjs --theme=light` → **91/91**.
- `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro"`
  → **92/92**.
- `node tools/verify-preview.mjs --theme=dark --preview-theme=light
  --color-theme="One Dark Pro"` → **92/92**.

### 26.3 Release

- `package.json`/`package-lock.json`: **`0.16.0`**.
- **Artefakt:** `markdown-layout-0.16.0.vsix`, **1111593 Bytes (1085,54 KB)**,
  24 VSIX-Einträge, SHA-256
  `b5bbe62d380dd51cd0816d0059700c099bb41ef729a134aa24111aea4aef2e9e`.
- Inhalts-Hashes (Quelle = VSIX): `package.json`
  `fe28514c7e6c83ee66b4907f06af3384460790a3e475704a3f463c6a27df58b3`,
  `design.css`
  `d42d7d4915e741a447ba3ba353aedd2af6f35638ca6edf351e17126adc93823f`,
  `preview.js`
  `77f3ed1f5febc4e22d34d0ed0ce9de2767a34cfcecea51bd003f74f70754a864`.
- **Installiert:** nur `~/.vscode/extensions/local.markdown-layout-0.16.0`,
  `extensions.json` zeigt `0.16.0`, `.obsolete` bereinigt.
- **Offen:** VS Code vollständig neu starten; Commit/Tag/Push nach Review.
