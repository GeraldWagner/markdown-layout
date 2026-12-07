# Handoff — Light/White Variant & White Diagrams

**Datum:** 2026-12-05
**Repo:** `markdown-layout`
**Stand 2026-12-05:** umgesetzt als `0.14.0` (Commit/Tag `v0.14.0`).
Installiert ist nur `~/.vscode/extensions/local.markdown-layout-0.14.0`, in
`extensions.json` gepinnt. Offen sind nur der vollständige VS-Code-Neustart und
der öffentliche GitHub-Push samt Release (das lokale Repo hat keinen Remote).
**Ziel war:** `0.14.0` — die **Light/White-Variante** genauso ausarbeiten wie
die dunkle, mit **weißen Diagrammkarten**; die dunkle Variante bleibt erhalten.

Lies zuerst dieses Dokument, dann:

1. `.agents/skills/drawio-diagrams/SKILL.md`
2. `docs/drawio-style-guide.md`
3. `docs/superpowers/retros/2026-12-05-markdown-layout-retro.md`
4. `docs/superpowers/specs/2026-12-04-markdown-layout-design.md`
5. `docs/superpowers/specs/2026-12-04-markdown-layout-handover.md`

## 1. Warum

Der Nutzer mag die **Light/White-Variante** und die weißen Diagramme mehr als
die dunklen. Die HTML-Beispiele (`examples/01/02/03`, Light) sind der
visuelle Maßstab. In der Extension zeigt das Light-Theme aktuell noch die
dunkle Diagrammkarte aus 0.13.0. Das soll sich ändern:

- Light-Theme → **weiße Diagrammkarte** (`#ffffff` / Rand `#ccd3dc`)
- Dark-Theme → **dunkle Diagrammkarte** (`#19202a` / Rand `#2e3845`)
- Ein Klick auf das Bild editiert **die angezeigte Datei** in draw.io
- ⤢ öffnet die Lightbox; **✎ Bearbeiten** editiert dieselbe Datei
- Keine dritte adaptive Variante und kein `prefers-color-scheme`

Die 02-HTML-Beispiele behalten ihre sechs `<picture>`-Dateien; sie zeigen
den Light/Dark-Trick der Referenzseite.

## 2. Entscheidung (verbindlich)

**Zwei Dateien pro 03-Diagramm:**

| Datei | Verwendung | Hintergrund | Rand |
|---|---|---|---|
| `<name>.drawio.svg` | Light-Theme, Basis, Fallback | `#ffffff` | `#ccd3dc` |
| `<name>-dark.drawio.svg` | Dark-Theme | `#19202a` | `#2e3845` |

Kein `<name>-light.drawio.svg`, kein adaptiver dritter Satz. Die 03-Dateien
werden aus derselben Diagramm-Datenstruktur erzeugt; die Basisfarbe ist
Light, die Dark-Variante wird separat generiert.

`mxGraphModel` bekommt `background="<palette.surface>"`. Der Editor-Seiten-
hintergrund ist damit identisch mit der Karte; kein weißer Rand im
draw.io-Editor.

## 3. Exakte Tokens

### Light (Diagramm und Preview)

| Rolle | Wert |
|---|---|
| bg | `#f7f3e9` (warmes Papier) |
| surface | `#ffffff` |
| ink | `#16202c` |
| body | `#16202c` |
| muted | `#586474` |
| line | `#ccd3dc` (Diagramm) / `#e4dccb` (Preview) |
| accent | `#1d5ea8` |
| accent-soft | `#e2ebf7` |
| ext | `#2f7552` |
| ext-soft | `#e1f0e7` |
| dormant | `#d98b6d` (Preview-Marker) / `#9a5b12` (Diagramm) |
| frontmatter-line | `#cbb7df` (nur Frontmatter-Tabelle) |
| dormant-soft | `#f7ecda` |
| cms | `#6b4aa0` |
| cms-soft | `#eee8f7` |

### Dark

| Rolle | Wert |
|---|---|
| bg | `#11151b` |
| surface | `#19202a` |
| ink | `#e3e8ef` |
| body | `#d8e0ea` |
| muted | `#98a4b3` |
| line | `#2e3845` |
| accent | `#72a9ea` |
| accent-soft | `#1b2a3d` |
| ext | `#6fc499` |
| ext-soft | `#182c22` |
| dormant | `#e2a55c` |
| dormant-soft | `#33281a` |
| cms | `#b79be6` |
| cms-soft | `#261f35` |

