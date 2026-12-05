# Draw.io-Stilführer — Light-Basis und Dark-Variante

Kurzreferenz für alle `.drawio.svg`-Diagramme im Markdown-Preview. Abgeleitet
aus der gemessenen Design-DNA (`design_system` / `design_style`) der Referenz:
zwei bewusste Karten pro Diagramm, direkt in draw.io editierbar.

> **Prinzip:** Ein Diagramm = zwei Dateien. `<name>.drawio.svg` ist die
> **Light/White-Basis**, `<name>-dark.drawio.svg` die Dark-Variante. Kein
> `-light`-File, kein dritter adaptiver Satz, keine Verläufe, keine Glows.

## 1. Dateien und Verwendung

| Datei | Theme | Hintergrund | Rand |
|---|---|---|---|
| `<name>.drawio.svg` | Light, Basis, Fallback | `#ffffff` | `#ccd3dc` |
| `<name>-dark.drawio.svg` | Dark | `#19202a` | `#2e3845` |

`examples/03-markdown/index.md` referenziert immer die Basis
(`assets/<name>.drawio.svg`). `media/preview.js` tauscht im Dark-Theme nur die
angezeigte Datei auf `-dark`. Ein Klick auf das Bild, der ⤢-Button und
**✎ Bearbeiten** folgen der angezeigten Variante. Das HTML-Beispiel
`02-html-drawio-svg` behält seine sechs `<picture>`-Dateien
(`*-light.drawio.svg`, `*-dark.drawio.svg`).

### Preview-Theme-Modus

`markdownLayout.previewTheme` (`auto` | `light` | `dark`, Default `auto`)
steuert **nur** die Markdown-Preview:

- `auto` folgt dem Workbench-Theme.
- `light` erzwingt die Light/White-Palette und die Basisdatei, auch bei
  dunkler Workbench.
- `dark` erzwingt die Dark-Palette und die `-dark`-Datei, auch bei heller
  Workbench.

Der Extension-Host schreibt den Modus nach
`media/preview-theme.runtime.css` (`--md-preview-theme`). `preview.js` liest
den Wert, setzt `md-force-light` bzw. `md-force-dark` auf den Preview-Body und
wählt danach auch den Diagramm-Href. Die Workbench, der Chat und der Editor
bleiben unverändert.

Auch Code-Karten folgen dem Preview-Modus: `light` nutzt `--md-code-bg:
#ffffff` mit einer kompakten hellen Token-Palette, `dark` `#19202a` mit einer
dunklen Token-Palette. Im Modus `auto` bleiben Hintergrund und Syntaxfarben
dagegen vollständig beim installierten Workbench-Theme (z. B. One Dark Pro).

## 2. Canvas

| Eigenschaft | Light-Basis | Dark-Variante |
|---|---|---|
| Fläche | **1200 × 760** (Referenz-Canvas; die drei bestehenden Diagramme behalten ihre inhaltsgetriebene Höhe, z. B. 1100 × 600) | dito |
| Hintergrund | `#ffffff` (`surface`), **deckend** | `#19202a` (`surface`), **deckend** |
| Seitenhintergrund (draw.io) | `#ffffff` als `background` am `<mxGraphModel>`; **kein weißer bzw. grauer Canvas-Rand** | `#19202a` als `background` am `<mxGraphModel>` |
| Rahmen | `#ccd3dc` (`line`), **2 px**, 1 px nach innen gesetzt | `#2e3845` (`line`), **2 px**, 1 px nach innen gesetzt |
| Ecken | in draw.io eckig; im Preview **6 px** Radius über CSS (`--md-radius-card`) | dito |
| Raster | 20 px; Abstände und Knoten am Raster ausrichten | dito |
| Innenabstand | 14 px; Lücken zwischen Knoten 20 px | dito |

Der Seitenhintergrund ist Teil des editierbaren `mxGraphModel`
(`background="<palette.surface>"`). Dadurch öffnet draw.io die Datei direkt auf
der Kartenfläche; um die Karte bleibt kein fremder Seitenrand. Die SVG-Vorschau
selbst bleibt unverändert — nur der editierbare `content`-Anteil trägt den
Seitenhintergrund.

Light/White ist der bevorzugte Look. Die Dark-Variante ist eine bewusste
zweite Datei, keine adaptive Fortsetzung der Seitenfläche.

## 3. Palette

### Light (Diagramm)

