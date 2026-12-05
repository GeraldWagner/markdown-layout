---
name: drawio-diagrams
description: Create or edit the .drawio.svg diagrams for the markdown-layout preview. Use when changing the palette, node/edge styles, page background, light/dark variants, export, or the draw.io style guide.
---

# Draw.io-Diagramme

Ein **Diagramm-Stil** für die Markdown-Preview: eine Karte pro Diagramm,
feste Rollen, ein Seitenhintergrund, zwei Theme-Dateien (Light-Basis und
Dark-Variante). Kein dritter adaptiver Satz.

## Ablauf

1. **Stil lesen:** `docs/drawio-style-guide.md` und die aktuellen
   `tools/make-diagrams.mjs` lesen. Die Palette und Style-Strings dort sind
   die Quelle der Wahrheit.
2. **Variante festlegen:**
   - `03-markdown`: `<name>.drawio.svg` = **Light/White** (Basis),
     `<name>-dark.drawio.svg` = Dark.
   - `02-html-drawio-svg`: sechs Dateien für das `<picture>`-Beispiel.
   - Kein `-light`-File, kein `prefers-color-scheme`, kein dritter Satz.
3. **Canvas bauen:** `pageWidth`/`pageHeight` = Diagrammgröße,
   `background` = `palette.surface` (`#ffffff` Light, `#19202a` Dark).
   Die Karte hat einen 2px-Rand in `palette.line`.
4. **Knoten und Kanten** aus den Rollen in der Style-Guide bauen:
   Standard, Hub, External, CMS, Dormant, Frame; Muted-/Accent-/Dashed-Edge.
   Keine Gradienten, Glows oder Schatten auf Knoten.
5. **Generieren:** `node tools/make-diagrams.mjs`; danach
   `node tools/make-diagrams.mjs --check` (12 Dateien) und
   `xmllint --noout examples/02-html-drawio-svg/assets/*.svg examples/03-markdown/assets/*.svg`.
6. **Preview prüfen:** Light zeigt die weiße Karte, Dark die dunkle.
   Ein Klick auf das Bild öffnet die **angezeigte** Datei im draw.io-Editor;
   der ⤢-Button öffnet die Lightbox; **✎ Bearbeiten** öffnet dieselbe Datei.
7. **QA:** `node tools/verify-preview.mjs --theme=light` und
   `node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro"`.
   Die Bild-URL muss in Light auf `.drawio.svg`, in Dark auf
   `-dark.drawio.svg` enden; der Edit-Link muss mitziehen.
8. **Dokumentieren:** Style-Guide und README aktualisieren, Screenshots aus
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

Raster 20px, Innenabstand 14px, Lücken 20px. Keine Schrift-Einbettung in
SVGs (bewusst vertagt).

## Completion Criteria

- Genau 12 SVG-Dateien: 02 = 6, 03 = 3 Light + 3 Dark.
- Jede 03-Datei hat den passenden `background` im `mxGraphModel`; die Light-
  Karte ist weiß, die Dark-Karte `#19202a`.
- Light/Dark-Preview zeigt die richtige Datei; Klick und Lightbox öffnen die
  angezeigte Variante.
- `make-diagrams --check` 12/12, `xmllint` grün, Tests und echte Preview-QA
  grün.
- Keine Spalten, keine `.hljs-*`-Overrides, keine relativen README-Bilder im
  VSIX.

## Häufige Fehler

- **Drei Varianten** (Basis + Light + Dark) einführen. Ziel sind zwei:
  Light-Basis + Dark.
- Den `background` im `mxGraphModel` vergessen: draw.io zeigt sonst einen
  weißen Rand um die Karte.
- Den Edit-Link auf die Basis zeigen lassen, während Dark die
  `-dark`-Datei anzeigt.
- Den Preview-Hintergrund mit dem draw.io-Editor-Theme verwechseln: Die
  Karte ist eigenständig; die Editor-UI darf anders aussehen.
- Relative README-Bilder ins VSIX packen: Der Extensions-Manager braucht
  absolute URLs.
