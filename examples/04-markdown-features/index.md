---
title: Markdown-Features — Kitchen Sink
description: Prüfblatt für Standard-Markdown, GFM und HTML im VS-Code-Preview.
status: example
previewTheme: auto
updated: 2026-12-06
tags:
  - markdown
  - preview
  - kitchen-sink
---

# Markdown-Features — Kitchen Sink

Stand: 2026-12-06 · Öffnen mit `Cmd+Shift+V` / `Ctrl+Shift+V` ·
Preview-Theme: `markdownLayout.previewTheme`

**Zweck:** Diese Seite ist ein Prüfblatt. Sie zeigt, was der VS-Code-Markdown-
Preview und die Extension darstellen — und was nur durchgereicht wird.

**Legende:** ✅ von der Extension gestaltet · ➖ vom Browser/Theme
durchgereicht · ⚠️ previewabhängig · ⛔ bewusst nicht enthalten.

## 1. Standard-Markdown

### 1.1 Überschriften

#### H4 — vierte Ebene

##### H5 — fünfte Ebene

###### H6 — sechste Ebene

### 1.2 Text

Fließtext mit **fett**, *kursiv*, ***fett und kursiv***, ~~durchgestrichen~~,
`Inline-Code`, [Link](https://example.com), <https://example.com> und
nackter URL: https://example.com.

Escapes: \*kein Kursiv\*, \`kein Code\` und ein Zeilenumbruch mit zwei
Leerzeichen am Ende.  
Diese Zeile beginnt nach einem harten Umbruch.

HTML-Entity: `&amp;` wird als &amp; gerendert.

### 1.3 Listen

Unsortiert:

- Erster Punkt
- Zweiter Punkt
  - Verschachtelt
  - Noch einer
- Dritter Punkt

Sortiert:

1. Eins
2. Zwei
   1. Zwei-A
   2. Zwei-B
3. Drei

Task-Liste (GFM, ⚠️ je nach Preview als Text oder Checkbox):

- [x] Erledigt
- [ ] Offen

### 1.4 Blockquote

> Eine Blockquote mit **Auszeichnung** und `Code`.
>
> Zweiter Absatz in derselben Quote.

### 1.5 Code

Inline: `const answer = 42`.

```ts
type PreviewTheme = 'auto' | 'light' | 'dark';

const previewTheme: PreviewTheme = 'light';
```

```bash
node tools/verify-preview.mjs --theme=light
```

### 1.6 Tabelle

| Feature | Status | Hinweis |
|---|---|---|
| Tabelle | ✅ | Karte, horizontaler Scroll, Mobile-Labels |
| Inline-Code | ✅ | grüner Chip |
| Blockquote | ✅ | Accent-Kante links |

Rechtsbündig:

| Zahl | Bedeutung |
|---:|---|
| 1 | eins |
| 42 | Antwort |

### 1.7 Bild

![Beispielbild](assets/example-light.svg)

Bild mit Titel: ![Beispielbild](assets/example-light.svg "Beispielbild").

### 1.8 Trennlinie

---

## 2. GFM und Preview-abhängig

- **Durchgestrichen:** ~~so~~. ✅
- **Task-Liste:** `- [x]` / `- [ ]`. ⚠️ Die Checkbox-Darstellung hängt vom
  Preview ab; der Text bleibt lesbar.
- **Fußnoten:** ⛔ bewusst ausgelassen. VS Code rendert sie nicht zuverlässig.
- **Spalten:** ⛔ entfernt/vertagt; kein `::: columns`.

## 3. HTML im Markdown

Rohes HTML wird durchgereicht. Die Extension stylt nur einen Teil davon.

### 3.1 Aufklappbar

<details>
<summary>Mehr anzeigen</summary>

Dieser Inhalt steckt in `<details>`. Er ist standardmäßig zugeklappt.

- Punkt A
- Punkt B

</details>

### 3.2 Text-Elemente

Drücke <kbd>Cmd</kbd> + <kbd>K</kbd>, dann <kbd>Cmd</kbd> + <kbd>T</kbd>.

<mark>Markierter Text</mark> · H<sub>2</sub>O · E = mc<sup>2</sup> ·
<abbr title="Hypertext Markup Language">HTML</abbr> ·
<time datetime="2026-12-06">6. Dezember 2026</time> ·
<cite>Referenz</cite> · <q>kurzes Zitat</q>

<ruby>漢<rt>kan</rt>字<rt>ji</rt></ruby>

### 3.3 Definitionsliste

<dl>
  <dt>Preview-Theme</dt>
  <dd>Steuert nur die Markdown-Preview.</dd>
  <dt>Diagramm</dt>
  <dd>Zwei bewusste Dateien: hell und dunkel.</dd>
</dl>

### 3.4 Figure

<figure>
  <img src="assets/example-light.svg" alt="Beispielbild in einer Figure" width="320" height="120">
  <figcaption>Abbildung 1: Beispielbild mit <code>figcaption</code>.</figcaption>
</figure>

### 3.5 Picture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/example-dark.svg">
  <img src="assets/example-light.svg" alt="Beispielbild mit Picture" width="320" height="120">
</picture>

⚠️ `<picture>` folgt `prefers-color-scheme` des Systems, nicht dem
`previewTheme`.

### 3.6 HTML-Tabelle

<table>
  <caption>Rohe HTML-Tabelle</caption>
  <thead>
    <tr><th>Element</th><th>Status</th></tr>
  </thead>
  <tbody>
    <tr><td><code>table</code></td><td>✅ Karte</td></tr>
    <tr><td><code>caption</code></td><td>➖ durchgereicht</td></tr>
  </tbody>
</table>

### 3.7 Aside

<aside>
  <strong>Hinweis:</strong> <code>aside</code> wird nicht speziell gestaltet.
</aside>

## 4. Bewusst nicht enthalten

| Element | Grund |
|---|---|
| `<script>` | CSP blockiert Skripte. |
| `<form>`, `<input>`, `<button>` | Formulare sind im Preview deaktiviert. |
| `<iframe>` | Externe Seiten sind blockiert. |
| `<object>`, `<embed>` | Kein sinnvoller Preview-Einsatz. |
| Fußnoten | VS Code rendert sie nicht zuverlässig. |
| `::: columns` | Feature entfernt/vertagt. |

## 5. Testhinweise

1. Datei in VS Code öffnen.
2. `Cmd+Shift+V` / `Ctrl+Shift+V` drücken.
3. `markdownLayout.previewTheme` auf `auto`, `light` und `dark` stellen.
4. Prüfen: Tabelle, Code, Inline-Chips, Blockquote, Details, `kbd`, `mark`,
   `figure`, `picture` und die HTML-Tabelle.
5. Bei Änderungen: Preview schließen und neu öffnen oder
   **Markdown: Refresh Preview** ausführen.

**Nächster Schritt:** Diese Datei als visuellen Regressionstest nutzen, wenn
sich `design.css`, `preview.js` oder die Light-/Dark-Palette ändern.
