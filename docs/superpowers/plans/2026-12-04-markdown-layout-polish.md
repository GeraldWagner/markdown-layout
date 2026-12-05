# Markdown Layout — Polish Loop (2026-12-04)

Ziel: Die echte VS-Code-Preview soll so aussehen wie die Referenz, nicht wie
ein grauer Kasten daneben. Jede Runde: ändern → `npm test` → echte Preview
(genau **eine** Testinstanz) → Screenshot lesen → nachbessern.

## Befunde aus den Screenshots

- [x] Tabelle: Header zu grau/blau, Body-Text zu kontrastarm, Inline-Code zu grau.
- [x] Tabelle: helle Kante / überschnittene Rundung an Ober- und Unterkante.
- [x] Blockquote: dicker grauer Rahmen wirkt wie ein Fremdkörper.
- [x] `hr`: zu dicke, helle Trennlinie.
- [x] Lesebreite und Schrift zu eng/klein (720px, 16px, `p` ohne Begrenzung).
- [x] Diagramm: soll breiter wachsen und per Klick als Vollbild öffnen.
- [x] Diagramm/Tabelle/Typografie wirken nicht wie ein System.
- [x] One-Dark-Pro-Syntaxfarben im Editor passen nicht zum Preview (bekannt:
      Preview nutzt feste VS2015-Highlight-Palette).

## Entscheidungen

- [x] Dark-Palette aus der Referenz: `bg #11151b`, `surface #19202a`,
      `line #2e3845`, `ink #e3e8ef`, `muted #98a4b3`, `accent #72a9ea`,
      `accent-soft #1b2a3d`. Das ist dieselbe Palette wie die Diagramme.
- [x] Light-Palette bleibt: `bg #f3f5f8`, `surface #ffffff`, `line #ccd3dc`,
      `accent #1d5ea8`, `accent-soft #e2ebf7`.
- [x] Karten-Radius 6px (wie Referenz/Diagramme), Small 3px.
- [x] Lesebreite 920px, Body 17px/1.7, `p` max. 80ch.
- [x] Tabellen: Sans 14px, Header 12px uppercase/muted auf `bg`, nur
      horizontale Trennlinien, Inline-Code in Plex Mono.
- [x] Tabellenkarte zweischichtig: außen Karte (Border/Radius/Clip), innen
      Scrollcontainer. Damit gibt es keine Kanten-/Rundungsartefakte.
- [x] Blockquote ohne Vollrahmen: Surface-Tint + 2px Accent links.
- [x] `hr` als 1px-Linie in `--md-line` mit 80% Deckkraft.
- [x] Diagramme: `min-width: 760px`, Klick/Enter öffnet Lightbox im
      Preview-Bereich, Escape/Backdrop schließt.
- [x] QA prüft zusätzlich Lightbox, Inline-Code-Font, Tabellen-Header,
      Blockquote, `hr`, Scrollcontainer und 900/640px.

## Runden

- [x] Runde A: Tokens + Typografie + Tabellenkarte + Code/Blockquote/hr.
- [x] Runde B: Lightbox + Diagrammbreite + Fokus/Kontrast.
- [x] Runde C: echte Preview Light/Dark, Screenshots lesen, nachbessern.
- [x] Runde D: Tests/Doku/Version 0.4.0, VSIX bauen.

## Follow-up — entschieden am 2026-12-05

- [x] Zweite Farbvariante aus der Marketplace-/One-Dark-Pro-Vorlage
      (rote Überschriften, grüne Strings, orange Zahlen). Nur Farbtokens,
      Typografie und Größen bleiben. **Verworfen/vertagt am 2026-12-05.**
      Entscheidung des Nutzers: One Dark Pro bleibt im Editor, die Preview
      behält die ruhige Referenzpalette. Die zweite Variante wird derzeit
      nicht geplant.

## Ergebnisse (2026-12-05, Polish Task L)

