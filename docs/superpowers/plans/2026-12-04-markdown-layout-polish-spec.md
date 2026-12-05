# Polish Task A — Tokens, Typografie, Tabellenkarte, Code, Blockquote, hr

**Dateien (nur diese):**
- `extension/media/design.css`
- `extension/test/assets.test.js`

**Nicht anfassen:** `preview.js`, `columns.css`, `tools/verify-preview.mjs`, `package.json`, Docs, VSIX.
**Nicht starten:** VS Code, Chrome, `verify-preview.mjs`. Nur `cd extension && npm test`.

## Kontext

Die echte Preview nutzt diese Datei. Screenshots zeigen:
- Dark-Palette ist grau statt navy wie die Diagramme.
- Tabellen-Header zu hell/grau, Inline-Code grau, Tabelle hat vertikale Linien.
- Runde Tabellenecken haben eine helle Kante.
- Blockquote hat einen dicken grauen Vollrahmen.
- `hr` ist zu dick/hell.
- Lesebreite 720px und 16px sind zu eng.

Referenz-CSS: `examples/01-original-html/styles.css` (Palette, Tabellen, Code).
Kontrast-Checker: `/Users/g-rald/Development/Playground/reverse-engineering/.agents/skills/replica-design/contrast.py`.
Design-Skill: `/Users/g-rald/Development/Playground/reverse-engineering/.agents/skills/design-taste-frontend/SKILL.md` (App-Screen-Regeln: ruhige Borders, kleine Labels, wiederholte Panels).

## Zielwerte

### Light
- `--md-bg: #f3f5f8`
- `--md-surface: #ffffff`
- `--md-ink: #16202c`
- `--md-body: #16202c`
- `--md-muted: #586474`
- `--md-line: #ccd3dc`
- `--md-accent: #1d5ea8`
- `--md-accent-soft: #e2ebf7`
- `--md-inline-code-bg: #e2ebf7`
- `--md-table-head-bg: #f3f5f8`

### Dark (Referenz, identisch zu den Diagrammen)
- `--md-bg: #11151b`
- `--md-surface: #19202a`
- `--md-ink: #e3e8ef`
- `--md-body: #d8e0ea`
- `--md-muted: #98a4b3`
- `--md-line: #2e3845`
- `--md-accent: #72a9ea`
- `--md-accent-soft: #1b2a3d`
- `--md-h1: #e3e8ef`
- `--md-h2: #72a9ea`
- `--md-h3: #a9c3e0`
- `--md-h4: #98a4b3`
- `--md-code-bg: #19202a`
- `--md-code-border: #2e3845`
- `--md-inline-code-bg: #1b2a3d`
- `--md-table-head-bg: #11151b`

### Maße
- `--md-radius-card: 6px`, `--md-radius-small: 3px`
- `.markdown-body { max-width: 920px; padding: 40px clamp(20px, 4vw, 44px) 80px; }`
- Body: `font-size: 17px; line-height: 1.7`
- `p { max-width: 80ch; }`
- H1 `clamp(30px, 4vw, 42px)`, H2 `24px`, H3 `18px`
- H1/H2-Unterstriche bleiben, aber in `--md-line` / `--md-accent-soft`.

### Inline-Code
- `font-family: "IBM Plex Mono", var(--vscode-editor-font-family, ui-monospace), monospace`
- `font-size: 0.86em`
- `background: var(--md-inline-code-bg)`, `color: var(--md-ink)`
- `border: 1px solid color-mix(in srgb, var(--md-accent) 22%, transparent)`
- `padding: 1px 5px`, `border-radius: 3px`, `white-space: nowrap`
- In der mobilen Tabelle: `white-space: normal; overflow-wrap: anywhere;`

### Code-Blöcke
- `background: var(--md-code-bg)`, `border: 1px solid var(--md-code-border)`, `border-radius: var(--md-radius-card)`, `overflow: auto`

### Blockquote
- Kein Vollrahmen: `border: 0; border-left: 2px solid var(--md-accent);`
- `background: color-mix(in srgb, var(--md-surface) 92%, var(--md-accent) 8%)`
- `border-radius: var(--md-radius-small)`, `padding: 14px 18px`
- Textfarbe `--md-body`

### Tabelle
- Tabelle: `width: 100%; min-width: 720px; border-collapse: separate; border-spacing: 0; background: transparent; font-family: "IBM Plex Sans", …; font-size: 14px; line-height: 1.55;`
- `th, td`: `border: 0; border-bottom: 1px solid var(--md-line); padding: 10px 14px; vertical-align: top; text-align: left;`
- **Keine** `border-right` / vertikale Linien.
- `th`: `background: var(--md-table-head-bg); color: var(--md-muted); font-family: "IBM Plex Sans"; font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase;`
- `tbody td`: `background: var(--md-surface); color: var(--md-body);`
- letzte Zeile: `border-bottom: 0`
- `.md-table-wrap`: **äußere Karte** mit `border: 1px solid var(--md-line); border-radius: var(--md-radius-card); background: var(--md-surface); overflow: hidden; margin: 1.1em 0;`
- `.md-table-scroll`: **innerer Scrollcontainer** mit `overflow-x: auto;`
- `.md-table-wrap table`: `margin: 0; background: transparent;`
- Die bestehende Mobile-Regel (max-width 720px, Block-Layout, `data-label`-Labels) erhalten und auf `.md-table-scroll` anpassen.

### hr
- `border: 0; height: 1px; background: color-mix(in srgb, var(--md-line) 80%, transparent); margin: 2.4em 0;`

### Figuren / Lightbox (nur CSS, JS kommt in Task B)
- `.md-figure { position: relative; overflow-x: auto; margin: 1.25em 0; padding: 0; }`
- `.md-figure img { min-width: 760px; width: 100%; height: auto; cursor: zoom-in; }`
- `.md-figure .md-zoom-button` (Button wird in Task B erzeugt): absolut oben rechts, surface/line/accent, klein, `opacity: .82`, bei hover/focus 1.
- `.md-lightbox`: `position: fixed; inset: 0; z-index: 9999; display: none; place-items: center; padding: 24px; background: rgba(8, 12, 18, .88); backdrop-filter: blur(6px);`
- `.md-lightbox.is-open { display: grid; }`
- `.md-lightbox img { max-width: 96vw; max-height: 88vh; width: auto; height: auto; border-radius: 8px; box-shadow: 0 24px 80px rgba(0,0,0,.5); }`
- `.md-lightbox-close`: oben rechts, surface/line/accent, 36px, rundlich.
- `body.md-lightbox-open { overflow: hidden; }`

## Tests

`assets.test.js` anpassen:
- Dark-Tokens `#11151b`, `#19202a`, `#2e3845`, `#72a9ea`.
- Radius 6px, Body 17px, `max-width: 920px`, `p` 80ch.
- Inline-Code Plex Mono + accent-soft Hintergrund.
- Tabelle: keine `border-right`, Header uppercase 12px/600, `.md-table-wrap` overflow hidden, `.md-table-scroll` overflow-x auto.
- Blockquote kein Vollrahmen but 2px links.
- `hr` height 1px.
- Lightbox + Zoom-Button Selektoren.
- `npm test` muss grün sein.

## Kontrast

Erzeuge eine temporäre `tokens.json` (nur unter `/tmp`) mit den Dark- und Light-Paaren und lasse `contrast.py` laufen. Alle Textpaare müssen AA erfüllen; Report in der Antwort nennen.

## Ausgabe

Kurzer Bericht: geänderte Dateien, `npm test`-Ergebnis, Kontrast-Report, offene Punkte. Keine GUI.
