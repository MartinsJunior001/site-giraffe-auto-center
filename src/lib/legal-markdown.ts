// Leitor do Markdown simples dos textos legais (src/content/legal/). Entende só o que esses textos usam:
// títulos (#, ##, ###), parágrafos, listas com "-" e com "1.", tabelas, **negrito**, [links](url) e `código`.
// Fica separado do desenho da página para poder ser testado com "node --test tests/".

export type Inline =
  | { type: "text"; value: string }
  | { type: "strong"; children: Inline[] }
  | { type: "code"; value: string }
  | { type: "link"; href: string; children: Inline[] };

export type Block =
  | { type: "heading"; level: 2 | 3; id: string; children: Inline[] }
  | { type: "paragraph"; children: Inline[] }
  | { type: "list"; ordered: boolean; items: Inline[][] }
  | { type: "table"; head: Inline[][]; rows: Inline[][][] };

export type LegalSection = { heading: Extract<Block, { type: "heading" }> | null; english: boolean; blocks: Block[] };

export type LegalDocument = { title: string; updatedAt: string; sections: LegalSection[] };

const inlinePattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`/g;
const emailPattern = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const updatedPrefix = "Última atualização:";

function withEmails(text: string): Inline[] {
  const parts: Inline[] = [];
  let last = 0;
  for (const match of text.matchAll(emailPattern)) {
    if (match.index > last) parts.push({ type: "text", value: text.slice(last, match.index) });
    parts.push({ type: "link", href: `mailto:${match[0]}`, children: [{ type: "text", value: match[0] }] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });
  return parts;
}

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  let last = 0;
  for (const match of text.matchAll(inlinePattern)) {
    if (match.index > last) parts.push(...withEmails(text.slice(last, match.index)));
    if (match[1] !== undefined) parts.push({ type: "strong", children: parseInline(match[1]) });
    else if (match[2] !== undefined) parts.push({ type: "link", href: match[3], children: [{ type: "text", value: match[2] }] });
    else parts.push({ type: "code", value: match[4] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(...withEmails(text.slice(last)));
  return parts;
}

/** Texto puro de um trecho, sem as marcas de formatação. */
export function plainText(children: Inline[]): string {
  return children.map((part) => part.type === "text" || part.type === "code" ? part.value : plainText(part.children)).join("");
}

/** Âncora do título: sem acentos e sem a numeração ("6. Dados do Google (Google Agenda)" vira "dados-do-google-google-agenda"). */
function slug(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/^\d+\.\s*/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const tableCells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => parseInline(cell.trim()));

export function parseLegalDocument(markdown: string): LegalDocument {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const document: LegalDocument = { title: "", updatedAt: "", sections: [{ heading: null, english: false, blocks: [] }] };
  const current = () => document.sections[document.sections.length - 1];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (!line) continue;

    if (line.startsWith("# ")) { document.title = line.slice(2).trim(); continue; }
    if (line.startsWith("## ")) {
      const children = parseInline(line.slice(3).trim());
      const text = plainText(children);
      document.sections.push({ heading: { type: "heading", level: 2, id: slug(text), children }, english: /english/i.test(text), blocks: [] });
      continue;
    }
    if (line.startsWith("### ")) {
      const children = parseInline(line.slice(4).trim());
      current().blocks.push({ type: "heading", level: 3, id: slug(plainText(children)), children });
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith("|")) { rows.push(lines[index]); index += 1; }
      index -= 1;
      // A segunda linha da tabela é só o separador (| --- | --- |).
      current().blocks.push({ type: "table", head: tableCells(rows[0]), rows: rows.slice(2).map(tableCells) });
      continue;
    }
    const bullet = /^- /;
    const numbered = /^\d+\. /;
    if (bullet.test(line) || numbered.test(line)) {
      const marker = bullet.test(line) ? bullet : numbered;
      const items: Inline[][] = [];
      while (index < lines.length && marker.test(lines[index].trim())) { items.push(parseInline(lines[index].trim().replace(marker, ""))); index += 1; }
      index -= 1;
      current().blocks.push({ type: "list", ordered: marker === numbered, items });
      continue;
    }
    if (!document.updatedAt && document.sections.length === 1 && line.startsWith(updatedPrefix)) {
      document.updatedAt = line.slice(updatedPrefix.length).trim();
      continue;
    }
    current().blocks.push({ type: "paragraph", children: parseInline(line) });
  }

  if (!document.sections[0].blocks.length) document.sections.shift();
  return document;
}
