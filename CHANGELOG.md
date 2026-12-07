# Changelog

## 0.16.0 — 2026-12-06

- **Kitchen-Sink-Beispiel:** `examples/04-markdown-features/index.md` zeigt
  Standard-Markdown, GFM und HTML-Elemente, inklusive Frontmatter.
- **HTML-Styling:** `details/summary`, `kbd`, `mark`, `figure/figcaption`,
  `picture`, `dl/dt/dd`, `aside`, `ruby`, `abbr`, `caption` und die
  Frontmatter-Tabelle folgen jetzt der Preview-Palette.
- **Lila Frontmatter-Linien:** Die Frontmatter-Tabelle nutzt lilafarbene
  Trennlinien (`#cbb7df`); H1 und H2 sind jetzt beide im Akzentblau.
  Listenmarker nutzen ein pastelliges Terrakotta (`#d98b6d`).
- **Kbd-Fix:** `Cmd`/`Ctrl`-Tasten gewinnen gegen One-Dark-Pro-/Preview-Regeln
  und bleiben Keycaps in der Preview-Palette.
- **Tests:** 25/25; CSS-Regeln für die neuen HTML-Blöcke und Frontmatter.
- **Doku:** README verlinkt das Kitchen-Sink-Beispiel.

## 0.15.0 — 2026-12-05

- **Preview-Theme nur für Markdown:** Neue Einstellung
  `markdownLayout.previewTheme` mit `auto` (Workbench folgen), `light`
  (Light/White-Preview + weiße Diagramme) und `dark` (Dark-Preview +
  `-dark`-Diagramme). Workbench, Chat und Editor bleiben unverändert.
- **Warmes Papier im Light-Modus:** Die Light-Seitenfläche ist jetzt
  `#f7f3e9` statt kühlem Grau; Karten bleiben weiß, Linien werden warm
  (`#e4dccb`/`#d2c8b5`). Das gilt auch für `previewTheme: "light"`.
- **Runtime-CSS:** Der Extension-Host schreibt den Modus nach
  `media/preview-theme.runtime.css`; `preview.js` setzt
  `md-force-light`/`md-force-dark` und wählt den passenden Diagramm-Href.
- **Code-Karten folgen dem Preview:** `light` nutzt eine helle Code-Karte mit
  dunklen Tokenfarben, `dark` eine dunkle Karte mit hellen Tokenfarben. Im
  Modus `auto` bleiben Syntaxfarben und Code-Fläche beim Workbench-Theme.
- **QA:** Verifier kennt `--preview-theme=auto|light|dark`; Light, Dark,
  Forced-Light und Forced-Dark sind abgedeckt.
- **Doku:** READMEs, Draw.io-Stilführer und Diagramm-Skill beschreiben den
  Preview-Modus und die mitziehenden Code-Karten.

## 0.14.0 — 2026-12-05

- **Light/White-Variante:** Jedes 03-Diagramm hat jetzt zwei bewusste Dateien:
  `<name>.drawio.svg` (Light-Basis, `#ffffff` / `#ccd3dc`) und
  `<name>-dark.drawio.svg` (Dark, `#19202a` / `#2e3845`). Kein `-light`-File,
  keine dritte adaptive Variante, kein `prefers-color-scheme`.
- **Preview-Swap:** `preview.js` tauscht Bild, `a.md-diagram-link` und den
  Lightbox-Edit-Link gemeinsam auf die angezeigte Datei; fehlende Dark-Datei
  fällt ohne Endlosschleife auf die Basis zurück.
- **Seitenhintergrund:** `mxGraphModel` trägt pro Variante den passenden
  `background`, damit draw.io ohne fremden Kartenrand öffnet.
- **Verifier/Tests:** Light-/Dark-Suffixe, mitziehende Links, beide
  SVG-Hintergründe und 12 Dateien in `make-diagrams --check`.
- **Dokumentation:** READMEs, Draw.io-Stilführer, Design-Spec und Handover auf
  den Light/White-Stand mit Dark-Paar aktualisiert.

## 0.11.1

- Extension icon (`media/icon.png`) for the Extensions view and GitHub.
- README screenshots stay as local relative paths in the VSIX (`--no-rewrite-relative-links`).
- Large dark/light preview images at the top of the extension README.

Alle nennenswerten Änderungen an diesem Projekt.

## 0.11.0 — 2026-12-05

- **Spalten-Feature entfernt/vertagt:** `::: columns` / `::: column`, die
  markdown-it-Block-Rule, `columns.css` und die zugehörigen Tests sind weg.
  Das Beispiel `examples/03-markdown/index.md` nutzt nur noch sequenzielle
  `###`-Abschnitte.
- **Diagramm-Bearbeitung:** Klick auf ein `.drawio.svg`-Bild öffnet draw.io;
  der ⤢-Button öffnet die Lightbox, **✎ Bearbeiten** führt zurück in den
  Editor.
- **Grüne Inline-Code-Chips:** ruhige `ext-soft`-Fläche, grüner Ink und
  dezenter Rahmen; `pre`-Blöcke behalten das Theme-Highlighting.
- **Screenshots in den READMEs:** Dark (One Dark Pro) und Light.
- **Packaging-Hygiene:** `.vscodeignore`, MIT-Lizenz und dieser Changelog;
  VSIX ohne Tests, Skripte und `node_modules`.

## 0.10.0 — 2026-12-05

- Bildklick öffnet den draw.io-Editor, der ⤢-Button die Lightbox.
- Lightbox mit **✎ Bearbeiten**-Link, Fokusfalle und Fokus-Rückgabe.
- Finale Inline-Code-Abstände (`padding: 0.5px 4px 1.5px`,
  `margin: 0 3px 0 0`).

## 0.9.0 — 2026-12-05

- Warme Listen-Marker für `ol`/`ul` (`--md-list-marker`).
- Zweischichtige Tabellenkarte mit horizontalem Scroll und Mobile-Labels.
- Theme-Override-Layer gegen One Dark Pro; `pre code` bleibt unangetastet.

## 0.6.0 — 2026-12-05

- High-Specificity-Override-Layer für Body, Tabellen, Listen und Links.
- Behebt die Versionsdrift und die von One Dark Pro überschriebenen
  Preview-Styles.
