import Image from "next/image";
import Link from "next/link";
import { institutionalPages } from "@/content/pages";
import { siteName, socialLinks } from "@/content/site";
import { SocialIcon } from "@/components/icons/SocialIcon";

/**
 * Rodapé do site. Na página inicial, os links de navegação rolam até a seção (#solucoes).
 * Nas páginas internas (internal), levam de volta à página inicial, já na seção (/#solucoes).
 */
export function Footer({ internal = false }: { internal?: boolean }) {
  const home = internal ? "/" : "";
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <a className="footer-brand" href={`${home}#inicio`} aria-label="Giraffe Assessoria, voltar ao início">
            <Image
              className="footer-logo"
              src="/images/logos/logo-giraffe-assessoria-branca.png"
              alt=""
              width={360}
              height={133}
            />
          </a>
          <p>Marketing e estratégia para oficinas e centros automotivos.</p>
        </div>
        <div>
          <span className="label">NAVEGAÇÃO</span>
          <a href={`${home}#solucoes`}>Soluções</a>
          <a href={`${home}#faq`}>Perguntas frequentes</a>
          <a href={`${home}#diagnostico`}>Diagnóstico</a>
        </div>
        <div>
          <span className="label">CONTATO</span>
          <p>Os canais oficiais de contato serão publicados após confirmação.</p>
          <ul className="footer-social" aria-label="Redes sociais da Giraffe">
            {socialLinks.map((social) => (
              <li key={social.name}>
                <a href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`${social.label} da Giraffe (abre em nova aba)`}>
                  <SocialIcon name={social.name} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {siteName}</span>
        <nav className="footer-pages" aria-label="Giraffe CRM e páginas legais">
          {institutionalPages.map((page) => <Link key={page.href} href={page.href}>{page.label}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
