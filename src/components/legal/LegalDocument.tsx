import type { ReactNode } from "react";
import Link from "next/link";
import type { Block, Inline, LegalDocument as LegalDocumentData } from "@/lib/legal-markdown";
import { plainText } from "@/lib/legal-markdown";

// Os textos citam as outras páginas legais pelo endereço público completo. No site, esses links viram
// caminhos internos: assim funcionam em qualquer ambiente (inclusive no de testes) e não abrem outra aba.
const ownSite = /^https:\/\/(?:www\.)?giraffeassessoria\.com\.br(?=\/|$)/;

function renderInline(parts: Inline[]): ReactNode {
  return parts.map((part, index) => {
    if (part.type === "text") return part.value;
    if (part.type === "code") return <code key={index}>{part.value}</code>;
    if (part.type === "strong") return <strong key={index}>{renderInline(part.children)}</strong>;
    if (ownSite.test(part.href)) return <Link key={index} href={part.href.replace(ownSite, "") || "/"}>{renderInline(part.children)}</Link>;
    if (part.href.startsWith("mailto:")) return <a key={index} href={part.href}>{renderInline(part.children)}</a>;
    return <a key={index} href={part.href} target="_blank" rel="noopener noreferrer">{renderInline(part.children)}</a>;
  });
}

function renderBlock(block: Block, index: number) {
  if (block.type === "heading") return <h3 key={index} id={block.id}>{renderInline(block.children)}</h3>;
  if (block.type === "paragraph") return <p key={index}>{renderInline(block.children)}</p>;
  if (block.type === "list") {
    const items = block.items.map((item, itemIndex) => <li key={itemIndex}>{renderInline(item)}</li>);
    return block.ordered ? <ol key={index}>{items}</ol> : <ul key={index}>{items}</ul>;
  }
  // No celular, cada linha da tabela vira um bloco: a primeira coluna é o título e as demais levam o nome
  // da coluna antes do valor (data-label, lido pelo CSS). Assim a tabela cabe sem rolagem lateral.
  const labels = block.head.map(plainText);
  return <table key={index} className="policy-table">
    <thead><tr>{block.head.map((cell, cellIndex) => <th key={cellIndex} scope="col">{renderInline(cell)}</th>)}</tr></thead>
    <tbody>
      {block.rows.map((row, rowIndex) => <tr key={rowIndex}>
        {row.map((cell, cellIndex) => cellIndex === 0
          ? <th key={cellIndex} scope="row">{renderInline(cell)}</th>
          : <td key={cellIndex} data-label={labels[cellIndex]}>{renderInline(cell)}</td>)}
      </tr>)}
    </tbody>
  </table>;
}

/** Corpo de uma página legal: as seções do texto, na ordem em que foram escritas. */
export function LegalDocument({ document }: { document: LegalDocumentData }) {
  return <>
    {document.sections.map((section, index) => <section key={section.heading?.id ?? index} {...(section.english ? { lang: "en" } : {})}>
      {section.heading ? <h2 id={section.heading.id}>{renderInline(section.heading.children)}</h2> : null}
      {section.blocks.map(renderBlock)}
    </section>)}
  </>;
}