- **Zwei Ursachen des alten Looks:**
  1. **Version-Drift:** installiert war 0.4.0, während der Quellstand weiter
     war. Reloads luden weiterhin 0.4.0.
  2. **One Dark Pro überschreibt den Preview:** Das Theme liefert eigene
     `markdown.previewStyles` mit hoher Spezifität (Body-Hintergrund
     `#282c34`, Zeilenhöhe 1.5, `td/th { border: 1px solid !important }`,
     `hr`, Margins, Listen-Padding). Die QA mit „Default Dark Modern" hat
     das nicht gesehen.
- **Fix:** High-Specificity-Override-Layer am Ende von `design.css`
  (`body.vscode-body[data-vscode-theme-name] ...`, kritische Properties mit
  `!important`). Er gewinnt gegen One Dark Pro, lässt aber dessen
  Syntaxfarben in Code-Blöcken stehen.
- **Release:** Quellstand auf `0.6.0` gebumpt, `markdown-layout-0.6.0.vsix`
  gebaut (132.666 Bytes, 21 Dateien); VSIX-Dateien per SHA-256
  byte-identisch zur Quelle.
- **Packaged QA mit One Dark Pro:**
  `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.6.0.vsix`
  → **71/71 Checks grün** (inkl. `data-vscode-theme-name = One Dark Pro`).
- **Installiert:** nur noch
  `~/.vscode/extensions/local.markdown-layout-0.6.0`, in `extensions.json`
  auf `0.6.0` gepinnt; `.obsolete` bereinigt; alte 0.2.0–0.5.0 nach
  `/tmp/ml-old-markdown-layout` verschoben. `code --list-extensions` zeigt
  `local.markdown-layout@0.6.0`.
- **Aktuelles Design:** IBM Plex Sans für Fließtext, Überschriften und
  Tabellen, IBM Plex Mono für Code. Light: `line #e3e7ec`,
  `line-strong #cfd6de`; Dark: `line #2e3845`, `line-strong #3a4757`.
  Tabellenkopf auf `surface` in Sentence Case; Code-Chips seit 0.7.0 grün;
  Diagramm-Hintergrund mit `fill-opacity 0.65`.
- **QA (Quellstand):** 70/70 echte Preview-Checks in Light und 70/70 in Dark;
  **30/30 Unit-Tests**; Taste-Inspector **0 FAIL**. Screenshots/Reports unter
  `/tmp/ml-preview/real/`.
- **Statische Checks:** `make-diagrams --check` 15/15, `node --check` 3/3,
  `xmllint` auf allen 03-SVGs grün.
- **Nächster Schritt:** VS Code **vollständig beenden und neu öffnen** (nicht
  nur Reload), danach Preview neu öffnen.
- **Bewusste Grenze:** Die zweite Farbvariante (rote Überschriften, grüne
  Strings, orange Zahlen) bleibt als Follow-up vertagt.

## Ergebnisse (2026-12-05, Polish Task M)

- **Inline-Code grün:** Der Nutzer ist mit dem One-Dark-Pro-Syntax-
  highlighting zufrieden und wollte nur die Backtick-Chips ruhiger und
  leicht grün, analog zum grünen Diagramm-Knoten (`ext`). Die Chips nutzen
  jetzt die grüne `ext`-Palette statt Blau; die Syntaxfarben in `pre code`
  bleiben unangetastet und damit theme-eigen (One Dark Pro).
- **Exakte Tokens:** Light `bg #e1f0e7`, Border
  `color-mix(in srgb, #2f7552 25%, transparent)`, Ink `#2f7552`; Dark
  `bg #1b2e22`, Border `color-mix(in srgb, #6fc499 38%, transparent)`,
  Ink `#9fd6b9`. High Contrast mappt auf `--vscode-editor-background`,
  `--md-line` und `--vscode-editor-foreground`.
- **Kontrast:** Light 4.71:1, Dark 8.76:1 (geprüft).
- **Zweite Farbvariante:** **am 2026-12-05 verworfen/vertagt.** Sie ist
  aktuell nicht geplant; One Dark Pro bleibt das Editor-Highlighting.
- **Release:** Quellstand `0.7.0`, VSIX `markdown-layout-0.7.0.vsix` bauen;
  packaged QA mit One Dark Pro steht noch aus (kein GUI-Lauf in dieser
  Runde).
