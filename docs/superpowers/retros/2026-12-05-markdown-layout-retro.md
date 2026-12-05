# Retro — Markdown Layout & Design (2026-12-05)

**Quelle:** Matt Pocock, `skills/engineering/retro/SKILL.md`
(GitHub, abgerufen 2026-12-05; die Skyll-Tools waren zu diesem Zeitpunkt
nicht mehr verfügbar).
**Scope:** Session 2026-12-04/05, Repo `markdown-layout`.

## Kurzfassung

**Gut lief**

- Der echte Preview-Verifier (`tools/verify-preview.mjs`) hat am Ende die
  entscheidenden Fehler gefunden: eingefrorene Webview, One-Dark-Pro-
  Overrides, falsche Theme-Varianten und fehlende Computed Styles.
- Die Design-DNA ist messbar geworden: Palette, Kontraste, 6px-Radius,
  17px/1.7, 920px/80ch, grüne Inline-Chips, orange Listen-Marker.
- Das Paket ist professionell geworden: Icon, Dark/Light-Screenshots,
  README, LICENSE, CHANGELOG, `.vscodeignore`, GitHub-Release-fähiges VSIX.
- Der Nutzer hat präzise, nachvollziehbare Kriterien geliefert. Genau diese
  Kriterien sind der eigentliche Qualitätsmaßstab (siehe unten).
- Subagents haben große, unabhängige Brocken (Design, Lightbox, Verifier,
  Release) sauber getrennt und reviewbar gemacht.

**Schlecht lief**

- **Version-Drift:** Der Nutzer hat mehrfach neu gestartet, sah aber weiter
  0.4.0/0.11.0, weil die Quelle weiter war als die installierte Version.
  Extension-Ordner, `.obsolete`, `extensions.json` und VSIX waren nicht
  synchron.
- **Theme-QA am falschen Theme:** Die QA lief mit „Default Dark Modern",
  der Nutzer mit **One Dark Pro**. Dessen `markdown.previewStyles` haben
  Tabellen, Body und Zeilenhöhe überschrieben. Erst der echte
  `--color-theme="One Dark Pro"`-Lauf hat das gezeigt.
- **README-Bilder:** `vsce` schreibt relative Bildpfade in GitHub-raw-URLs um.
  Der Extensions-Manager rendert **keine relativen** README-Bilder. Das wurde
  erst spät verstanden; die Snapshots waren deshalb „unsichtbar".
- **Zu viele Testfenster:** Viele einzelne Verifier-Läufe, Dev-Hosts und
  Fenster haben den Nutzer gestört. QA war korrekt, aber zu teuer und zu
  sichtbar.
- **Historisch gewachsene Docs:** Handover, Specs und Pläne enthielten
  gleichzeitig alte und neue Wahrheit. Ein frisches Modell hätte Mühe, den
  echten Stand zu finden.

## Kandidaten, nach Schweregrad

### 1. Release-/Install-Drift (kritisch)

**Symptom:** Der Nutzer lädt das Fenster neu und sieht trotzdem den alten
Look. `code --list-extensions` und der laufende Extension-Host sind nicht
dasselbe.

**Ursache:** Kein einziger Release-Befehl, der Quelle, VSIX, Installation,
`extensions.json`, `.obsolete` und die laufende Version prüft. Alte
Versionen bleiben im Extensions-Ordner; der Uninstall markiert die neue
Version als `obsolete`.

**Konkreter Fix:** Ein `tools/release.mjs` (oder `npm run release:verify`),
das in genau dieser Reihenfolge läuft:

1. `git status --short` muss sauber sein.
2. Version aus `extension/package.json` lesen.
3. Tests, `make-diagrams --check`, `xmllint`.
4. VSIX bauen (mit bewusst gewählter Link-Strategie, siehe 3).
5. VSIX in ein Wegwerf-Profil entpacken und dort die packaged QA fahren.
6. In `~/.vscode/extensions` nur die Zielversion behalten, `.obsolete`
   bereinigen, `extensions.json` pinnen.
7. `code --list-extensions --show-versions` und die installierte
   `package.json` gegen die Zielversion prüfen.
8. Erst dann „fertig" melden; Reload/Restart als letzten Satz nennen.

### 2. Theme-QA am echten Theme (kritisch)

**Symptom:** 70/70 grün, aber der Nutzer sieht mit One Dark Pro einen anderen
Preview.

**Ursache:** Der Verifier nutzte standardmäßig „Default Dark Modern". One
Dark Pro liefert eigene `markdown.previewStyles` mit hoher Spezifität
(Body-Background, `line-height: 1.5`, `td/th { border: 1px solid !important }`).

**Konkreter Fix:** `tools/verify-preview.mjs` muss **standardmäßig** den
echten Nutzer-Theme-Lauf machen:

- `--color-theme="One Dark Pro"` für Dark.
- Light-Lauf mit dem echten Light-Theme.
- Computed Styles prüfen: Body-Background, `line-height`, Tabellen-Zellrahmen,
  Padding, Inline-Code, Listenmarker.
- Die QA-Matrix in jedem Handoff: Light, Dark+One Dark Pro, packaged VSIX.

### 3. Extensions-Manager-Assets (hoch)

**Symptom:** Icon sichtbar, Snapshots nicht. Der Nutzer denkt, die Bilder
fehlen im Paket.

**Ursache:** Zwei getrennte Dinge:

- Der Extensions-Manager rendert **keine relativen README-Bilder**; nur
  absolute URLs.