### Layout

- Canvas: 1200×760 (pro Diagramm), 20px-Raster, 14px Innenabstand,
  20px Lücken, Kartenradius im Preview 6px.
- Typografie: IBM Plex Sans 13/600 Titel, 11.5 Unterzeilen, IBM Plex Mono
  10.5 technische Labels.
- Keine Gradienten, Glows oder Schatten auf Knoten.
- Klickfläche: Bild → draw.io; ⤢ → Lightbox; ✎ Bearbeiten → draw.io.
- Code-Syntaxfarben bleiben in `auto` Theme-eigen (One Dark Pro); `.hljs-*`-
  Overrides nur in den 0.15.0-Forced-Modi `light`/`dark`.

## 4. Dateien und Änderungen

### `tools/make-diagrams.mjs`

- 03: `lightSvg` als **Basis** mit `background: true, backgroundStroke: true`
  und der Light-Palette schreiben.
- 03: `darkSvg` als `<name>-dark.drawio.svg` mit Dark-Palette und
  Hintergrund/Rand schreiben.
- Keine `renderAdaptive...`-Nutzung für 03; kein `-light`-File.
- `renderMxfile()` setzt `background="${palette.surface}"`.
- `--check` erwartet **12** Dateien (02: 6, 03: 6) und prüft:
  - Light-03 `background="#ffffff"`, Dark-03 `background="#19202a"`.
  - keine `prefers-color-scheme` in 03.
- `examples/03-markdown/index.md` referenziert weiter die Basis
  (`assets/<name>.drawio.svg`).

### `extension/media/preview.js`

- `isDark()`, `DARK_SUFFIX = '-dark.drawio.svg'` und `swapImages()`
  wiedereinführen.
- Scoped auf `.markdown-body img[src$=".drawio.svg"]`.
- Light → Basis; Dark → `-dark`.
- Beim Swap:
  - `image.src` auf die aktuelle Variante setzen.
  - das umgebende `a.md-diagram-link` mit `href` **und** `data-href` auf die
    aktuelle relative Datei setzen.
  - `.md-lightbox-edit` mit `href`/`data-href` auf dieselbe Datei setzen.
  - Fehler → Basis-Fallback, ohne Endlosschleife (`mdDarkMissing`-Guard).
- Theme-Observer nur auf `body`-`class` (kein `subtree`-Attribut-Observer);
  Content-Observer bleibt `childList`/`subtree`.
- Klick auf Bild bleibt der Plugin-Default (kein Lightbox-Handler); der
  ⤢-Button öffnet die Lightbox und `preventDefault()`/`stopPropagation()`.
- Tabellen/Lightbox/Fokusfalle/inert aus 0.13.0 unverändert lassen.

### Tests / Verifier

- `extension/test/assets.test.js`: Swap-Code, Light/Dark-Suffix, Link-Update-
  Reihenfolge und Fallback testen.
- `tools/verify-preview.mjs`:
  - Light: Bild-`src` endet `.drawio.svg`, nicht `-dark`.
  - Dark: Bild-`src` endet `-dark.drawio.svg`.
  - Edit-Link (`a.md-diagram-link` und `.md-lightbox-edit`) zeigt auf die
    **angezeigte** Datei.
  - SVG-Inhalte: Light `background=#ffffff`, Dark `background=#19202a`.
  - 12 Dateien in `make-diagrams --check`.
  - Keine `prefers-color-scheme` in 03.
- `npm test` muss grün bleiben; die bisherigen Checks (Tabellen, Chips,
  Lightbox, One Dark Pro, Mobile, Kontrast) bleiben.

### README / Docs

- `README.md` und `extension/README.md`:
  - Light/White + Dark als Paar beschreiben.
  - **Design Description (Draw.io)** auf zwei Varianten aktualisieren.
  - Screenshots: Light zeigt weiße Diagramme, Dark dunkle.
  - Links: `.agents/skills/drawio-diagrams/SKILL.md` und
    `docs/drawio-style-guide.md`.