- **Nicht-GUI-Prüfungen:** `npm test` 30/30, `node --check` auf
  `preview.js`, `verify-preview.mjs` und `make-diagrams.mjs`, sowie
  `make-diagrams --check` und `xmllint` auf den 03-SVGs.

## Ergebnisse (2026-12-05, Polish Task N)

- **Inline-Code-Breathing-Room:** Der Nutzer wollte „ein Hauch“ mehr
  Abstand um Inline-Code. Die grünen Chips bleiben unverändert, erhalten
  aber `padding: 2px 6px` und `margin: 0 1px` (vorher `1px 5px` / `0`).
  Dieselben Werte gelten im Theme-Override (`:not(pre) > code`) und in
  den Tabellenzellen (`.md-table-wrap td code`).
- **Unverändert:** `border-radius: 3px`, die grünen `ext`-Tokens aus 0.7.0
  und `pre code` (Theme-Highlighting bleibt One Dark Pro).
- **Packaged QA mit One Dark Pro:**
  `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.8.0.vsix`
  → **75/75 Checks grün**.
- **Installiert:** nur
  `~/.vscode/extensions/local.markdown-layout-0.8.0`, in `extensions.json`
  auf `0.8.0` gepinnt, `.obsolete` bereinigt, alte 0.2.0–0.6.0 nach
  `/tmp/ml-old-markdown-layout` verschoben. `code --list-extensions` zeigt
  `local.markdown-layout@0.8.0`.
- **Nächster Schritt:** VS Code **vollständig beenden und neu öffnen**.
- **Nicht-GUI-Prüfungen:** `npm test` 30/30, `node --check` auf
  `preview.js`, `verify-preview.mjs` und `make-diagrams.mjs`, sowie
  `make-diagrams --check` und `xmllint` auf den 03-SVGs.

## Ergebnisse (2026-12-05, Polish Task O)

- **Inline-Code entzerrt:** `padding: 1px 4px` (vorher `2px 6px`),
  `margin: 0 3px` (vorher `0 1px`) in Basis, Theme-Override und
  Tabellenzellen. `border-radius: 3px`, IBM Plex Mono und `pre code`
  bleiben unverändert.
- **Subtilere Fläche, leichterer Rahmen:** Light `bg #edf6f1`, Border
  `color-mix(in srgb, #2f7552 18%, transparent)`, Ink `#2f7552`; Dark
  `bg color-mix(in srgb, #6fc499 8%, var(--md-surface))`, Border
  `color-mix(in srgb, #9fd6b9 34%, transparent)`, Ink `#9fd6b9`.
  High Contrast behält Editor-Background/-Foreground und `--md-line`.
- **Listen-Marker:** neues Token `--md-list-marker` (Light `#9a5b12`, Dark
  `#e2a55c`, High Contrast `var(--vscode-textLink-foreground)`);
  `li::marker` mit `color` und `font-weight: 600` in Basis und
  Theme-Override. Gilt für `ol` und `ul`, verschachtelte Listen erben;
  `padding-left: 1.5em` bleibt.
- **Zweite Farbvariante:** weiterhin **verworfen/vertagt**; One Dark Pro
  Syntax-Highlighting bleibt unangetastet.
- **Tests/Verifikation:** `npm test` 30/30; `node --check` auf
  `preview.js`, `verify-preview.mjs`, `make-diagrams.mjs`;
  `make-diagrams --check` (15 Dateien) und `xmllint` auf den 03-SVGs.
  Der Verifier prüft `1px 4px` / `0px 3px` und den Listen-Marker
  (`::marker`, Fallback CSS-Variable). One-Dark-Pro-Checks bleiben.
- **Release:** Quellstand `0.9.0`, Artefakt `markdown-layout-0.9.0.vsix`
  (130.44 KB, 133573 Bytes).
- **Packaged QA mit One Dark Pro:**
  `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.9.0.vsix`
  → **76/76 Checks grün**.
