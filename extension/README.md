# Markdown Layout & Design

Eine lokale VS-Code-Extension, die den eingebauten Markdown-Preview gestaltet: Referenz-DNA mit `bg` + `surface`, IBM Plex Serif für den Fließtext, IBM Plex Sans für Überschriften, Blau als Akzent, abgerundete Karten und explizite Spalten. Code-Highlighting und Editor-Font bleiben VS-Code-Default.

## Installation

```bash
cd extension
npm install
node scripts/install-local.mjs
```

Danach in VS Code: `Cmd+Shift+P` → **Developer: Reload Window**.

Alternativ für die Entwicklung: den Repo-Ordner öffnen und F5 drücken.

VSIX:

```bash
cd extension
npx --yes @vscode/vsce package --no-dependencies --out ../markdown-layout-0.3.0.vsix
code --install-extension ../markdown-layout-0.3.0.vsix --force
```

Entfernen:

```bash
rm ~/.vscode/extensions/local.markdown-layout
```

## Design

- **Flächen:** `bg #f3f5f8` mit weißen `surface`-Karten im Light Mode. Dark nutzt neutral `#1e1e1e` und leicht aufgehellte Karten.
- **Schrift:** IBM Plex Serif 16px/1.65 für den Fließtext, IBM Plex Sans für H1–H6 und Tabellenköpfe, der VS-Code-Editor-Font für Code. Serif, Sans und Mono liegen lokal als woff2 bei.
- **Überschriften:** H1 Ink, H2 im Referenz-Blau, H3 gedämpftes Blaugrau, H4–H6 muted.
- **Tabellen:** eine einzige Karte mit Rahmen, 12px Radius und `overflow-x: auto`. Die Tabelle selbst zeichnet nur innere Trennlinien; es gibt keine gerundeten Eckzellen mehr.
- **Weitere Karten:** Code-Blöcke, Zitate und Bilder teilen denselben Radius.
- **Dark-Diagramme:** `media/preview.js` tauscht `.drawio.svg` im Dark Mode gegen `*-dark.drawio.svg`. Die SVGs enthalten zusätzlich eine `prefers-color-scheme`-Gruppe als Fallback.
- **Spalten:** `::: columns` mit 2–6 Spalten und optionalen Verhältnissen; unter 720px wird gestapelt.

### Typografie überschreiben

VS Code setzt `--markdown-font-family` und `--markdown-font-size` immer inline. Deshalb verwendet die Extension eigene Tokens, damit der Preview nicht unbemerkt auf System-Sans und 14px zurückfällt:

```css
body.vscode-light {
  --md-body-font: "IBM Plex Serif", Georgia, serif;
  --md-body-size: 16px;
}
```

Die VS-Code-Einstellungen `markdown.preview.fontFamily` und `markdown.preview.fontSize` werden von diesem Design bewusst überschrieben. Für eigene Schriften die Tokens in `markdown.styles` setzen.

## Spalten

```markdown
::: columns 1-2
::: column
Links
:::
::: column
Rechts
:::
:::
```

| Schreibweise | Ergebnis |
|---|---|
| `::: columns` | 2 gleich breite Spalten |
| `::: columns 3` | 3 gleich breite Spalten |
| `::: columns 1-2` | 2 Spalten, Verhältnis 1:2 |
| `::: columns 2-1-1` | 3 Spalten, Verhältnis 2:1:1 |

Unter 720px Breite klappen die Spalten untereinander.

## Anpassen

Alle Farben und Radien sind CSS-Variablen. Eigenes `markdown.styles` kann sie überschreiben:

```css
body.vscode-light {
  --md-accent: #b5482a;
  --md-accent-soft: #f7e3dc;
  --md-h2: #9a4f1f;
}
```

Verfügbar: `--md-bg`, `--md-surface`, `--md-ink`, `--md-body`, `--md-muted`, `--md-line`, `--md-accent`, `--md-accent-soft`, `--md-code-bg`, `--md-code-border`, `--md-inline-code-bg`, `--md-table-head-bg`, `--md-h1` bis `--md-h4`, `--md-body-font`, `--md-body-size`, `--md-radius-card`, `--md-radius-small`.

## Testen

```bash
npm test

# echte VS-Code-Preview in einer separaten Test-Instanz prüfen
npm run verify:preview -- --theme=light
npm run verify:preview -- --theme=dark

# verpackte VSIX prüfen
node ../tools/verify-preview.mjs --theme=light --vsix=../markdown-layout-0.3.0.vsix
```

`verify:preview` startet VS Code mit einem Wegwerf-Profil, öffnet `examples/03-markdown/index.md`, liest die berechneten Styles aus der echten Webview und schreibt Screenshots nach `/tmp/ml-preview/real/`. Geprüft werden unter anderem Plex-Fonts, H2-Farbe, Tabellenkarte, Spalten und schmale Breiten.

## Grenzen

- Kein eigenes Sidebar-Panel, keine Theme-Auswahl.
- Keine Spezialkomponenten wie Facts-Grid, Chips oder Steps als eigene Syntax.
- `:::`-Zeilen innerhalb eines Code-Fence werden korrekt übersprungen; verschachtelte `::: columns` werden unterstützt.
