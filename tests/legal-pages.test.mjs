// Testes dos textos legais: a trava do formulário (src/content/privacy.ts) precisa dizer o mesmo que a política
// publicada, e o leitor de Markdown precisa entender tudo o que os textos usam. Nada sai da máquina.
// Rodar com: node --test tests/legal-pages.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { privacyPolicy, privacyPolicyComplete, privacyPolicyMissing } from "../src/content/privacy.ts";
import { privacyPolicyText } from "../src/content/legal/politica-de-privacidade.ts";
import { termsOfUseText } from "../src/content/legal/termos-de-uso.ts";
import { dataDeletionText } from "../src/content/legal/exclusao-de-dados.ts";
import { parseInline, parseLegalDocument, plainText } from "../src/lib/legal-markdown.ts";

const documents = {
  "Política de Privacidade": parseLegalDocument(privacyPolicyText),
  "Termos de Uso": parseLegalDocument(termsOfUseText),
  "Exclusão de dados": parseLegalDocument(dataDeletionText),
};
const blocks = (document) => document.sections.flatMap((section) => section.blocks);

test("a trava do formulário está aberta: nenhum campo obrigatório da política está vazio", () => {
  assert.deepEqual(privacyPolicyMissing, []);
  assert.equal(privacyPolicyComplete, true);
});

test("data, razão social, CNPJ, e-mail e endereço da trava são os mesmos do texto publicado", () => {
  assert.equal(documents["Política de Privacidade"].updatedAt, privacyPolicy.updatedAt);
  for (const field of ["legalName", "cnpj", "contactEmail", "address"]) {
    assert.ok(privacyPolicy[field], `campo ${field} vazio`);
    assert.ok(privacyPolicyText.includes(privacyPolicy[field]), `a política não cita ${field}: ${privacyPolicy[field]}`);
  }
});

test("cada texto tem título, seções e nenhuma marca de Markdown sobrando", () => {
  for (const [title, document] of Object.entries(documents)) {
    assert.equal(document.title, title);
    assert.ok(document.sections.length >= 5, `${title}: seções de menos`);
    const visible = [
      ...document.sections.map((section) => section.heading ? plainText(section.heading.children) : ""),
      ...blocks(document).flatMap((block) => block.type === "table" ? [...block.head, ...block.rows.flat()].map(plainText)
        : block.type === "list" ? block.items.map(plainText) : [plainText(block.children)]),
    ].join("\n");
    assert.doesNotMatch(visible, /\*\*|\]\(|`|^#|^\|/m, `${title}: sobrou marca de Markdown`);
  }
});

test("a política tem as cinco tabelas, com o mesmo número de colunas em todas as linhas", () => {
  const tables = blocks(documents["Política de Privacidade"]).filter((block) => block.type === "table");
  assert.deepEqual(tables.map((table) => table.head.length), [2, 2, 2, 3, 2]);
  for (const table of tables) {
    assert.ok(table.rows.length >= 2);
    for (const row of table.rows) assert.equal(row.length, table.head.length);
  }
});

test("as âncoras dos títulos não se repetem e não levam a numeração", () => {
  for (const [title, document] of Object.entries(documents)) {
    const ids = [
      ...document.sections.flatMap((section) => section.heading ? [section.heading.id] : []),
      ...blocks(document).flatMap((block) => block.type === "heading" ? [block.id] : []),
    ];
    assert.equal(new Set(ids).size, ids.length, `${title}: âncora repetida`);
    for (const id of ids) assert.match(id, /^[a-z][a-z0-9-]*$/, `${title}: âncora inválida (${id})`);
  }
  assert.ok(documents["Política de Privacidade"].sections.some((section) => section.heading?.id === "dados-do-google-google-agenda"));
});

test("as seções em inglês são marcadas e os termos trazem a data da versão", () => {
  assert.equal(documents["Política de Privacidade"].sections.filter((section) => section.english).length, 1);
  assert.equal(documents["Exclusão de dados"].sections.filter((section) => section.english).length, 1);
  assert.equal(documents["Termos de Uso"].updatedAt, "27 de dezembro de 2026");
  assert.equal(documents["Exclusão de dados"].updatedAt, "");
});

test("o leitor entende negrito, link, código e e-mail no meio do texto", () => {
  assert.deepEqual(parseInline("Veja **isto** em [a página](https://exemplo.test/a) com `x.y` ou a@b.test."), [
    { type: "text", value: "Veja " },
    { type: "strong", children: [{ type: "text", value: "isto" }] },
    { type: "text", value: " em " },
    { type: "link", href: "https://exemplo.test/a", children: [{ type: "text", value: "a página" }] },
    { type: "text", value: " com " },
    { type: "code", value: "x.y" },
    { type: "text", value: " ou " },
    { type: "link", href: "mailto:a@b.test", children: [{ type: "text", value: "a@b.test" }] },
    { type: "text", value: "." },
  ]);
});