- **Installiert:** nur
  `~/.vscode/extensions/local.markdown-layout-0.9.0`, in `extensions.json`
  auf `0.9.0` gepinnt, `.obsolete` bereinigt, alte 0.2.0–0.8.0 nach
  `/tmp/ml-old-markdown-layout` verschoben. `code --list-extensions` zeigt
  `local.markdown-layout@0.9.0`.
- **Nächster Schritt:** VS Code **vollständig beenden und neu öffnen**.

## Ergebnisse (2026-12-05, Polish Task P)

- **Bildklick = draw.io, ⤢ = Lightbox.** `wrapFigures()` wickelt jedes
  `.markdown-body img[src$=".drawio.svg"]`, das noch in keinem `<a>` liegt,
  in `<a class="md-diagram-link" href="<data-src>" data-href="<data-src>"
  title="In draw.io bearbeiten">`. Nur relative `.drawio.svg`-Pfade werden
  gewickelt; `data-src` ist der ursprüngliche Markdown-Pfad, nicht die
  Webview-Ressource. Der eingebaute Preview-Link-Handler öffnet damit den
  draw.io-Standardeditor für `*.drawio.svg`.
- **Lightbox bleibt am ⤢-Button.** Die alten Bild-Click-/Keydown-Handler
  sind entfernt. Der Button stoppt Propagation, damit der umschließende
  Bearbeiten-Link nicht zusätzlich reagiert. Das Bild verliert
  `role`/`tabindex`/`aria-label`; der Cursor ist `pointer`, nur der Button
  zeigt `zoom-in`.
- **✎ Bearbeiten in der Lightbox.** Ein einmal erzeugter
  `.md-lightbox-edit` startet verborgen, erhält beim Öffnen denselben
  relativen Href wie der Bild-Link und bleibt ohne relativen Diagrammpfad
  versteckt. Ein `pointerdown` schließt die Lightbox nach 120 ms.
- **CSS:** `.md-figure .md-diagram-link` (`display: block`,
  `text-decoration: none`), `.md-figure img` mit `cursor: pointer`,
  `.md-lightbox-edit` als surface-/accent-Karte oben links,
  `.md-lightbox-edit[hidden] { display: none; }`. Der Theme-Override-Layer
  hält Cursor und `text-decoration` gegen One Dark Pro stabil.
- **Idempotenz:** Der Wrapper prüft `image.closest('a')`; der nächste
  Observer-Lauf sieht den Link und wickelt nicht erneut. `md-figure` und
  `md-zoomable` werden nur bei Bedarf geschrieben.
- **Tests/Verifikation:** `npm test` **31/31**; neuer Test für das relative
  Bearbeiten-Wrapping. Der Verifier prüft Bild-in-`a.md-diagram-link`,
  relativen Href, `data-href`, Titel, `pointer`-Cursor, fehlendes
  Rollen-/Tabindex-Attribut, den weiterhin funktionierenden ⤢-Trigger und
  den sichtbaren Lightbox-Link mit identischem Href. Das Bild wird nicht
  geklickt.
- **Nicht-GUI-Prüfungen:** `node --check` auf `preview.js`,
  `verify-preview.mjs` und `make-diagrams.mjs`; `make-diagrams --check`
  (15 Dateien); `xmllint` auf den 03-SVGs.
- **Release:** Quellstand `0.10.0`. Der erste Build wurde in Task Q mit den
  finalen Inline-Tweaks neu gebaut; die finalen Artefaktwerte stehen dort.
- **Kein GUI-Lauf, keine Installation.** Die packaged QA steht aus:
  `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.10.0.vsix`
- **draw.io-Schrift-Einbettung:** bewusst **vertagt** (Nutzerentscheidung
  2026-12-05). Die SVGs werden unverändert geöffnet.

## Ergebnisse (2026-12-05, Polish Task Q)

- **0.10.0 final:** Bildklick = draw.io (relativer `.drawio.svg`-Link),
  ⤢ = Lightbox, Lightbox = **✎ Bearbeiten** (gleicher relativer Href;
  `pointerdown` schließt nach 120 ms). draw.io-Schrift-Einbettung bleibt
  **vertagt**; die SVGs werden unverändert geöffnet.
