import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { siteName } from "@/content/site";
import type { LegalDocument as LegalDocumentData } from "@/lib/legal-markdown";

type LegalPageProps = {
  document: LegalDocumentData;
  /** Substitui a data escrita no texto (a política usa a data de src/content/privacy.ts). */
  updatedAt?: ReactNode;
  /** Aviso mostrado logo abaixo da data, por exemplo o de rascunho da política. */
  notice?: ReactNode;
};

/** Moldura das páginas legais: a mesma da política de privacidade (logo, título, data, texto e volta ao site). */
export function LegalPage({ document, updatedAt, notice }: LegalPageProps) {
  const updated = updatedAt ?? document.updatedAt;
  return <>
    <main className="policy">
      <div className="policy-inner">
        <Link className="policy-brand" href="/" aria-label={`${siteName}, voltar à página inicial`}>
          <Image src="/images/logos/logo-giraffe-assessoria-preta.png" alt="" width={160} height={59} priority />
        </Link>
        <h1>{document.title}</h1>
        {updated ? <p className="policy-updated">Última atualização: {updated}</p> : null}
        {notice}
        <LegalDocument document={document} />
        <Link className="button button-orange policy-back" href="/">Voltar ao site</Link>
      </div>
    </main>
    <Footer internal />
  </>;
}
