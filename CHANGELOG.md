# Changelog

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
