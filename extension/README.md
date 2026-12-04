# Markdown Layout & Design

Eine lokale VS-Code-Extension, die den eingebauten Markdown-Preview gezielt verfeinert und explizite Spalten erlaubt.

Die Basis bleibt der VS-Code-Default: Schrift, Größen, Seitenhintergrund und Code-Highlighting werden nicht ersetzt. Dazu kommen abgerundete Ecken, Akzentfarben und ruhige Flächen für die sichtbaren Elemente.

## Installation

```bash
cd extension
npm install
node scripts/install-local.mjs
```

Danach in VS Code: `Cmd+Shift+P` → **Developer: Reload Window**.

Alternativ für die Entwicklung: den Repo-Ordner öffnen und F5 drücken.

Entfernen:

```bash
rm ~/.vscode/extensions/local.markdown-layout
```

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

Alle Farben sind CSS-Variablen. Eigenes `markdown.styles` kann sie überschreiben:

```css
body.vscode-light {
  --md-accent: #b5482a;
  --md-accent-soft: #f7e3dc;
}

body.vscode-dark {
  --md-accent: #ff9b7a;
  --md-accent-soft: #3a2018;
}
```

Verfügbar: `--md-surface`, `--md-muted`, `--md-line`, `--md-accent`, `--md-accent-soft`.

## Grenzen

- Kein eigenes Sidebar-Panel, keine Theme-Auswahl.
- Keine gebündelten Schriften.
- Keine Spezialkomponenten wie Facts-Grid, Chips oder Steps als eigene Syntax.
- `:::`-Zeilen innerhalb eines Code-Fence werden korrekt übersprungen; ein `::: columns` innerhalb eines anderen `::: columns` wird unterstützt.
