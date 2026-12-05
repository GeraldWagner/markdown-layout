# Draw.io-Stilführer — eine Karte, beide Themes

Kurzreferenz für alle `.drawio.svg`-Diagramme im Markdown-Preview. Abgeleitet
aus der gemessenen Design-DNA (`design_system` / `design_style`) der Referenz:
eine dunkle, theme-unabhängige Diagrammkarte, die in Light **und** Dark
identisch aussieht und direkt in draw.io editierbar bleibt.

> **Prinzip:** Ein Diagramm = eine Datei = eine dunkle Karte. Keine
> Light-/Dark-Varianten, keine Verläufe, keine Glows auf Knoten.

## 1. Canvas

| Eigenschaft | Wert |
|---|---|
| Fläche | **1200 × 760** (Referenz-Canvas; die drei bestehenden Diagramme behalten ihre inhaltsgetriebene Höhe, z. B. 1100 × 600) |
| Hintergrund | `#19202a` (`surface`), **deckend** |
| Seitenhintergrund (draw.io) | `#19202a` als `background` am `<mxGraphModel>`; **kein weißer Canvas-Rand** |
| Rahmen | `#2e3845` (`line`), **2 px**, 1 px nach innen gesetzt |
| Ecken | in draw.io eckig; im Preview **6 px** Radius über CSS (`--md-radius-card`) |
| Raster | 20 px; Abstände und Knoten am Raster ausrichten |
| Innenabstand | 14 px; Lücken zwischen Knoten 20 px |

Der Seitenhintergrund ist Teil des editierbaren `mxGraphModel`
(`background="#19202a"`). Dadurch öffnet draw.io die Datei direkt auf der
Kartenfläche; um die Karte bleibt kein weißer Seitenrand. Die SVG-Vorschau
selbst bleibt unverändert — nur der editierbare `content`-Anteil trägt den
Seitenhintergrund.

Die Karte bleibt auch im Light-Theme dunkel. Das ist Absicht: Das Diagramm ist
ein Medienobjekt, keine Fortsetzung der Seitenfläche.

## 2. Palette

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

## 3. Typografie

| Rolle | Schrift | Größe / Gewicht | Zeilenhöhe |
|---|---|---|---|
| Titel | IBM Plex Sans | **13 px / 600** | **1.25** |
| Unterzeile / Body | IBM Plex Sans | **11.5 px / 400** | **1.4** |
| Technik / Badge / Label | IBM Plex Mono | **10.5 px / 400** | **1.4** |

- Titel linksbündig, `verticalAlign=top`, 14 px Innenabstand.
- Technische Zeilen (Pfade, Tool-Namen, Typen) in Mono, nie als Fließtext.
- Keine Schrift unter 10.5 px; keine fette Unterzeile.

## 4. Draw.io-Style-Strings

Die Strings sind copy-paste-fertig. `html=1` erlaubt `<b>` im Titel und
`<br>` in der Unterzeile.

### Knoten

**Standard**
```text
rounded=1;whiteSpace=wrap;html=1;fillColor=#19202a;strokeColor=#2e3845;fontColor=#e3e8ef;fontFamily=IBM Plex Sans;fontSize=13;align=left;verticalAlign=top;spacingLeft=14;spacingTop=6;
```

**Hub / Fokus**
```text
rounded=1;whiteSpace=wrap;html=1;fillColor=#1b2a3d;strokeColor=#72a9ea;fontColor=#e3e8ef;fontFamily=IBM Plex Sans;fontSize=13;align=left;verticalAlign=top;spacingLeft=14;spacingTop=6;
```

**External**
```text
rounded=1;whiteSpace=wrap;html=1;fillColor=#182c22;strokeColor=#6fc499;fontColor=#e3e8ef;fontFamily=IBM Plex Sans;fontSize=13;align=left;verticalAlign=top;spacingLeft=14;spacingTop=6;
```

**CMS / Quelle**
```text
rounded=1;whiteSpace=wrap;html=1;fillColor=#261f35;strokeColor=#b79be6;fontColor=#e3e8ef;fontFamily=IBM Plex Sans;fontSize=13;align=left;verticalAlign=top;spacingLeft=14;spacingTop=6;
```

**Dormant / optional**
```text
rounded=1;whiteSpace=wrap;html=1;fillColor=#33281a;strokeColor=#e2a55c;fontColor=#e3e8ef;fontFamily=IBM Plex Sans;fontSize=13;align=left;verticalAlign=top;spacingLeft=14;spacingTop=6;dashed=1;
```

**Frame / Gruppe**
```text
rounded=1;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#72a9ea;fontColor=#72a9ea;fontFamily=IBM Plex Sans;fontSize=13;align=left;verticalAlign=top;spacingLeft=14;spacingTop=6;dashed=1;
```

### Kanten

**Accent edge**
```text
edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;strokeColor=#72a9ea;strokeWidth=2.2;endArrow=block;endFill=1;
```

**Muted edge**
```text
edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;strokeColor=#98a4b3;strokeWidth=1.4;endArrow=block;endFill=1;
```

**Dashed edge** (gestrichelt, z. B. Rückkopplung)
```text
edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;strokeColor=#72a9ea;strokeWidth=2.2;endArrow=block;endFill=1;dashed=1;
```

Kantenlabels: IBM Plex Mono, 10.5 px, `#98a4b3` (`muted`), mittig oder am
Kantenanfang.

## 5. Layout

- **20-px-Raster:** Knoten auf 20er-Koordinaten setzen; Zwischenräume bleiben
  einheitlich.
- **14-px-Innenabstand** in jedem Knoten, **20-px-Lücken** zwischen Knoten.
- **Canvas 1200 × 760:** außen 20 px Rand, dann Inhaltsbereich.
- **Titel 13/600**, **Unterzeile 11.5**, **Mono 10.5**.
- Maximal zwei Textzeilen pro Knoten; mehr Inhalt gehört in ein eigenes
  technisches Label oder in den Fließtext.
- Gruppe/Frame zuerst zeichnen, dann Knoten darüber; Kanten zuletzt.

## 6. Export

1. **File → Export as → SVG …**
2. **Include a copy of my diagram** aktivieren (bleibt als `content`-Attribut
   in der Datei und macht sie in draw.io wieder editierbar).
3. **Background** einschalten, damit die dunkle Karte deckend bleibt.
   Zusätzlich steht der Seitenhintergrund als `background="#19202a"` im
   `mxGraphModel`, damit der draw.io-Editor ohne weißen Rand öffnet.
4. Als `<name>.drawio.svg` speichern — **eine** Datei pro Diagramm.
5. Keine `-light`-/`-dark`-Dateien anlegen. Dieselbe Datei wird im Light- und
   Dark-Theme verwendet.

Der dunkle Kartenhintergrund ist im Light-Theme gewollt. Keine Verläufe und
keine Glows auf Knoten oder Kanten; Tiefe entsteht nur über Flächen, Rahmen
und Abstände.

## 7. Bearbeiten im Preview

1. **Klick auf das Diagrammbild** → öffnet den draw.io-Editor über den
   relativen `.drawio.svg`-Link.
2. **⤢** → öffnet die Lightbox.
3. **✎ Bearbeiten** in der Lightbox → derselbe Editor, gleiche Datei.

Es gibt keine Theme-Umschaltung und keinen Bild-Swap: Die Karte bleibt in
beiden Themes identisch.
