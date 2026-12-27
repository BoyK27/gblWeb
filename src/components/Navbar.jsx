import { NAV_LINKS } from '../data/siteContent';
import { scrollToSection } from '../utils/scrollToSection';
import BrandLogo from './BrandLogo';

/** Primary responsive site header and navigation landmark. */
export default function Navbar() {
  const handleLinkClick = (event, targetId, duration) => {
    event.preventDefault();
    scrollToSection(targetId, duration);
  };

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Primary">
        <div className="nav-brand-wrap">
          <a
            href="#top"
            onClick={(event) => handleLinkClick(event, 'top', 500)}
          >
            <BrandLogo variant="light" compactMobile />
          </a>
        </div>

        <div className="nav-cta-wrap">
          <a
            href="#contact"
            className="btn btn--primary"
            onClick={(event) => handleLinkClick(event, 'contact', 550)}
          >
            <span className="nav-cta-desktop">
              Start a project <span aria-hidden="true">↗</span>
            </span>
            <span className="nav-cta-compact">
              Contact <span aria-hidden="true">↗</span>
            </span>
          </a>
        </div>

        <div className="section-rule nav-rule-mid" aria-hidden="true" />

        <ul className="nav-links-row">
          {NAV_LINKS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="nav-link"
                onClick={(event) =>
                  handleLinkClick(
                    event,
                    item.id,
                    item.id === 'services' ? 500 : 550,
                  )
                }
              >
                {item.desktopPrefix ? (
                  <span className="nav-store-prefix">{item.desktopPrefix}</span>
                ) : null}
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="section-rule nav-rule-bottom" aria-hidden="true" />
      </nav>
    </header>
  );
}
