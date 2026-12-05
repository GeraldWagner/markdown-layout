import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const light = {
  bg: '#f3f5f8',
  surface: '#ffffff',
  ink: '#16202c',
  muted: '#586474',
  line: '#ccd3dc',
  accent: '#1d5ea8',
  accentSoft: '#e2ebf7',
  ext: '#2f7552',
  extSoft: '#e1f0e7',
  dormant: '#9a5b12',
  dormantSoft: '#f7ecda',
  cms: '#6b4aa0',
  cmsSoft: '#eee8f7',
};

const dark = {
  bg: '#11151b',
  surface: '#19202a',
  ink: '#e3e8ef',
  muted: '#98a4b3',
  line: '#2e3845',
  accent: '#72a9ea',
  accentSoft: '#1b2a3d',
  ext: '#6fc499',
  extSoft: '#182c22',
  dormant: '#e2a55c',
  dormantSoft: '#33281a',
  cms: '#b79be6',
  cmsSoft: '#261f35',
};

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function nodeColors(kind, palette) {
  switch (kind) {
    case 'hub':
      return { fill: palette.accentSoft, stroke: palette.accent, text: palette.ink, sub: palette.muted };
    case 'hubStrong':
      return { fill: palette.accentSoft, stroke: palette.accent, text: palette.ink, sub: palette.muted, strokeWidth: 2.2 };
    case 'ext':
      return { fill: palette.extSoft, stroke: palette.ext, text: palette.ink, sub: palette.muted };
    case 'cms':
      return { fill: palette.cmsSoft, stroke: palette.cms, text: palette.ink, sub: palette.muted };
    case 'dormant':
      return { fill: palette.dormantSoft, stroke: palette.dormant, text: palette.ink, sub: palette.muted, dashed: true };
    case 'note':
      return { fill: palette.bg, stroke: palette.line, text: palette.ink, sub: palette.muted, dashed: true };
    case 'frame':
      return { fill: 'none', stroke: palette.accent, text: palette.accent, sub: palette.muted, dashed: true };
    case 'text':
      return { fill: 'none', stroke: 'none', text: palette.ink, sub: palette.muted };
    default:
      return { fill: palette.surface, stroke: palette.line, text: palette.ink, sub: palette.muted };
  }
}

function renderNode(node, palette) {
  const colors = nodeColors(node.kind, palette);
  const parts = [];

  if (node.kind !== 'text') {
    const dash = colors.dashed ? ' stroke-dasharray="5 4"' : '';
    parts.push(
      `<rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="5" fill="${colors.fill}" stroke="${colors.stroke}" stroke-width="${colors.strokeWidth || 1.2}"${dash}/>`,
    );
  }

  let x = node.x + 14;
  let y = node.y + 22;

  if (node.badge) {
    parts.push(
      `<text x="${x}" y="${y}" fill="${colors.sub}" font-family="ui-monospace, Menlo, monospace" font-size="10.5">${escapeXml(node.badge)}</text>`,
    );
    x += 14;
  }

  if (node.title) {
    parts.push(
      `<text x="${x}" y="${y}" fill="${colors.text}" font-size="${node.titleSize || 13}" font-weight="600">${escapeXml(node.title)}</text>`,
    );
    if (node.titleRight) {
      parts.push(
        `<text x="${node.x + 130}" y="${y}" fill="${colors.sub}" font-family="ui-monospace, Menlo, monospace" font-size="10.5">${escapeXml(node.titleRight)}</text>`,
      );
    }
    y += 18;
    x = node.x + 14;
  }

  const mono = node.mono ? ' font-family="ui-monospace, Menlo, monospace" xml:space="preserve"' : '';
  for (const line of node.lines || []) {
    parts.push(
      `<text x="${x}" y="${y}" fill="${colors.sub}" font-size="${node.lineSize || 11.5}"${mono}>${escapeXml(line)}</text>`,
    );
    y += 16;
  }

  return parts.join('\n');
}

