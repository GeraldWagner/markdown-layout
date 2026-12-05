---
name: drawio-diagrams
description: Create or edit the .drawio.svg diagrams for the markdown-layout preview. Use when changing the palette, node/edge styles, page background, light/dark variants, preview theme mode, export, or the draw.io style guide.
---

# Draw.io-Diagramme

Ein **Diagramm-Stil** für die Markdown-Preview: eine Karte pro Diagramm,
feste Rollen, ein Seitenhintergrund, zwei Theme-Dateien (Light-Basis und
Dark-Variante). Kein dritter adaptiver Satz.

Der Modus `markdownLayout.previewTheme` (`auto` | `light` | `dark`) entscheidet,
welche Datei die Preview zeigt und in welcher Datei der Klick bzw. **✎
Bearbeiten** landet. `auto` folgt dem VS-Code-Workbench-Theme; `light`/`dark`
erzwingen **nur die Preview**, nie die Workbench, den Chat oder den Editor.

## Ablauf

1. **Stil lesen:** `docs/drawio-style-guide.md` und die aktuellen
   `tools/make-diagrams.mjs` lesen. Palette und Style-Strings dort sind die
   Quelle der Wahrheit.
2. **Variante festlegen:**
   - `03-markdown`: `<name>.drawio.svg` = **Light/White** (Basis),
     `<name>-dark.drawio.svg` = Dark.
   - `02-html-drawio-svg`: sechs Dateien für das `<picture>`-Beispiel.
   - Kein `-light`-File, kein `prefers-color-scheme`, kein dritter Satz.
3. **Preview-Modus beachten:** Die Extension schreibt
   `media/preview-theme.runtime.css` mit `--md-preview-theme`. `preview.js`
   liest den Wert und setzt `md-force-light`/`md-force-dark` auf den
   Preview-Body. Die CSS-Paletten in `design.css` reagieren darauf; in
   `light`/`dark` folgen auch Code-Karte und Token-Palette dem Preview. In
   `auto` bleiben die Syntaxfarben beim installierten Theme.
4. **Canvas bauen:** `pageWidth`/`pageHeight` = Diagrammgröße,
   `background` = `palette.surface` (`#ffffff` Light, `#19202a` Dark).
   Die Karte hat einen 2px-Rand in `palette.line`.
5. **Knoten und Kanten** aus den Rollen in der Style-Guide bauen:
   Standard, Hub, External, CMS, Dormant, Frame; Muted-/Accent-/Dashed-Edge.
   Keine Gradienten, Glows oder Schatten auf Knoten.
6. **Generieren:** `node tools/make-diagrams.mjs`; danach
   `node tools/make-diagrams.mjs --check` (12 Dateien) und
   `xmllint --noout examples/02-html-drawio-svg/assets/*.svg examples/03-markdown/assets/*.svg`.
7. **Preview prüfen:** Light zeigt die weiße Karte, Dark die dunkle.
   Ein Klick auf das Bild öffnet die **angezeigte** Datei im draw.io-Editor;
   der ⤢-Button öffnet die Lightbox; **✎ Bearbeiten** öffnet dieselbe Datei.
   Mit `markdownLayout.previewTheme=light` muss auch eine dunkle Workbench die
   weiße Karte und `assets/<name>.drawio.svg` zeigen; `dark` entsprechend die
   `-dark`-Datei in einer hellen Workbench.
8. **QA:** `node tools/verify-preview.mjs --theme=light` und
   `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro"`.
   Zusätzlich die Überschreibungen prüfen:
   `--theme=dark --preview-theme=light --color-theme="One Dark Pro"` und
   `--theme=light --preview-theme=dark`.
9. **Dokumentieren:** Style-Guide und README aktualisieren, Screenshots aus
   demselben QA-Lauf neu zuschneiden.

## Kompakte Referenz

| Rolle | Light | Dark |
|---|---|---|
| Canvas-Karte | `#ffffff` / Rand `#ccd3dc` | `#19202a` / Rand `#2e3845` |
| Standard | surface/line/ink | surface/line/ink |
| Hub | `#e2ebf7` / `#1d5ea8` | `#1b2a3d` / `#72a9ea` |
| External | `#e1f0e7` / `#2f7552` | `#182c22` / `#6fc499` |
| CMS | `#eee8f7` / `#6b4aa0` | `#261f35` / `#b79be6` |
| Dormant | `#f7ecda` / `#9a5b12`, dashed | `#33281a` / `#e2a55c`, dashed |
| Text | Plex Sans 13/600 · 11.5; Mono 10.5 | dito |
| Code-Karte | `#ffffff` + helle Token | `#19202a` + dunkle Token |

Raster 20px, Innenabstand 14px, Lücken 20px. Keine Schrift-Einbettung in
SVGs (bewusst vertagt).

## Completion Criteria

- Genau 12 SVG-Dateien: 02 = 6, 03 = 3 Light + 3 Dark.
- Jede 03-Datei hat den passenden `background` im `mxGraphModel`; die Light-
  Karte ist weiß, die Dark-Karte `#19202a`.
- Light/Dark-Preview zeigt die richtige Datei; Klick und Lightbox öffnen die
  angezeigte Variante.
- `markdownLayout.previewTheme` funktioniert in allen drei Modi; forced light
  zeigt die weiße Basis in einer dunklen Workbench, forced dark die
  `-dark`-Datei in einer hellen Workbench.
- Code-Karten folgen dem Preview-Modus: `light` hell mit dunklen Tokens,
  `dark` dunkel mit hellen Tokens; `auto` bleibt beim Workbench-Theme.
- `make-diagrams --check` 12/12, `xmllint` grün, Tests und echte Preview-QA
  grün (auto, forced light, forced dark, packaged).
- Keine Spalten, keine `.hljs-*`-Overrides außerhalb von `md-force-light`/
  `md-force-dark`, keine relativen README-Bilder im VSIX.

## Häufige Fehler

- **Drei Varianten** (Basis + Light + Dark) einführen. Ziel sind zwei:
  Light-Basis + Dark.
- Den `background` im `mxGraphModel` vergessen: draw.io zeigt sonst einen
  weißen Rand um die Karte.
- Den Edit-Link auf die Basis zeigen lassen, während Dark oder
  `previewTheme=dark` die `-dark`-Datei anzeigt.
- **Setting ohne Wirkung:** Der Extension-Host schreibt
  `media/preview-theme.runtime.css` und ruft `markdown.preview.refresh` auf.
  Wenn die Datei fehlt, bleibt `preview-theme.css` mit `auto` aktiv; Preview
  einmal schließen/neu öffnen oder die Extension neu laden.
- **Code-Karte im forced Modus nicht mitziehen:** `--md-code-bg`,
  `--md-code-border` und die `md-force-*`-Token-Paletten gehören zusammen.
  Ohne die Token-Palette stehen z. B. One-Dark-Pro-Token auf einer weißen
  Karte.
- Den Preview-Hintergrund mit dem draw.io-Editor-Theme verwechseln: Die
  Karte ist eigenständig; die Editor-UI darf anders aussehen.
- Relative README-Bilder ins VSIX packen: Der Extensions-Manager braucht
  absolute URLs.
