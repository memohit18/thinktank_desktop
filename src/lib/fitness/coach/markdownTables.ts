export type MarkdownPart =
  | { type: 'text'; content: string }
  | { type: 'table'; headers: string[]; rows: string[][] };

const DIVIDER = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

function cells(line: string) {
  return line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => cell.trim());
}

/** react-markdown has no table support, so tables are split out and drawn separately. */
export function splitMarkdownTables(content: string): MarkdownPart[] {
  const lines = content.split('\n');
  const parts: MarkdownPart[] = [];
  let text: string[] = [];
  const flush = () => {
    if (text.join('').trim()) {
      parts.push({ type: 'text', content: text.join('\n') });
    }
    text = [];
  };

  let inCode = false;
  for (let i = 0; i < lines.length; i += 1) {
    if (/^\s*```/.test(lines[i])) inCode = !inCode;
    const isTable =
      !inCode &&
      lines[i].includes('|') &&
      lines[i + 1]?.includes('|') &&
      DIVIDER.test(lines[i + 1]);
    if (!isTable) {
      text.push(lines[i]);
      continue;
    }
    flush();
    const headers = cells(lines[i]);
    const rows: string[][] = [];
    i += 2;
    while (i < lines.length && lines[i].includes('|')) {
      rows.push(cells(lines[i]));
      i += 1;
    }
    i -= 1;
    parts.push({ type: 'table', headers, rows });
  }
  flush();
  return parts;
}