function renderEdge(edge, palette, prefix = '') {
  const stroke = edge.color === 'muted' ? palette.muted : palette.accent;
  const marker = `${prefix}${edge.color === 'muted' ? 'arrowMuted' : 'arrowAccent'}`;
  const d = edge.points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
  const dash = edge.dashed ? ' stroke-dasharray="5 4"' : '';
  const parts = [
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${edge.width || 1.4}"${dash} marker-end="url(#${marker})"/>`,
  ];

  if (edge.label) {
    const [x, y] = edge.labelAt;
    parts.push(
      `<text x="${x}" y="${y}" fill="${palette.muted}" font-family="ui-monospace, Menlo, monospace" font-size="10.5" text-anchor="${edge.labelAnchor || 'start'}">${escapeXml(edge.label)}</text>`,
    );
  }

  return parts.join('\n');
}

function renderSvgBody(
  diagram,
  palette,
  { background = false, backgroundOpacity = 1, backgroundStroke = false, prefix = '' } = {},
) {
  const parts = [
    '<defs>',
    `<marker id="${prefix}arrowMuted" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${palette.muted}"/></marker>`,
    `<marker id="${prefix}arrowAccent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${palette.accent}"/></marker>`,
    '</defs>',
  ];

  if (background) {
    const opacity = backgroundOpacity < 1 ? ` fill-opacity="${backgroundOpacity}"` : '';
    if (backgroundStroke) {
      // Inset by 1px so the 2px border sits fully inside the canvas.
      parts.push(
        `<rect x="1" y="1" width="${diagram.width - 2}" height="${diagram.height - 2}" fill="${palette.surface}" stroke="${palette.line}" stroke-width="2"${opacity}/>`,
      );
    } else {
      parts.push(`<rect width="100%" height="100%" fill="${palette.surface}"${opacity}/>`);
    }
  }

  for (const edge of diagram.edges) {
    parts.push(renderEdge(edge, palette, prefix));
  }
  for (const node of diagram.nodes) {
    parts.push(renderNode(node, palette));
  }

  return parts.join('\n');
}

function renderSvg(diagram, palette, options = {}) {
  const body = renderSvgBody(diagram, palette, options);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${diagram.width} ${diagram.height}" width="${diagram.width}" height="${diagram.height}" role="img" aria-label="${escapeXml(diagram.title)}">${body}</svg>`;
}

function renderMxfile(diagram, palette) {
  const cells = [];

  for (const node of diagram.nodes) {
    const colors = nodeColors(node.kind, palette);
    const valueParts = [];
    if (node.title) {
      valueParts.push(`<b>${escapeXml(node.title)}</b>`);
    }
    for (const line of node.lines || []) {
      valueParts.push(escapeXml(line));
    }
    const value = valueParts.join('<br>');

    if (node.kind === 'text') {
      const style = `text;html=1;align=left;verticalAlign=top;fontColor=${colors.text};fontSize=${node.titleSize || 12};`;
      cells.push(
        `<mxCell id="n_${node.id}" value="${escapeXml(value)}" style="${escapeXml(style)}" vertex="1" parent="1"><mxGeometry x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" as="geometry"/></mxCell>`,
      );
      continue;
    }

    let style = `rounded=1;whiteSpace=wrap;html=1;fillColor=${colors.fill};strokeColor=${colors.stroke};fontColor=${colors.text};fontSize=${node.titleSize || 13};align=left;verticalAlign=top;spacingLeft=10;spacingTop=6;`;
    if (colors.dashed) {
      style += 'dashed=1;';
    }
    if (node.kind === 'frame') {
      style += 'fillColor=none;';
    }

    cells.push(
      `<mxCell id="n_${node.id}" value="${escapeXml(value)}" style="${escapeXml(style)}" vertex="1" parent="1"><mxGeometry x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" as="geometry"/></mxCell>`,
    );
  }

  for (const [index, edge] of diagram.edges.entries()) {
    const stroke = edge.color === 'muted' ? palette.muted : palette.accent;
    let style = `edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;strokeColor=${stroke};endArrow=block;endFill=1;`;
    if (edge.dashed) {
      style += 'dashed=1;';
    }

    const waypoints = edge.points
      .slice(1, -1)
      .map(([x, y]) => `<mxPoint x="${x}" y="${y}"/>`)
      .join('');
    const geometry = waypoints
      ? `<mxGeometry relative="1" as="geometry"><Array as="points">${waypoints}</Array></mxGeometry>`
      : '<mxGeometry relative="1" as="geometry"/>';
    const value = edge.label ? ` value="${escapeXml(edge.label)}"` : '';

    cells.push(
      `<mxCell id="e_${index}"${value} style="${escapeXml(style)}" edge="1" parent="1" source="n_${edge.from}" target="n_${edge.to}">${geometry}</mxCell>`,
    );
  }

  // The page background belongs to the editable mxGraphModel so draw.io's
  // canvas matches the card surface instead of showing a white page margin.
  return `<mxfile><diagram id="page-1" name="Page-1"><mxGraphModel dx="0" dy="0" grid="0" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${diagram.width}" pageHeight="${diagram.height}" background="${palette.surface}" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}</root></mxGraphModel></diagram></mxfile>`;
}

function renderDrawioSvg(diagram, palette, options = {}) {
  const content = escapeXml(renderMxfile(diagram, palette));
  const svg = renderSvg(diagram, palette, { background: true, ...options });
  return svg.replace('<svg ', `<svg content="${content}" `);
}

const landscape = {
  width: 1100,
  height: 600,
  title: 'Zielarchitektur des Agent-Harness',
  nodes: [
    { id: 'frontend', x: 16, y: 40, w: 180, h: 104, kind: 'box', title: 'ki-chat-frontend', lines: ['Agent-Hub-UI, Chatbot,', 'Persona-Assistenten', 'ein gemeinsamer', 'SSE-Vertrag'] },
    { id: 'preview', x: 16, y: 164, w: 180, h: 62, kind: 'note', title: 'CMS-Preview', lines: ['draft=true wie heute'] },
    { id: 'frame', x: 230, y: 16, w: 600, h: 560, kind: 'frame', title: 'ki-chat-api · NestJS · Modul agent-runtime', titleSize: 13 },
    { id: 'gateway', x: 250, y: 54, w: 270, h: 44, kind: 'hub', title: 'Agent Gateway', lines: ['POST /agents/:slug/chat'] },
    { id: 'resolver', x: 540, y: 54, w: 270, h: 44, kind: 'hub', title: 'AgentSpec-Resolver', lines: ['CMS → AgentSpec, Memo je Request'] },
    { id: 'harness', x: 250, y: 108, w: 560, h: 154, kind: 'hubStrong', title: 'Agent Harness', titleRight: 'langchain createAgent · Middleware · LangGraph-Runtime' },
    { id: 'skillCatalog', x: 266, y: 146, w: 164, h: 44, kind: 'box', title: 'SkillCatalog', lines: ['Katalog in den Prompt'] },
    { id: 'skillLoader', x: 448, y: 146, w: 164, h: 44, kind: 'box', title: 'SkillLoader', lines: ['gibt Skill-Tools frei'] },
    { id: 'toolExec', x: 630, y: 146, w: 164, h: 44, kind: 'box', title: 'ToolExecution', lines: ['parallel + konsolidiert'] },
    { id: 'tenant', x: 266, y: 202, w: 164, h: 44, kind: 'box', title: 'TenantContext', lines: ['aid, RLS, OBO-Token'] },
    { id: 'summarization', x: 448, y: 202, w: 164, h: 44, kind: 'box', title: 'Summarization', lines: ['Kontext verdichten'] },
    { id: 'limits', x: 630, y: 202, w: 164, h: 44, kind: 'box', title: 'Limits & Tracing', lines: ['Tiefe, Budget, OTel'] },
    { id: 'registry', x: 250, y: 276, w: 560, h: 120, kind: 'hub', title: 'Tool-Registry · ein Provider je toolType' },
    { id: 'mcp', x: 266, y: 308, w: 125, h: 56, kind: 'box', title: 'mcp_proxy', lines: ['MCP-Server'] },
    { id: 'powerbiTool', x: 401, y: 308, w: 125, h: 56, kind: 'box', title: 'powerbi_rest', lines: ['DAX + RLS'] },
    { id: 'ragTool', x: 536, y: 308, w: 125, h: 56, kind: 'box', title: 'rag_search', lines: ['Wissensquellen'] },
    { id: 'subagentTool', x: 671, y: 308, w: 125, h: 56, kind: 'hubStrong', title: 'sub_agent', lines: ['Assistent als Tool'] },
    { id: 'toolNote', x: 266, y: 386, w: 540, h: 20, kind: 'text', title: 'eingebaut: load_skill · später frontend_call und Rückfragen per Interrupt', titleSize: 11.5 },
    { id: 'modelGateway', x: 250, y: 410, w: 560, h: 46, kind: 'hub', title: 'Model Gateway', lines: ['Azure Responses API und Embeddings · Reasoning · Retry · Kosten-Log'] },
    { id: 'persistence', x: 250, y: 470, w: 270, h: 92, kind: 'box', title: 'Persistenz', lines: ['LangGraph-Checkpoints', 'Konversationen, Turns, Traces', 'MariaDB API-DB'] },
    { id: 'knowledge', x: 540, y: 470, w: 270, h: 92, kind: 'hub', title: 'Knowledge-Modul', lines: ['Retrieval: Vektor + Volltext, RRF', 'Ingestion-Worker (BullMQ)', 'Status zurück ins CMS'] },
    { id: 'cms', x: 870, y: 40, w: 214, h: 120, kind: 'cms', mono: true, title: 'ki-chat-cms (Strapi 5)', lines: ['assistant     Agent-Instanz', 'skill         Prompt + Tools', 'ai-tool       Typ + Config', 'vector-store  Wissensquelle'] },
    { id: 'powerbiExt', x: 870, y: 306, w: 214, h: 50, kind: 'ext', title: 'Power BI · MCP-Server', lines: ['fachliche Tools'] },
    { id: 'azure', x: 870, y: 408, w: 214, h: 50, kind: 'ext', title: 'Azure OpenAI', lines: ['Chat und Embeddings'] },
    { id: 'redis', x: 870, y: 470, w: 214, h: 36, kind: 'ext', title: 'Redis · Job-Queue' },
    { id: 'vectordb', x: 870, y: 516, w: 214, h: 50, kind: 'ext', title: 'ki-vectordb', lines: ['MariaDB 11.8, Vektor + Volltext'] },
  ],
  edges: [
    { from: 'frontend', to: 'gateway', points: [[196, 76], [248, 76]], color: 'muted' },
    { from: 'gateway', to: 'resolver', points: [[520, 76], [538, 76]], color: 'muted' },
    { from: 'gateway', to: 'harness', points: [[385, 98], [385, 106]], color: 'accent' },
    { from: 'harness', to: 'registry', points: [[530, 262], [530, 274]], color: 'accent' },
    { from: 'resolver', to: 'cms', points: [[810, 76], [868, 76]], color: 'muted' },
    { from: 'harness', to: 'modelGateway', points: [[250, 236], [240, 236], [240, 433], [248, 433]], color: 'accent' },
    { from: 'registry', to: 'powerbiExt', points: [[810, 336], [868, 336]], color: 'muted' },
    { from: 'modelGateway', to: 'azure', points: [[810, 433], [868, 433]], color: 'muted' },
    { from: 'knowledge', to: 'redis', points: [[810, 490], [868, 490]], color: 'muted' },
    { from: 'knowledge', to: 'vectordb', points: [[810, 540], [868, 540]], color: 'muted' },
    { from: 'subagentTool', to: 'harness', points: [[733, 308], [760, 290], [760, 264]], color: 'accent', dashed: true },
  ],
};

const harness = {
  width: 1000,
  height: 330,
  title: 'Harness-Schleife mit parallelen Tool-Calls',
  nodes: [
    { id: 'context', x: 16, y: 120, w: 150, h: 80, kind: 'box', title: 'Kontext', lines: ['System + Skill-Katalog', 'Verlauf, Aufgabe'] },
    { id: 'answer', x: 200, y: 24, w: 160, h: 40, kind: 'hubStrong', title: 'Antwort → SSE' },
    { id: 'model', x: 200, y: 120, w: 160, h: 80, kind: 'hubStrong', title: 'Modell-Call', lines: ['Responses API', '0..N Tool-Calls'] },
    { id: 'frame', x: 400, y: 20, w: 330, h: 280, kind: 'frame', title: 'Tool-Ausführung, parallel' },
    { id: 'load', x: 420, y: 56, w: 290, h: 50, kind: 'box', title: 'load_skill("if-statistik")', lines: ['Skill-Text als Ergebnis, Tools frei'] },
    { id: 'rag', x: 420, y: 116, w: 290, h: 50, kind: 'box', title: 'rag_search(query, filter)', lines: ['Top-k-Abschnitte mit Quellenangabe'] },
    { id: 'sub', x: 420, y: 176, w: 290, h: 50, kind: 'hub', title: 'sub_agent:powerbi-analyst(task)', lines: ['eigener Harness, nur Endergebnis zurück'] },
    { id: 'dax', x: 420, y: 236, w: 290, h: 50, kind: 'box', title: 'powerbi_execute_dax(query)', lines: ['Tabelle, bei Übergröße gekürzt'] },
    { id: 'merge', x: 770, y: 120, w: 210, h: 80, kind: 'hubStrong', title: 'Zusammenführen', lines: ['Reihenfolge der Calls,', 'kürzen, Fehler als Ergebnis'] },
  ],
  edges: [
    { from: 'context', to: 'model', points: [[166, 160], [198, 160]], color: 'accent' },
    { from: 'model', to: 'answer', points: [[280, 120], [280, 66]], color: 'accent', label: 'kein Tool-Call', labelAt: [290, 98] },
    { from: 'model', to: 'frame', points: [[360, 160], [398, 160]], color: 'accent' },
    { from: 'frame', to: 'merge', points: [[730, 160], [768, 160]], color: 'accent' },
    { from: 'merge', to: 'model', points: [[875, 200], [875, 318], [280, 318], [280, 202]], color: 'muted', label: 'nächste Runde mit allen Tool-Ergebnissen · bis Text oder Limit', labelAt: [565, 313], labelAnchor: 'middle' },
  ],
};

const ingestion = {
  width: 1100,
  height: 230,
  title: 'Ingestion-Pipeline und Abfragepfad',
  nodes: [
    { id: 'source', x: 16, y: 30, w: 160, h: 96, kind: 'cms', badge: '1', title: 'Quelle', lines: ['Upload in Strapi,', 'vector-store + Media', 'Lifecycle-Hook'] },
    { id: 'job', x: 198, y: 30, w: 160, h: 96, kind: 'hub', badge: '2', title: 'Job', lines: ['BullMQ auf Redis', 'idempotent per', 'Content-Hash'] },
    { id: 'extract', x: 380, y: 30, w: 160, h: 96, kind: 'hub', badge: '3', title: 'Extrahieren', lines: ['PDF, DOCX, HTML, TXT', '→ Markdown mit', 'Seiten und Überschriften'] },
    { id: 'chunk', x: 562, y: 30, w: 160, h: 96, kind: 'hub', badge: '4', title: 'Chunking', lines: ['tokenbasiert mit', 'Überlappung, folgt', 'den Überschriften'] },
    { id: 'embed', x: 744, y: 30, w: 160, h: 96, kind: 'hub', badge: '5', title: 'Embedding', lines: ['EmbeddingService,', 'gebündelt, mit dem', 'Kosten-Log von heute'] },
    { id: 'store', x: 926, y: 30, w: 160, h: 96, kind: 'ext', badge: '6', title: 'Speichern', lines: ['ki-vectordb: Upsert', 'in einer Transaktion,', 'Status ins CMS'] },
    { id: 'note', x: 16, y: 152, w: 1070, h: 60, kind: 'note', title: 'Abfrage über das Tool rag_search', lines: ['Query-Embedding → VEC_DISTANCE_COSINE (HNSW) ∥ MATCH … AGAINST (Volltext) → Reciprocal Rank Fusion → optional Rerank → Abschnitte mit Quelle und Seite'] },
  ],
  edges: [
    { from: 'source', to: 'job', points: [[176, 78], [196, 78]], color: 'accent' },
    { from: 'job', to: 'extract', points: [[358, 78], [378, 78]], color: 'accent' },
    { from: 'extract', to: 'chunk', points: [[540, 78], [560, 78]], color: 'accent' },
    { from: 'chunk', to: 'embed', points: [[722, 78], [742, 78]], color: 'accent' },
    { from: 'embed', to: 'store', points: [[904, 78], [924, 78]], color: 'accent' },
  ],
};

const diagrams = { landscape, harness, ingestion };

const outDirs = [
  join(root, 'examples/02-html-drawio-svg/assets'),
  join(root, 'examples/03-markdown/assets'),
];

for (const dir of outDirs) {
  mkdirSync(dir, { recursive: true });
}

const check = process.argv.includes('--check');
const expected = [];

for (const [name, diagram] of Object.entries(diagrams)) {
  // The HTML example uses <picture> and keeps an explicit light/dark pair.
  const lightSvg = renderDrawioSvg(diagram, light, { background: true });
  const darkSvg = renderDrawioSvg(diagram, dark, { background: true });

  // Markdown gets two deliberate files: the light base card and a dark
  // variant. Both are opaque and carry a 2px card border. There is no third,
  // adaptive file and no -light suffix.
  const markdownLightSvg = renderDrawioSvg(diagram, light, {
    background: true,
    backgroundStroke: true,
  });
  const markdownDarkSvg = renderDrawioSvg(diagram, dark, {
    background: true,
    backgroundStroke: true,
  });

  const lightPath = join(root, `examples/02-html-drawio-svg/assets/${name}-light.drawio.svg`);
  const darkPath = join(root, `examples/02-html-drawio-svg/assets/${name}-dark.drawio.svg`);
  const markdownLightPath = join(root, `examples/03-markdown/assets/${name}.drawio.svg`);
  const markdownDarkPath = join(root, `examples/03-markdown/assets/${name}-dark.drawio.svg`);

  if (!check) {
    writeFileSync(lightPath, `${lightSvg}\n`);
    writeFileSync(darkPath, `${darkSvg}\n`);
    writeFileSync(markdownLightPath, `${markdownLightSvg}\n`);
    writeFileSync(markdownDarkPath, `${markdownDarkSvg}\n`);
  }

  expected.push(lightPath, darkPath, markdownLightPath, markdownDarkPath);
}

if (check) {
  let failed = false;
  for (const path of expected) {
    if (!existsSync(path)) {
      console.error(`missing: ${path}`);
      failed = true;
      continue;
    }
    const file = readFileSync(path, 'utf8');
    if (!/content="&lt;mxfile&gt;/.test(file) || !/&lt;mxCell id=&quot;0&quot;\/&gt;/.test(file)) {
      console.error(`invalid drawio content: ${path}`);
      failed = true;
    }

    // Markdown has exactly two deliberate files per diagram: the light base
    // card and the dark variant. Both are static (no adaptive media query).
    const normalized = path.split('\\').join('/');
    if (normalized.includes('03-markdown/assets')) {
      const isDark = normalized.endsWith('-dark.drawio.svg');
      if (file.includes('prefers-color-scheme')) {
        console.error(`unexpected adaptive theme in Markdown diagram: ${path}`);
        failed = true;
      }
      if (isDark) {
        if (!file.includes('fill="#19202a"')) {
          console.error(`missing opaque dark background: ${path}`);
          failed = true;
        }
        if (!/fill="#19202a" stroke="#2e3845" stroke-width="2"/.test(file)) {
          console.error(`missing dark card border: ${path}`);
          failed = true;
        }
        if (!file.includes('background=&quot;#19202a&quot;')) {
          console.error(`missing 03 dark page background in mxGraphModel: ${path}`);
          failed = true;
        }
      } else {
        if (!file.includes('fill="#ffffff"')) {
          console.error(`missing opaque light background: ${path}`);
          failed = true;
        }
        if (!/fill="#ffffff" stroke="#ccd3dc" stroke-width="2"/.test(file)) {
          console.error(`missing light card border: ${path}`);
          failed = true;
        }
        if (!file.includes('background=&quot;#ffffff&quot;')) {
          console.error(`missing 03 light page background in mxGraphModel: ${path}`);
          failed = true;
        }
      }
      // No -light suffix and no adaptive third file.
      if (/-light\.drawio\.svg$/.test(normalized)) {
        console.error(`unexpected -light variant in Markdown: ${path}`);
        failed = true;
      }
    }
  }
  if (expected.length !== 12) {
    console.error(`expected 12 drawio files (02: 6, 03: 6), got ${expected.length}`);
    failed = true;
  }
  if (failed) {
    process.exit(1);
  }
  console.log(`checked ${expected.length} drawio files`);
} else {
  console.log(`wrote ${expected.length} drawio files`);
}