- `docs/drawio-style-guide.md`: beide Paletten, zwei Dateien, Seiten-
  hintergründe, Export/Edit-Workflow.
- `docs/superpowers/specs/2026-12-04-markdown-layout-design.md` und
  Handover: aktuellen Stand auf 0.14.0 aktualisieren; die alten
  „eine dunkle Karte“-Aussagen als Historie markieren.
- Screenshots neu aus dem echten Light/Dark-QA-Lauf zuschneiden.

### Release

- Version `0.14.0` in `package.json`/`package-lock.json`.
- Icon `media/icon.png` bleibt.
- VSIX mit **default vsce rewrite** bauen, damit die README-Bilder absolute
  `https://github.com/GeraldWagner/markdown-layout/raw/HEAD/media/...`-URLs
  bekommen. Das Repo muss **public gepusht** sein, sonst zeigt der
  Extensions-Manager die Bilder nicht.
- Im Repo-README relative Bilder behalten (GitHub löst sie auf).
- `.vscodeignore` weiterhin: `test/`, `scripts/`, `package-lock.json`,
  `node_modules/` raus; `media/` inkl. Screenshots/Icon rein.

## 5. Implementierungsreihenfolge

1. **Baseline lesen und sichern:** `git status`, `npm test`,
   `make-diagrams --check`, `verify-preview --theme=light` und
   `--theme=dark --color-theme="One Dark Pro"`.
2. **Diagrams:** `make-diagrams.mjs` auf 2 Varianten umstellen; 12 Dateien
   generieren; `--check` und `xmllint` grün.
3. **Preview:** Swap + Link-Update in `preview.js`; Tests.
4. **Verifier:** Light/Dark-Assertions; packaged QA.
5. **Docs:** Style Guide, Design Description, Screenshots.
6. **QA:** Light (weiße Diagramme), Dark+One Dark Pro (dunkle Diagramme),
   echte Webview, ein Testfenster nach dem anderen.
7. **Screenshots:** aus demselben QA-Lauf croppen; README-Bilder ersetzen.
8. **Build/Release:** 0.14.0 bauen, packaged QA, installieren, vollständig
   neu starten, committen/taggen, GitHub-Release (VSIX als Asset).

### Befehle

```bash
cd /Users/g-rald/Development/playground/markdown-layout

# Diagramme
node tools/make-diagrams.mjs
node tools/make-diagrams.mjs --check
xmllint --noout examples/02-html-drawio-svg/assets/*.svg examples/03-markdown/assets/*.svg

# Unit-Tests
cd extension && npm test && cd ..

# Echte Preview, nacheinander, je ein Fenster
node tools/verify-preview.mjs --theme=light
node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro"

# VSIX + packaged QA
cd extension
npx --yes @vscode/vsce package --no-dependencies --out ../markdown-layout-0.14.0.vsix
cd ..
node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro" --vsix=markdown-layout-0.14.0.vsix
```

Installation/Installer: die bewährte manuelle Prozedur aus
`docs/superpowers/specs/2026-12-04-markdown-layout-handover.md` (§21.3/§23)
verwenden; am Ende müssen

- `code --list-extensions --show-versions` **0.14.0** zeigen,
- `extensions.json` auf 0.14.0 pinnen,
- `.obsolete` keinen `local.markdown-layout`-Eintrag mehr enthalten,
- nur `~/.vscode/extensions/local.markdown-layout-0.14.0` existieren.

Danach **VS Code vollständig beenden und neu öffnen**.

## 6. QA-Matrix

| Lauf | Theme | Erwartung |
|---|---|---|
| Light | VS Code Light | weiße Diagrammkarte, `#ffffff`/`#ccd3dc` |
| Dark | One Dark Pro | dunkle Karte, `#19202a`/`#2e3845` |
| Light | Klick aufs Bild | öffnet `<name>.drawio.svg` |
| Dark | Klick aufs Bild | öffnet `<name>-dark.drawio.svg` |
| Beide | ⤢ → Lightbox → ✎ | öffnet die angezeigte Datei |
| Beide | draw.io-Editor | Seitenhintergrund = Kartenhintergrund, kein weißer Rand |
| Beide | Code-Block | `auto`: Syntaxfarben von One Dark Pro; `light`/`dark`: passende Preview-Palette |
| Light/Dark | 900/640 px | Tabelle mobil, Datenlabels, Diagramm scrollt |
| Beide | README | Bilder absolute GitHub-URLs; im Repo relativ |