- **Inline-Code final:** Light `bg #f2f8f5`, Border
  `color-mix(in srgb, #2f7552 15%, transparent)`; Dark
  `bg color-mix(in srgb, #6fc499 5%, var(--md-surface))`, Border
  `color-mix(in srgb, #9fd6b9 30%, transparent)`. Ink bleibt
  `#2f7552`/`#9fd6b9`, IBM Plex Mono, Radius 3px.
- **Spacing final:** `padding: 0.5px 4px 1.5px`; `margin: 0 3px 0 0`.
  Links kommen 3px nur über `:not(:first-child)` hinzu, also wenn etwas
  davor steht. Am Absatzanfang gibt es keinen linken Versatz. Dieselben
  Werte gelten in Basis, Theme-Override und Tabellenzellen.
- **Tests/Verifikation:** `npm test` **31/31**. Der Verifier erwartet beim
  ersten Elementkind `margin: 0px 3px 0px 0px` und `padding:
  0.5px 4px 1.5px`, beim Chip mitten im Satz links zusätzlich 3px. Die
  One-Dark-Pro- und Bildklick-/Lightbox-Checks bleiben erhalten.
- **Nicht-GUI-Prüfungen:** `node --check` auf `preview.js`,
  `verify-preview.mjs` und `make-diagrams.mjs`; `make-diagrams --check`
  (15 Dateien); `xmllint` auf den 03-SVGs.
- **Release:** Artefakt `markdown-layout-0.10.0.vsix`, **133.02 KB**
  (136211 Bytes, 19 Extension-Dateien / 21 VSIX-Einträge), SHA-256
  `4eaf086894e9666a2a559a2b22a663c3fac3ba9648a2d5f1acdfd3749b6b72d4`.
  Inhalts-Hashes (Quelle = VSIX): `package.json`
  `1b4adab269f6abeacd7e3cafdd1df3e1430087ab18049749f007fcbfab578d3f`,
  `design.css`
  `90b2fc0e0d37ef18715da0d5e81e0f6d016b78b37fe14a44af74b90bb2de5529`,
  `preview.js`
  `d12e58979fe0b5cdc464a3e6cf40a6d1d7bfae0388108b2144e293b86e2efa62`.
- **Packaged QA mit One Dark Pro:**
  `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.10.0.vsix`
  → **87/87 Checks grün**.
- **Installiert:** nur
  `~/.vscode/extensions/local.markdown-layout-0.10.0`, in `extensions.json`
  auf `0.10.0` gepinnt, `.obsolete` bereinigt, alte 0.2.0–0.9.0 nach
  `/tmp/ml-old-markdown-layout` verschoben. `code --list-extensions` zeigt
  `local.markdown-layout@0.10.0`.
- **Nächster Schritt:** VS Code **vollständig beenden und neu öffnen**.

## Ergebnisse (2026-12-05, Polish Task R)

- **Spalten-Feature entfernt/vertagt:** `extension.js`, `lib/columns.js`,
  `media/columns.css`, `test/columns.test.js` und `test/extension.test.js`
  sind gelöscht. `package.json` hat keinen `main`-Eintrag, keine
  `activationEvents`, kein `markdown.markdownItPlugins` und nur noch
  `fonts.css` + `design.css` in `markdown.previewStyles`.
  `examples/03-markdown/index.md` nutzt statt `::: columns` sequenzielle
  `###`-Abschnitte. Die drei Render-Tools und `verify-preview.mjs` enthalten
  keine Spalten-Referenzen mehr; die Varianten wurden neu erzeugt.
- **READMEs mit Screenshots:** `extension/README.md` zeigt oben die
  2-Spalten-Tabelle Dark (One Dark Pro) / Light; das Root-`README.md` zeigt
  das dunkle Bild unter `extension/media/screenshot-dark.png`. Beide READMEs
  bewerben `::: columns` nicht mehr.
- **Packaging-Hygiene:** neue `extension/.vscodeignore` (Tests, Skripte,
  `node_modules`, `package-lock.json`, `.vscode`), MIT-`LICENSE` im Root und
  in `extension/`, `CHANGELOG.md` mit 0.11.0/0.10.0/0.9.0/0.6.0. IBM Plex
  bleibt OFL (`extension/media/fonts/LICENSE.txt`).