| Token | Hex | Verwendung |
|---|---|---|
| `bg` | `#f3f5f8` | Notizflächen im Diagramm; nicht die Preview-Seitenfläche |
| `surface` | `#ffffff` | Kartenhintergrund, Standardknoten |
| `line` | `#ccd3dc` | Rahmen, Trennlinien, Standardknoten |
| `ink` | `#16202c` | Titel, H1 |
| `body` | `#16202c` | Fließtext |
| `muted` | `#586474` | Unterzeilen, technische Labels, gedämpfte Kanten |
| `accent` | `#1d5ea8` | Hub, Fokus, Akzentkanten |
| `accent-soft` | `#e2ebf7` | Hub-Fläche |
| `ext` | `#2f7552` | externe Systeme, grüne Inline-Chips |
| `ext-soft` | `#e1f0e7` | Fläche externer Systeme |
| `dormant` | `#9a5b12` | pausiert/optional, Listen-Marker |
| `dormant-soft` | `#f7ecda` | Fläche pausierter Systeme |
| `cms` | `#6b4aa0` | CMS/Quelle |
| `cms-soft` | `#eee8f7` | CMS-Fläche |

Die Markdown-Preview legt die Diagrammkarte auf eine **warme Papierfläche**
`#f7f3e9` (mit `line #e4dccb` für die UI-Karten). Die Diagrammkarte selbst
bleibt `#ffffff`; `#f3f5f8` ist nur noch die Notizfläche im SVG.

### Dark

| Token | Hex | Verwendung |
|---|---|---|
| `bg` | `#11151b` | Seiten-/Bühnenhintergrund außerhalb der Karte |
| `surface` | `#19202a` | Kartenhintergrund, Standardknoten |
| `line` | `#2e3845` | Rahmen, Trennlinien, Standardknoten |
| `ink` | `#e3e8ef` | Titel, H1 |
| `body` | `#d8e0ea` | Fließtext |
| `muted` | `#98a4b3` | Unterzeilen, technische Labels, gedämpfte Kanten |
| `accent` | `#72a9ea` | Hub, Fokus, Akzentkanten |
| `accent-soft` | `#1b2a3d` | Hub-Fläche |
| `ext` | `#6fc499` | externe Systeme, grüne Inline-Chips |
| `ext-soft` | `#182c22` | Fläche externer Systeme |
| `dormant` | `#e2a55c` | pausiert/optional, Listen-Marker |
| `dormant-soft` | `#33281a` | Fläche pausierter Systeme |
| `cms` | `#b79be6` | CMS/Quelle |
| `cms-soft` | `#261f35` | CMS-Fläche |

## 4. Typografie

| Rolle | Schrift | Größe / Gewicht | Zeilenhöhe |
|---|---|---|---|
| Titel | IBM Plex Sans | **13 px / 600** | **1.25** |
| Unterzeile / Body | IBM Plex Sans | **11.5 px / 400** | **1.4** |
| Technik / Badge / Label | IBM Plex Mono | **10.5 px / 400** | **1.4** |

- Titel linksbündig, `verticalAlign=top`, 14 px Innenabstand.
- Technische Zeilen (Pfade, Tool-Namen, Typen) in Mono, nie als Fließtext.
- Keine Schrift unter 10.5 px; keine fette Unterzeile.

## 5. Draw.io-Style-Strings

Die Strings sind copy-paste-fertig. Die Farben stammen aus der jeweiligen
Palette; das `tools/make-diagrams.mjs` erzeugt beide Varianten aus derselben
Datenstruktur.

### Knoten (Light)

**Standard**
```text
rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#ccd3dc;fontColor=#16202c;fontFamily=IBM Plex Sans;fontSize=13;align=left;verticalAlign=top;spacingLeft=14;spacingTop=6;
```

**Hub / Fokus**
```text
rounded=1;whiteSpace=wrap;html=1;fillColor=#e2ebf7;strokeColor=#1d5ea8;fontColor=#16202c;fontFamily=IBM Plex Sans;fontSize=13;align=left;verticalAlign=top;spacingLeft=14;spacingTop=6;
```

**External**
```text
rounded=1;whiteSpace=wrap;html=1;fillColor=#e1f0e7;strokeColor=#2f7552;fontColor=#16202c;fontFamily=IBM Plex Sans;fontSize=13;align=left;verticalAlign=top;spacingLeft=14;spacingTop=6;
```

**CMS / Quelle**
```text
rounded=1;whiteSpace=wrap;html=1;fillColor=#eee8f7;strokeColor=#6b4aa0;fontColor=#16202c;fontFamily=IBM Plex Sans;fontSize=13;align=left;verticalAlign=top;spacingLeft=14;spacingTop=6;
```

