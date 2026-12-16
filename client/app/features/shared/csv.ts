// Keep field contents intact. Each importer validates its own schema and limits.
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let closed = false;
  for (let i = text.startsWith("\uFEFF") ? 1 : 0; i <= text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === undefined) throw new Error("A quoted field is missing its closing quote.");
      if (char !== '"') field += char;
      else if (text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (char === "," || char === "\n" || char === "\r" || char === undefined) {
      if (char === ",") row.push(field);
      else {
        if (row.length || closed || field.trim()) rows.push([...row, field]);
        if (char === "\r" && text[i + 1] === "\n") i++;
        row = [];
      }
      field = "";
      closed = false;
    } else if (closed || (char === '"' && field)) {
      throw new Error("Unexpected character next to a CSV quote.");
    } else if (char === '"') quoted = true;
    else field += char;
  }
  return rows;
}