## 7. Akzeptanzkriterien

- [ ] 03: je Diagramm `<name>.drawio.svg` (Light) + `<name>-dark.drawio.svg`
      (Dark), insgesamt 12 SVG-Dateien mit den 02-Beispielen.
- [ ] Light-Preview zeigt **weiße** Diagramme; Dark-Preview **dunkle**.
- [ ] Beide `mxGraphModel`-Seitenhintergründe stimmen mit der Karte überein.
- [ ] Bildklick und Lightbox-Edit öffnen die **angezeigte** Datei.
- [ ] Kein `prefers-color-scheme`, keine dritte Variante, keine Spalten.
- [ ] IBM Plex Sans/Mono, 17px/1.7, 6px-Karten, grüne Inline-Chips,
      orange Listenmarker, One-Dark-Pro-Syntax bleiben.
- [ ] `npm test` grün; Light- und Dark-QA grün; packaged QA grün.
- [ ] README-Screenshots zeigen Light/White und Dark; Icon bleibt.
- [ ] VSIX 0.14.0 installiert, `code --list-extensions` zeigt 0.14.0.
- [ ] Commit + Tag `v0.14.0`; VSIX als GitHub-Release-Asset.
- [ ] Snapshots erscheinen im Extensions-Details-Tab erst nach öffentlichem
      Push; das ist dokumentiert, nicht als Bug behandeln.

## 8. Fallen

1. **Drei Varianten** einführen. Ziel sind zwei: Light-Basis + Dark.
2. **Relatives README-Bild** ins VSIX geben. Der Extensions-Manager braucht
   absolute URLs; default `vsce` rewrite + öffentliches Repo.
3. **`g-rald` statt `GeraldWagner`** in Repo-URLs. Der GitHub-Account ist
   `GeraldWagner`.
4. **One Dark Pro** überschreibt Tabellen/Body mit `!important`; der
   Override-Layer in `design.css` bleibt.
5. **Version-Drift**: nur eine installierte Version, `.obsolete` bereinigen,
   Reload reicht nicht immer — vollständig neu starten.
6. **Zu viele Fenster**: ein Testfenster gleichzeitig; nach jedem Lauf
   prüfen, dass keine `ml-vscode-*`-Prozesse laufen.
7. **Draw.io-Cache**: nach dem Update den `.drawio.svg`-Tab schließen und
   neu öffnen; sonst bleibt der alte Seitenhintergrund sichtbar.
8. **Edit-Link nicht mitgezogen**: in Dark muss der Link auf `-dark` zeigen,
   sonst editiert der Nutzer die falsche Datei.

## 9. Qualitätsmaßstab des Nutzers

- Exakte Abstände (0,5px/1px/3px), exakte Farben, echte Kontraste.
- Nur die Markdown-Preview gestalten; VS Code/Chat/JetBrains unangetastet.
- Code-Highlighting bleibt in `auto` Theme-eigen; `light`/`dark` färben es passend.
- Light/White ist der bevorzugte Look; weiße Diagramme sind der Punkt.
- Ein Diagramm-Stil, kein Varianten-Zoo; zwei bewusste Dateien sind okay.
- Draw.io muss editierbar bleiben; kein Override des Plugin-Klicks.
- Professionelles Paket: Icon, Screenshots, README, LICENSE, Changelog,
  GitHub-Release.
- Echte Preview-QA mit One Dark Pro, nicht statisches HTML.
- Keine Spalten; keine relativen README-Bilder im VSIX.
- Ein Testfenster; keine stale Versionen; Docs immer aktuell.

## 10. Definition of Done

Der Auftrag ist fertig, wenn **alle** Punkte aus §7 abgehakt sind, die
Befehle aus §5 mit den erwarteten Ergebnissen liefen und die installierte
Version nach vollständigem Neustart nachweislich 0.14.0 ist. Ein frisches
Modell soll **nicht** mit dem Umbau beginnen, ohne vorher §1–§4 gelesen zu
haben.