- **Manifest:** Version `0.11.0`, polierte Beschreibung, Keywords
  `markdown`/`preview`/`design`/`theme`/`drawio`, `license: MIT`, private
  `publisher: local`. Eine `repository`-URL
  (`https://github.com/GeraldWagner/markdown-layout.git`) macht die README-Bilder
  im VSIX/Marketplace auflösbar.
- **Tests/Verifikation:** `npm test` **18/18** (18 Tests in
  `assets.test.js`; das neue Manifest-Testfile ersetzt die alten Spalten-
  und Extension-Tests). `node --check` auf `preview.js`,
  `verify-preview.mjs`, `make-diagrams.mjs`, `render-preview.mjs`,
  `render-sections.mjs` und `render-variants.mjs` → OK.
  `node tools/make-diagrams.mjs --check` → `checked 15 drawio files`;
  `xmllint --noout examples/03-markdown/assets/*.svg` → OK.
  `render-preview` Light/Dark und `render-variants` enthalten weder
  `md-columns` noch `::: column`.
- **Release:** Artefakt `markdown-layout-0.11.0.vsix`, **889.55 KB**
  (910903 Bytes, 17 VSIX-Einträge / 15 Extension-Dateien), SHA-256
  `e9c4b1a610d221b97bc7cc1d4086a3d62e9806210370518477afeaab614985f9`.
  Inhalts-Hashes (Quelle = VSIX): `package.json`
  `2b73527d81355a92cf19a6e660de0581fb71e83622547353f935e1d455323fd6`,
  `design.css`
  `90b2fc0e0d37ef18715da0d5e81e0f6d016b78b37fe14a44af74b90bb2de5529`,
  `preview.js`
  `d12e58979fe0b5cdc464a3e6cf40a6d1d7bfae0388108b2144e293b86e2efa62`.
  Beide Screenshots sind im VSIX; `test/`, `scripts/`, `package-lock.json`
  und `node_modules/` sind ausgeschlossen.
- **Packaged QA mit One Dark Pro:**
  `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.11.0.vsix`
  → **83/83 Checks grün**.
- **Installiert:** nur
  `~/.vscode/extensions/local.markdown-layout-0.11.0`, in `extensions.json`
  auf `0.11.0` gepinnt, `.obsolete` bereinigt, alte Versionen nach
  `/tmp/ml-old-markdown-layout` verschoben. `code --list-extensions` zeigt
  `local.markdown-layout@0.11.0`.
- **Nächster Schritt:** VS Code **vollständig beenden und neu öffnen**.
- **GitHub:** Quellstand ist commit-fertig; das VSIX ist per `.gitignore`
  ausgeschlossen und für ein GitHub-Release gedacht.

## Ergebnisse (2026-12-05, Polish Task S)

- **Eine Diagrammvariante für Markdown:** `make-diagrams.mjs` erzeugt für
  `examples/03-markdown/assets/` nur noch `<name>.drawio.svg` (3 Dateien) in
  der Dark-Palette, deckend: `fill="#19202a"` plus
  `stroke="#2e3845" stroke-width="2"`. Die Hintergrundfläche sitzt 1 px
  eingerückt (`backgroundStroke`); im Preview rundet CSS sie mit 6 px.
  Kein `prefers-color-scheme`, kein `fill-opacity`.
- **Gelöscht:** die sechs `*-light.drawio.svg`/`*-dark.drawio.svg`-Varianten
  unter `examples/03-markdown/assets/`. Die Light-/Dark-Paare unter
  `examples/02-html-drawio-svg/assets/` bleiben, weil das HTML-Beispiel
  `<picture>` nutzt. `make-diagrams --check` erwartet jetzt **9** Dateien
  (02: 6, 03: 3).
