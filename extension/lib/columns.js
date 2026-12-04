'use strict';

const MIN_MARKERS = 3;
const MAX_COLUMNS = 6;
const MAX_RATIO = 12;
const DEFAULT_TEMPLATE = 'repeat(2, minmax(0, 1fr))';
const COLON = 0x3a;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function parseColumnsArg(args) {
  const raw = String(args || '').trim();

  if (/^\d+(?:\s*-\s*\d+)+$/.test(raw)) {
    const parts = raw
      .split('-')
      .map((part) => clamp(Number.parseInt(part.trim(), 10), 1, MAX_RATIO))
      .slice(0, MAX_COLUMNS);

    if (parts.length >= 2) {
      return parts.map((part) => `${part}fr`).join(' ');
    }
  }

  if (/^\d+$/.test(raw)) {
    const count = Number.parseInt(raw, 10);
    if (count >= 2) {
      return `repeat(${clamp(count, 2, MAX_COLUMNS)}, minmax(0, 1fr))`;
    }
  }

  return DEFAULT_TEMPLATE;
}

function countMarkers(src, pos, max) {
  let end = pos;
  while (end < max && src.charCodeAt(end) === COLON) {
    end += 1;
  }
  return end - pos;
}

function parseOpening(src, pos, max) {
  const count = countMarkers(src, pos, max);
  if (count < MIN_MARKERS) {
    return null;
  }

  const params = src.slice(pos + count, max).trim();
  const match = /^(columns|column)(?:\s+(.*))?$/.exec(params);
  if (!match) {
    return null;
  }

  return {
    name: match[1],
    args: (match[2] || '').trim(),
  };
}

function isClosingLine(src, pos, max) {
  const count = countMarkers(src, pos, max);
  return count >= MIN_MARKERS && src.slice(pos + count, max).trim() === '';
}

function fenceMarker(line) {
  const match = /^(`{3,}|~{3,})/.exec(line);
  return match ? match[1][0] : null;
}

function findClose(state, startLine, endLine) {
  let depth = 1;
  let fence = null;
  let nextLine = startLine;

  for (;;) {
    nextLine += 1;
    if (nextLine >= endLine) {
      return { line: nextLine, found: false };
    }

    const lineStart = state.bMarks[nextLine] + state.tShift[nextLine];
    const lineMax = state.eMarks[nextLine];

    if (lineStart < lineMax && state.sCount[nextLine] < state.blkIndent) {
      return { line: nextLine, found: false };
    }

    const line = state.src.slice(lineStart, lineMax);
    const marker = fenceMarker(line);

    if (fence) {
      if (marker === fence) {
        fence = null;
      }
      continue;
    }

    if (marker) {
      fence = marker;
      continue;
    }

    if (state.src.charCodeAt(lineStart) !== COLON) {
      continue;
    }

    if (isClosingLine(state.src, lineStart, lineMax)) {
      depth -= 1;
      if (depth === 0) {
        return { line: nextLine, found: true };
      }
      continue;
    }

    if (parseOpening(state.src, lineStart, lineMax)) {
      depth += 1;
    }
  }
}

function columnsRule(state, startLine, endLine, silent) {
  const start = state.bMarks[startLine] + state.tShift[startLine];
  const max = state.eMarks[startLine];
  const opening = parseOpening(state.src, start, max);

  if (!opening) {
    return false;
  }

  if (silent) {
    return true;
  }

  const close = findClose(state, startLine, endLine);
  const oldParent = state.parentType;
  const oldLineMax = state.lineMax;
  const prefix = opening.name === 'columns' ? 'md_columns' : 'md_column';

  state.parentType = 'container';
  state.lineMax = close.line;

  const open = state.push(`${prefix}_open`, 'div', 1);
  open.block = true;
  open.info = opening.args;
  open.map = [startLine, close.line];

  if (opening.name === 'columns') {
    open.attrJoin('class', 'md-columns');
    open.attrSet('style', `grid-template-columns: ${parseColumnsArg(opening.args)}`);
  } else {
    open.attrJoin('class', 'md-column');
  }

  state.md.block.tokenize(state, startLine + 1, close.line);

  const closeToken = state.push(`${prefix}_close`, 'div', -1);
  closeToken.block = true;

  state.parentType = oldParent;
  state.lineMax = oldLineMax;
  state.line = close.found ? close.line + 1 : close.line;

  return true;
}

function extendMarkdownIt(md) {
  md.block.ruler.before('fence', 'md_columns', columnsRule, {
    alt: ['paragraph', 'reference', 'blockquote', 'list'],
  });
  return md;
}

module.exports = { extendMarkdownIt, parseColumnsArg };