**Dormant / optional**
```text
rounded=1;whiteSpace=wrap;html=1;fillColor=#f7ecda;strokeColor=#9a5b12;fontColor=#16202c;fontFamily=IBM Plex Sans;fontSize=13;align=left;verticalAlign=top;spacingLeft=14;spacingTop=6;dashed=1;
```

**Frame / Gruppe**
```text
rounded=1;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#1d5ea8;fontColor=#1d5ea8;fontFamily=IBM Plex Sans;fontSize=13;align=left;verticalAlign=top;spacingLeft=14;spacingTop=6;dashed=1;
```

### Knoten (Dark)

Ersetze in den Strings oben die Light-Werte durch die Dark-Palette:

| Rolle | fillColor | strokeColor | fontColor |
|---|---|---|---|
| Standard | `#19202a` | `#2e3845` | `#e3e8ef` |
| Hub | `#1b2a3d` | `#72a9ea` | `#e3e8ef` |
| External | `#182c22` | `#6fc499` | `#e3e8ef` |
| CMS | `#261f35` | `#b79be6` | `#e3e8ef` |
| Dormant | `#33281a` | `#e2a55c` | `#e3e8ef` |
| Frame | `none` | `#72a9ea` | `#72a9ea` |

### Kanten

**Accent edge (Light / Dark)**
```text
edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;strokeColor=#1d5ea8;strokeWidth=2.2;endArrow=block;endFill=1;
```
```text
edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;strokeColor=#72a9ea;strokeWidth=2.2;endArrow=block;endFill=1;
```

**Muted edge (Light / Dark)**
```text
edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;strokeColor=#586474;strokeWidth=1.4;endArrow=block;endFill=1;
```
```text
edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;strokeColor=#98a4b3;strokeWidth=1.4;endArrow=block;endFill=1;
```

**Dashed edge** (gestrichelt, z. B. Rückkopplung): gleicher String wie oben,
zusätzlich `dashed=1;`.

Kantenlabels: IBM Plex Mono, 10.5 px, `muted` (`#586474` Light /
`#98a4b3` Dark), mittig oder am Kantenanfang.

## 6. Layout

- **20-px-Raster:** Knoten auf 20er-Koordinaten setzen; Zwischenräume bleiben
  einheitlich.
- **14-px-Innenabstand** in jedem Knoten, **20-px-Lücken** zwischen Knoten.
- **Canvas 1200 × 760:** außen 20 px Rand, dann Inhaltsbereich.
- **Titel 13/600**, **Unterzeile 11.5**, **Mono 10.5**.
- Maximal zwei Textzeilen pro Knoten; mehr Inhalt gehört in ein eigenes
  technisches Label oder in den Fließtext.
- Gruppe/Frame zuerst zeichnen, dann Knoten darüber; Kanten zuletzt.
- Keine Gradienten, Glows oder Schatten auf Knoten oder Kanten; Tiefe entsteht
  nur über Flächen, Rahmen und Abstände.

## 7. Export

1. **File → Export as → SVG …**
2. **Include a copy of my diagram** aktivieren (bleibt als `content`-Attribut
   in der Datei und macht sie in draw.io wieder editierbar).
3. **Background** einschalten, damit die Karte deckend bleibt. Zusätzlich steht
   der Seitenhintergrund als `background="#ffffff"` bzw.
   `background="#19202a"` im `mxGraphModel`, damit der draw.io-Editor ohne
   fremden Rand öffnet.
4. Light als `<name>.drawio.svg` speichern, Dark als
   `<name>-dark.drawio.svg`.
5. Kein `<name>-light.drawio.svg` anlegen. Im Markdown-Beispiel referenziert
   `index.md` nur die Basis; `preview.js` wählt im Dark-Theme die
   `-dark`-Datei.

## 8. Bearbeiten im Preview

1. **Klick auf das Diagrammbild** → öffnet die **angezeigte** Datei im
   draw.io-Editor.
2. **⤢** → öffnet die Lightbox mit derselben Datei.
3. **✎ Bearbeiten** in der Lightbox → derselbe Editor, dieselbe angezeigte
   Datei.

Im Light-Theme ist das `<name>.drawio.svg`, im Dark-Theme
`<name>-dark.drawio.svg`. Mit `markdownLayout.previewTheme` gilt die erzwungene
Variante auch dann, wenn die Workbench anders eingestellt ist. Der Preview
tauscht Bild, umgebenden `a.md-diagram-link` und den Lightbox-Edit-Link
gemeinsam.