- **`preview.js` vereinfacht:** `isDark`, `DARK_CLASS`, Light-/Dark-Suffixe,
  `swapImages`, Error-Fallback und der Theme-`MutationObserver` sind entfernt.
  Das Bild nutzt direkt die eine `.drawio.svg`; Lightbox und **✎ Bearbeiten**
  verwenden dieselbe Quelle. Tabellen-/Figuren-Wrapping, relativer
  Bearbeiten-Link, Zoom-Button, Fokusfalle/inert und der
  `childList`/`subtree`-Observer bleiben. `md-figure`/`md-zoomable` werden
  weiterhin nur bei Bedarf geschrieben.
- **Tests/Verifier:** `assets.test.js` prüft die eine Karte, fehlende
  Variantendateien, fehlende Swap-Symbole und den reinen Content-Observer.
  `verify-preview.mjs` prüft in Light und Dark, dass die erste Bildquelle auf
  `.drawio.svg` endet und weder `-light.drawio.svg` noch `-dark.drawio.svg`
  enthält; Lightbox-/Bearbeiten-Checks bleiben.
- **Stilführer:** neu `docs/drawio-style-guide.md` — Canvas, Palette,
  Typografie, Draw.io-Style-Strings, Layout, Export und Bearbeiten. Abgeleitet
  aus der gemessenen Design-DNA (`design_system`/`design_style`), ohne
  Verläufe/Glows auf Knoten.
- **READMEs:** Beide beschreiben jetzt **eine** dunkle Diagrammkarte, die im
  Light-Theme absichtlich dunkel bleibt, und verlinken den Stilführer.
  Hero-Screenshots bleiben vorerst; der Orchestrator regeneriert sie.
- **Version:** `package.json`/`package-lock.json` auf **0.12.0**.
- **Checks:** `npm test` 18/18, `node --check` auf den geänderten
  JS/MJS-Dateien, `make-diagrams --check` (9 Dateien), `xmllint` auf den drei
  03-SVGs, `render-variants` ohne Spalten.
- **Echte Preview-QA:** Light **82/82**, Dark mit One Dark Pro **83/83**.
  Die Screenshots wurden aus diesen Läufen neu zugeschnitten.
- **VSIX:** `markdown-layout-0.12.0.vsix`, **920,7 KB**, gebaut mit
  `--no-rewrite-relative-links`; Icon und beide Screenshots enthalten.
  Packaged QA Dark **83/83**.
- **Installiert:** nur
  `~/.vscode/extensions/local.markdown-layout-0.12.0`, in `extensions.json`
  auf `0.12.0` gepinnt, `.obsolete` bereinigt, alte Versionen nach
  `/tmp/ml-old-markdown-layout` verschoben.
- **Nächster Schritt:** VS Code **vollständig beenden und neu öffnen**.
- **Spalten-Feature:** bleibt entfernt/vertagt.

## Ergebnisse (2026-12-05, Polish Task T)

- **Draw.io-Seitenhintergrund:** Das `mxGraphModel` trägt jetzt
  `background` passend zur Palette. Die 03-Karten haben `#19202a`, die
  02-Light/Dark-Seiten passen jeweils dazu. Im draw.io-Editor gibt es keinen
  weißen Rand mehr um die dunkle Karte.
- **Design Description (Draw.io):** Kurzer Abschnitt in beiden READMEs;
  vollständiger Führer in `docs/drawio-style-guide.md` (Canvas, Palette,
  Typografie, Raster, Node-/Edge-Styles, Export).
- **GitHub-URLs:** `package.json` und Links zeigen auf
  `https://github.com/GeraldWagner/markdown-layout`. Das VSIX-README enthält
  absolute Raw-URLs für die Screenshots. Der Extensions-Manager rendert keine
  relativen README-Bilder; die Snapshots erscheinen daher erst, wenn das Repo
  öffentlich gepusht ist. Das Icon ist lokal und funktioniert sofort.
- **QA:** 18/18 Unit-Tests, Light **82/82**, Dark mit One Dark Pro **83/83**,
  packaged QA Dark **83/83**.
- **Release:** `markdown-layout-0.13.0.vsix` (920,74 KB), installiert als
  `local.markdown-layout@0.13.0`; Tag `v0.13.0`.