- `vsce` schreibt relative Pfade standardmäßig in GitHub-raw-URLs um. Ist das
  Repo nicht öffentlich gepusht, sind die URLs 404.
- Zusätzlich war die Repo-URL falsch (`g-rald` statt GitHub-Account
  `GeraldWagner`).

**Konkreter Fix:**

- Für das VSIX-README absolute `https://github.com/GeraldWagner/markdown-layout/raw/HEAD/media/...`-URLs
  verwenden (default `vsce` rewrite).
- Im Repo-README relative Pfade lassen; die funktionieren auf GitHub.
- Release-Check: Repo-URL gegen `gh api user` prüfen, Repo muss **public**
  und gepusht sein, Bild-URLs müssen HTTP 200 liefern.
- Icon bleibt lokal (`media/icon.png`) und ist unabhängig vom Repo.
- Im Handoff klar schreiben: „Snapshots erscheinen im Extensions-Manager erst
  nach öffentlichem Push."

### 4. QA-Fenster-Budget (hoch)

**Symptom:** Der Nutzer beschwert sich über „tausend Fenster".

**Ursache:** Jeder Verifier-Lauf startet eine eigene VS-Code-Instanz; dazu
kamen Dev-Hosts, manuelle Fenster und parallele Subagents.

**Konkreter Fix:**

- **Ein** Testfenster gleichzeitig. Vor jedem Lauf prüfen, dass keine
  `ml-vscode-*`-Prozesse laufen.
- `--keep` nie als Default; Cleanup per Prozessgruppe und `pkill -f <profile>`.
- Light + Dark **sequenziell** in einem `--all`-Modus, nicht parallel.
- Kein Dev-Host parallel zur packaged QA.
- Screenshots nur einmal pro Theme erzeugen; Crops aus demselben Lauf.

### 5. Navigation und „current state" (mittel)

**Symptom:** Handover, Design-Spec, Plan und Handoff enthalten alle
gleichzeitig Historie und Gegenwart.

**Ursache:** Die Session hat sehr viele Iterationen dokumentiert, aber keinen
kleinen Einstiegspunkt für ein frisches Modell.

**Konkreter Fix:** `AGENTS.md` als reine Navigationsseite:

- aktueller Stand + installierte Version,
- Link zum aktuellen Handoff,
- Link zur Retro,
- Link zu Design-Spec, Draw.io-Style-Guide und Handover,
- Test-/Release-Befehle,
- harte Regeln (nur Preview, keine Spalten, Syntaxfarben dem Theme,
  ein Testfenster, absolute README-Bilder).

### 6. Review-/Coding-Standards (mittel)

**Symptom:** Theme-Overrides, zu viele `!important`, widersprüchliche
Installationen und parallele CSS-Edits.

**Ursache:** Implementer hatten zu viel Kontext und haben gleichzeitig an
denselben Dateien gearbeitet; der Reviewer bekam keinen klaren visuellen
Prüfauftrag.

**Konkreter Fix:**

- Ein Implementer pro Datei-Allowlist; keine parallelen Edits an
  `design.css`/`preview.js`.
- Reviewer bekommt: Diff, Screenshot-Pfade, Theme-Matrix und die
  Akzeptanzliste aus dem Handoff.
- Visuelle Mindestprüfung: Light/Dark, One Dark Pro, Tabellenkarte,
  Inline-Code, Listenmarker, Lightbox, draw.io-Klick.
- Keine neuen Features ohne Handoff/Akzeptanzkriterien.

## Der eigentliche Qualitätsmaßstab des Nutzers

Diese Punkte sind keine „Nice-to-haves"; sie sind die Abnahme:

1. **Nur die Markdown-Preview** wird gestaltet. VS Code, Chat und
   JetBrains-Schrift bleiben unangetastet.
2. **Code-Highlighting bleibt theme-eigen** (One Dark Pro). Keine
   `.hljs-*`-Overrides.
3. **Präzision:** 0,5px, 1px, 3px Margin, 6px Radius und Kontraste sind
   entscheidend. „Fast gleich" ist nicht genug.
4. **Echte Preview-QA** im echten VS Code mit dem echten Theme, nicht nur
   statisches HTML.
5. **Light/White ist der bevorzugte Look.** Weiße Diagrammkarten sind
   wichtiger als dunkle. Dark bleibt unterstützt.
6. **Ein Diagramm-Stil, kein Varianten-Zoo:** keine drei Dateien pro
   Diagramm; Light/Dark als bewusstes Paar, wenn nötig.
7. **Draw.io muss editierbar bleiben:** Bildklick = draw.io, ⤢ = Lightbox,
   Lightbox = ✎ Bearbeiten. Kein Override des Plugin-Default-Klicks.
8. **Professionalität:** Icon, Screenshots, README, LICENSE, Changelog,
   GitHub-Release, keine Dev-Dateien im VSIX.
9. **Keine Spalten.** Das Feature ist entfernt/vertagt.
10. **Ein Testfenster, keine stale Versionen, keine relativen README-Bilder
    im VSIX.**

## Bereits eingezogene Regeln

- `AGENTS.md` als Navigationspunkt (siehe Repo-Root).
- `tools/verify-preview.mjs` kann One Dark Pro, Light/Dark und packaged
  VSIX; die Handoff-QA nutzt das.
- `docs/drawio-style-guide.md` als verbindlicher Diagramm-Stil.
- Dieses Retro und das Light-Variant-Handoff liegen unter
  `docs/superpowers/`.
