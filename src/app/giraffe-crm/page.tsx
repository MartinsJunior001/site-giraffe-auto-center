import Image from "next/image";
import Link from "next/link";
import { UiIcon } from "@/components/icons/UiIcon";
import { Footer } from "@/components/layout/Footer";
import { giraffeCrm as crm, giraffeCrmUrl } from "@/content/giraffe-crm";
import { dataDeletionPath, giraffeCrmPath, termsOfUsePath } from "@/content/pages";
import { privacyPolicyPath } from "@/content/privacy";
import { siteName } from "@/content/site";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({ title: crm.title, description: crm.lead, path: giraffeCrmPath });

const legalLinks = [
  { label: "Política de Privacidade", href: privacyPolicyPath },
  { label: "Termos de Uso", href: termsOfUsePath },
  { label: "Exclusão de dados", href: dataDeletionPath },
];

export default function GiraffeCrmPage() {
  // "Giraffe CRM": a última palavra do título leva o laranja da marca, como nos títulos da página inicial.
  const [product, ...rest] = crm.title.split(" ");
  return <>
    <main className="crm">
      <section className="crm-hero">
        <div className="container">
          <Link className="crm-brand" href="/" aria-label={`${siteName}, voltar à página inicial`}>
            <Image src="/images/logos/logo-giraffe-assessoria-branca.png" alt="" width={160} height={59} priority />
          </Link>
          <h1>{product} <em>{rest.join(" ")}</em></h1>
          <p className="crm-lead">{crm.lead}</p>
          <a className="button button-orange crm-cta" href={giraffeCrmUrl}>{crm.cta} <UiIcon name="up-right" /></a>
        </div>
      </section>

      <section className="crm-section">
        <div className="container crm-split">
          <h2>{crm.features.title}</h2>
          <ul className="crm-features">
            {crm.features.items.map((item) => <li key={item.name}><strong>{item.name}</strong> {item.text}</li>)}
          </ul>
        </div>
      </section>

      <section className="crm-section crm-google">
        <div className="container crm-split">
          <div>
            <h2>{crm.googleCalendar.title}</h2>
            <p className="crm-text">{crm.googleCalendar.intro}</p>
          </div>
          <ul className="crm-uses">
            {crm.googleCalendar.uses.map((use) => <li key={use}>{use}</li>)}
          </ul>
        </div>
        <div className="container">
          <p className="crm-pledge">{crm.googleCalendar.pledge} <Link href={privacyPolicyPath}>{crm.googleCalendar.pledgeLink}</Link>.</p>
        </div>
      </section>

      <section className="crm-section" lang="en">
        <div className="container crm-split">
          <h2>{crm.english.title}</h2>
          <p className="crm-text crm-text-large">{crm.english.text} <Link href={privacyPolicyPath}>{crm.english.link}</Link>.</p>
        </div>
      </section>

      <section className="crm-section crm-contact">
        <div className="container crm-split">
          <h2>{crm.contact.title}</h2>
          <div>
            <p className="crm-text crm-text-large">{crm.contact.company}<br /><a href={`mailto:${crm.contact.email}`}>{crm.contact.email}</a></p>
            <nav className="crm-legal" aria-label="Páginas legais">
              {legalLinks.map((link) => <Link key={link.href} className="text-link" href={link.href}>{link.label} <UiIcon name="up-right" /></Link>)}
            </nav>
          </div>
        </div>
      </section>
    </main>
    <Footer internal />
  </>;
}
