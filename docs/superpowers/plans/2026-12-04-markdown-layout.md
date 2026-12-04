# Markdown Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpower-subagent-driven-development or superpower-executing-plans to implement this plan task-by-task.

**Goal:** Eine lokale VS-Code-Extension, die den Markdown-Preview um abgerundete Ecken, Akzentfarben und explizite Spalten ergänzt, plus drei Vergleichsbeispiele mit draw.io-SVGs.

**Architecture:** Die Extension ist dependency-frei. Eine kleine markdown-it-Block-Rule parst `::: columns` / `::: column` mit Nesting-Zähler; zwei CSS-Dateien legen den Feinschliff über die VS-Code-Defaults. Die Beispiele werden aus der Referenz-HTML und einem deterministischen Diagramm-Generator erzeugt.

**Tech Stack:** Node.js 26, markdown-it 14 (nur dev), VS Code Extension API, Vanilla CSS, Vanilla SVG.

## Global Constraints

- Extension-ID: `local.markdown-layout`.
- Keine Runtime-Abhängigkeiten.
- Keine Änderung an Body-Hintergrund, Schrift, Code-Farben oder Highlight.js.
- Alle Pfade relativ zu `/Users/g-rald/Development/playground/markdown-layout`.
- Tests mit `node --test`.
- Jede Task endet mit einem Commit.

---

### Task 1: Extension-Gerüst

**Files:** `extension/package.json`, `extension/extension.js`, `extension/lib/columns.js` (Stub), `extension/scripts/install-local.mjs`

- [ ] Manifest, Einstiegspunkt und Install-Skript anlegen.
- [ ] Stub-Plugin `extendMarkdownIt(md) { return md; }` anlegen.
- [ ] Smoke-Test: `node -e "const e=require('./extension'); const m=require('markdown-it')(); console.log(e.activate().extendMarkdownIt(m) === m)"` → `true`.
- [ ] Commit.

### Task 2: Spalten-Parser

**Files:** `extension/lib/columns.js`, `extension/test/columns.test.js`

- [ ] Tests für 2/3 Spalten, Verhältnis, Fallbacks, Clamping, Markdown-Inhalt, Nesting, unclosed, Fence und Attributerhalt schreiben.
- [ ] Tests laufen lassen; sie müssen fehlschlagen.
- [ ] Block-Rule mit Nesting-Zähler und Fence-Erkennung implementieren.
- [ ] Tests laufen lassen; sie müssen grün sein.
- [ ] Commit.

### Task 3: CSS-Feinschliff

**Files:** `extension/media/design.css`, `extension/media/columns.css`, `extension/test/assets.test.js`

- [ ] Tokens, Element-Overrides und Spalten-Grid schreiben.
- [ ] Smoke-Tests für Tokens, fehlende Font-/Body-Overrides und Responsive-Regel schreiben.
- [ ] Tests laufen lassen.
- [ ] Commit.

### Task 4: Install-Skript, README, F5

**Files:** `extension/scripts/install-local.mjs`, `extension/README.md`, `.vscode/launch.json`

- [ ] Symlink-/Copy-Installation implementieren.
- [ ] README mit Syntax, Tokens und Grenzen schreiben.
- [ ] F5-Konfiguration anlegen.
- [ ] `node scripts/install-local.mjs --dry-run` prüfen.
- [ ] Commit.

### Task 5: Diagramm-Generator

**Files:** `tools/make-diagrams.mjs`

- [ ] Drei Diagramme als Node-/Edge-Modelle definieren.
- [ ] SVG-Renderer für Light, Dark und Papier schreiben.
- [ ] `.drawio.svg` mit XML-escaptem `<mxfile>` im `content`-Attribut erzeugen.
- [ ] `--check` validiert Existenz und XML-Wohlgeformtheit.
- [ ] Commit.

### Task 6: HTML-Beispiele

**Files:** `tools/build-examples.mjs`, `examples/01-original-html/*`, `examples/02-html-drawio-svg/*`

- [ ] Referenz-HTML einlesen, CSS extrahieren, `<title>` in den Head verschieben.
- [ ] `01` mit Inline-SVGs schreiben.
- [ ] `02` mit `<picture>`-Referenzen auf die generierten `.drawio.svg` schreiben.
- [ ] Beide Seiten im Browser prüfen.
- [ ] Commit.

### Task 7: Markdown-Beispiel

**Files:** `examples/03-markdown/index.md`

- [ ] Inhalt als Standard-Markdown mit `:::`-Spalten und `.drawio.svg`-Referenzen schreiben.
- [ ] Kein HTML, kein Inline-SVG.
- [ ] Im Preview mit der Extension prüfen.
- [ ] Commit.

### Task 8: Abschlussprüfung

- [ ] `npm test` grün.
- [ ] Extension per F5 laden, Design und Spalten prüfen.
- [ ] Light/Dark wechseln.
- [ ] `.drawio.svg` unter app.diagrams.net öffnen.
- [ ] Finaler Commit.
